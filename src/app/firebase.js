import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Yahan apni original Firebase details daalna (Firebase Console se copy karke)
const firebaseConfig = {
  apiKey: "AIzaSyB3g7V-aD-t0g9sNxefvqp8IvxdlSBNeLw",
  authDomain: "upsc-pre-decoder.firebaseapp.com",
  projectId: "upsc-pre-decoder",
  storageBucket: "upsc-pre-decoder.firebasestorage.app",
  messagingSenderId: "59551548520",
  appId: "1:59551548520:web:bfbc9ec36a47cbf0b527dd"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };