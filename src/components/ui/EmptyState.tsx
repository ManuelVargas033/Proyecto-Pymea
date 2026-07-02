// EmptyState.tsx
// Mensaje que aparece cuando una lista no tiene datos todavía.
// Se usa en Inventario, Ventas, Clientes, Proveedores y Reportes.
// Muestra un ícono grande, un mensaje principal y uno secundario opcional.

import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type EmptyStateProps = {
  icono: string;
  mensaje: string;
  submensaje?: string; // texto de ayuda debajo del mensaje principal
};

export default function EmptyState({ icono, mensaje, submensaje }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name={icono as any} size={64} color="#C8E6C9" />
      <Text style={styles.mensaje}>{mensaje}</Text>
      {submensaje && <Text style={styles.submensaje}>{submensaje}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", marginTop: 60, gap: 10 },
  mensaje: { fontSize: 16, fontWeight: "600", color: "#5D5F5F" },
  submensaje: { fontSize: 13, color: "#9CA3AF" },
});