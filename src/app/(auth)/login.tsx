import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { iniciarSesion } from "@/services/authService";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    if (!email || !password) { setError("Completá todos los campos"); return; }
    setLoading(true);
    try {
      await iniciarSesion(email, password);
      router.replace("/(tabs)");
    } catch {
      setError("Correo o contraseña incorrectos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          <View style={styles.header}>
            <Text style={styles.logo}>Pimea</Text>
            <Text style={styles.slogan}>Administrá tu negocio desde donde estés</Text>
          </View>

          <View style={styles.iconWrap}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="store" size={60} color="#2E7D32" />
            </View>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitulo}>Iniciar Sesión</Text>

            <Input
              label="Correo electrónico"
              placeholder="correo@ejemplo.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Input
              label="Contraseña"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Button title="Iniciar sesión" onPress={handleLogin} loading={loading} />

            <View style={styles.footer}>
              <Text style={styles.footerTexto}>
                ¿No tenés cuenta?{" "}
                <Text style={styles.footerLink} onPress={() => router.push("/(auth)/register")}>
                  Registrate
                </Text>
              </Text>
              <Text
                style={styles.footerLink}
                onPress={() => router.push("/(auth)/forgot-password" as any)}
              >
                ¿Olvidaste tu contraseña?
              </Text>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  scroll: { flexGrow: 1 },
  header: {
    backgroundColor: "#2E7D32",
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    paddingTop: 40, paddingBottom: 32, paddingHorizontal: 28,
    marginBottom: 8,
  },
  logo: { color: "#CBFFC2", fontSize: 42, fontWeight: "bold", marginBottom: 6 },
  slogan: { color: "#A5D6A7", fontSize: 14 },
  iconWrap: { alignItems: "center", marginVertical: 24 },
  iconCircle: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: "#E8F5E9",
    justifyContent: "center", alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 4,
  },
  form: {
    backgroundColor: "#FFFFFF", borderRadius: 20,
    marginHorizontal: 24, padding: 24, gap: 8,
    shadowColor: "#000", shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 3,
    marginBottom: 32,
  },
  formTitulo: { fontSize: 22, fontWeight: "bold", color: "#1A1C1C", marginBottom: 8, textAlign: "center" },
  error: { color: "#DC2626", textAlign: "center", fontSize: 13 },
  footer: { alignItems: "center", gap: 8, marginTop: 4 },
  footerTexto: { color: "#6B7280", fontSize: 14 },
  footerLink: { color: "#2E7D32", fontSize: 14, fontWeight: "600" },
});