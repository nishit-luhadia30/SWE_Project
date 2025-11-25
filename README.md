# Federated Learning Crop Production Prediction System

A privacy-preserving web application that enables farmers to predict crop production and contribute to a global machine learning model without sharing their raw data.

## Features

- **Google Authentication**: Secure login using Firebase Authentication
- **Crop Production Prediction**: Get predictions using state, district, season, crop, and area
- **Federated Learning**: Train models locally on your device
- **Privacy-First**: Only model weight updates are shared, never raw data
- **Admin Dashboard**: Monitor global model performance and contributions
- **Real-time Updates**: Live tracking of model improvements

## Architecture

### Frontend (React + TensorFlow.js)
- Landing page explaining federated learning
- Farmer portal with prediction and training capabilities
- Admin dashboard for monitoring
- Local model training in the browser

### Backend (Firebase + Node.js)
- Firebase Authentication for user management
- Firebase Realtime Database for storing:
  - Global model weights
  - Update queue from farmers
  - Statistics and metadata
- Node.js aggregation server for FedAvg algorithm

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Firebase account
- Google Cloud account (for Firebase)

### 1. Firebase Setup

1. Create a new Firebase project at https://console.firebase.google.com
2. Enable Google Authentication:
   - Go to Authentication > Sign-in method
   - Enable Google provider
3. Create a Realtime Database:
   - Go to Realtime Database
   - Create database in test mode (update rules later)
4. Get your Firebase config:
   - Go to Project Settings > General
   - Copy the Firebase configuration object

### 2. Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Update Firebase configuration in `src/config/firebase.js`:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  databaseURL: "YOUR_DATABASE_URL",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

3. Run development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

### 3. Aggregation Server Setup

1. Navigate to server directory:
```bash
cd server
npm install
```

2. Download Firebase Admin SDK key:
   - Go to Firebase Console > Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save as `server/serviceAccountKey.json`

3. Update database URL in `server/aggregator.js`:
```javascript
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "YOUR_DATABASE_URL"
});
```

4. Run the aggregator:
```bash
npm start
```

### 4. Firebase Database Structure

The system uses the following database structure:

```
/global_weights
  - weights: []
  - version: number
  - lastUpdated: timestamp
  - contributingFarmers: number

/update_queue
  /{farmerUID}
    /{timestamp}
      - deltas: []
      - timestamp: number
      - dataSize: number

/global_statistics
  - totalContributions: number
  - lastAggregation: timestamp
  - lastVersion: number

/farmers_data_meta
  /{farmerUID}
    /{timestamp}
      - timestamp: number
      - samples: number
      - status: string

/farmers_training_data
  /{farmerUID}
    /{dataId}
      - state: string
      - district: string
      - season: string
      - crop: string
      - area: number
      - actualProduction: number
      - timestamp: number

/admin_users
  /{userUID}: true
```

### 5. Configure Admin Access

Add admin users to Firebase Realtime Database:

```json
{
  "admin_users": {
    "USER_UID_HERE": true
  }
}
```

### 6. Firebase Security Rules

Update Realtime Database rules:

```json
{
  "rules": {
    "global_weights": {
      ".read": "auth != null",
      ".write": false
    },
    "update_queue": {
      "$uid": {
        ".read": "auth.uid === $uid",
        ".write": "auth.uid === $uid"
      }
    },
    "farmers_training_data": {
      "$uid": {
        ".read": "auth.uid === $uid",
        ".write": "auth.uid === $uid"
      }
    },
    "farmers_data_meta": {
      "$uid": {
        ".read": "auth.uid === $uid",
        ".write": "auth.uid === $uid"
      }
    },
    "global_statistics": {
      ".read": "auth != null",
      ".write": false
    },
    "admin_users": {
      ".read": "auth != null",
      ".write": false
    }
  }
}
```

## Deployment

### Deploy Frontend to Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase Hosting:
```bash
firebase init hosting
```

4. Build and deploy:
```bash
npm run build
firebase deploy --only hosting
```

### Deploy Aggregator to Cloud

Option 1: Deploy to a VPS or cloud server
- Use PM2 for process management
- Set up as a systemd service

Option 2: Deploy as Firebase Cloud Function
- Convert aggregator.js to a Cloud Function
- Use scheduled functions for periodic aggregation

## How Federated Learning Works

1. **Download Global Model**: Farmer downloads latest model weights from Firebase
2. **Local Training**: Model trains on farmer's device using their historical data
3. **Compute Updates**: Calculate weight differences (deltas) after training
4. **Send Updates**: Only weight deltas are sent to Firebase, not raw data
5. **Aggregation**: Server periodically aggregates all updates using FedAvg
6. **Update Global Model**: New global weights are published for all farmers

## API Integration

The system integrates with an external prediction API:

**Endpoint**: `https://crop-production-predictor.onrender.com/predict`

**Request**:
```json
{
  "state": "Karnataka",
  "district": "Bangalore",
  "season": "Kharif",
  "crop": "Rice",
  "area": 100.5
}
```

**Response**:
```json
{
  "predicted_production": 250.75
}
```

## Technology Stack

- **Frontend**: React, TailwindCSS, TensorFlow.js, Recharts
- **Backend**: Firebase (Auth, Realtime Database), Node.js
- **ML**: TensorFlow.js for client-side training
- **Build Tool**: Vite
- **Deployment**: Firebase Hosting, Cloud Functions

## Privacy & Security

- All training happens locally on the farmer's device
- Only model weight updates are transmitted
- Raw data never leaves the farmer's device
- Firebase security rules enforce data access controls
- Admin access is restricted to authorized users

## Contributing

This is a demonstration project. For production use:
- Implement proper model architecture for crop prediction
- Add data preprocessing and normalization
- Implement differential privacy mechanisms
- Add model validation and testing
- Enhance security measures
- Add comprehensive error handling

## License

MIT License

## Support

For issues and questions, please open an issue on the repository.
