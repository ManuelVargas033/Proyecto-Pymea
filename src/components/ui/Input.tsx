// Input.tsx
// Campo de texto reutilizable que se usa en todos los formularios de la app.
// Acepta las mismas props que el TextInput de React Native,
// más un label opcional arriba y un mensaje de error abajo.
// Cuando hay error, el borde se pone rojo automáticamente.

import { TextInput, View, Text, StyleSheet, TextInputProps } from "react-native";

type InputProps = TextInputProps & {
  label?: string; // texto que aparece arriba del campo
  error?: string; // mensaje que aparece abajo cuando hay un problema
};

export default function Input({ label, error, style, ...props }: InputProps) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor="#999"
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "500", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  inputError: { borderColor: "#DC2626" }, // borde rojo cuando hay error
  errorText: { color: "#DC2626", fontSize: 12, marginTop: 4 },
});