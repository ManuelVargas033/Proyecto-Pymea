// ResumenFila.tsx
// Fila de dos columnas para mostrar un concepto y su valor.
// Se usa en los resúmenes de ventas (subtotal, IVA, total).
// Cuando se le pasa "destacado", la fila se ve más grande y verde,
// ideal para resaltar el total final.

import { View, Text, StyleSheet } from "react-native";

type ResumenFilaProps = {
  label: string;
  valor: string;
  destacado?: boolean; // si es true, se ve más grande y con línea arriba
};

export default function ResumenFila({ label, valor, destacado = false }: ResumenFilaProps) {
  return (
    <View style={[styles.fila, destacado && styles.filaDestacada]}>
      <Text style={[styles.label, destacado && styles.labelDestacado]}>{label}</Text>
      <Text style={[styles.valor, destacado && styles.valorDestacado]}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6 },
  filaDestacada: { borderTopWidth: 1, borderTopColor: "#E8F5E9", paddingTop: 12, marginTop: 4 },
  label: { fontSize: 14, color: "#5D5F5F" },
  labelDestacado: { fontSize: 18, fontWeight: "bold", color: "#0D631B" },
  valor: { fontSize: 15, fontWeight: "600", color: "#1A1C1C" },
  valorDestacado: { fontSize: 22, fontWeight: "bold", color: "#0D631B" },
});