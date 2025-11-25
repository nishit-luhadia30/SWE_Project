# Environment Variables Setup

## What is .env?

The `.env` file stores sensitive configuration like API keys and Firebase credentials. It's already created and configured for you!

## Current Status

✅ `.env` file created with your Firebase config
✅ `.env.example` template for sharing
✅ `src/config/firebase.js` updated to use environment variables
✅ `.gitignore` already includes `.env` (won't be committed to git)

## Files Created

### 1. `.env` (Your actual config - DO NOT SHARE)
Contains your real Firebase credentials. This file is ignored by git for security.

### 2. `.env.example` (Template for others)
A template showing what variables are needed. Safe to share.

## How It Works

### Before (Hardcoded):
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC0LtDldjVnT2dUNVsZpr3Ph8Mt2Vil91U",
  // ... other values
};
```

### After (Environment Variables):
```javascript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  // ... reads from .env file
};
```

## Benefits

1. **Security**: Credentials not hardcoded in source
2. **Flexibility**: Easy to change per environment
3. **Safety**: .env is gitignored, won't be pushed to GitHub
4. **Best Practice**: Industry standard approach

## Important Notes

### Vite Environment Variables
- Must start with `VITE_` to be exposed to client
- Example: `VITE_FIREBASE_API_KEY`
- Access with: `import.meta.env.VITE_FIREBASE_API_KEY`

### Restart Required
After changing `.env`, restart the dev server:
```bash
# Stop current server (Ctrl+C)
npm run dev
```

## Your Current .env File

```env
VITE_FIREBASE_API_KEY=AIzaSyC0LtDldjVnT2dUNVsZpr3Ph8Mt2Vil91U
VITE_FIREBASE_AUTH_DOMAIN=federated-crop-prediction.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://federated-crop-prediction-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=federated-crop-prediction
VITE_FIREBASE_STORAGE_BUCKET=federated-crop-prediction.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=795062928138
VITE_FIREBASE_APP_ID=1:795062928138:web:a29424c103db562aafb0f3
VITE_PREDICTION_API_URL=https://crop-production-predictor.onrender.com
```

## Do You Need to Do Anything?

**No!** Everything is already configured and working. The .env file is:
- ✅ Created
- ✅ Populated with your Firebase config
- ✅ Being used by the app
- ✅ Ignored by git

## For Team Members

If someone else wants to run your project:

1. They copy `.env.example` to `.env`
2. They fill in their own Firebase credentials
3. They run `npm run dev`

## Security Checklist

- [x] `.env` file created
- [x] `.env` in `.gitignore`
- [x] `.env.example` created for reference
- [x] Code uses environment variables
- [x] Fallback values provided (optional)

## Troubleshooting

### Issue: "import.meta.env.VITE_XXX is undefined"

**Solution 1**: Restart dev server
```bash
npm run dev
```

**Solution 2**: Check variable name starts with `VITE_`
```env
# ✅ Correct
VITE_FIREBASE_API_KEY=xxx

# ❌ Wrong (won't work)
FIREBASE_API_KEY=xxx
```

**Solution 3**: Check .env file exists in root directory
```
project/
├── .env          ← Should be here
├── src/
├── package.json
└── ...
```

### Issue: Changes to .env not working

**Solution**: Restart the dev server. Vite only reads .env on startup.

## Production Deployment

When deploying to production (Firebase Hosting, Vercel, etc.):

1. **Don't** commit `.env` to git
2. **Do** set environment variables in hosting platform
3. **Do** use different values for production

### Firebase Hosting
Set in `firebase.json` or Firebase Console

### Vercel
Set in Project Settings > Environment Variables

### Netlify
Set in Site Settings > Build & Deploy > Environment

## Summary

Your `.env` file is ready and working! The app will:
1. Try to read from `.env` first
2. Fall back to hardcoded values if .env is missing
3. Work in both development and production

No action needed - everything is configured! 🎉
