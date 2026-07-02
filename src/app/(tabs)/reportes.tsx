import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getDocs, collection } from "firebase/firestore";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ResumenFila from "@/components/ui/ResumenFila";
import { db } from "@/services/firebase";
import { useMoneda } from "@/context/MonedaContext";

type Venta = {
  id: string;
  monto: number;
  producto: string;
  productos?: any[];
  creadoEn: any;
};

const FILTROS = ["Hoy", "Semana", "Mes"];
const COLORES = ["#0D631B", "#A3F69C", "#2E7D32", "#CBFFC2", "#40493D"];

function getMesActual() {
  return new Date().toLocaleDateString("es-CR", { month: "long", year: "numeric" });
}

export default function Reportes() {
  const { convertir, tipoCambio, tituloAPI } = useMoneda();
  const [filtro, setFiltro] = useState("Mes");
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { cargarVentas(); }, [filtro]);

  const cargarVentas = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "ventas"));
      const todas = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Venta[];
      const ahora = new Date();
      const filtradas = todas.filter((v) => {
        if (!v.creadoEn) return false;
        const fecha = v.creadoEn.toDate ? v.creadoEn.toDate() : new Date(v.creadoEn);
        if (filtro === "Hoy") return fecha.toDateString() === ahora.toDateString();
        if (filtro === "Semana") {
          const hace7 = new Date(); hace7.setDate(ahora.getDate() - 7);
          return fecha >= hace7;
        }
        const hace30 = new Date(); hace30.setDate(ahora.getDate() - 30);
        return fecha >= hace30;
      });
      setVentas(filtradas);
    } catch (err) {
      console.log("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalVentas = ventas.reduce((acc, v) => acc + v.monto, 0);

  const ventasPorCategoria = ventas.reduce((acc, venta) => {
    if (venta.productos && venta.productos.length > 0) {
      venta.productos.forEach((p: any) => {
        const cat = p.nombre || "Otro";
        acc[cat] = (acc[cat] || 0) + p.precio * p.cantidad;
      });
    } else {
      const cat = venta.producto || "Otro";
      acc[cat] = (acc[cat] || 0) + venta.monto;
    }
    return acc;
  }, {} as Record<string, number>);

  const categorias = Object.entries(ventasPorCategoria).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topProducto = categorias[0]?.[0] ?? "—";

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Reporte Mensual" />

        <View style={styles.contenido}>

          {/* Filtros */}
          <View style={styles.filtroHeader}>
            <View>
              <Text style={styles.mesTitulo}>{getMesActual()}</Text>
              <Text style={styles.mesSub}>Resumen de rendimiento</Text>
            </View>
            <View style={styles.filtros}>
              {FILTROS.map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filtroBtn, filtro === f && styles.filtroBtnActivo]}
                  onPress={() => setFiltro(f)}
                >
                  <Text style={[styles.filtroTexto, filtro === f && styles.filtroTextoActivo]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>VENTAS TOTALES</Text>
              {loading ? (
                <ActivityIndicator size="small" color="#0D631B" />
              ) : (
                <Text style={styles.statValor}>{convertir(totalVentas)}</Text>
              )}
            </Card>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>TOP PRODUCTO</Text>
              {loading ? (
                <ActivityIndicator size="small" color="#0D631B" />
              ) : (
                <Text style={styles.statValor} numberOfLines={2}>{topProducto}</Text>
              )}
            </Card>
          </View>

          {/* Tipo de cambio */}
          <Card>
            <View style={styles.bccrHeader}>
              <MaterialCommunityIcons name="bank" size={20} color="#2E7D32" />
              <Text style={styles.bccrTitulo}>{tituloAPI}</Text>
            </View>
            {!tipoCambio ? (
              <ActivityIndicator size="small" color="#2E7D32" style={{ marginTop: 8 }} />
            ) : (
              <View style={styles.bccrRow}>
                <View style={styles.bccrItem}>
                  <Text style={styles.bccrLabel}>Compra</Text>
                  <Text style={styles.bccrValor}>₡{tipoCambio.compra}</Text>
                </View>
                <View style={styles.bccrDivider} />
                <View style={styles.bccrItem}>
                  <Text style={styles.bccrLabel}>Venta</Text>
                  <Text style={styles.bccrValor}>₡{tipoCambio.venta}</Text>
                </View>
                <View style={styles.bccrDivider} />
                <View style={styles.bccrItem}>
                  <Text style={styles.bccrLabel}>EUR/USD</Text>
                  <Text style={styles.bccrValor}>{tipoCambio.eurPorDolar}</Text>
                </View>
                <View style={styles.bccrDivider} />
                <View style={styles.bccrItem}>
                  <Text style={styles.bccrLabel}>Fecha</Text>
                  <Text style={styles.bccrFecha}>{tipoCambio.fecha}</Text>
                </View>
              </View>
            )}
          </Card>

          {/* Ventas por producto */}
          <Card>
            <Text style={styles.seccionTitulo}>Ventas por Producto</Text>
            {loading ? (
              <ActivityIndicator size="small" color="#0D631B" style={{ marginTop: 12 }} />
            ) : categorias.length === 0 ? (
              <EmptyState
                icono="chart-bar"
                mensaje="Sin ventas en este período"
                submensaje="Cambiá el filtro o registrá nuevas ventas"
              />
            ) : (
              categorias.map(([cat, monto], i) => {
                const pct = totalVentas > 0 ? (monto / totalVentas) * 100 : 0;
                return (
                  <View key={cat} style={styles.categoriaFila}>
                    <View style={styles.categoriaInfo}>
                      <Text style={styles.categoriaNombre} numberOfLines={1}>{cat}</Text>
                      <Text style={styles.categoriaMonto}>{convertir(monto)}</Text>
                    </View>
                    <View style={styles.barraFondo}>
                      <View style={[styles.barraRelleno, { width: `${pct}%`, backgroundColor: COLORES[i % COLORES.length] }]} />
                    </View>
                    <Text style={styles.categoriaPct}>{pct.toFixed(0)}%</Text>
                  </View>
                );
              })
            )}
          </Card>

          {/* Resumen */}
          <Card>
            <Text style={styles.seccionTitulo}>Resumen del período</Text>
            <ResumenFila label="Total de transacciones" valor={String(ventas.length)} />
            <ResumenFila
              label="Promedio por venta"
              valor={ventas.length > 0 ? convertir(totalVentas / ventas.length) : convertir(0)}
            />
            <ResumenFila label="Total convertido" valor={convertir(totalVentas)} destacado />
          </Card>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  filtroHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  mesTitulo: { fontSize: 20, fontWeight: "bold", color: "#1A1C1C", textTransform: "capitalize" },
  mesSub: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  filtros: { flexDirection: "row", gap: 6 },
  filtroBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: "#E0E0E0", backgroundColor: "#FFFFFF" },
  filtroBtnActivo: { backgroundColor: "#2E7D32", borderColor: "#2E7D32" },
  filtroTexto: { fontSize: 13, color: "#6B7280" },
  filtroTextoActivo: { color: "#FFFFFF", fontWeight: "600" },
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: { flex: 1, gap: 6 },
  statLabel: { fontSize: 11, color: "#6B7280", fontWeight: "600" },
  statValor: { fontSize: 18, fontWeight: "bold", color: "#0D631B" },
  bccrHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  bccrTitulo: { fontSize: 14, fontWeight: "600", color: "#1A1C1C" },
  bccrRow: { flexDirection: "row", justifyContent: "space-around" },
  bccrItem: { alignItems: "center", gap: 4 },
  bccrLabel: { fontSize: 11, color: "#6B7280" },
  bccrValor: { fontSize: 16, fontWeight: "bold", color: "#0D631B" },
  bccrFecha: { fontSize: 12, color: "#6B7280" },
  bccrDivider: { width: 1, backgroundColor: "#E8F5E9" },
  seccionTitulo: { fontSize: 16, fontWeight: "bold", color: "#1A1C1C", marginBottom: 14 },
  categoriaFila: { marginBottom: 14 },
  categoriaInfo: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  categoriaNombre: { fontSize: 14, color: "#1A1C1C", flex: 1 },
  categoriaMonto: { fontSize: 14, fontWeight: "600", color: "#0D631B" },
  barraFondo: { height: 10, backgroundColor: "#EEEEEE", borderRadius: 999, overflow: "hidden" },
  barraRelleno: { height: 10, borderRadius: 999 },
  categoriaPct: { fontSize: 11, color: "#6B7280", marginTop: 3, textAlign: "right" },
});