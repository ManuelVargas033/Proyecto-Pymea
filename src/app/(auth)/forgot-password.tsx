import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Pressable } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/services/firebase";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState("");

  const handleEnviar = async () => {
    setError("");
    if (!email) { setError("Ingresá tu correo electrónico"); return; }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setEnviado(true);
    } catch (err: any) {
      if (err.code === "auth/user-not-found") {
        setError("No existe una cuenta con ese correo");
      } else {
        setError("Error al enviar el correo");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.back}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="#CBFFC2" />
            </Pressable>
            <Text style={styles.logo}>Pimea</Text>
            <Text style={styles.slogan}>Recuperá el acceso a tu cuenta</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.iconWrap}>
              <MaterialCommunityIcons name="lock-reset" size={52} color="#2E7D32" />
            </View>

            <Text style={styles.titulo}>Recuperar Contraseña</Text>
            <Text style={styles.sub}>
              Ingresá tu correo y te enviaremos un enlace para restablecer tu contraseña.
            </Text>

            {!enviado ? (
              <>
                <Input
                  label="Correo electrónico"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Button title="Enviar enlace" onPress={handleEnviar} loading={loading} />
              </>
            ) : (
              <View style={styles.exitoWrap}>
                <MaterialCommunityIcons name="check-circle" size={48} color="#2E7D32" />
                <Text style={styles.exitoTitulo}>¡Correo enviado!</Text>
                <Text style={styles.exitoSub}>
                  Revisá tu bandeja de entrada en {email} y seguí las instrucciones.
                </Text>
                <Button title="Volver al login" onPress={() => router.replace("/(auth)/login")} />
              </View>
            )}

            {!enviado && (
              <Pressable onPress={() => router.back()} style={styles.volverLink}>
                <Text style={styles.volverTexto}>Volver al inicio de sesión</Text>
              </Pressable>
            )}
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
    paddingTop: 32, paddingBottom: 28, paddingHorizontal: 28,
    marginBottom: 24,
  },
  back: { marginBottom: 12 },
  logo: { color: "#CBFFC2", fontSize: 36, fontWeight: "bold", marginBottom: 4 },
  slogan: { color: "#A5D6A7", fontSize: 14 },
  form: {
    backgroundColor: "#FFFFFF", borderRadius: 20,
    marginHorizontal: 24, padding: 24, gap: 12,
    shadowColor: "#000", shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 3,
  },
  iconWrap: { alignItems: "center", marginBottom: 4 },
  titulo: { fontSize: 22, fontWeight: "bold", color: "#1A1C1C", textAlign: "center" },
  sub: { fontSize: 13, color: "#6B7280", textAlign: "center", lineHeight: 20 },
  error: { color: "#DC2626", textAlign: "center", fontSize: 13 },
  exitoWrap: { alignItems: "center", gap: 12, paddingVertical: 8 },
  exitoTitulo: { fontSize: 20, fontWeight: "bold", color: "#2E7D32" },
  exitoSub: { fontSize: 14, color: "#6B7280", textAlign: "center", lineHeight: 20 },
  volverLink: { alignItems: "center" },
  volverTexto: { color: "#2E7D32", fontSize: 14, fontWeight: "600" },
});