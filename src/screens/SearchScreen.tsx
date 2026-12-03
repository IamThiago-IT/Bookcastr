import { StyleSheet, Text, View } from "react-native";

/** Buscar — placeholder Fase 1. Busca textual implementada na Fase 3 (#6). */
export function SearchScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Buscar</Text>
      <Text style={styles.subtitle}>Busca de episódios chega na Fase 3.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F0F0F",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: { color: "#fff", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "#A1A1AA", fontSize: 14, marginTop: 8, textAlign: "center" },
});
