# Testing Guide - Verify All Features

## Prerequisites
- Server running: `npm run dev`
- Browser open: http://localhost:5173
- Signed in with Google

## Test 1: Prediction Display Fix ✓

### Steps:
1. Go to "Predict Production" tab
2. Enter test data:
   - State: Karnataka
   - District: Bangalore
   - Season: Kharif
   - Crop: Rice
   - Area: 100
3. Click "Predict Production"

### Expected Result:
- Should show: "250.75 tons" (or similar number)
- NOT just "tons"
- May show mock prediction note if external API is down

### Verify:
- [ ] Number is displayed
- [ ] "tons" label is shown
- [ ] No errors in console

---

## Test 2: Global Weights in Firebase ✓

### Steps:
1. Open Firebase Console
2. Go to Realtime Database
3. Look for `/global_weights` node

### Expected Result:
```json
{
  "global_weights": {
    "weights": [
      {
        "shape": [5, 64],
        "values": [0.123, -0.456, ...]
      },
      ...
    ],
    "version": 1,
    "lastUpdated": 1234567890,
    "contributingFarmers": 0
  }
}
```

### Verify:
- [ ] `/global_weights` exists
- [ ] Contains `weights` array
- [ ] Has `version` number
- [ ] Has `lastUpdated` timestamp

---

## Test 3: Local Data Storage (Privacy) ✓

### Steps:
1. Go to "Add Training Data" tab
2. See blue privacy notice
3. Enter sample data:
   - State: Maharashtra
   - District: Pune
   - Season: Rabi
   - Crop: Wheat
   - Area: 50
   - Actual Production: 125
4. Click "Add Training Data"
5. Open browser DevTools (F12)
6. Go to Console tab
7. Type: `localStorage.getItem('training_data_YOUR_UID')`
   (Replace YOUR_UID with your actual user ID)

### Expected Result:
- Success message: "Training data saved locally!"
- Data visible in localStorage
- Data NOT in Firebase under `/farmers_training_data`

### Verify in Browser:
```javascript
// In browser console
localStorage.getItem('training_data_YOUR_UID')
// Should return: '[{"state":"Maharashtra","district":"Pune",...}]'
```

### Verify in Firebase:
- [ ] NO `/farmers_training_data` node (or empty)
- [ ] Only `/farmers_data_meta/{uid}/data_count` exists
- [ ] Metadata shows count, not actual data

---

## Test 4: Weight-Only Upload ✓

### Steps:
1. Add at least 5 training samples (repeat Test 3)
2. Go to "Local Training" tab
3. Verify it shows: "Available training samples: 5"
4. Click "Start Local Training"
5. Watch progress messages
6. Wait for completion

### Expected Progress Messages:
1. "Downloading global model..."
2. "Loading global weights from Firebase..."
3. "Preparing training data..."
4. "Training locally..."
5. "Epoch 1/10 - Loss: ..."
6. "Computing weight updates..."
7. "Sending weight updates to Firebase..."
8. "Training complete! Weight updates sent to Firebase (data kept private)."

### Verify in Firebase:
1. Open Firebase Console
2. Go to `/update_queue/{your_uid}`
3. Should see:
```json
{
  "update_queue": {
    "YOUR_UID": {
      "1234567890": {
        "deltas": [
          {
            "shape": [5, 64],
            "values": [0.001, -0.002, ...]
          }
        ],
        "timestamp": 1234567890,
        "dataSize": 5
      }
    }
  }
}
```

### Verify Privacy:
- [ ] Only weight deltas in Firebase
- [ ] NO crop names, states, districts
- [ ] NO production numbers
- [ ] Only mathematical arrays

---

## Test 5: Contribution History ✓

### Steps:
1. After completing Test 4
2. Go to "Contribution History" tab
3. Should see your training contribution

### Expected Result:
- List of contributions
- Each showing:
  - "Training Contribution"
  - Date/time
  - Status: "completed"
  - Samples used: 5

### Verify:
- [ ] Contributions are listed
- [ ] Shows timestamp
- [ ] Shows sample count
- [ ] NO raw data displayed

---

## Test 6: Admin Dashboard (Optional)

### Prerequisites:
- Add your UID to Firebase: `/admin_users/{YOUR_UID}: true`

### Steps:
1. Go to http://localhost:5173/admin
2. View dashboard

### Expected Result:
- Pending Updates count
- Global Model Version
- Total Contributions
- Updates per day chart
- Pending updates list

### Verify:
- [ ] Can access admin page
- [ ] See statistics
- [ ] See pending updates
- [ ] Can trigger aggregation
- [ ] Can export weights

---

## Privacy Verification Checklist

### What Should NOT be in Firebase:
- [ ] ❌ Crop names
- [ ] ❌ State names
- [ ] ❌ District names
- [ ] ❌ Season names
- [ ] ❌ Area values
- [ ] ❌ Production numbers

### What SHOULD be in Firebase:
- [ ] ✅ Weight arrays (numbers)
- [ ] ✅ Metadata (counts, timestamps)
- [ ] ✅ Contribution status
- [ ] ✅ Global model version

---

## Browser Console Tests

Open DevTools (F12) and run these commands:

### Check Local Storage:
```javascript
// See all training data (local only)
JSON.parse(localStorage.getItem('training_data_YOUR_UID'))

// Count samples
JSON.parse(localStorage.getItem('training_data_YOUR_UID')).length
```

### Check TensorFlow.js:
```javascript
// Should be loaded
console.log(tf.version)
```

---

## Common Issues & Solutions

### Issue: "No training samples"
**Solution**: Add at least 5 samples in "Add Training Data" tab

### Issue: "Failed to get prediction"
**Solution**: External API might be down, mock prediction will be used

### Issue: "Permission denied" in Firebase
**Solution**: 
1. Check you're signed in
2. Update database rules in Firebase Console

### Issue: Training fails
**Solution**:
1. Check browser console for errors
2. Verify TensorFlow.js is loaded
3. Ensure at least 5 samples exist

### Issue: Can't access admin dashboard
**Solution**: Add your UID to `/admin_users` in Firebase

---

## Performance Tests

### Test Training Speed:
1. Add 10 samples
2. Time the training process
3. Should complete in < 30 seconds

### Test Prediction Speed:
1. Submit prediction form
2. Should respond in < 5 seconds (or show mock)

---

## Final Verification

Run through this complete flow:

1. ✅ Sign in with Google
2. ✅ Add 5 training samples
3. ✅ Verify data in localStorage (not Firebase)
4. ✅ Run local training
5. ✅ Verify weight updates in Firebase
6. ✅ Check contribution history
7. ✅ Make a prediction
8. ✅ See prediction result with number

If all steps pass, your federated learning system is working correctly with full privacy protection!

---

## Screenshots to Take

1. Prediction result showing number
2. Firebase Console showing global_weights
3. Firebase Console showing update_queue (deltas only)
4. Browser localStorage with training data
5. Contribution history page
6. Admin dashboard (if applicable)

---

## Report Issues

If any test fails:
1. Note which test
2. Copy error message from console
3. Check Firebase Console for data
4. Verify you're signed in
5. Check network tab for failed requests
