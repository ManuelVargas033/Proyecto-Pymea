import { Pressable, Text, StyleSheet, ActivityIndicator } from "react-native";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
};

export default function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        variant === "primary" && styles.primary,
        variant === "secondary" && styles.secondary,
        variant === "danger" && styles.danger,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={[styles.text, variant === "secondary" && styles.textSecondary]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: "#2E7D32" },
  secondary: { backgroundColor: "#F5F5F5", borderWidth: 1, borderColor: "#E0E0E0" },
  danger: { backgroundColor: "#DC2626" },
  disabled: { opacity: 0.5 },
  text: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  textSecondary: { color: "#6B7280" },
});