// FAB.tsx
// Botón circular verde que flota en la esquina inferior derecha de la pantalla.
// Se usa en Inventario, Ventas, Clientes y Proveedores para abrir el formulario
// de agregar un nuevo registro. Por defecto muestra un "+" pero el ícono se puede cambiar.

import { TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type FABProps = {
  onPress: () => void;
  icono?: string; // por defecto es "plus"
};

export default function FAB({ onPress, icono = "plus" }: FABProps) {
  return (
    <TouchableOpacity style={styles.fab} onPress={onPress}>
      <MaterialCommunityIcons name={icono as any} size={28} color="#fff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#2E7D32",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
});