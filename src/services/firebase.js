// firebase.js
// Punto de entrada a Firebase. Aquí se configura la conexión con el proyecto
// y se exportan los servicios que usa el resto de la app.

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Las credenciales se leen desde variables de entorno (.env)
// para no exponer datos sensibles en el código fuente ni en GitHub.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

// db: se usa para guardar y leer datos (productos, ventas, clientes, etc.)
export const db = getFirestore(app);

// auth: se usa para registrar usuarios, iniciar sesión y cerrar sesión
export const auth = getAuth(app);