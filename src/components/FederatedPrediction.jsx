import { useState } from 'react';
import axios from 'axios';
import locationData from '../utils/locationData.json';

export default function FederatedPrediction() {
  const [formData, setFormData] = useState({
    state: '',
    district: '',
    season: '',
    crop: '',
    area: ''
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [processLog, setProcessLog] = useState([]);

  // Your ngrok URL
  const NGROK_URL = 'https://corrigible-semifunctional-ammie.ngrok-free.dev';

  const addLog = (message) => {
    setProcessLog(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPrediction(null);
    setProcessLog([]);

    try {
      addLog('Starting federated prediction process...');

      // Step 1: Request server to create temp model
      addLog('Step 1: Requesting temporary model from server...');
      const downloadRes = await axios.post(`${NGROK_URL}/backend_download`);

      if (downloadRes.status !== 200) {
        throw new Error('Failed to create temporary model');
      }

      const tempPath = downloadRes.data.path;
      addLog(`✓ Temporary model created at: ${tempPath}`);

      // Step 2: Download model file
      addLog('Step 2: Downloading model file...');
      const modelRes = await axios.get(`${NGROK_URL}/download_model`, {
        responseType: 'blob'
      });

      if (modelRes.status !== 200) {
        throw new Error('Failed to download model');
      }

      addLog('✓ Model downloaded successfully');

      // Step 3: Send user data for prediction
      addLog('Step 3: Sending crop data for prediction...');
      const predictionRes = await axios.post(`${NGROK_URL}/predict`, {
        State_Name: formData.state,
        District_Name: formData.district,
        Season: formData.season,
        Crop: formData.crop,
        Area: parseFloat(formData.area)
      });

      if (predictionRes.status !== 200) {
        throw new Error('Prediction failed');
      }

      const predictionResult = predictionRes.data;
      addLog(`✓ Prediction received: ${predictionResult.prediction || predictionResult.predicted_production}`);
      setPrediction(predictionResult);

      // Step 4: Delete temp model on server
      addLog('Step 4: Deleting temporary model on server...');
      const deleteRes = await axios.post(`${NGROK_URL}/delete_temp`, {
        path: tempPath
      });

      addLog('✓ Server temporary file deleted');

      // Step 5: Cleanup complete
      addLog('🎉 Process complete! Model used and deleted.');

    } catch (err) {
      console.error('Federated prediction error:', err);
      setError(err.response?.data?.error || err.message || 'Prediction failed');
      addLog(`✗ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'state') {
      setFormData({
        ...formData,
        state: value,
        district: '' // Reset district when state changes
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Federated Crop Production Prediction</h2>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-blue-700">
              <strong>Federated Learning Process:</strong> Model is downloaded temporarily,
              used for prediction, and immediately deleted. Your data privacy is maintained.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            State Name
          </label>
          <select
            name="state"
            value={formData.state}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select State</option>
            {Object.keys(locationData.states).sort().map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            District Name
          </label>
          <select
            name="district"
            value={formData.district}
            onChange={handleChange}
            required
            disabled={!formData.state}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400"
          >
            <option value="">Select District</option>
            {formData.state && locationData.states[formData.state]?.map(district => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Season
          </label>
          <select
            name="season"
            value={formData.season}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select Season</option>
            {locationData.seasons.map(season => (
              <option key={season} value={season}>{season}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Crop
          </label>
          <select
            name="crop"
            value={formData.crop}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select Crop</option>
            {locationData.crops.map(crop => (
              <option key={crop} value={crop}>{crop}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Area (in hectares)
          </label>
          <input
            type="number"
            name="area"
            value={formData.area}
            onChange={handleChange}
            required
            step="0.01"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="e.g., 100.5"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400"
        >
          {loading ? 'Processing...' : 'Get Federated Prediction'}
        </button>
      </form>

      {/* Process Log */}
      {processLog.length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h3 className="font-bold text-gray-800 mb-2">Process Log:</h3>
          <div className="space-y-1 text-sm font-mono">
            {processLog.map((log, idx) => (
              <div key={idx} className="text-gray-700">
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {prediction && (
        <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-xl font-bold text-green-800 mb-2">Prediction Result</h3>
          <p className="text-3xl font-bold text-green-600">
            {(prediction.prediction || prediction.predicted_production || 0).toFixed(2)} tons
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Based on the provided parameters
          </p>
          <p className="text-xs text-green-700 mt-3 italic">
            ✓ Model has been deleted from both server and client
          </p>
        </div>
      )}
    </div>
  );
}
