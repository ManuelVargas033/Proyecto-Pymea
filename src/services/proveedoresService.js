// proveedoresService.js
// Maneja todas las operaciones de proveedores en Firestore.
// Sigue el mismo patrón que clientesService e inventarioService
// para mantener consistencia en toda la app.

import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";

const COLECCION = "proveedores";

// Agrega un proveedor nuevo a Firestore.
// Guarda los datos junto con la fecha de creación automática.
export async function agregarProveedor(proveedor) {
  const docRef = await addDoc(collection(db, COLECCION), {
    ...proveedor,
    creadoEn: serverTimestamp(),
  });
  return docRef.id;
}

// Actualiza los datos de un proveedor existente.
// Solo modifica los campos que se le pasen en "datos".
export async function actualizarProveedor(id, datos) {
  const ref = doc(db, COLECCION, id);
  await updateDoc(ref, datos);
}

// Elimina un proveedor de Firestore usando su ID.
export async function eliminarProveedor(id) {
  const ref = doc(db, COLECCION, id);
  await deleteDoc(ref);
}

// Escucha cambios en tiempo real en la colección de proveedores.
// Cada vez que hay un cambio, la pantalla se actualiza sola sin recargar.
// Retorna una función para dejar de escuchar cuando ya no se necesita.
export function escucharProveedores(callback) {
  return onSnapshot(collection(db, COLECCION), (snapshot) => {
    const proveedores = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(proveedores);
  });
}