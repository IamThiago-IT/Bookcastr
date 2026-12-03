import { StyleSheet, Text, View } from "react-native";

/** Biblioteca — placeholder Fase 1. Favoritos/histórico implementados na Fase 3 (#6). */
export function LibraryScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Biblioteca</Text>
      <Text style={styles.subtitle}>Favoritos e histórico chegam na Fase 3.</Text>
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
