import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useMoneda } from "@/context/MonedaContext";

const MONEDAS = [
  { codigo: "CRC", simbolo: "₡", nombre: "Colón Costarricense", bandera: "🇨🇷" },
  { codigo: "USD", simbolo: "$", nombre: "Dólar Estadounidense", bandera: "🇺🇸" },
  { codigo: "EUR", simbolo: "€", nombre: "Euro", bandera: "🇪🇺" },
];

export default function AjustesMoneda() {
  const { moneda, setMoneda, tipoCambio } = useMoneda();
  const [seleccionada, setSeleccionada] = useState(moneda);
  const [loading, setLoading] = useState(false);

  const handleGuardar = async () => {
    setLoading(true);
    await setMoneda(seleccionada as any);
    setLoading(false);
    window.alert("Moneda actualizada");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Moneda" subtitulo="Ajustes" />

        <View style={styles.contenido}>


          <Text style={styles.seccionTitulo}>Seleccioná tu moneda</Text>

          {MONEDAS.map((m) => {
            const activa = seleccionada === m.codigo;
            return (
              <TouchableOpacity
                key={m.codigo}
                style={[styles.monedaCard, activa && styles.monedaCardActiva]}
                onPress={() => setSeleccionada(m.codigo as any)}
                activeOpacity={0.75}
              >
                <Text style={styles.bandera}>{m.bandera}</Text>
                <View style={styles.monedaInfo}>
                  <Text style={styles.monedaCodigo}>{m.codigo} ({m.simbolo})</Text>
                  <Text style={styles.monedaNombre}>{m.nombre}</Text>
                </View>
                <View style={[styles.radio, activa && styles.radioActivo]}>
                  {activa && <View style={styles.radioPunto} />}
                </View>
              </TouchableOpacity>
            );
          })}

          <Button title="Guardar cambios" onPress={handleGuardar} loading={loading} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  infoRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  infoTexto: { flex: 1, fontSize: 13, color: "#40493D", lineHeight: 20 },
  seccionTitulo: { fontSize: 13, fontWeight: "600", color: "#9CA3AF", marginLeft: 4 },
  monedaCard: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: "#fff", borderRadius: 12,
    borderWidth: 1, borderColor: "#E0E0E0", padding: 16,
    shadowColor: "#000", shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 1,
  },
  monedaCardActiva: { borderColor: "#2E7D32", borderWidth: 2, backgroundColor: "#F1F8F1" },
  bandera: { fontSize: 28 },
  monedaInfo: { flex: 1 },
  monedaCodigo: { fontSize: 16, fontWeight: "700", color: "#1A1C1C" },
  monedaNombre: { fontSize: 13, color: "#6B7280" },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: "#BFCABA", justifyContent: "center", alignItems: "center" },
  radioActivo: { borderColor: "#2E7D32", backgroundColor: "#2E7D32" },
  radioPunto: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#fff" },
});