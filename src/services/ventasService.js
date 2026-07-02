// ventasService.js
// Maneja el registro de ventas en Firestore.
// Además de guardar la venta, descuenta automáticamente el stock
// de cada producto vendido para mantener el inventario actualizado.

import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  doc,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "./firebase";

const COLECCION = "ventas";

// Registra una venta nueva en Firestore.
// Después de guardarla, descuenta el stock de cada producto incluido en la venta.
// Usa Promise.all para hacer todas las actualizaciones de stock al mismo tiempo.
export async function registrarVenta(venta) {
  const docRef = await addDoc(collection(db, COLECCION), {
    ...venta,
    creadoEn: serverTimestamp(),
  });

  // Si la venta tiene productos, se descuenta la cantidad vendida del stock
  // increment(-p.cantidad) le resta al stock actual sin necesidad de leerlo primero
  if (venta.productos && venta.productos.length > 0) {
    const actualizaciones = venta.productos.map((p) => {
      const ref = doc(db, "productos", p.id);
      return updateDoc(ref, {
        stock: increment(-p.cantidad),
      });
    });
    await Promise.all(actualizaciones);
  }

  return docRef.id;
}

// Escucha cambios en tiempo real en la colección de ventas.
// Cada vez que se registra una venta nueva, la pantalla se actualiza sola.
// Retorna una función para dejar de escuchar cuando ya no se necesita.
export function escucharVentas(callback) {
  return onSnapshot(collection(db, COLECCION), (snapshot) => {
    const ventas = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(ventas);
  });
}