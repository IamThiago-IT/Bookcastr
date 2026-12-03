import { StyleSheet, Text, View, Image, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { episodesMock } from "../mocks/episodes";
import { formatPublishedAt } from "../lib/format";
import type { RootStackScreenProps } from "../navigation/types";

/**
 * EpisodeDetail — placeholder Fase 1 (#1).
 * Tela completa (descrição HTML, ações, favoritar...) implementada na Fase 3 (#6).
 */
export function EpisodeDetailScreen({ route }: RootStackScreenProps<"EpisodeDetail">) {
  const insets = useSafeAreaInsets();
  const episode = episodesMock.find((ep) => ep.id === route.params.id);

  if (!episode) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.title}>Episódio não encontrado</Text>
        <Text style={styles.subtitle}>id: {route.params.id}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <View style={{ paddingTop: insets.top }}>
        <Image source={{ uri: episode.thumbnail }} style={styles.artwork} />
        <View style={styles.body}>
          <Text style={styles.title}>{episode.title}</Text>
          <Text style={styles.members}>{episode.members}</Text>
          <Text style={styles.meta}>
            {formatPublishedAt(episode.publishedAt)} · {episode.durationAsString}
          </Text>
          <Text style={styles.note}>Detalhe completo chega na Fase 3.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  center: { alignItems: "center", justifyContent: "center" },
  artwork: { width: "100%", aspectRatio: 1, maxHeight: 360 },
  body: { padding: 20, gap: 8 },
  title: { color: "#fff", fontSize: 22, fontWeight: "800" },
  members: { color: "#A1A1AA", fontSize: 14 },
  meta: { color: "#71717A", fontSize: 12 },
  note: { color: "#7C3AED", fontSize: 12, marginTop: 8 },
  subtitle: { color: "#A1A1AA", fontSize: 14, marginTop: 8 },
});
