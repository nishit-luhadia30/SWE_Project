# Federated Learning Aggregation Server

This server implements the Federated Averaging (FedAvg) algorithm to aggregate model updates from multiple farmers.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Download Firebase Admin SDK key:
   - Go to Firebase Console
   - Project Settings > Service Accounts
   - Generate new private key
   - Save as `serviceAccountKey.json` in this directory

3. Update `aggregator.js` with your database URL

4. Run the server:
```bash
npm start
```

## How It Works

1. **Monitoring**: Checks `update_queue` every 5 minutes
2. **Collection**: Gathers all pending weight updates
3. **Aggregation**: Applies FedAvg algorithm
4. **Update**: Publishes new global weights
5. **Cleanup**: Clears processed updates

## FedAvg Algorithm

The server implements Federated Averaging:

```
For each layer in the model:
  1. Sum all weight deltas from farmers
  2. Divide by number of farmers
  3. Add averaged delta to global weights
```

## Configuration

Modify `AGGREGATION_INTERVAL` in `aggregator.js` to change frequency:
```javascript
const AGGREGATION_INTERVAL = 5 * 60 * 1000; // 5 minutes
```

## Deployment

### Option 1: VPS/Cloud Server

```bash
# Install PM2
npm install -g pm2

# Start server
pm2 start aggregator.js --name federated-aggregator

# Monitor
pm2 logs federated-aggregator

# Auto-restart on reboot
pm2 startup
pm2 save
```

### Option 2: Docker

```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "aggregator.js"]
```

### Option 3: Firebase Cloud Functions

Convert to Cloud Function format and deploy.

## Monitoring

The server logs:
- Number of updates processed
- Aggregation results
- Errors and warnings
- Global model version updates

## Security

- Uses Firebase Admin SDK with service account
- Only server can write to `global_weights`
- Validates update structure before processing
- Implements error handling and recovery

## Troubleshooting

**Issue**: Server can't connect to Firebase
- Check `serviceAccountKey.json` is present
- Verify database URL is correct
- Check network connectivity

**Issue**: No updates being processed
- Verify farmers are sending updates
- Check `update_queue` in Firebase Console
- Review server logs for errors

**Issue**: Aggregation fails
- Check update structure matches expected format
- Verify all updates have same layer structure
- Review error logs for details
