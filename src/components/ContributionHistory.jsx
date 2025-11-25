import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { database } from '../config/firebase';
import { ref, get } from 'firebase/database';

export default function ContributionHistory() {
  const { currentUser } = useAuth();
  const [contributions, setContributions] = useState([]);

  useEffect(() => {
    loadContributions();
  }, [currentUser]);

  const loadContributions = async () => {
    try {
      const metaRef = ref(database, `farmers_data_meta/${currentUser.uid}/contributions`);
      const snapshot = await get(metaRef);
      
      if (snapshot.exists()) {
        const data = Object.entries(snapshot.val()).map(([key, value]) => ({
          id: key,
          ...value
        }));
        setContributions(data.sort((a, b) => b.timestamp - a.timestamp));
      }
    } catch (error) {
      console.error('Error loading contributions:', error);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Your Contribution History</h2>
      
      {contributions.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No contributions yet. Start by adding training data and running local training.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {contributions.map((contribution) => (
            <div 
              key={contribution.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">
                    Training Contribution
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {formatDate(contribution.timestamp)}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  contribution.status === 'completed' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {contribution.status}
                </span>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p>Samples used: {contribution.samples}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
