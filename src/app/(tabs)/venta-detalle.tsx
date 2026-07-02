import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ResumenFila from "@/components/ui/ResumenFila";
import { useMoneda } from "@/context/MonedaContext";

export default function VentaDetalle() {
  const { convertir } = useMoneda();
  const params = useLocalSearchParams();

  const productos = params.productos ? JSON.parse(params.productos as string) : [];
  const monto = parseFloat(params.monto as string) || 0;
  const subtotal = parseFloat(params.subtotal as string) || 0;
  const iva = parseFloat(params.iva as string) || 0;
  const metodoPago = params.metodoPago as string || "";
  const estado = params.estado as string || "";
  const fecha = params.fecha as string || "";
  const clienteNombre = params.clienteNombre as string || null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Detalle de Venta" subtitulo="Ventas" />

        <View style={styles.contenido}>

          {/* Estado */}
          <Card>
            <View style={styles.estadoRow}>
              <MaterialCommunityIcons name="check-circle" size={28} color="#2E7D32" />
              <View>
                <Text style={styles.estadoTexto}>{estado}</Text>
                <Text style={styles.fechaTexto}>{fecha}</Text>
              </View>
            </View>
          </Card>

          {/* Cliente */}
          {clienteNombre && (
            <Card>
              <Text style={styles.seccionTitulo}>Cliente</Text>
              <View style={styles.clienteRow}>
                <View style={styles.clienteAvatar}>
                  <Text style={styles.clienteLetra}>{clienteNombre.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={styles.clienteNombre}>{clienteNombre}</Text>
              </View>
            </Card>
          )}

          {/* Productos */}
          <Card>
            <Text style={styles.seccionTitulo}>Productos</Text>
            {productos.length > 0 ? (
              productos.map((p: any, i: number) => (
                <View key={i} style={styles.productoFila}>
                  <View style={styles.productoIcono}>
                    <MaterialCommunityIcons name="package-variant-closed" size={20} color="#2E7D32" />
                  </View>
                  <View style={styles.productoInfo}>
                    <Text style={styles.productoNombre}>{p.nombre}</Text>
                    <Text style={styles.productoCantidad}>x{p.cantidad}</Text>
                  </View>
                  <Text style={styles.productoPrecio}>
                    {convertir(p.precio * p.cantidad)}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.sinProductos}>{params.producto as string}</Text>
            )}
          </Card>

          {/* Método de pago */}
          <Card>
            <Text style={styles.seccionTitulo}>Método de Pago</Text>
            <View style={styles.metodoRow}>
              <MaterialCommunityIcons
                name={metodoPago === "Efectivo" ? "cash" : metodoPago === "Tarjeta" ? "credit-card" : "cellphone"}
                size={22}
                color="#2E7D32"
              />
              <Text style={styles.metodoTexto}>{metodoPago}</Text>
            </View>
          </Card>

          {/* Resumen */}
          <Card>
            <Text style={styles.seccionTitulo}>Resumen</Text>
            {clienteNombre && <ResumenFila label="Cliente" valor={clienteNombre} />}
            <ResumenFila label="Subtotal" valor={convertir(subtotal)} />
            <ResumenFila label="IVA (13%)" valor={convertir(iva)} />
            <ResumenFila label="Total" valor={convertir(monto)} destacado />
          </Card>

          <Button title="Volver" onPress={() => router.back()} variant="secondary" />

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  estadoRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  estadoTexto: { fontSize: 16, fontWeight: "bold", color: "#0D631B" },
  fechaTexto: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  seccionTitulo: { fontSize: 17, fontWeight: "bold", color: "#1A1C1C", marginBottom: 14 },
  clienteRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  clienteAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#2E7D32", justifyContent: "center", alignItems: "center",
  },
  clienteLetra: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  clienteNombre: { fontSize: 15, fontWeight: "600", color: "#1A1C1C" },
  productoFila: {
    flexDirection: "row", alignItems: "center", gap: 12,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
  },
  productoIcono: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#E8F5E9", justifyContent: "center", alignItems: "center",
  },
  productoInfo: { flex: 1 },
  productoNombre: { fontSize: 14, fontWeight: "600", color: "#1A1C1C" },
  productoCantidad: { fontSize: 13, color: "#6B7280" },
  productoPrecio: { fontSize: 14, fontWeight: "bold", color: "#0D631B" },
  sinProductos: { fontSize: 14, color: "#6B7280" },
  metodoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  metodoTexto: { fontSize: 15, fontWeight: "600", color: "#1A1C1C" },
});