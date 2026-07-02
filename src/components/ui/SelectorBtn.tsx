// SelectorBtn.tsx
// Botón reutilizable para seleccionar opciones dentro de un grupo.
// Se usa por ejemplo en el método de pago (Efectivo, Tarjeta, SINPE)
// y en las categorías de proveedores.
// Cuando está activo cambia a verde para indicar que está seleccionado.

import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type SelectorBtnProps = {
  label: string;      // texto que muestra el botón
  icono?: string;     // nombre del ícono (opcional)
  activo?: boolean;   // si está seleccionado o no
  onPress: () => void;
};

export default function SelectorBtn({ label, icono, activo = false, onPress }: SelectorBtnProps) {
  return (
    <TouchableOpacity
      style={[styles.btn, activo && styles.btnActivo]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* El ícono cambia de color según si está activo o no */}
      {icono && (
        <MaterialCommunityIcons
          name={icono as any}
          size={18}
          color={activo ? "#2E7D32" : "#6B7280"}
        />
      )}
      <Text style={[styles.texto, activo && styles.textoActivo]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, borderRadius: 10, borderWidth: 1, borderColor: "#E0E0E0",
    paddingVertical: 12, backgroundColor: "#FAFAFA",
  },
  // Cuando está activo el fondo y el borde cambian a verde
  btnActivo: { borderColor: "#2E7D32", backgroundColor: "#CBFFC2" },
  texto: { fontSize: 13, color: "#6B7280", fontWeight: "500" },
  textoActivo: { color: "#2E7D32", fontWeight: "600" },
});