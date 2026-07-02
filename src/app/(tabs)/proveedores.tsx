import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import EmptyState from "@/components/ui/EmptyState";
import FAB from "@/components/ui/FAB";
import { escucharProveedores, eliminarProveedor } from "@/services/proveedoresService";

type Proveedor = {
  id: string;
  nombre: string;
  telefono: string;
  email: string;
  categorias: string[];
  notas?: string;
};

export default function Proveedores() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const unsub = escucharProveedores((data: Proveedor[]) => {
      setProveedores(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleEliminar = async (id: string, nombre: string) => {
    const confirmado = window.confirm(`¿Seguro que querés eliminar a "${nombre}"?`);
    if (!confirmado) return;
    try {
      await eliminarProveedor(id);
    } catch (err) {
      window.alert("No se pudo eliminar el proveedor");
    }
  };

  const proveedoresFiltrados = proveedores.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.categorias?.some((c) => c.toLowerCase().includes(busqueda.toLowerCase()))
  );

  const categoriasUnicas = [...new Set(proveedores.flatMap((p) => p.categorias || []))].length;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader titulo="Proveedores" />

        <View style={styles.contenido}>

          {/* Panel verde */}
          <View style={styles.panel}>
            <Text style={styles.panelTitulo}>Panel de Abastecimiento</Text>
            <Text style={styles.panelSub}>Gestioná tus relaciones comerciales y catálogos activos.</Text>
            <View style={styles.panelRow}>
              <View style={styles.panelStat}>
                <Text style={styles.panelStatLabel}>TOTAL{"\n"}PROVEEDORES</Text>
                <Text style={styles.panelStatValor}>{proveedores.length} Activos</Text>
              </View>
              <View style={styles.panelStat}>
                <Text style={styles.panelStatLabel}>CATEGORÍAS{"\n"}CUBIERTAS</Text>
                <Text style={styles.panelStatValor}>{categoriasUnicas}</Text>
              </View>
            </View>
          </View>

          {/* Búsqueda */}
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por nombre o categoría..."
              placeholderTextColor="#6B7280"
              value={busqueda}
              onChangeText={setBusqueda}
            />
          </View>

          {/* Lista */}
          {loading ? (
            <Text style={styles.cargando}>Cargando proveedores...</Text>
          ) : proveedoresFiltrados.length === 0 ? (
            <EmptyState
              icono="truck-delivery"
              mensaje="No hay proveedores registrados"
              submensaje="Tocá el botón + para agregar uno"
            />
          ) : (
            proveedoresFiltrados.map((prov) => (
              <View key={prov.id} style={styles.card}>
                <View style={styles.cardIcono}>
                  <MaterialCommunityIcons name="truck-delivery" size={26} color="#E65100" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardNombre}>{prov.nombre}</Text>
                  {prov.categorias?.length > 0 && (
                    <View style={styles.tagsRow}>
                      {prov.categorias.map((cat) => (
                        <View key={cat} style={styles.tag}>
                          <Text style={styles.tagTexto}>{cat}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {prov.email ? <Text style={styles.cardEmail}>{prov.email}</Text> : null}
                </View>
                <View style={styles.acciones}>
                  <TouchableOpacity
                    style={styles.btnEditar}
                    onPress={() => router.push({
                      pathname: "/(tabs)/proveedores-form" as any,
                      params: {
                        id: prov.id,
                        nombre: prov.nombre,
                        telefono: prov.telefono,
                        email: prov.email,
                        categorias: JSON.stringify(prov.categorias || []),
                        notas: prov.notas,
                      },
                    })}
                  >
                    <MaterialCommunityIcons name="pencil" size={16} color="#1565C0" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.btnEliminar}
                    onPress={() => handleEliminar(prov.id, prov.nombre)}
                  >
                    <MaterialCommunityIcons name="trash-can" size={16} color="#C62828" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <FAB onPress={() => router.push("/(tabs)/proveedores-form" as any)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 100, gap: 12 },
  panel: { backgroundColor: "#2E7D32", borderRadius: 12, padding: 20, gap: 8 },
  panelTitulo: { color: "#CBFFC2", fontSize: 20, fontWeight: "bold" },
  panelSub: { color: "#CBFFC2", fontSize: 13, marginBottom: 4 },
  panelRow: { flexDirection: "row", gap: 12 },
  panelStat: {
    flex: 1, backgroundColor: "#CBFFC21A",
    borderRadius: 8, padding: 14, gap: 4,
  },
  panelStatLabel: { color: "#CBFFC2", fontSize: 11 },
  panelStatValor: { color: "#CBFFC2", fontSize: 18, fontWeight: "bold" },
  searchBox: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFFFFF", borderRadius: 12,
    borderWidth: 1, borderColor: "#BFCABA",
    paddingVertical: 12, paddingHorizontal: 14, gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, color: "#1A1C1C" },
  cargando: { textAlign: "center", marginTop: 40, color: "#6B7280" },
  card: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFFFFF", borderRadius: 12,
    borderWidth: 1, borderColor: "#E0E0E0", padding: 14,
    shadowColor: "#000", shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 1,
  },
  cardIcono: {
    width: 52, height: 52, borderRadius: 12,
    backgroundColor: "#FFF3E0",
    justifyContent: "center", alignItems: "center", marginRight: 14,
  },
  cardInfo: { flex: 1, gap: 4 },
  cardNombre: { fontSize: 15, fontWeight: "700", color: "#1A1C1C" },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  tag: {
    backgroundColor: "#FFF3E0", borderRadius: 6,
    paddingVertical: 2, paddingHorizontal: 8,
  },
  tagTexto: { fontSize: 11, color: "#E65100", fontWeight: "600" },
  cardEmail: { fontSize: 12, color: "#9CA3AF" },
  acciones: { gap: 8 },
  btnEditar: { backgroundColor: "#E3F2FD", borderRadius: 8, padding: 6 },
  btnEliminar: { backgroundColor: "#FFEBEE", borderRadius: 8, padding: 6 },
});