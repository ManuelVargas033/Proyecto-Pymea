// Modal.tsx
// Panel que sube desde abajo para seleccionar un elemento de una lista.
// Se usa en ventas para elegir productos y clientes.
// Al tocar un item lo selecciona y cierra el panel automáticamente.

import { View, Text, StyleSheet, Modal as RNModal, TouchableOpacity, FlatList } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type Item = { id: string; nombre: string; precio: number; stock: number; categoria?: string; [key: string]: any };

type ModalProps = {
  visible: boolean;
  onClose: () => void;
  titulo: string;
  items: Item[];
  onSeleccionar: (item: Item) => void;
};

export default function Modal({ visible, onClose, titulo, items, onSeleccionar }: ModalProps) {
  return (
    // transparent hace que el fondo se vea oscuro pero no tape todo
    <RNModal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.titulo}>{titulo}</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialCommunityIcons name="close" size={24} color="#1A1C1C" />
            </TouchableOpacity>
          </View>

          {/* Lista de items con separador entre cada uno */}
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.item}
                onPress={() => { onSeleccionar(item); onClose(); }}
              >
                <View style={styles.itemIcono}>
                  <MaterialCommunityIcons name="package-variant-closed" size={22} color="#2E7D32" />
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemNombre}>{item.nombre}</Text>
                  <Text style={styles.itemStock}>Stock: {item.stock}</Text>
                </View>
                <Text style={styles.itemPrecio}>₡{item.precio.toLocaleString("es-CR")}</Text>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.separador} />}
          />
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "#00000066", justifyContent: "flex-end" },
  container: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  titulo: { fontSize: 18, fontWeight: "bold", color: "#1A1C1C" },
  item: { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 12 },
  itemIcono: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#E8F5E9",
    justifyContent: "center", alignItems: "center",
  },
  itemInfo: { flex: 1 },
  itemNombre: { fontSize: 15, fontWeight: "600", color: "#1A1C1C" },
  itemStock: { fontSize: 12, color: "#9CA3AF" },
  itemPrecio: { fontSize: 15, fontWeight: "bold", color: "#0D631B" },
  separador: { height: 1, backgroundColor: "#F3F4F6" },
});