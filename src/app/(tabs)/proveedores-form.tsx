import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { agregarProveedor, actualizarProveedor } from "@/services/proveedoresService";
import { obtenerProductos } from "@/services/inventarioService";

export default function ProveedoresForm() {
  const params = useLocalSearchParams();
  const esEdicion = !!params.id;

  const [nombre, setNombre] = useState(params.nombre as string || "");
  const [email, setEmail] = useState(params.email as string || "");
  const [telefono, setTelefono] = useState(params.telefono as string || "");
  const [notas, setNotas] = useState(params.notas as string || "");
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState<string[]>(
    params.categorias ? JSON.parse(params.categorias as string) : []
  );
  const [categoriasDisponibles, setCategoriasDisponibles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    obtenerProductos().then((productos) => {
      const cats = [...new Set(productos.map((p: any) => p.categoria).filter(Boolean))];
      setCategoriasDisponibles(cats as string[]);
    });
  }, []);

  const toggleCategoria = (cat: string) => {
    setCategoriasSeleccionadas((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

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
      const datos = { nombre, categorias: categoriasSeleccionadas, email, telefono, notas };
      if (esEdicion) {
        await actualizarProveedor(params.id as string, datos);
      } else {
        await agregarProveedor(datos);
      }
      router.back();
    } catch (err) {
      window.alert("No se pudo guardar el proveedor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          titulo={esEdicion ? "Editar Proveedor" : "Agregar Proveedor"}
          subtitulo="Proveedores"
        />

        <View style={styles.banner}>
          <MaterialCommunityIcons name="truck-delivery" size={48} color="#CBFFC2" />
          <Text style={styles.bannerSub}>Registro de Nuevo Socio</Text>
          <Text style={styles.bannerTitulo}>Datos de Alianza</Text>
        </View>

        <View style={styles.contenido}>
          <View style={styles.formCard}>

            <Input
              label="Nombre del Proveedor"
              placeholder="Ej: Distribuidora Central S.A."
              value={nombre}
              onChangeText={setNombre}
              error={errors.nombre}
            />

            {/* Categorías desde Firestore */}
            <Text style={styles.label}>Categorías que suministra</Text>
            {categoriasDisponibles.length === 0 ? (
              <Text style={styles.sinCategorias}>
                Aún no hay categorías de productos registradas
              </Text>
            ) : (
              <View style={styles.categoriasGrid}>
                {categoriasDisponibles.map((cat) => {
                  const activa = categoriasSeleccionadas.includes(cat);
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.categoriaBtn, activa && styles.categoriaBtnActivo]}
                      onPress={() => toggleCategoria(cat)}
                    >
                      <MaterialCommunityIcons
                        name={activa ? "check-circle" : "circle-outline"}
                        size={16}
                        color={activa ? "#2E7D32" : "#9CA3AF"}
                      />
                      <Text style={[styles.categoriaBtnTexto, activa && styles.categoriaBtnTextoActivo]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {categoriasSeleccionadas.length > 0 && (
              <View style={styles.seleccionadasRow}>
                {categoriasSeleccionadas.map((cat) => (
                  <View key={cat} style={styles.tag}>
                    <Text style={styles.tagTexto}>{cat}</Text>
                    <TouchableOpacity onPress={() => toggleCategoria(cat)}>
                      <MaterialCommunityIcons name="close" size={12} color="#E65100" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <Input
              label="Correo Electrónico"
              placeholder="proveedor@empresa.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Input
              label="Teléfono"
              placeholder="+506 2222-2222"
              value={telefono}
              onChangeText={setTelefono}
              keyboardType="phone-pad"
            />

            <Input
              label="Notas Adicionales"
              placeholder="Tiempos de entrega, acuerdos de pago, etc."
              value={notas}
              onChangeText={setNotas}
              multiline
            />

            <View style={styles.botones}>
              <Button
                title={esEdicion ? "Guardar cambios" : "Guardar Proveedor"}
                onPress={handleGuardar}
                loading={loading}
              />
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
  banner: {
    backgroundColor: "#2E7D32", alignItems: "center",
    paddingVertical: 20, marginHorizontal: 20,
    borderRadius: 12, marginBottom: 16, gap: 4,
  },
  bannerSub: { color: "#CBFFC2", fontSize: 13 },
  bannerTitulo: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40 },
  formCard: {
    backgroundColor: "#fff", borderRadius: 12,
    borderWidth: 1, borderColor: "#E0E0E0",
    padding: 20, gap: 4,
    shadowColor: "#000", shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2,
  },
  label: { fontSize: 14, fontWeight: "500", color: "#40493D", marginBottom: 8, marginTop: 4 },
  sinCategorias: { fontSize: 13, color: "#9CA3AF", marginBottom: 12 },
  categoriasGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  categoriaBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 10, borderWidth: 1, borderColor: "#BFCABA",
    paddingVertical: 8, paddingHorizontal: 12,
    backgroundColor: "#F9F9F9",
  },
  categoriaBtnActivo: { backgroundColor: "#2E7D321A", borderColor: "#0D631B" },
  categoriaBtnTexto: { fontSize: 13, color: "#6B7280" },
  categoriaBtnTextoActivo: { color: "#1A1C1C", fontWeight: "600" },
  seleccionadasRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 },
  tag: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "#FFF3E0", borderRadius: 6,
    paddingVertical: 3, paddingHorizontal: 8,
  },
  tagTexto: { fontSize: 12, color: "#E65100", fontWeight: "600" },
  botones: { gap: 12, marginTop: 8 },
});