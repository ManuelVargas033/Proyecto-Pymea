// ScreenHeader.tsx
// Header verde que aparece en la parte superior de cada pantalla.
// Muestra el título, un subtítulo opcional y cajitas de estadísticas si se necesitan.
// Se usa en todas las pantallas principales para mantener el mismo look.

import { View, Text, StyleSheet } from "react-native";

type StatItem = {
  label: string;
  valor: string | number;
};

type ScreenHeaderProps = {
  titulo: string;
  subtitulo?: string;
  stats?: StatItem[]; // cajitas de datos que aparecen debajo del título
};

export default function ScreenHeader({ titulo, subtitulo, stats }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      {subtitulo && <Text style={styles.subtitulo}>{subtitulo}</Text>}
      <Text style={styles.titulo}>{titulo}</Text>

      {/* Si se pasan stats, se muestran en fila debajo del título */}
      {stats && stats.length > 0 && (
        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statBox}>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValor}>{stat.valor}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#2E7D32",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingTop: 28,
    paddingBottom: 32,
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 8,
  },
  subtitulo: { color: "#A5D6A7", fontSize: 13 },
  titulo: { color: "#FFFFFF", fontSize: 28, fontWeight: "bold" },
  statsRow: { flexDirection: "row", gap: 12, marginTop: 8 },
  statBox: {
    backgroundColor: "#FFFFFF1A",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flex: 1,
  },
  statLabel: { color: "#C8E6C9", fontSize: 12, marginBottom: 4 },
  statValor: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
});