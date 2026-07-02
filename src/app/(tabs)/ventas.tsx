import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import EmptyState from "@/components/ui/EmptyState";
import FAB from "@/components/ui/FAB";
import Card from "@/components/ui/Card";
import { escucharVentas } from "@/services/ventasService";
import { useMoneda } from "@/context/MonedaContext";

type Venta = {
  id: string;
  producto: string;
  productos?: any[];
  monto: number;
  subtotal?: number;
  iva?: number;
  metodoPago: string;
  estado: string;
  creadoEn: any;
  clienteNombre?: string;
};

function formatearHora(timestamp: any) {
  if (!timestamp) return "";
  const fecha = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return fecha.toLocaleTimeString("es-CR", { hour: "2-digit", minute: "2-digit" });
}

function formatearFecha(timestamp: any) {
  if (!timestamp) return "";
  const fecha = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);
  if (fecha.toDateString() === hoy.toDateString()) return `Hoy, ${formatearHora(timestamp)}`;
  if (fecha.toDateString() === ayer.toDateString()) return `Ayer, ${formatearHora(timestamp)}`;
  return fecha.toLocaleDateString("es-CR");
}

export default function Ventas() {
  const { convertir } = useMoneda();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = escucharVentas((data: Venta[]) => {
      setVentas(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const totalHoy = ventas
    .filter((v) => {
      if (!v.creadoEn) return false;
      const fecha = v.creadoEn.toDate ? v.creadoEn.toDate() : new Date(v.creadoEn);
      return fecha.toDateString() === new Date().toDateString();
    })
    .reduce((acc, v) => acc + v.monto, 0);

  const handleVerDetalle = (venta: Venta) => {
    router.push({
      pathname: "/(tabs)/venta-detalle" as any,
      params: {
        productos: JSON.stringify(venta.productos || []),
        producto: venta.producto,
        monto: String(venta.monto),
        subtotal: String(venta.subtotal || 0),
        iva: String(venta.iva || 0),
        metodoPago: venta.metodoPago,
        estado: venta.estado,
        fecha: venta.creadoEn ? formatearFecha(venta.creadoEn) : "",
        clienteNombre: venta.clienteNombre || "",
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          titulo="Registro de Ventas"
          subtitulo="Administrá tus transacciones en tiempo real"
          stats={[{ label: "Total Hoy", valor: convertir(totalHoy) }]}
        />

        <View style={styles.contenido}>
          {loading ? (
            <Text style={styles.cargando}>Cargando ventas...</Text>
          ) : ventas.length === 0 ? (
            <EmptyState
              icono="cash-register"
              mensaje="No hay ventas registradas"
              submensaje="Tocá el botón + para registrar una venta"
            />
          ) : (
            ventas.map((venta) => (
              <TouchableOpacity
                key={venta.id}
                onPress={() => handleVerDetalle(venta)}
                activeOpacity={0.75}
              >
                <Card style={styles.ventaCard}>
                  <View style={styles.ventaIcono}>
                    <MaterialCommunityIcons name="shopping" size={22} color="#2E7D32" />
                  </View>
                  <View style={styles.ventaInfo}>
                    <Text style={styles.ventaNombre} numberOfLines={1}>{venta.producto}</Text>
                    {venta.clienteNombre && (
                      <View style={styles.clienteRow}>
                        <MaterialCommunityIcons name="account" size={12} color="#6A1B9A" />
                        <Text style={styles.clienteTexto}>{venta.clienteNombre}</Text>
                      </View>
                    )}
                    <View style={styles.ventaMeta}>
                      <MaterialCommunityIcons name="clock-outline" size={13} color="#40493D" />
                      <Text style={styles.ventaHora}>{formatearFecha(venta.creadoEn)}</Text>
                    </View>
                  </View>
                  <View style={styles.ventaDerecha}>
                    <Text style={styles.ventaMonto}>+{convertir(venta.monto)}</Text>
                    <View style={styles.ventaBottom}>
                      <View style={styles.metodoPago}>
                        <MaterialCommunityIcons
                          name={venta.metodoPago === "Efectivo" ? "cash" : venta.metodoPago === "SINPE" ? "cellphone" : "credit-card"}
                          size={13}
                          color="#40493D"
                        />
                        <Text style={styles.metodoTexto}>{venta.metodoPago}</Text>
                      </View>
                      <View style={styles.estadoBadge}>
                        <Text style={styles.estadoTexto}>{venta.estado}</Text>
                      </View>
                    </View>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={18} color="#C8E6C9" style={{ marginLeft: 4 }} />
                </Card>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      <FAB onPress={() => router.push("/(tabs)/ventas-form" as any)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 100 },
  cargando: { textAlign: "center", marginTop: 40, color: "#6B7280" },
  ventaCard: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  ventaIcono: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#E8F5E9",
    justifyContent: "center", alignItems: "center", marginRight: 12,
  },
  ventaInfo: { flex: 1 },
  ventaNombre: { fontSize: 15, fontWeight: "600", color: "#1A1C1C", marginBottom: 3 },
  clienteRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 3 },
  clienteTexto: { fontSize: 12, color: "#6A1B9A", fontWeight: "500" },
  ventaMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  ventaHora: { fontSize: 13, color: "#40493D" },
  ventaDerecha: { alignItems: "flex-end", gap: 6 },
  ventaMonto: { fontSize: 15, fontWeight: "bold", color: "#0D631B" },
  ventaBottom: { flexDirection: "row", alignItems: "center", gap: 8 },
  metodoPago: { flexDirection: "row", alignItems: "center", gap: 3 },
  metodoTexto: { fontSize: 12, color: "#40493D" },
  estadoBadge: { backgroundColor: "#0D631B1A", borderRadius: 999, paddingVertical: 2, paddingHorizontal: 8 },
  estadoTexto: { fontSize: 12, fontWeight: "bold", color: "#0D631B" },
});