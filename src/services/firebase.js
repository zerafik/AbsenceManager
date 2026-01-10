import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

// 🔑 Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDeLYvFrI6dbAnU-HaAXPbuufldBDK1c84",
  authDomain: "absencemanager-78b3d.firebaseapp.com",
  projectId: "absencemanager-78b3d",
  storageBucket: "absencemanager-78b3d.firebasestorage.app",
  messagingSenderId: "426727592692",
  appId: "1:426727592692:web:4f170092bc01169c7f44a1"
};

// 🔥 Initialisation
const app = initializeApp(firebaseConfig);

// 🔐 Authentification avec persistance AsyncStorage
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// 🗃️ Firestore
export const db = getFirestore(app);

export default app;
