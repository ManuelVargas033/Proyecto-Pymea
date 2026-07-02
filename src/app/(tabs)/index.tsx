import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getDocs, collection } from "firebase/firestore";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { auth, db } from "@/services/firebase";
import { useMoneda } from "@/context/MonedaContext";

type Stats = {
  ventas: number;
  clientes: number;
  inventario: number;
  proveedores: number;
  ventasHoy: number;
};

const modulos = [
  { label: "Ventas", key: "ventas", ruta: "/(tabs)/ventas", icon: "cash-register", color: "#E3F2FD", iconColor: "#1565C0", acento: "#1565C0" },
  { label: "Proveedores", key: "proveedores", ruta: "/(tabs)/proveedores", icon: "truck-delivery", color: "#FFF3E0", iconColor: "#E65100", acento: "#E65100" },
  { label: "Inventario", key: "inventario", ruta: "/(tabs)/inventario", icon: "package-variant-closed", color: "#E8F5E9", iconColor: "#2E7D32", acento: "#2E7D32" },
  { label: "Clientes", key: "clientes", ruta: "/(tabs)/clientes", icon: "account-group", color: "#F3E5F5", iconColor: "#6A1B9A", acento: "#6A1B9A" },
  { label: "Reportes", key: "reportes", ruta: "/(tabs)/reportes", icon: "chart-bar", color: "#FCE4EC", iconColor: "#AD1457", acento: "#AD1457" },
  { label: "Ajustes", key: null, ruta: "/(tabs)/ajustes", icon: "cog-outline", color: "#ECEFF1", iconColor: "#37474F", acento: "#37474F" },
];

function getFecha() {
  return new Date().toLocaleDateString("es-CR", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

export default function Dashboard() {
  const { convertir } = useMoneda();
  const usuario = auth.currentUser;
  const nombre = usuario?.displayName || usuario?.email?.split("@")[0] || "Usuario";

  const [stats, setStats] = useState<Stats>({
    ventas: 0, clientes: 0, inventario: 0, proveedores: 0, ventasHoy: 0,
  });

  const cargarStats = async () => {
    try {
      const [productos, ventas, clientes, proveedores] = await Promise.all([
        getDocs(collection(db, "productos")),
        getDocs(collection(db, "ventas")),
        getDocs(collection(db, "clientes")),
        getDocs(collection(db, "proveedores")),
      ]);

      const hoy = new Date().toDateString();
      const ventasHoy = ventas.docs
        .map((d) => d.data())
        .filter((v) => {
          if (!v.creadoEn) return false;
          const fecha = v.creadoEn.toDate ? v.creadoEn.toDate() : new Date(v.creadoEn);
          return fecha.toDateString() === hoy;
        })
        .reduce((acc, v) => acc + (v.monto || 0), 0);

      setStats({
        inventario: productos.size,
        ventas: ventas.size,
        clientes: clientes.size,
        proveedores: proveedores.size,
        ventasHoy,
      });
    } catch (err) {
      console.log("Error:", err);
    }
  };

  useFocusEffect(useCallback(() => { cargarStats(); }, []));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          titulo={`Bienvenido, ${nombre}, muchos exitos en tu dia `}
          subtitulo={getFecha()}
        />

        <View style={styles.contenido}>
          {/* Tarjetas resumen */}
          <View style={styles.resumenRow}>
            <View style={[styles.resumenCard, { backgroundColor: "#E8F5E9" }]}>
              <MaterialCommunityIcons name="trending-up" size={22} color="#2E7D32" />
              <Text style={styles.resumenLabel}>Ventas hoy</Text>
              <Text style={[styles.resumenValor, { color: "#2E7D32" }]}>
                {convertir(stats.ventasHoy)}
              </Text>
            </View>
            <View style={[styles.resumenCard, { backgroundColor: "#E3F2FD" }]}>
              <MaterialCommunityIcons name="account-plus" size={22} color="#1565C0" />
              <Text style={styles.resumenLabel}>Clientes</Text>
              <Text style={[styles.resumenValor, { color: "#1565C0" }]}>
                {stats.clientes}
              </Text>
            </View>
          </View>

          <Text style={styles.seccionTitulo}>Módulos</Text>

          {/* Grid módulos */}
          <View style={styles.grid}>
            {modulos.map((mod) => (
              <TouchableOpacity
                key={mod.label}
                style={[styles.moduloCard, { backgroundColor: mod.color }]}
                onPress={() => router.push(mod.ruta as any)}
                activeOpacity={0.75}
              >
                <View style={[styles.iconCircle, { backgroundColor: mod.iconColor + "22" }]}>
                  <MaterialCommunityIcons name={mod.icon as any} size={26} color={mod.iconColor} />
                </View>
                <Text style={[styles.moduloValor, { color: mod.acento }]}>
                  {mod.key ? stats[mod.key as keyof Stats] : "—"}
                </Text>
                <Text style={styles.moduloLabel}>{mod.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 40 },
  resumenRow: { flexDirection: "row", gap: 14, marginBottom: 24 },
  resumenCard: {
    flex: 1, borderRadius: 14, padding: 16, gap: 6,
    shadowColor: "#000", shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2,
  },
  resumenLabel: { color: "#5D5F5F", fontSize: 12 },
  resumenValor: { fontSize: 20, fontWeight: "bold" },
  seccionTitulo: { fontSize: 16, fontWeight: "700", color: "#1A1C1C", marginBottom: 14 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  moduloCard: {
    width: "47%", borderRadius: 16, padding: 18,
    shadowColor: "#000", shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2,
  },
  iconCircle: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: "center", alignItems: "center", marginBottom: 12,
  },
  moduloValor: { fontSize: 20, fontWeight: "bold", marginBottom: 2 },
  moduloLabel: { color: "#1A1C1C", fontSize: 14, fontWeight: "600" },
});