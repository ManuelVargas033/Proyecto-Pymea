import { View, StyleSheet, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import ScreenHeader from "@/components/ui/ScreenHeader";
import ProductoCard from "@/components/ui/ProductoCard";
import EmptyState from "@/components/ui/EmptyState";
import FAB from "@/components/ui/FAB";
import { escucharProductos, eliminarProducto } from "@/services/inventarioService";
import { useMoneda } from "@/context/MonedaContext";

type Producto = {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
};

export default function Inventario() {
  const { convertir } = useMoneda();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = escucharProductos((data: Producto[]) => {
      setProductos(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleEliminar = async (id: string, nombre: string) => {
    const confirmado = window.confirm(`¿Seguro que querés eliminar "${nombre}"?`);
    if (!confirmado) return;
    try {
      await eliminarProducto(id);
    } catch {
      window.alert("No se pudo eliminar el producto");
    }
  };

  const categorias = productos.reduce((acc, prod) => {
    const cat = prod.categoria || "Sin categoría";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(prod);
    return acc;
  }, {} as Record<string, Producto[]>);

  const totalArticulos = productos.length;
  const valorStock = productos.reduce((acc, p) => acc + p.precio * p.stock, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenHeader
          titulo="Inventario de Productos"
          stats={[
            { label: "Total Artículos", valor: totalArticulos },
            { label: "Valor Stock", valor: convertir(valorStock) },
          ]}
        />

        <View style={styles.contenido}>
          {loading ? (
            <Text style={styles.cargando}>Cargando productos...</Text>
          ) : productos.length === 0 ? (
            <EmptyState
              icono="package-variant"
              mensaje="No hay productos registrados"
              submensaje="Tocá el botón + para agregar uno"
            />
          ) : (
            Object.entries(categorias).map(([categoria, items]) => (
              <View key={categoria} style={styles.categoria}>
                <View style={styles.categoriaHeader}>
                  <Text style={styles.categoriaTitulo}>{categoria}</Text>
                  <Text style={styles.categoriaVer}>Ver todo</Text>
                </View>
                {items.map((prod) => (
                  <ProductoCard
                    key={prod.id}
                    nombre={prod.nombre}
                    stock={prod.stock}
                    precio={prod.precio}
                    categoria={prod.categoria}
                    precioFormateado={convertir(prod.precio)}
                    onEditar={() =>
                      router.push({
                        pathname: "/(tabs)/inventario-form" as any,
                        params: {
                          id: prod.id,
                          nombre: prod.nombre,
                          precio: String(prod.precio),
                          stock: String(prod.stock),
                          categoria: prod.categoria,
                        },
                      })
                    }
                    onEliminar={() => handleEliminar(prod.id, prod.nombre)}
                  />
                ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <FAB onPress={() => router.push("/(tabs)/inventario-form" as any)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F6FA" },
  contenido: { paddingHorizontal: 20, paddingBottom: 100 },
  cargando: { textAlign: "center", marginTop: 40, color: "#6B7280" },
  categoria: { marginBottom: 28 },
  categoriaHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 12, paddingHorizontal: 4,
  },
  categoriaTitulo: { color: "#0D631B", fontSize: 18, fontWeight: "bold" },
  categoriaVer: { color: "#0D631B", fontSize: 12 },
});