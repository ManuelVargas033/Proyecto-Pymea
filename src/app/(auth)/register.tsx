import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Pressable } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { registrarUsuario } from "@/services/authService";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setError("");
    if (!email || !password || !confirmPassword) { setError("Completá todos los campos"); return; }
    if (password !== confirmPassword) { setError("Las contraseñas no coinciden"); return; }
    if (password.length < 6) { setError("Mínimo 6 caracteres"); return; }
    setLoading(true);
    try {
      await registrarUsuario(email, password);
      router.replace("/(tabs)");
    } catch (err: any) {
      setError(err.code === "auth/email-already-in-use" ? "Ese correo ya está registrado" : "Error al registrar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Header verde */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.back}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="#CBFFC2" />
            </Pressable>
            <Text style={styles.logo}>Pimea</Text>
            <Text style={styles.slogan}>Creá tu cuenta y empezá a gestionar</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.formTitulo}>Registro de Usuario</Text>
            <Text style={styles.formSub}>Ingresá tus datos para comenzar</Text>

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
            <Input
              label="Confirmar contraseña"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Button title="Registrarse" onPress={handleRegister} loading={loading} />

            <Pressable onPress={() => router.push("/(auth)/login")} style={styles.loginLink}>
              <Text style={styles.loginTexto}>
                ¿Ya tenés cuenta?{" "}
                <Text style={styles.loginBold}>Iniciá sesión</Text>
              </Text>
            </Pressable>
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
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: 32,
    paddingBottom: 28,
    paddingHorizontal: 28,
    marginBottom: 24,
  },
  back: { marginBottom: 12 },
  logo: { color: "#CBFFC2", fontSize: 36, fontWeight: "bold", marginBottom: 4 },
  slogan: { color: "#A5D6A7", fontSize: 14 },
  form: {
    backgroundColor: "#FFFFFF", borderRadius: 20,
    marginHorizontal: 24, padding: 24, gap: 8,
    shadowColor: "#000", shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 3,
    marginBottom: 32,
  },
  formTitulo: { fontSize: 22, fontWeight: "bold", color: "#1A1C1C", textAlign: "center" },
  formSub: { fontSize: 13, color: "#6B7280", textAlign: "center", marginBottom: 8 },
  error: { color: "#DC2626", textAlign: "center", fontSize: 13 },
  loginLink: { alignItems: "center", marginTop: 8 },
  loginTexto: { color: "#6B7280", fontSize: 14 },
  loginBold: { color: "#2E7D32", fontWeight: "600" },
});