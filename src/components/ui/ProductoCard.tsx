// ProductoCard.tsx
// Tarjeta que muestra la info de un producto en el inventario.
// Tiene botones para editar y eliminar directamente desde la lista.
// Si se le pasa "precioFormateado", lo muestra convertido a la moneda
// que el usuario tenga seleccionada en Ajustes.

import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type ProductoCardProps = {
  nombre: string;
  stock: number;
  precio: number;
  categoria?: string;
  precioFormateado?: string; // precio ya convertido a la moneda activa
  onEditar: () => void;
  onEliminar: () => void;
};

export default function ProductoCard({
  nombre,
  stock,
  precio,
  categoria,
  precioFormateado,
  onEditar,
  onEliminar,
}: ProductoCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.icono}>
        <MaterialCommunityIcons name="package-variant-closed" size={26} color="#2E7D32" />
      </View>
      <View style={styles.info}>
        <Text style={styles.nombre}>{nombre}</Text>
        <Text style={styles.stock}>Stock: {stock} unidades</Text>
        {categoria && <Text style={styles.categoria}>{categoria}</Text>}
      </View>
      <View style={styles.acciones}>
        {/* Si viene precio formateado lo usa, si no muestra colones por defecto */}
        <Text style={styles.precio}>
          {precioFormateado ?? `₡${precio.toLocaleString("es-CR")}`}
        </Text>
        <View style={styles.botones}>
          <TouchableOpacity style={styles.btnEditar} onPress={onEditar}>
            <MaterialCommunityIcons name="pencil" size={16} color="#1565C0" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnEliminar} onPress={onEliminar}>
            <MaterialCommunityIcons name="trash-can" size={16} color="#C62828" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8F5E9",
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  icono: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  info: { flex: 1 },
  nombre: { fontSize: 15, fontWeight: "600", color: "#1A1C1C", marginBottom: 3 },
  stock: { fontSize: 13, color: "#6B7280" },
  categoria: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  acciones: { alignItems: "flex-end", gap: 6 },
  precio: { fontSize: 15, fontWeight: "bold", color: "#0D631B" },
  botones: { flexDirection: "row", gap: 8 },
  btnEditar: { backgroundColor: "#E3F2FD", borderRadius: 8, padding: 6 },
  btnEliminar: { backgroundColor: "#FFEBEE", borderRadius: 8, padding: 6 },
});