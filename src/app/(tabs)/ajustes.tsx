import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { auth } from "@/services/firebase";
import { cerrarSesion } from "@/services/authService";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Ajustes() {
  const usuario = auth.currentUser;
  const nombre = usuario?.email?.split("@")[0] ?? "Usuario";
  const [modoNocturno, setModoNocturno] = useState(false);
  const [moneda, setMoneda] = useState("CRC");

  useEffect(() => {
    AsyncStorage.getItem("moneda").then((val) => { if (val) setMoneda(val); });
    AsyncStorage.getItem("modoNocturno").then((val) => { if (val) setModoNocturno(val === "true"); });
  }, []);

  const toggleModoNocturno = async (val: boolean) => {
    setModoNocturno(val);
    await AsyncStorage.setItem("modoNocturno", String(val));
  };

  const handleCerrarSesion = async () => {
    const confirmado = window.confirm("¿Seguro que querés cerrar sesión?");
    if (!confirmado) return;
    await cerrarSesion();
    router.replace("/(auth)/login");
  };

  const opciones = [
    {
      icono: "account-circle",
      titulo: "Perfil",
      subtitulo: nombre,
      color: "#E3F2FD",
      iconColor: "#1565C0",
      onPress: () => router.push("/(tabs)/ajustes-perfil" as any),
    },
    {
      icono: "lock-reset",
      titulo: "Cambiar contraseña",
      subtitulo: "Actualizá tu contraseña",
      color: "#F3E5F5",
      iconColor: "#6A1B9A",
      onPress: () => router.push("/(tabs)/ajustes-password" as any),
    },
    {
      icono: "cash",
      titulo: "Moneda",
      subtitulo: moneda === "CRC" ? "Colón Costarricense (₡)" : "Dólar estadounidense ($)",
      color: "#E8F5E9",
      iconColor: "#2E7D32",
      onPress: () => router.push("/(tabs)/ajustes-moneda" as any),
    },
    {
      icono: "translate",
      titulo: "Idioma",
      subtitulo: "Español (Latinoamérica)",
      color: "#FFF3E0",
      iconColor: "#E65100",
      onPress: () => {},
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Ajustes" />

        <View style={styles.contenido}>

          {/* Perfil card */}
          <View style={styles.perfilCard}>
            <View style={styles.perfilAvatar}>
              <Text style={styles.perfilAvatarLetra}>
                {nombre.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.perfilNombre}>{nombre}</Text>
              <Text style={styles.perfilRol}>Administrador de Tienda</Text>
            </View>
          </View>

          {/* Opciones */}
          <Text style={styles.seccionTitulo}>Configuración</Text>
          {opciones.map((op) => (
            <TouchableOpacity
              key={op.titulo}
              style={styles.opcionCard}
              onPress={op.onPress}
              activeOpacity={0.75}
            >
              <View style={[styles.opcionIcono, { backgroundColor: op.color }]}>
                <MaterialCommunityIcons name={op.icono as any} size={22} color={op.iconColor} />
              </View>
              <View style={styles.opcionInfo}>
                <Text style={styles.opcionTitulo}>{op.titulo}</Text>
                <Text style={styles.opcionSub}>{op.subtitulo}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#C8C8C8" />
            </TouchableOpacity>
          ))}

          {/* Modo nocturno con switch */}
          <View style={styles.opcionCard}>
            <View style={[styles.opcionIcono, { backgroundColor: "#ECEFF1" }]}>
              <MaterialCommunityIcons name="weather-night" size={22} color="#37474F" />
            </View>
            <View style={styles.opcionInfo}>
              <Text style={styles.opcionTitulo}>Modo Nocturno</Text>
              <Text style={styles.opcionSub}>{modoNocturno ? "Activado" : "Desactivado"}</Text>
            </View>
            <Switch
              value={modoNocturno}
              onValueChange={toggleModoNocturno}
              trackColor={{ false: "#E0E0E0", true: "#A5D6A7" }}
              thumbColor={modoNocturno ? "#2E7D32" : "#9CA3AF"}
            />
          </View>

          {/* Cerrar sesión */}
          <Text style={styles.seccionTitulo}>Cuenta</Text>
          <TouchableOpacity style={styles.cerrarSesionCard} onPress={handleCerrarSesion}>
            <View style={[styles.opcionIcono, { backgroundColor: "#FFEBEE" }]}>
              <MaterialCommunityIcons name="logout" size={22} color="#C62828" />
            </View>
            <View style={styles.opcionInfo}>
              <Text style={[styles.opcionTitulo, { color: "#C62828" }]}>Cerrar Sesión</Text>
              <Text style={styles.opcionSub}>Finalizar sesión actual</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.version}>Pimea v1.0.0 — IF7102 Multimedios</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40, gap: 10 },
  perfilCard: {
    flexDirection: "row", alignItems: "center", gap: 16,
    backgroundColor: "#2E7D32", borderRadius: 16,
    padding: 20, marginBottom: 8,
  },
  perfilAvatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: "#FFFFFF22",
    justifyContent: "center", alignItems: "center",
  },
  perfilAvatarLetra: { color: "#FFFFFF", fontSize: 26, fontWeight: "bold" },
  perfilNombre: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  perfilRol: { color: "#CBFFC2", fontSize: 13 },
  seccionTitulo: { fontSize: 13, fontWeight: "600", color: "#9CA3AF", marginTop: 8, marginLeft: 4 },
  opcionCard: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: "#FFFFFF", borderRadius: 12,
    padding: 14, borderWidth: 1, borderColor: "#F0F0F0",
    shadowColor: "#000", shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 1,
  },
  cerrarSesionCard: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: "#FFFFFF", borderRadius: 12,
    padding: 14, borderWidth: 1, borderColor: "#FFEBEE",
    shadowColor: "#000", shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 1,
  },
  opcionIcono: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  opcionInfo: { flex: 1 },
  opcionTitulo: { fontSize: 15, fontWeight: "600", color: "#1A1C1C" },
  opcionSub: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  version: { textAlign: "center", fontSize: 12, color: "#C8C8C8", marginTop: 16 },
});