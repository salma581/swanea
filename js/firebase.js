// firebase.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyANcZZdf_7L6BY6TRUDeH935EOIBrElWjg",
  authDomain: "swanea-58a46.firebaseapp.com",
  projectId: "swanea-58a46",
  storageBucket: "swanea-58a46.firebasestorage.app",
  messagingSenderId: "702431396374",
  appId: "1:702431396374:web:ae5fb3e855b26c31196b37"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

export { db, auth };
