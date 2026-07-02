// clientesService.js
// Maneja todas las operaciones de clientes en Firestore.
// Cada función se encarga de una sola cosa para mantener el código limpio.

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

const COLECCION = "clientes";

// Agrega un cliente nuevo a Firestore.
// Le añade automáticamente la fecha de creación.
export async function agregarCliente(cliente) {
  const docRef = await addDoc(collection(db, COLECCION), {
    ...cliente,
    creadoEn: serverTimestamp(),
  });
  return docRef.id;
}

// Actualiza los datos de un cliente existente.
// Solo cambia los campos que se le pasen en "datos".
export async function actualizarCliente(id, datos) {
  const ref = doc(db, COLECCION, id);
  await updateDoc(ref, datos);
}

// Elimina un cliente de Firestore usando su ID.
export async function eliminarCliente(id) {
  const ref = doc(db, COLECCION, id);
  await deleteDoc(ref);
}

// Escucha cambios en tiempo real en la colección de clientes.
// Cada vez que se agrega, edita o elimina un cliente, llama al callback con la lista actualizada.
// Retorna una función para dejar de escuchar cuando ya no se necesita.
export function escucharClientes(callback) {
  return onSnapshot(collection(db, COLECCION), (snapshot) => {
    const clientes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(clientes);
  });
}