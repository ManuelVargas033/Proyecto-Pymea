// Card.tsx
// Contenedor blanco con bordes redondeados y sombra suave.
// Es el bloque base para agrupar información en toda la app.
// Acepta cualquier prop de un View normal, incluido "style" para personalizar
// el tamaño, color o espaciado según la pantalla donde se use.

import { View, StyleSheet, ViewProps } from "react-native";

export default function Card({ style, children, ...props }: ViewProps) {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
});