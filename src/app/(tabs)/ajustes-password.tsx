import { View, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { router } from "expo-router";
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { auth } from "@/services/firebase";

export default function AjustesPassword() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const handleGuardar = async () => {
    const e: any = {};
    if (!actual) e.actual = "Ingresá tu contraseña actual";
    if (!nueva || nueva.length < 6) e.nueva = "Mínimo 6 caracteres";
    if (nueva !== confirmar) e.confirmar = "Las contraseñas no coinciden";
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setLoading(true);
    try {
      const usuario = auth.currentUser;
      if (!usuario?.email) return;
      const credencial = EmailAuthProvider.credential(usuario.email, actual);
      await reauthenticateWithCredential(usuario, credencial);
      await updatePassword(usuario, nueva);
      window.alert("Contraseña actualizada correctamente");
      router.back();
    } catch (err: any) {
      if (err.code === "auth/wrong-password") {
        setErrors({ actual: "Contraseña actual incorrecta" });
      } else {
        window.alert("No se pudo actualizar la contraseña");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Cambiar Contraseña" subtitulo="Ajustes" />
        <View style={styles.contenido}>
          <View style={styles.formCard}>
            <Input
              label="Contraseña actual"
              placeholder="••••••••"
              value={actual}
              onChangeText={setActual}
              secureTextEntry
              error={errors.actual}
            />
            <Input
              label="Nueva contraseña"
              placeholder="••••••••"
              value={nueva}
              onChangeText={setNueva}
              secureTextEntry
              error={errors.nueva}
            />
            <Input
              label="Confirmar nueva contraseña"
              placeholder="••••••••"
              value={confirmar}
              onChangeText={setConfirmar}
              secureTextEntry
              error={errors.confirmar}
            />
            <View style={styles.botones}>
              <Button title="Actualizar contraseña" onPress={handleGuardar} loading={loading} />
              <Button title="Cancelar" onPress={() => router.back()} variant="secondary" />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40 },
  formCard: {
    backgroundColor: "#fff", borderRadius: 12,
    borderWidth: 1, borderColor: "#E0E0E0",
    padding: 20, gap: 4,
    shadowColor: "#000", shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2,
  },
  botones: { gap: 12, marginTop: 8 },
});