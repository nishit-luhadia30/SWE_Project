import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import FederatedPrediction from '../components/FederatedPrediction';
import TrainingDataForm from '../components/TrainingDataForm';
import LocalTraining from '../components/LocalTraining';
import ContributionHistory from '../components/ContributionHistory';

export default function FarmerDashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('federated');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-green-600">FedCrop Dashboard</h1>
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
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('federated')}
              className={`px-6 py-3 font-semibold ${activeTab === 'federated'
                ? 'border-b-2 border-green-600 text-green-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Predict Production
            </button>
            <button
              onClick={() => setActiveTab('train')}
              className={`px-6 py-3 font-semibold ${activeTab === 'train'
                ? 'border-b-2 border-green-600 text-green-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Add Training Data
            </button>
            <button
              onClick={() => setActiveTab('local-train')}
              className={`px-6 py-3 font-semibold ${activeTab === 'local-train'
                ? 'border-b-2 border-green-600 text-green-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Local Training
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 font-semibold ${activeTab === 'history'
                ? 'border-b-2 border-green-600 text-green-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Contribution History
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          {activeTab === 'federated' && <FederatedPrediction />}
          {activeTab === 'train' && <TrainingDataForm />}
          {activeTab === 'local-train' && <LocalTraining />}
          {activeTab === 'history' && <ContributionHistory />}
        </div>
      </div>
    </div>
  );
}

