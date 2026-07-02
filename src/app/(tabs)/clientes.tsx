import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import EmptyState from "@/components/ui/EmptyState";
import FAB from "@/components/ui/FAB";
import Card from "@/components/ui/Card";
import { escucharClientes, eliminarCliente } from "@/services/clientesService";
import { escucharVentas } from "@/services/ventasService";
import { useMoneda } from "@/context/MonedaContext";

type Cliente = {
  id: string;
  nombre: string;
  telefono: string;
  email: string;
  direccion: string;
  notas?: string;
};

export default function Clientes() {
  const { convertir } = useMoneda();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [ventas, setVentas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubClientes = escucharClientes((data: Cliente[]) => {
      setClientes(data);
      setLoading(false);
    });
    const unsubVentas = escucharVentas((data: any[]) => {
      setVentas(data);
    });
    return () => {
      unsubClientes();
      unsubVentas();
    };
  }, []);

  const handleEliminar = async (id: string, nombre: string) => {
    const confirmado = window.confirm(`¿Seguro que querés eliminar a "${nombre}"?`);
    if (!confirmado) return;
    try {
      await eliminarCliente(id);
    } catch {
      window.alert("No se pudo eliminar el cliente");
    }
  };

  const handleVerDetalle = (cliente: Cliente) => {
    router.push({
      pathname: "/(tabs)/cliente-detalle" as any,
      params: {
        id: cliente.id,
        nombre: cliente.nombre,
        telefono: cliente.telefono || "",
        email: cliente.email || "",
        direccion: cliente.direccion || "",
        notas: cliente.notas || "",
      },
    });
  };

  const totalVentasClientes = ventas
    .filter((v) => v.clienteId)
    .reduce((acc, v) => acc + v.monto, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Directorio" subtitulo="Gestión de clientes" />

        <View style={styles.contenido}>
          <View style={styles.listaHeader}>
            <Text style={styles.listaTitulo}>Lista Clientes</Text>
            <Text style={styles.listaSubtitulo}>{clientes.length} registrados</Text>
          </View>

          {loading ? (
            <Text style={styles.cargando}>Cargando clientes...</Text>
          ) : clientes.length === 0 ? (
            <EmptyState
              icono="account-group"
              mensaje="No hay clientes registrados"
              submensaje="Tocá el botón + para agregar uno"
            />
          ) : (
            <View style={styles.listaContainer}>
              {clientes.map((cliente) => (
                <TouchableOpacity
                  key={cliente.id}
                  style={styles.clienteCard}
                  onPress={() => handleVerDetalle(cliente)}
                  activeOpacity={0.75}
                >
                  <View style={styles.clienteRow}>
                    <View style={styles.clienteAvatar}>
                      <Text style={styles.clienteAvatarLetra}>
                        {cliente.nombre.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.clienteInfo}>
                      <Text style={styles.clienteNombre}>{cliente.nombre}</Text>
                      {cliente.telefono ? (
                        <Text style={styles.clienteDetalle}>📞 {cliente.telefono}</Text>
                      ) : null}
                    </View>
                    <View style={styles.clienteAcciones}>
                      <TouchableOpacity
                        style={styles.btnAccion}
                        onPress={(e) => {
                          e.stopPropagation();
                          router.push({
                            pathname: "/(tabs)/clientes-form" as any,
                            params: {
                              id: cliente.id,
                              nombre: cliente.nombre,
                              telefono: cliente.telefono,
                              email: cliente.email,
                              direccion: cliente.direccion,
                              notas: cliente.notas,
                            },
                          });
                        }}
                      >
                        <MaterialCommunityIcons name="pencil" size={15} color="#CBFFC2" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnAccion}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleEliminar(cliente.id, cliente.nombre);
                        }}
                      >
                        <MaterialCommunityIcons name="trash-can" size={15} color="#FFCDD2" />
                      </TouchableOpacity>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={16} color="#FFFFFF44" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.resumenRow}>
            <Card style={styles.resumenCard}>
              <MaterialCommunityIcons name="cash" size={22} color="#2E7D32" />
              <Text style={styles.resumenValor}>{convertir(totalVentasClientes)}</Text>
              <Text style={styles.resumenLabel}>Total ventas</Text>
            </Card>
            <Card style={styles.resumenCard}>
              <MaterialCommunityIcons name="account-group" size={22} color="#2E7D32" />
              <Text style={styles.resumenValor}>{clientes.length}</Text>
              <Text style={styles.resumenLabel}>Clientes activos</Text>
            </Card>
          </View>
        </View>
      </ScrollView>

      <FAB onPress={() => router.push("/(tabs)/clientes-form" as any)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 100, gap: 16 },
  listaHeader: { gap: 2 },
  listaTitulo: { fontSize: 20, fontWeight: "bold", color: "#40493D" },
  listaSubtitulo: { fontSize: 13, color: "#9CA3AF" },
  cargando: { textAlign: "center", marginTop: 40, color: "#6B7280" },
  listaContainer: { backgroundColor: "#2E7D32", borderRadius: 12, padding: 12, gap: 8 },
  clienteCard: { backgroundColor: "#0D631B33", borderRadius: 8, padding: 10 },
  clienteRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  clienteAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#FFFFFF22",
    justifyContent: "center", alignItems: "center",
  },
  clienteAvatarLetra: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  clienteInfo: { flex: 1 },
  clienteNombre: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  clienteDetalle: { color: "#CBFFC2", fontSize: 13, marginTop: 2 },
  clienteAcciones: { flexDirection: "row", gap: 8 },
  btnAccion: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: "#FFFFFF11",
    justifyContent: "center", alignItems: "center",
  },
  resumenRow: { flexDirection: "row", gap: 14 },
  resumenCard: { flex: 1, gap: 6 },
  resumenValor: { fontSize: 20, fontWeight: "bold", color: "#1A1C1C" },
  resumenLabel: { fontSize: 12, color: "#6B7280" },
});