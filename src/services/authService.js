import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";

/**
 * authService.js
 * Maneja todo lo relacionado con el inicio y cierre de sesión de usuarios.
 * Usa Firebase Authentication como sistema de autenticación.
 */

/**
 * Crea una cuenta nueva con correo y contraseña.
 * @param {string} email - Correo del usuario
 * @param {string} password - Contraseña del usuario
 * @returns El usuario creado por Firebase
 */
export async function registrarUsuario(email, password) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

/**
 * Inicia sesión con correo y contraseña.
 * @param {string} email - Correo del usuario
 * @param {string} password - Contraseña del usuario
 * @returns El usuario autenticado por Firebase
 */
export async function iniciarSesion(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

/**
 * Cierra la sesión del usuario activo.
 * Después de llamar esta función, el usuario vuelve a la pantalla de login.
 */
export async function cerrarSesion() {
  await signOut(auth);
}