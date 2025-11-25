import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { database } from '../config/firebase';
import { ref, get, onValue } from 'firebase/database';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function AdminDashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [globalWeights, setGlobalWeights] = useState(null);
  const [updateQueue, setUpdateQueue] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [updateStats, setUpdateStats] = useState([]);

  useEffect(() => {
    loadAdminData();
    
    // Real-time listener for updates
    const updatesRef = ref(database, 'update_queue');
    const unsubscribe = onValue(updatesRef, (snapshot) => {
      if (snapshot.exists()) {
        const updates = [];
        snapshot.forEach((farmerSnapshot) => {
          farmerSnapshot.forEach((updateSnapshot) => {
            updates.push({
              farmerId: farmerSnapshot.key,
              updateId: updateSnapshot.key,
              ...updateSnapshot.val()
            });
          });
        });
        setUpdateQueue(updates);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadAdminData = async () => {
    try {
      // Load global weights
      const weightsRef = ref(database, 'global_weights');
      const weightsSnapshot = await get(weightsRef);
      if (weightsSnapshot.exists()) {
        setGlobalWeights(weightsSnapshot.val());
      }

      // Load statistics
      const statsRef = ref(database, 'global_statistics');
      const statsSnapshot = await get(statsRef);
      if (statsSnapshot.exists()) {
        setStatistics(statsSnapshot.val());
      }

      // Load update statistics
      const metaRef = ref(database, 'farmers_data_meta');
      const metaSnapshot = await get(metaRef);
      if (metaSnapshot.exists()) {
        const allUpdates = [];
        Object.values(metaSnapshot.val()).forEach(farmerMeta => {
          Object.values(farmerMeta).forEach(update => {
            allUpdates.push(update);
          });
        });
        
        // Group by day
        const grouped = allUpdates.reduce((acc, update) => {
          const date = new Date(update.timestamp).toLocaleDateString();
          acc[date] = (acc[date] || 0) + 1;
          return acc;
        }, {});
        
        const chartData = Object.entries(grouped).map(([date, count]) => ({
          date,
          updates: count
        }));
        
        setUpdateStats(chartData);
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const triggerAggregation = async () => {
    try {
      // In production, this would call a Cloud Function
      alert('Aggregation triggered. This would normally call a Cloud Function to aggregate updates.');
    } catch (error) {
      alert('Failed to trigger aggregation: ' + error.message);
    }
  };

  const exportWeights = () => {
    if (!globalWeights) {
      alert('No weights to export');
      return;
    }
    
    const dataStr = JSON.stringify(globalWeights, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `global_weights_${Date.now()}.json`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-green-600">Admin Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">{currentUser?.email}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Pending Updates</h3>
            <p className="text-3xl font-bold text-green-600">{updateQueue.length}</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Global Model Version</h3>
            <p className="text-3xl font-bold text-blue-600">
              {globalWeights?.version || 'N/A'}
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-gray-500 text-sm font-semibold mb-2">Total Contributions</h3>
            <p className="text-3xl font-bold text-purple-600">
              {statistics?.totalContributions || 0}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Updates Per Day</h2>
          {updateStats.length > 0 ? (
            <LineChart width={800} height={300} data={updateStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="updates" stroke="#16a34a" />
            </LineChart>
          ) : (
            <p className="text-gray-500">No data available</p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Pending Updates Queue</h2>
          {updateQueue.length === 0 ? (
            <p className="text-gray-500">No pending updates</p>
          ) : (
            <div className="space-y-2">
              {updateQueue.map((update, idx) => (
                <div key={idx} className="border border-gray-200 rounded p-3">
                  <p className="text-sm">
                    <span className="font-semibold">Farmer:</span> {update.farmerId.substring(0, 8)}...
                  </p>
                  <p className="text-sm text-gray-600">
                    {new Date(update.timestamp).toLocaleString()} - {update.dataSize} samples
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <button
            onClick={triggerAggregation}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
          >
            Trigger Aggregation
          </button>
          
          <button
            onClick={exportWeights}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
          >
            Export Weights
          </button>
        </div>
      </div>
    </div>
  );
}
