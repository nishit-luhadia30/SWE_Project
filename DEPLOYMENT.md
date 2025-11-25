# Deployment Guide

## Step-by-Step Deployment Instructions

### 1. Firebase Project Setup

1. Go to https://console.firebase.google.com
2. Click "Add project"
3. Enter project name: "federated-crop-prediction"
4. Disable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Click "Sign-in method" tab
4. Enable "Google" provider
5. Add your support email
6. Save

### 3. Create Realtime Database

1. Go to "Realtime Database" in Firebase Console
2. Click "Create Database"
3. Choose location (closest to your users)
4. Start in "test mode" (we'll update rules later)
5. Click "Enable"

### 4. Get Firebase Configuration

1. Go to Project Settings (gear icon)
2. Scroll to "Your apps"
3. Click web icon (</>)
4. Register app name: "FedCrop Web"
5. Copy the firebaseConfig object
6. Paste into `src/config/firebase.js`

### 5. Setup Admin Users

1. In Realtime Database, click "+" next to root
2. Add path: `admin_users`
3. After first user signs in, get their UID from Authentication tab
4. Add: `admin_users/{USER_UID}: true`

### 6. Update Database Rules

1. Go to Realtime Database > Rules tab
2. Copy content from `database.rules.json`
3. Paste and publish

### 7. Deploy Frontend

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase
firebase init

# Select:
# - Hosting
# - Use existing project
# - Public directory: dist
# - Single-page app: Yes
# - GitHub deploys: No

# Deploy
firebase deploy --only hosting
```

### 8. Setup Aggregation Server

#### Option A: Deploy to VPS/Cloud Server

```bash
# On your server
cd server
npm install

# Install PM2
npm install -g pm2

# Start aggregator
pm2 start aggregator.js --name federated-aggregator

# Save PM2 configuration
pm2 save
pm2 startup
```

#### Option B: Deploy as Firebase Cloud Function

1. Convert `server/aggregator.js` to Cloud Function format
2. Deploy using `firebase deploy --only functions`

### 9. Environment Variables

Create `.env` file in root:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_DATABASE_URL=your_database_url
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 10. Testing Deployment

1. Visit your deployed URL
2. Sign in with Google
3. Test prediction form
4. Add training data
5. Run local training
6. Check admin dashboard (if admin user)

### 11. Monitoring

1. Firebase Console > Analytics
2. Check Realtime Database usage
3. Monitor Authentication users
4. Check Hosting metrics

### 12. Production Checklist

- [ ] Firebase config updated
- [ ] Database rules deployed
- [ ] Admin users configured
- [ ] Frontend deployed to Firebase Hosting
- [ ] Aggregator server running
- [ ] SSL certificate active
- [ ] Custom domain configured (optional)
- [ ] Monitoring enabled
- [ ] Backup strategy in place

## Troubleshooting

### Issue: Authentication not working
- Check Firebase Auth is enabled
- Verify authorized domains in Firebase Console
- Check browser console for errors

### Issue: Database permission denied
- Verify database rules are deployed
- Check user is authenticated
- Verify UID matches in rules

### Issue: Aggregator not processing updates
- Check server logs
- Verify Firebase Admin SDK key is correct
- Check database URL in aggregator.js

### Issue: Build fails
- Run `npm install` to ensure all dependencies
- Check Node.js version (18+)
- Clear node_modules and reinstall

## Scaling Considerations

1. **Database**: Firebase Realtime Database scales automatically
2. **Hosting**: Firebase Hosting uses CDN for global distribution
3. **Aggregator**: Run multiple instances with load balancing
4. **Model Size**: Consider model compression for large models

## Security Best Practices

1. Never commit `serviceAccountKey.json`
2. Use environment variables for sensitive data
3. Regularly rotate Firebase Admin SDK keys
4. Monitor database access logs
5. Implement rate limiting
6. Add CAPTCHA for authentication
7. Regular security audits

## Cost Optimization

1. Monitor Firebase usage in Console
2. Implement data retention policies
3. Optimize database queries
4. Use Firebase Spark (free) plan for testing
5. Upgrade to Blaze plan for production

## Support

For deployment issues:
1. Check Firebase documentation
2. Review error logs
3. Test locally first
4. Contact Firebase support if needed
