import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Yahan apne Firebase Console wale codes paste karein
const firebaseConfig = {
  apiKey: "AIzaSyAGs069yLkx8KIZGCN6uHpp0l18IDXUqS4",
  authDomain: "downbook.firebaseapp.com",
  projectId: "downbook",
  storageBucket: "downbook.firebasestorage.app",
  messagingSenderId: "338125950552",
  appId: "1:338125950552:web:ff96ea0ee24a712e4dc42d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getDatabase(app);

export { auth, googleProvider , db };