import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import ResumenFila from "@/components/ui/ResumenFila";
import SelectorBtn from "@/components/ui/SelectorBtn";
import { obtenerProductos } from "@/services/inventarioService";
import { registrarVenta } from "@/services/ventasService";
import { escucharClientes } from "@/services/clientesService";

type Producto = { id: string; nombre: string; precio: number; stock: number; categoria?: string };
type ItemCarrito = Producto & { cantidad: number };
type Cliente = { id: string; nombre: string; telefono?: string; email?: string };

const METODOS_PAGO = [
  { label: "Efectivo", icono: "cash" },
  { label: "Tarjeta", icono: "credit-card" },
  { label: "SINPE", icono: "cellphone" },
];

export default function VentasForm() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [metodoPago, setMetodoPago] = useState("Efectivo");
  const [modalProductos, setModalProductos] = useState(false);
  const [modalClientes, setModalClientes] = useState(false);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    obtenerProductos().then((data) => setProductos(data as Producto[]));
    const unsub = escucharClientes((data: Cliente[]) => setClientes(data));
    return () => unsub();
  }, []);

  const agregarAlCarrito = (producto: Producto) => {
    setCarrito((prev) => {
      const existe = prev.find((p) => p.id === producto.id);
      if (existe) return prev.map((p) => p.id === producto.id ? { ...p, cantidad: p.cantidad + 1 } : p);
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (id: string, delta: number) => {
    const item = carrito.find((p) => p.id === id);
    if (!item) return;
    const nueva = item.cantidad + delta;
    if (nueva <= 0) { quitarDelCarrito(id); return; }
    setCarrito((prev) => prev.map((p) => p.id === id ? { ...p, cantidad: nueva } : p));
  };

  const quitarDelCarrito = (id: string) => setCarrito((prev) => prev.filter((p) => p.id !== id));

  const subtotal = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  const iva = subtotal * 0.13;
  const total = subtotal + iva;

  const handleRegistrar = async () => {
    if (carrito.length === 0) { window.alert("Agregá al menos un producto"); return; }
    setLoading(true);
    try {
      await registrarVenta({
        productos: carrito.map((p) => ({ id: p.id, nombre: p.nombre, cantidad: p.cantidad, precio: p.precio })),
        producto: carrito.map((p) => p.nombre).join(", "),
        subtotal, iva, monto: total, metodoPago, estado: "Completado",
        clienteId: clienteSeleccionado?.id || null,
        clienteNombre: clienteSeleccionado?.nombre || null,
      });
      router.back();
    } catch {
      window.alert("No se pudo registrar la venta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Nueva Venta" subtitulo="Ventas" />

        <View style={styles.contenido}>

          {/* Productos */}
          <Card>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitulo}>Productos</Text>
              <TouchableOpacity style={styles.btnAgregar} onPress={() => setModalProductos(true)}>
                <MaterialCommunityIcons name="plus" size={18} color="#fff" />
                <Text style={styles.btnAgregarTexto}>Agregar</Text>
              </TouchableOpacity>
            </View>
            {carrito.length === 0 ? (
              <EmptyState icono="cart-outline" mensaje="Tocá Agregar para seleccionar productos" />
            ) : (
              carrito.map((item) => (
                <View key={item.id} style={styles.carritoItem}>
                  <View style={styles.fila}>
                    <Text style={styles.itemNombre}>{item.nombre}</Text>
                    <Text style={styles.itemPrecio}>₡{item.precio.toLocaleString("es-CR")} c/u</Text>
                  </View>
                  <View style={styles.fila}>
                    <View style={styles.cantidadRow}>
                      <TouchableOpacity style={styles.cantidadBtn} onPress={() => cambiarCantidad(item.id, -1)}>
                        <MaterialCommunityIcons name="minus" size={16} color="#2E7D32" />
                      </TouchableOpacity>
                      <Text style={styles.cantidadTexto}>{item.cantidad}</Text>
                      <TouchableOpacity style={styles.cantidadBtn} onPress={() => cambiarCantidad(item.id, 1)}>
                        <MaterialCommunityIcons name="plus" size={16} color="#2E7D32" />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.fila}>
                      <Text style={styles.itemTotal}>₡{(item.precio * item.cantidad).toLocaleString("es-CR")}</Text>
                      <TouchableOpacity onPress={() => quitarDelCarrito(item.id)}>
                        <MaterialCommunityIcons name="trash-can" size={18} color="#C62828" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </Card>

          {/* Cliente opcional */}
          <Card>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitulo}>Cliente (opcional)</Text>
              {clienteSeleccionado && (
                <TouchableOpacity onPress={() => setClienteSeleccionado(null)}>
                  <MaterialCommunityIcons name="close-circle" size={20} color="#C62828" />
                </TouchableOpacity>
              )}
            </View>
            {clienteSeleccionado ? (
              <View style={styles.clienteSeleccionado}>
                <View style={styles.clienteAvatar}>
                  <Text style={styles.clienteLetra}>{clienteSeleccionado.nombre.charAt(0).toUpperCase()}</Text>
                </View>
                <View>
                  <Text style={styles.itemNombre}>{clienteSeleccionado.nombre}</Text>
                  {clienteSeleccionado.telefono ? <Text style={styles.itemPrecio}>{clienteSeleccionado.telefono}</Text> : null}
                </View>
              </View>
            ) : (
              <TouchableOpacity style={styles.btnCliente} onPress={() => setModalClientes(true)}>
                <MaterialCommunityIcons name="account-plus" size={20} color="#2E7D32" />
                <Text style={styles.btnClienteTexto}>Seleccionar cliente</Text>
              </TouchableOpacity>
            )}
          </Card>

          {/* Método de pago */}
          <Card>
            <Text style={styles.cardTitulo}>Método de Pago</Text>
            <View style={styles.metodosRow}>
              {METODOS_PAGO.map((m) => (
                <SelectorBtn
                  key={m.label}
                  label={m.label}
                  icono={m.icono}
                  activo={metodoPago === m.label}
                  onPress={() => setMetodoPago(m.label)}
                />
              ))}
            </View>
          </Card>

          {/* Resumen */}
          {carrito.length > 0 && (
            <Card>
              <Text style={styles.cardTitulo}>Resumen</Text>
              {clienteSeleccionado && (
                <ResumenFila label="Cliente" valor={clienteSeleccionado.nombre} />
              )}
              <ResumenFila label="Subtotal" valor={`₡${subtotal.toLocaleString("es-CR")}`} />
              <ResumenFila label="IVA (13%)" valor={`₡${iva.toLocaleString("es-CR")}`} />
              <ResumenFila label="Total" valor={`₡${total.toLocaleString("es-CR")}`} destacado />
              <View style={styles.botones}>
                <Button title="Registrar Venta" onPress={handleRegistrar} loading={loading} />
                <Button title="Cancelar" onPress={() => router.back()} variant="secondary" />
              </View>
            </Card>
          )}

        </View>
      </ScrollView>

      <Modal
        visible={modalProductos}
        onClose={() => setModalProductos(false)}
        titulo="Seleccionar Producto"
        items={productos}
        onSeleccionar={agregarAlCarrito}
      />
      <Modal
        visible={modalClientes}
        onClose={() => setModalClientes(false)}
        titulo="Seleccionar Cliente"
        items={clientes.map((c) => ({ ...c, precio: 0, stock: 0 }))}
        onSeleccionar={(item) => setClienteSeleccionado({ id: item.id, nombre: item.nombre, telefono: item.telefono })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 60, gap: 16 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  cardTitulo: { fontSize: 17, fontWeight: "bold", color: "#1A1C1C", marginBottom: 14 },
  btnAgregar: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#2E7D32", borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 },
  btnAgregarTexto: { color: "#fff", fontSize: 13, fontWeight: "600" },
  carritoItem: { borderBottomWidth: 1, borderBottomColor: "#F3F4F6", paddingVertical: 12, gap: 8 },
  fila: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  itemNombre: { fontSize: 14, fontWeight: "600", color: "#1A1C1C" },
  itemPrecio: { fontSize: 13, color: "#6B7280" },
  itemTotal: { fontSize: 15, fontWeight: "bold", color: "#0D631B" },
  cantidadRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  cantidadBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#E8F5E9", justifyContent: "center", alignItems: "center" },
  cantidadTexto: { fontSize: 16, fontWeight: "600", color: "#1A1C1C" },
  clienteSeleccionado: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#E8F5E9", borderRadius: 10, padding: 12 },
  clienteAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#2E7D32", justifyContent: "center", alignItems: "center" },
  clienteLetra: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  btnCliente: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 12, justifyContent: "center", borderWidth: 1, borderColor: "#E8F5E9", borderRadius: 10, borderStyle: "dashed" },
  btnClienteTexto: { color: "#2E7D32", fontSize: 14, fontWeight: "600" },
  metodosRow: { flexDirection: "row", gap: 10 },
  botones: { gap: 10, marginTop: 4 },
});