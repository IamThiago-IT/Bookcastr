import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Episode } from "../types/episode";

export const EPISODE_CARD_WIDTH = 300;

type Props = {
  episode: Episode;
  onPress: () => void;
  onPlay: () => void;
};

/** Card do carrossel horizontal "Últimos Lançamentos". */
export function EpisodeCard({ episode, onPress, onPlay }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.container}>
      <Image source={{ uri: episode.thumbnail }} style={styles.thumbnail} />
      <View style={styles.body}>
        <Text numberOfLines={2} style={styles.title}>
          {episode.title}
        </Text>
        <Text numberOfLines={1} style={styles.members}>
          {episode.members}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.duration}>{episode.durationAsString}</Text>
          <TouchableOpacity onPress={onPlay} style={styles.playBtn} activeOpacity={0.8}>
            <Text style={styles.playText}>▶</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: EPISODE_CARD_WIDTH,
    flexDirection: "row",
    backgroundColor: "#18181B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#27272A",
    padding: 12,
    gap: 12,
    alignItems: "center",
  },
  thumbnail: { width: 80, height: 80, borderRadius: 8 },
  body: { flex: 1, gap: 4 },
  title: { color: "#fff", fontWeight: "700", fontSize: 15 },
  members: { color: "#A1A1AA", fontSize: 12 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  duration: { color: "#71717A", fontSize: 12 },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
  },
  playText: { color: "#fff", fontSize: 14, marginLeft: 2 },
});
