const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://federated-crop-prediction-default-rtdb.firebaseio.com"
});

const db = admin.database();

// Federated Averaging (FedAvg) implementation
function federatedAverage(updates) {
  if (updates.length === 0) return null;

  const numUpdates = updates.length;
  const aggregated = [];

  // Get the structure from the first update
  const firstUpdate = updates[0].deltas;

  for (let layerIdx = 0; layerIdx < firstUpdate.length; layerIdx++) {
    const layer = firstUpdate[layerIdx];
    const shape = layer.shape;

    // Initialize aggregated layer with zeros
    let aggregatedValues = createZeroArray(shape);

    // Sum all updates for this layer
    updates.forEach(update => {
      const layerDeltas = update.deltas[layerIdx].values;
      aggregatedValues = addArrays(aggregatedValues, layerDeltas);
    });

    // Average by dividing by number of updates
    aggregatedValues = divideArray(aggregatedValues, numUpdates);

    aggregated.push({
      shape: shape,
      values: aggregatedValues
    });
  }

  return aggregated;
}

function createZeroArray(shape) {
  if (shape.length === 1) {
    return new Array(shape[0]).fill(0);
  } else if (shape.length === 2) {
    return Array(shape[0]).fill(0).map(() => Array(shape[1]).fill(0));
  }
  // Add more dimensions if needed
  return [];
}

function addArrays(arr1, arr2) {
  if (typeof arr1 === 'number') {
    return arr1 + arr2;
  }

  if (Array.isArray(arr1)) {
    return arr1.map((val, idx) => addArrays(val, arr2[idx]));
  }

  return arr1;
}

function divideArray(arr, divisor) {
  if (typeof arr === 'number') {
    return arr / divisor;
  }

  if (Array.isArray(arr)) {
    return arr.map(val => divideArray(val, divisor));
  }

  return arr;
}

async function processUpdates() {
  console.log('Checking for updates...');

  try {
    const updatesRef = db.ref('update_queue');
    const snapshot = await updatesRef.once('value');

    if (!snapshot.exists()) {
      console.log('No updates to process');
      return;
    }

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

    if (updates.length === 0) {
      console.log('No updates found');
      return;
    }

    console.log(`Processing ${updates.length} updates...`);

    // Get current global weights
    const globalWeightsRef = db.ref('global_weights');
    const globalSnapshot = await globalWeightsRef.once('value');
    let currentWeights = globalSnapshot.val() || { weights: [], version: 0 };

    // Perform federated averaging
    const aggregatedDeltas = federatedAverage(updates);

    if (!aggregatedDeltas) {
      console.log('Failed to aggregate updates');
      return;
    }

    // Apply aggregated deltas to global weights
    let newWeights;
    if (currentWeights.weights && currentWeights.weights.length > 0) {
      newWeights = currentWeights.weights.map((layer, idx) => ({
        shape: layer.shape,
        values: addArrays(layer.values, aggregatedDeltas[idx].values)
      }));
    } else {
      // First time initialization
      newWeights = aggregatedDeltas;
    }

    // Update global weights
    await globalWeightsRef.set({
      weights: newWeights,
      version: (currentWeights.version || 0) + 1,
      lastUpdated: Date.now(),
      contributingFarmers: updates.length
    });

    console.log('Global weights updated successfully');

    // Update statistics
    const statsRef = db.ref('global_statistics');
    const statsSnapshot = await statsRef.once('value');
    const currentStats = statsSnapshot.val() || { totalContributions: 0 };

    await statsRef.set({
      totalContributions: (currentStats.totalContributions || 0) + updates.length,
      lastAggregation: Date.now(),
      lastVersion: (currentWeights.version || 0) + 1
    });

    // Clear processed updates
    await updatesRef.remove();
    console.log('Update queue cleared');

  } catch (error) {
    console.error('Error processing updates:', error);
  }
}

// Run aggregation periodically (every 5 minutes)
// Run aggregation periodically (every 5 minutes)
const AGGREGATION_INTERVAL = 5 * 60 * 1000; // 5 minutes

if (require.main === module) {
  console.log('Federated Learning Aggregator started');
  console.log(`Running aggregation every ${AGGREGATION_INTERVAL / 1000} seconds`);

  // Run immediately on start
  processUpdates();

  // Then run periodically
  setInterval(processUpdates, AGGREGATION_INTERVAL);

  // Keep the process running
  process.on('SIGINT', () => {
    console.log('Shutting down aggregator...');
    process.exit(0);
  });
}

module.exports = {
  federatedAverage,
  createZeroArray,
  addArrays,
  divideArray
};
