import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { database } from '../config/firebase';
import { ref, get, push, set } from 'firebase/database';
import * as tf from '@tensorflow/tfjs';
import { initializeGlobalWeights } from '../utils/initializeFirebase';

export default function LocalTraining() {
  const { currentUser } = useAuth();
  const [trainingData, setTrainingData] = useState([]);
  const [isTraining, setIsTraining] = useState(false);
  const [progress, setProgress] = useState('');
  const [model, setModel] = useState(null);

  useEffect(() => {
    loadTrainingData();
    // Initialize global weights if needed
    initializeGlobalWeights();
  }, [currentUser]);

  const loadTrainingData = async () => {
    try {
      // Load data from local storage (not Firebase)
      const localData = JSON.parse(localStorage.getItem(`training_data_${currentUser.uid}`) || '[]');
      setTrainingData(localData);
    } catch (error) {
      console.error('Error loading training data:', error);
    }
  };

  const createModel = () => {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({ inputShape: [5], units: 64, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 32, activation: 'relu' }),
        tf.layers.dense({ units: 1 })
      ]
    });
    
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'meanSquaredError',
      metrics: ['mae']
    });
    
    return model;
  };

  const preprocessData = (data) => {
    // Simple encoding - in production, use proper encoding
    const features = data.map(d => [
      d.state.length,
      d.district.length,
      d.season.length,
      d.crop.length,
      parseFloat(d.area)
    ]);
    
    const labels = data.map(d => parseFloat(d.actualProduction));
    
    return {
      xs: tf.tensor2d(features),
      ys: tf.tensor2d(labels, [labels.length, 1])
    };
  };

  const startTraining = async () => {
    if (trainingData.length < 5) {
      alert('Please add at least 5 training samples');
      return;
    }

    setIsTraining(true);
    setProgress('Downloading global model...');

    try {
      // Download global weights
      const globalWeightsRef = ref(database, 'global_weights');
      const snapshot = await get(globalWeightsRef);
      
      let localModel = createModel();
      
      if (snapshot.exists()) {
        const weights = snapshot.val();
        setProgress('Loading global weights from Firebase...');
        // Load weights if they exist
        if (weights.weights && weights.weights.length > 0) {
          try {
            const weightTensors = weights.weights.map(w => tf.tensor(w.values, w.shape));
            localModel.setWeights(weightTensors);
            setProgress(`Loaded global model v${weights.version || 1}`);
          } catch (err) {
            console.error('Error loading weights:', err);
            setProgress('Using fresh model (could not load global weights)');
          }
        }
      } else {
        setProgress('No global weights found, using fresh model');
      }

      setModel(localModel);
      setProgress('Preparing training data...');
      
      const { xs, ys } = preprocessData(trainingData);
      
      setProgress('Training locally...');
      
      // Get initial weights
      const initialWeights = localModel.getWeights().map(w => w.arraySync());
      
      // Train the model
      await localModel.fit(xs, ys, {
        epochs: 10,
        batchSize: 2,
        validationSplit: 0.2,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            setProgress(`Epoch ${epoch + 1}/10 - Loss: ${logs.loss.toFixed(4)}`);
          }
        }
      });

      setProgress('Computing weight updates...');
      
      // Get updated weights
      const updatedWeights = localModel.getWeights();
      
      // Compute deltas
      const deltas = updatedWeights.map((w, i) => {
        const initial = tf.tensor(initialWeights[i]);
        const delta = w.sub(initial);
        return {
          shape: w.shape,
          values: delta.arraySync()
        };
      });

      setProgress('Sending weight updates to Firebase...');
      
      // Send only weight deltas to Firebase (NOT raw data)
      const updateRef = ref(database, `update_queue/${currentUser.uid}`);
      const updateKey = Date.now().toString();
      await push(updateRef, {
        deltas: deltas,
        timestamp: Date.now(),
        dataSize: trainingData.length
      });

      // Update contribution metadata
      const metaRef = ref(database, `farmers_data_meta/${currentUser.uid}/contributions`);
      await push(metaRef, {
        timestamp: Date.now(),
        samples: trainingData.length,
        status: 'completed'
      });

      setProgress('Training complete! Weight updates sent to Firebase (data kept private).');
      
      // Cleanup
      xs.dispose();
      ys.dispose();
      
    } catch (error) {
      console.error('Training error:', error);
      setProgress('Training failed: ' + error.message);
    } finally {
      setIsTraining(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Local Model Training</h2>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="font-bold text-blue-900 mb-2">Privacy Notice</h3>
        <p className="text-blue-800 text-sm">
          Training happens entirely on your device. Only model weight updates 
          are sent to the server, never your raw data.
        </p>
      </div>

      <div className="mb-6">
        <p className="text-gray-700">
          <span className="font-semibold">Available training samples:</span> {trainingData.length}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          Minimum 5 samples required for training
        </p>
      </div>

      <button
        onClick={startTraining}
        disabled={isTraining || trainingData.length < 5}
        className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400"
      >
        {isTraining ? 'Training...' : 'Start Local Training'}
      </button>

      {progress && (
        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-gray-700">{progress}</p>
        </div>
      )}
    </div>
  );
}
