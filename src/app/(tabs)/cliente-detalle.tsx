import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import { escucharVentas } from "@/services/ventasService";
import { useMoneda } from "@/context/MonedaContext";

type Venta = {
  id: string;
  producto: string;
  monto: number;
  metodoPago: string;
  estado: string;
  creadoEn: any;
  clienteId?: string;
  clienteNombre?: string;
  productos?: any[];
  subtotal?: number;
  iva?: number;
};

function formatearFecha(timestamp: any) {
  if (!timestamp) return "";
  const fecha = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return fecha.toLocaleDateString("es-CR", { day: "2-digit", month: "short", year: "numeric" });
}

export default function ClienteDetalle() {
  const { convertir } = useMoneda();
  const params = useLocalSearchParams();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);

  const id = params.id as string;
  const nombre = params.nombre as string;
  const telefono = params.telefono as string;
  const email = params.email as string;
  const direccion = params.direccion as string;
  const notas = params.notas as string;

  useEffect(() => {
    const unsub = escucharVentas((todas: Venta[]) => {
      const deEsteCliente = todas.filter((v) => v.clienteId === id);
      setVentas(deEsteCliente);
      setLoading(false);
    });
    return () => unsub();
  }, [id]);

  const totalCompras = ventas.reduce((acc, v) => acc + v.monto, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Perfil de Cliente" subtitulo="Clientes" />

        <View style={styles.contenido}>

          {/* Avatar y stats */}
          <Card style={styles.perfilCard}>
            <View style={styles.perfilAvatar}>
              <Text style={styles.perfilLetra}>{nombre.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.perfilNombre}>{nombre}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValor}>{ventas.length}</Text>
                <Text style={styles.statLabel}>Compras</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValor}>{convertir(totalCompras)}</Text>
                <Text style={styles.statLabel}>Total gastado</Text>
              </View>
            </View>
          </Card>

          {/* Datos de contacto */}
          <Card>
            <Text style={styles.seccionTitulo}>Datos de Contacto</Text>
            {telefono ? (
              <View style={styles.datoFila}>
                <MaterialCommunityIcons name="phone" size={18} color="#2E7D32" />
                <Text style={styles.datoTexto}>{telefono}</Text>
              </View>
            ) : null}
            {email ? (
              <View style={styles.datoFila}>
                <MaterialCommunityIcons name="email" size={18} color="#2E7D32" />
                <Text style={styles.datoTexto}>{email}</Text>
              </View>
            ) : null}
            {direccion ? (
              <View style={styles.datoFila}>
                <MaterialCommunityIcons name="map-marker" size={18} color="#2E7D32" />
                <Text style={styles.datoTexto}>{direccion}</Text>
              </View>
            ) : null}
            {notas ? (
              <View style={styles.datoFila}>
                <MaterialCommunityIcons name="note-text" size={18} color="#2E7D32" />
                <Text style={styles.datoTexto}>{notas}</Text>
              </View>
            ) : null}
            {!telefono && !email && !direccion && !notas && (
              <Text style={styles.sinDatos}>Sin datos de contacto registrados</Text>
            )}
          </Card>

          {/* Historial de ventas */}
          <Card>
            <Text style={styles.seccionTitulo}>Historial de Compras</Text>
            {loading ? (
              <Text style={styles.cargando}>Cargando...</Text>
            ) : ventas.length === 0 ? (
              <EmptyState
                icono="shopping-outline"
                mensaje="Sin compras registradas"
                submensaje="Las ventas asignadas a este cliente aparecerán aquí"
              />
            ) : (
              ventas.map((venta) => (
                <TouchableOpacity
                  key={venta.id}
                  style={styles.ventaFila}
                  onPress={() => router.push({
                    pathname: "/(tabs)/venta-detalle" as any,
                    params: {
                      productos: JSON.stringify(venta.productos || []),
                      producto: venta.producto,
                      monto: String(venta.monto),
                      subtotal: String(venta.subtotal || 0),
                      iva: String(venta.iva || 0),
                      metodoPago: venta.metodoPago,
                      estado: venta.estado,
                      fecha: formatearFecha(venta.creadoEn),
                      clienteNombre: nombre,
                    },
                  })}
                  activeOpacity={0.75}
                >
                  <View style={styles.ventaIcono}>
                    <MaterialCommunityIcons name="shopping" size={18} color="#2E7D32" />
                  </View>
                  <View style={styles.ventaInfo}>
                    <Text style={styles.ventaNombre} numberOfLines={1}>{venta.producto}</Text>
                    <Text style={styles.ventaFecha}>{formatearFecha(venta.creadoEn)}</Text>
                  </View>
                  <View style={styles.ventaDerecha}>
                    <Text style={styles.ventaMonto}>{convertir(venta.monto)}</Text>
                    <View style={styles.estadoBadge}>
                      <Text style={styles.estadoTexto}>{venta.estado}</Text>
                    </View>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={16} color="#C8E6C9" />
                </TouchableOpacity>
              ))
            )}
          </Card>

          <Button
            title="Editar cliente"
            onPress={() => router.push({
              pathname: "/(tabs)/clientes-form" as any,
              params: { id, nombre, telefono, email, direccion, notas },
            })}
            variant="secondary"
          />

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  perfilCard: { alignItems: "center", gap: 12, backgroundColor: "#2E7D32" },
  perfilAvatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: "#FFFFFF22",
    justifyContent: "center", alignItems: "center",
  },
  perfilLetra: { color: "#FFFFFF", fontSize: 32, fontWeight: "bold" },
  perfilNombre: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold" },
  statsRow: { flexDirection: "row", gap: 24, alignItems: "center" },
  statItem: { alignItems: "center", gap: 2 },
  statValor: { color: "#CBFFC2", fontSize: 18, fontWeight: "bold" },
  statLabel: { color: "#A5D6A7", fontSize: 12 },
  statDivider: { width: 1, height: 32, backgroundColor: "#FFFFFF33" },
  seccionTitulo: { fontSize: 16, fontWeight: "bold", color: "#1A1C1C", marginBottom: 12 },
  datoFila: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  datoTexto: { fontSize: 14, color: "#40493D", flex: 1 },
  sinDatos: { fontSize: 13, color: "#9CA3AF", textAlign: "center", paddingVertical: 8 },
  cargando: { textAlign: "center", color: "#6B7280", paddingVertical: 12 },
  ventaFila: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  ventaIcono: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#E8F5E9", justifyContent: "center", alignItems: "center" },
  ventaInfo: { flex: 1 },
  ventaNombre: { fontSize: 14, fontWeight: "600", color: "#1A1C1C" },
  ventaFecha: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  ventaDerecha: { alignItems: "flex-end", gap: 4 },
  ventaMonto: { fontSize: 14, fontWeight: "bold", color: "#0D631B" },
  estadoBadge: { backgroundColor: "#0D631B1A", borderRadius: 999, paddingVertical: 2, paddingHorizontal: 6 },
  estadoTexto: { fontSize: 11, fontWeight: "bold", color: "#0D631B" },
});