import { useLayoutEffect } from "react";
import {
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import RenderHTML from "react-native-render-html";

import { episodesMock } from "../mocks/episodes";
import { formatPublishedAt } from "../lib/format";
import { usePlayerStore } from "../store/playerStore";
import { useFavoritesStore, useIsFavorite } from "../store/favoritesStore";
import type { RootStackScreenProps } from "../navigation/types";

const ACCENT = "#7C3AED";

/**
 * Fase 3 #6 — EpisodeDetail.
 * thumbnail 160, title, members, publishedAt, durationAsString,
 * descrição HTML (react-native-render-html),
 * Tocar agora (playList único) + Adicionar à fila + Compartilhar + Favoritar.
 */
export function EpisodeDetailScreen({ route }: RootStackScreenProps<"EpisodeDetail">) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const navigation = useNavigation();

  const episode = episodesMock.find((ep) => ep.id === route.params.id);
  const isFavorite = useIsFavorite(route.params.id);
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        episode ? (
          <TouchableOpacity onPress={() => toggleFavorite(episode.id)} hitSlop={10} style={{ marginRight: 4 }}>
            <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? ACCENT : "#fff"} />
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, episode, isFavorite, toggleFavorite]);

  if (!episode) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.title}>Episódio não encontrado</Text>
        <Text style={styles.subtitle}>id: {route.params.id}</Text>
      </View>
    );
  }

  const playNow = () => usePlayerStore.getState().playList([episode], 0);
  const addToQueue = () => usePlayerStore.getState().addToQueue(episode);
  const share = async () => {
    try {
      await Share.share({
        title: episode.title,
        message: `${episode.title}\n${episode.members}\n${episode.url}`,
        url: episode.url,
      });
    } catch {
      // cancelado
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}>
      <Image source={{ uri: episode.thumbnail }} style={styles.artwork} />
      <View style={styles.body}>
        <Text style={styles.title}>{episode.title}</Text>
        <Text style={styles.members}>{episode.members}</Text>
        <Text style={styles.meta}>
          {formatPublishedAt(episode.publishedAt)} · {episode.durationAsString}
        </Text>

        {/* ações */}
        <View style={styles.actions}>
          <TouchableOpacity onPress={playNow} style={styles.primaryBtn} activeOpacity={0.85}>
            <Ionicons name="play" size={18} color="#fff" />
            <Text style={styles.primaryText}>Tocar agora</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={addToQueue} style={styles.secondaryBtn} activeOpacity={0.85}>
            <Ionicons name="list" size={18} color="#fff" />
            <Text style={styles.secondaryText}>Adicionar à fila</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => toggleFavorite(episode.id)} style={styles.secondaryBtn} activeOpacity={0.85}>
            <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={18} color={isFavorite ? ACCENT : "#fff"} />
            <Text style={styles.secondaryText}>{isFavorite ? "Favorito" : "Favoritar"}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={share} style={styles.secondaryBtn} activeOpacity={0.85}>
            <Ionicons name="share-social" size={18} color="#fff" />
            <Text style={styles.secondaryText}>Compartilhar</Text>
          </TouchableOpacity>
        </View>

        {/* descrição HTML */}
        <View style={styles.description}>
          <RenderHTML
            contentWidth={Math.max(0, width - 40)}
            source={{ html: episode.description }}
            baseStyle={{ color: "#D4D4D8", fontSize: 15, lineHeight: 22 }}
            tagsStyles={{
              p: { marginTop: 0, marginBottom: 8 },
              a: { color: ACCENT },
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  center: { alignItems: "center", justifyContent: "center" },
  artwork: { width: 160, height: 160, borderRadius: 12, alignSelf: "center", marginTop: 16, backgroundColor: "#27272A" },
  body: { padding: 20, gap: 8 },
  title: { color: "#fff", fontSize: 22, fontWeight: "800" },
  members: { color: "#A1A1AA", fontSize: 14 },
  meta: { color: "#71717A", fontSize: 12 },
  subtitle: { color: "#A1A1AA", fontSize: 14, marginTop: 8 },
  actions: { flexDirection: "row", gap: 10, marginTop: 12 },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: ACCENT,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryText: { color: "#fff", fontWeight: "700" },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#27272A",
    paddingVertical: 12,
    borderRadius: 10,
  },
  secondaryText: { color: "#fff", fontWeight: "600" },
  description: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#27272A" },
});
