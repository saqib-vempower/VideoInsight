import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyB6ZSVJzU-bGktf4cg7mRdMQd9SEe_M_b4",
    authDomain: "studio-9503900581-c401b.firebaseapp.com",
    projectId: "studio-9503900581-c401b",
    storageBucket: "studio-9503900581-c401b.firebasestorage.app",
    messagingSenderId: "663069472966",
    appId: "1:663069472966:web:b257c490301c2606617fc7"
  };

if (!firebaseConfig.apiKey) {
  console.error("❌ Firebase config missing");
}

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

export default app;