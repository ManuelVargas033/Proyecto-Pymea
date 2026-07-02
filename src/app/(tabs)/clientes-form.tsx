import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { agregarCliente, actualizarCliente } from "@/services/clientesService";

export default function ClientesForm() {
  const params = useLocalSearchParams();
  const esEdicion = !!params.id;

  const [nombre, setNombre] = useState(params.nombre as string || "");
  const [telefono, setTelefono] = useState(params.telefono as string || "");
  const [email, setEmail] = useState(params.email as string || "");
  const [notas, setNotas] = useState(params.notas as string || "");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const validar = () => {
    const e: any = {};
    if (!nombre) e.nombre = "El nombre es requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGuardar = async () => {
    if (!validar()) return;
    setLoading(true);
    try {
      const datos = { nombre, telefono, email, notas };
      if (esEdicion) {
        await actualizarCliente(params.id as string, datos);
      } else {
        await agregarCliente(datos);
      }
      router.back();
    } catch (err) {
      window.alert("No se pudo guardar el cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          titulo={esEdicion ? "Editar Cliente" : "Agregar Cliente"}
          subtitulo="Clientes"
        />

        {/* Banner info */}
        <View style={styles.banner}>
          <View style={styles.bannerTexto}>
            <Text style={styles.bannerTitulo}>Nuevo Registro</Text>
            <Text style={styles.bannerSub}>Complete la información para{"\n"}fidelizar al cliente.</Text>
          </View>
          <MaterialCommunityIcons name="account-plus" size={40} color="#CBFFC2" />
        </View>

        <View style={styles.contenido}>
          <View style={styles.formCard}>
            <Input
              label="Nombre Completo"
              placeholder="Ej: Juan Pérez"
              value={nombre}
              onChangeText={setNombre}
              error={errors.nombre}
            />
            <Input
              label="Teléfono"
              placeholder="Ej: 8888-8888"
              value={telefono}
              onChangeText={setTelefono}
              keyboardType="phone-pad"
            />
            <Input
              label="Correo Electrónico"
              placeholder="Ej: juan@correo.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Notas (Opcional)"
              placeholder="Información adicional del cliente"
              value={notas}
              onChangeText={setNotas}
              multiline
            />
            <View style={styles.botones}>
              <Button
                title={esEdicion ? "Guardar cambios" : "Guardar Cliente"}
                onPress={handleGuardar}
                loading={loading}
              />
              <Button
                title="Cancelar"
                onPress={() => router.back()}
                variant="secondary"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  banner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#2E7D32",
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  bannerTexto: { flex: 1 },
  bannerTitulo: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  bannerSub: { color: "#CBFFC2", fontSize: 13 },
  contenido: { paddingHorizontal: 20, paddingBottom: 40 },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    padding: 20,
    gap: 4,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  botones: { gap: 12, marginTop: 8 },
});