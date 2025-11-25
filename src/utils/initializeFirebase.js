import { ref, get, set } from 'firebase/database';
import { database } from '../config/firebase';
import * as tf from '@tensorflow/tfjs';

// Initialize global weights in Firebase if they don't exist
export async function initializeGlobalWeights() {
  try {
    const globalWeightsRef = ref(database, 'global_weights');
    const snapshot = await get(globalWeightsRef);
    
    if (!snapshot.exists()) {
      console.log('Initializing global weights...');
      
      // Create a simple model to get initial weights
      const model = tf.sequential({
        layers: [
          tf.layers.dense({ inputShape: [5], units: 64, activation: 'relu' }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({ units: 32, activation: 'relu' }),
          tf.layers.dense({ units: 1 })
        ]
      });
      
      // Get initial weights
      const weights = model.getWeights();
      const serializedWeights = weights.map(w => ({
        shape: w.shape,
        values: Array.from(w.dataSync())
      }));
      
      // Store in Firebase
      await set(globalWeightsRef, {
        weights: serializedWeights,
        version: 1,
        lastUpdated: Date.now(),
        contributingFarmers: 0
      });
      
      console.log('Global weights initialized successfully');
      
      // Cleanup
      model.dispose();
      weights.forEach(w => w.dispose());
    } else {
      console.log('Global weights already exist');
    }
  } catch (error) {
    console.error('Error initializing global weights:', error);
  }
}

// Initialize statistics
export async function initializeStatistics() {
  try {
    const statsRef = ref(database, 'global_statistics');
    const snapshot = await get(statsRef);
    
    if (!snapshot.exists()) {
      await set(statsRef, {
        totalContributions: 0,
        lastAggregation: Date.now(),
        lastVersion: 1
      });
      console.log('Statistics initialized');
    }
  } catch (error) {
    console.error('Error initializing statistics:', error);
  }
}
