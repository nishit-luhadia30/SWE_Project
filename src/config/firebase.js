import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// Using environment variables for better security
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyC0LtDldjVnT2dUNVsZpr3Ph8Mt2Vil91U",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "federated-crop-prediction.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://federated-crop-prediction-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "federated-crop-prediction",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "federated-crop-prediction.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "795062928138",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:795062928138:web:a29424c103db562aafb0f3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const database = getDatabase(app);
export default app;
