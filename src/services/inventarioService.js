// inventarioService.js
// Maneja todas las operaciones de productos en Firestore.
// es el módulo central del que dependen ventas y reportes.

import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";

const COLECCION = "productos";

// Agrega un producto nuevo al inventario.
// Le añade automáticamente la fecha de creación.
export async function agregarProducto(producto) {
  const docRef = await addDoc(collection(db, COLECCION), {
    ...producto,
    creadoEn: serverTimestamp(),
  });
  return docRef.id;
}

// Trae todos los productos del inventario de una sola vez.
// Se usa en el formulario de ventas para mostrar la lista de productos disponibles.
export async function obtenerProductos() {
  const snapshot = await getDocs(collection(db, COLECCION));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// Actualiza los datos de un producto existente.
// Solo modifica los campos que se le pasen en "datos".
export async function actualizarProducto(id, datos) {
  const ref = doc(db, COLECCION, id);
  await updateDoc(ref, datos);
}

// Elimina un producto del inventario usando su ID.
export async function eliminarProducto(id) {
  const ref = doc(db, COLECCION, id);
  await deleteDoc(ref);
}

// Escucha cambios en tiempo real en el inventario.
// Cuando se agrega, edita o elimina un producto, la pantalla se actualiza sola
// sin necesidad de recargar. Retorna una función para dejar de escuchar.
export function escucharProductos(callback) {
  return onSnapshot(collection(db, COLECCION), (snapshot) => {
    const productos = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(productos);
  });
}