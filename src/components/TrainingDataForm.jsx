import { useState } from 'react';
import { database } from '../config/firebase';
import { ref, push } from 'firebase/database';
import { useAuth } from '../contexts/AuthContext';

export default function TrainingDataForm() {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    state: '',
    district: '',
    season: '',
    crop: '',
    area: '',
    actualProduction: ''
  });
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Store data locally in browser (IndexedDB via localStorage for simplicity)
      const localData = JSON.parse(localStorage.getItem(`training_data_${currentUser.uid}`) || '[]');
      localData.push({
        ...formData,
        area: parseFloat(formData.area),
        actualProduction: parseFloat(formData.actualProduction),
        timestamp: Date.now()
      });
      localStorage.setItem(`training_data_${currentUser.uid}`, JSON.stringify(localData));
      
      // Only store metadata count in Firebase (not actual data)
      const metaRef = ref(database, `farmers_data_meta/${currentUser.uid}/data_count`);
      await push(metaRef, {
        count: localData.length,
        lastUpdated: Date.now()
      });
      
      setSuccess(true);
      setFormData({
        state: '',
        district: '',
        season: '',
        crop: '',
        area: '',
        actualProduction: ''
      });
      
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      alert('Failed to save data: ' + error.message);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Add Historical Training Data</h2>
      
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-blue-700">
              <strong>Privacy Protected:</strong> Your data is stored locally on your device only. 
              When you train the model, only weight updates are sent to Firebase, never your raw data.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              State Name
            </label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              District Name
            </label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Season
            </label>
            <input
              type="text"
              name="season"
              value={formData.season}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Crop
            </label>
            <input
              type="text"
              name="crop"
              value={formData.crop}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Area (hectares)
            </label>
            <input
              type="number"
              name="area"
              value={formData.area}
              onChange={handleChange}
              required
              step="0.01"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Actual Production (tons)
            </label>
            <input
              type="number"
              name="actualProduction"
              value={formData.actualProduction}
              onChange={handleChange}
              required
              step="0.01"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700"
        >
          Add Training Data
        </button>
      </form>

      {success && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          <strong>✓ Training data saved locally!</strong>
          <p className="text-sm mt-1">Data stored on your device only. Go to "Local Training" tab to train the model.</p>
        </div>
      )}
    </div>
  );
}
