import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Episode } from "../types/episode";
import { formatPublishedAt } from "../lib/format";
import { useFavoritesStore, useIsFavorite } from "../store/favoritesStore";

export const EPISODE_ROW_HEIGHT = 72;
export const EPISODE_ROW_SEPARATOR = 1;
export const EPISODE_SEPARATOR_COLOR = "#27272A";

type Props = {
  episode: Episode;
  onPress: () => void;
  onPlay: () => void;
};

/** Linha da lista vertical "Todos Episódios". */
export function EpisodeRow({ episode, onPress, onPlay }: Props) {
  const isFavorite = useIsFavorite(episode.id);
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  return (
    <Pressable onPress={onPress} style={styles.container}>
      <Image source={{ uri: episode.thumbnail }} style={styles.thumbnail} />
      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.title}>
          {episode.title}
        </Text>
        <Text numberOfLines={1} style={styles.members}>
          {episode.members}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {formatPublishedAt(episode.publishedAt)} · {episode.durationAsString}
        </Text>
      </View>
      <TouchableOpacity
        onPress={(e) => {
          e.stopPropagation();
          toggleFavorite(episode.id);
        }}
        style={styles.heartBtn}
        hitSlop={8}
        accessibilityLabel={isFavorite ? "Remover dos favoritos" : "Favoritar"}
      >
        <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={20} color={isFavorite ? "#7C3AED" : "#A1A1AA"} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onPlay} style={styles.playBtn} activeOpacity={0.8}>
        <Text style={styles.playText}>▶</Text>
      </TouchableOpacity>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: EPISODE_ROW_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 12,
  },
  thumbnail: { width: 56, height: 56, borderRadius: 8 },
  body: { flex: 1, gap: 2 },
  title: { color: "#fff", fontWeight: "600", fontSize: 14 },
  members: { color: "#A1A1AA", fontSize: 12 },
  meta: { color: "#71717A", fontSize: 11 },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
  },
  playText: { color: "#fff", fontSize: 14, marginLeft: 2 },
  heartBtn: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
});
