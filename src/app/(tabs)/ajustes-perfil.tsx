import { View, StyleSheet, ScrollView, Text, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { router } from "expo-router";
import { updateProfile } from "firebase/auth";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { auth } from "@/services/firebase";

export default function AjustesPerfil() {
  const usuario = auth.currentUser;
  const [nombre, setNombre] = useState(usuario?.displayName || "");
  const [telefono, setTelefono] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGuardar = async () => {
    if (!nombre) {
      window.alert("El nombre no puede estar vacío");
      return;
    }
    setLoading(true);
    try {
      if (usuario) {
        await updateProfile(usuario, { displayName: nombre });
      }
      window.alert("Perfil actualizado correctamente");
      router.back();
    } catch (err) {
      window.alert("No se pudo actualizar el perfil");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Editar Perfil" subtitulo="Ajustes" />
        <View style={styles.contenido}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetra}>
                {(nombre || usuario?.email || "U").charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.email}>{usuario?.email}</Text>
          </View>
          <View style={styles.formCard}>
            <Input
              label="Nombre de usuario"
              placeholder="Ej: Juan Pérez"
              value={nombre}
              onChangeText={setNombre}
            />
            <Input
              label="Teléfono (opcional)"
              placeholder="Ej: 8888-8888"
              value={telefono}
              onChangeText={setTelefono}
              keyboardType="phone-pad"
            />
            <View style={styles.botones}>
              <Button title="Guardar cambios" onPress={handleGuardar} loading={loading} />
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
  contenido: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  avatarWrap: { alignItems: "center", paddingVertical: 20, gap: 8 },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: "#2E7D32",
    justifyContent: "center", alignItems: "center",
  },
  avatarLetra: { color: "#fff", fontSize: 32, fontWeight: "bold" },
  email: { fontSize: 14, color: "#6B7280" },
  formCard: {
    backgroundColor: "#fff", borderRadius: 12,
    borderWidth: 1, borderColor: "#E0E0E0",
    padding: 20, gap: 4,
    shadowColor: "#000", shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2,
  },
  botones: { gap: 12, marginTop: 8 },
});