import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCArY3-4Dx3fG9whB2JUANt4qsl9LqL6bg",
  authDomain: "favo-shop.firebaseapp.com",
  projectId: "favo-shop",
  storageBucket: "favo-shop.firebasestorage.app",
  messagingSenderId: "140779016958",
  appId: "1:140779016958:web:39c855cbee552c4a4ecbaf",
  measurementId: "G-G7MD0DVB89"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
