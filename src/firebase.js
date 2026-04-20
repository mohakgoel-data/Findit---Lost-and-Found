// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDoYEAD3AaI4waMwEOFsZuj5eDgxcJcIRo",
  authDomain: "findit-92e8d.firebaseapp.com",
  projectId: "findit-92e8d",
  storageBucket: "findit-92e8d.firebasestorage.app",
  messagingSenderId: "313250112555",
  appId: "1:313250112555:web:f6f803a6c4850d25ccf66e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);