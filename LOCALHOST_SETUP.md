# Running on Localhost - Quick Start Guide

## Prerequisites

1. **Node.js** (version 18 or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version`

2. **Firebase Account**
   - Sign up at: https://console.firebase.google.com

## Step 1: Firebase Setup (5 minutes)

### Create Firebase Project

1. Go to https://console.firebase.google.com
2. Click "Add project"
3. Name it: `federated-crop-local`
4. Disable Google Analytics (optional)
5. Click "Create project"

### Enable Google Authentication

1. In Firebase Console, click "Authentication" in left sidebar
2. Click "Get started"
3. Click "Sign-in method" tab
4. Click "Google"
5. Toggle "Enable"
6. Select your support email
7. Click "Save"

### Create Realtime Database

1. Click "Realtime Database" in left sidebar
2. Click "Create Database"
3. Choose location (any)
4. Select "Start in test mode"
5. Click "Enable"

### Get Firebase Config

1. Click the gear icon (⚙️) next to "Project Overview"
2. Click "Project settings"
3. Scroll down to "Your apps"
4. Click the web icon `</>`
5. Register app name: `FedCrop`
6. Copy the `firebaseConfig` object (looks like this):

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-app.firebaseapp.com",
  databaseURL: "https://your-app.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Step 2: Configure the Application

### Update Firebase Config

Open `src/config/firebase.js` and replace with your config:

```javascript
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Replace with YOUR Firebase config from above
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  databaseURL: "YOUR_DATABASE_URL",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const database = getDatabase(app);
export default app;
```

### Add Localhost to Authorized Domains

1. In Firebase Console, go to "Authentication"
2. Click "Settings" tab
3. Scroll to "Authorized domains"
4. `localhost` should already be there
5. If not, click "Add domain" and add `localhost`

## Step 3: Install Dependencies

Open terminal in project root:

```bash
# Install frontend dependencies
npm install
```

## Step 4: Run the Application

```bash
# Start development server
npm run dev
```

You should see:

```
VITE v5.0.8  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

## Step 5: Open in Browser

1. Open your browser
2. Go to: http://localhost:5173/
3. You should see the landing page!

## Step 6: Test the Application

### Test Login

1. Click "Login" or "Get Started Now"
2. Click "Sign in with Google"
3. Select your Google account
4. You should be redirected to the dashboard

### Test Prediction

1. Go to "Predict Production" tab
2. Fill in the form:
   - State: Karnataka
   - District: Bangalore
   - Season: Kharif
   - Crop: Rice
   - Area: 100
3. Click "Predict Production"
4. You should see a prediction result

### Test Training Data

1. Go to "Add Training Data" tab
2. Fill in the form with sample data
3. Click "Add Training Data"
4. You should see success message

## Step 7: Setup Admin Access (Optional)

### Get Your User ID

1. After signing in, go to Firebase Console
2. Click "Authentication"
3. Find your email in the users list
4. Copy the "User UID" (long string like `abc123xyz...`)

### Add Admin Access

1. In Firebase Console, go to "Realtime Database"
2. Click the "+" icon next to the database root
3. Add:
   - Name: `admin_users`
   - Click "+"
   - Name: `YOUR_USER_UID` (paste the UID you copied)
   - Value: `true`
4. Click "Add"

### Access Admin Dashboard

1. Refresh your browser
2. Go to: http://localhost:5173/admin
3. You should see the admin dashboard

## Step 8: Run Aggregation Server (Optional)

The aggregation server processes federated learning updates.

### Get Firebase Admin SDK Key

1. In Firebase Console, go to Project Settings
2. Click "Service accounts" tab
3. Click "Generate new private key"
4. Click "Generate key"
5. Save the downloaded JSON file as `server/serviceAccountKey.json`

### Update Server Config

Open `server/aggregator.js` and update the database URL (line 7):

```javascript
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "YOUR_DATABASE_URL" // Same as in firebase config
});
```

### Install Server Dependencies

```bash
cd server
npm install
```

### Run the Server

```bash
npm start
```

You should see:

```
Federated Learning Aggregator started
Running aggregation every 300 seconds
Checking for updates...
```

## Troubleshooting

### Issue: "npm: command not found"

**Solution**: Install Node.js from https://nodejs.org/

### Issue: "Firebase: Error (auth/unauthorized-domain)"

**Solution**: 
1. Go to Firebase Console > Authentication > Settings
2. Add `localhost` to Authorized domains

### Issue: "Permission denied" in database

**Solution**:
1. Go to Firebase Console > Realtime Database > Rules
2. Temporarily use test mode rules:
```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

### Issue: Port 5173 already in use

**Solution**: Kill the process or use a different port:
```bash
npm run dev -- --port 3000
```

### Issue: Prediction API not responding

**Solution**: The external API might be slow or down. Wait a few seconds and try again.

### Issue: Can't see admin dashboard

**Solution**: Make sure you added your UID to `admin_users` in Firebase Database

## Quick Test Checklist

- [ ] Firebase project created
- [ ] Google Auth enabled
- [ ] Realtime Database created
- [ ] Firebase config updated in code
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server running (`npm run dev`)
- [ ] Can access http://localhost:5173/
- [ ] Can sign in with Google
- [ ] Can see farmer dashboard
- [ ] Can submit prediction form
- [ ] Can add training data

## Next Steps

Once everything works on localhost:

1. Add more training data
2. Test local training feature
3. Setup admin access
4. Run aggregation server
5. Deploy to production (see DEPLOYMENT.md)

## Common Commands

```bash
# Start frontend
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Start aggregation server
cd server
npm start

# Install dependencies
npm install

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Support

If you encounter issues:
1. Check browser console (F12) for errors
2. Check terminal for error messages
3. Verify Firebase config is correct
4. Ensure you're signed in to Google
5. Check Firebase Console for database/auth status

## Development Tips

- Keep Firebase Console open to monitor database changes
- Use browser DevTools (F12) to debug
- Check Network tab for API call issues
- Use React DevTools extension for component debugging
- Monitor aggregator server logs for processing status
