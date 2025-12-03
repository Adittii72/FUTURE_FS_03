import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDsHlKERk8kzj76ezpGdpdSv_WerCU_6kc",
  authDomain: "myspotify-e6f1a.firebaseapp.com", // ✅ make sure matches web app in Firebase
  projectId: "myspotify-e6f1a",
  storageBucket: "myspotify-e6f1a.appspot.com", // corrected: should be .appspot.com
  messagingSenderId: "494795323940",
  appId: "1:494795323940:web:9c3c72f5ec59ad9ff0b6b1",
  measurementId: "G-C0P3QS5KQ7",
};

export const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
