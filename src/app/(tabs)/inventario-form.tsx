import { View, Text, StyleSheet, Alert, ScrollView } from "react-native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { agregarProducto, actualizarProducto } from "@/services/inventarioService";

export default function InventarioForm() {
  const params = useLocalSearchParams();
  const esEdicion = !!params.id;

  const [nombre, setNombre] = useState(params.nombre as string || "");
  const [precio, setPrecio] = useState(params.precio as string || "");
  const [stock, setStock] = useState(params.stock as string || "");
  const [categoria, setCategoria] = useState(params.categoria as string || "");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const validar = () => {
    const e: any = {};
    if (!nombre) e.nombre = "El nombre es requerido";
    if (!precio || isNaN(Number(precio))) e.precio = "Ingresá un precio válido";
    if (!stock || isNaN(Number(stock))) e.stock = "Ingresá un stock válido";
    if (!categoria) e.categoria = "La categoría es requerida";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGuardar = async () => {
    if (!validar()) return;
    setLoading(true);
    try {
      const datos = {
        nombre,
        precio: Number(precio),
        stock: Number(stock),
        categoria,
      };
      if (esEdicion) {
        await actualizarProducto(params.id as string, datos);
      } else {
        await agregarProducto(datos);
      }
      router.back();
    } catch (err) {
      Alert.alert("Error", "No se pudo guardar el producto");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          titulo={esEdicion ? "Editar Producto" : "Agregar Producto"}
          subtitulo="Inventario"
        />
        <View style={styles.contenido}>
          <Input
            label="Nombre del producto"
            placeholder="Ej: Camiseta blanca"
            value={nombre}
            onChangeText={setNombre}
            error={errors.nombre}
          />
          <Input
            label="Precio (₡)"
            placeholder="Ej: 5000"
            value={precio}
            onChangeText={setPrecio}
            keyboardType="numeric"
            error={errors.precio}
          />
          <Input
            label="Stock"
            placeholder="Ej: 50"
            value={stock}
            onChangeText={setStock}
            keyboardType="numeric"
            error={errors.stock}
          />
          <Input
            label="Categoría"
            placeholder="Ej: Ropa"
            value={categoria}
            onChangeText={setCategoria}
            error={errors.categoria}
          />
          <View style={styles.botones}>
            <Button
              title={esEdicion ? "Guardar cambios" : "Agregar producto"}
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 40, gap: 4 },
  botones: { gap: 12, marginTop: 8 },
});