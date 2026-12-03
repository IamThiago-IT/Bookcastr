import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import Ionicons from "@expo/vector-icons/Ionicons";

import { usePlayerStore, useCurrentEpisode } from "../store/playerStore";
import { usePlayer, usePlayerSheet } from "../providers/playerContext";

const ACCENT = "#7C3AED";

type Props = {
  /** Distância da borda inferior (tabBar height + insets + 12) para não ser coberta pela TabBar. */
  bottom?: number;
};

/**
 * Fase 2 #4 — MiniPlayer docked.
 * absolute left/right 12, height 64, bg #18181B, border #27272A, radius 12, elevation 8.
 * artwork 48, title 1 linha 600 14 #fff, members 12 #A1A1AA, play 40x40 #7C3AED.
 * Barra de progresso 2px no topo. Tap expande FullPlayerSheet; play não expande (stopPropagation).
 * Renderiza só quando currentEpisode != null. Animação Reanimated FadeIn/FadeOut.
 */
export function MiniPlayer({ bottom = 12 }: Props) {
  const episode = useCurrentEpisode();
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const { presentFullPlayer } = usePlayerSheet();
  const { currentTime, duration } = usePlayer();

  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;

  // hooks já chamados; condicional depois
  if (!episode) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      style={[styles.container, { bottom }]}
    >
      {/* barra de progresso fina no topo */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <Pressable onPress={presentFullPlayer} style={styles.inner} accessibilityRole="button" accessibilityLabel="Expandir player">
        <Image source={{ uri: episode.thumbnail }} style={styles.artwork} />
        <View style={styles.textContainer}>
          <Text numberOfLines={1} style={styles.title}>
            {episode.title}
          </Text>
          <Text numberOfLines={1} style={styles.members}>
            {episode.members}
          </Text>
        </View>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          style={styles.playBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Pausar" : "Tocar"}
        >
          <Ionicons name={isPlaying ? "pause" : "play"} size={20} color="#fff" />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 12,
    right: 12,
    height: 64,
    backgroundColor: "#18181B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#27272A",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: "hidden",
  },
  progressTrack: { position: "absolute", top: 0, left: 0, right: 0, height: 2, backgroundColor: "#27272A" },
  progressFill: { height: 2, backgroundColor: ACCENT },
  inner: { flex: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 2 },
  artwork: { width: 48, height: 48, borderRadius: 8 },
  textContainer: { flex: 1, marginLeft: 12 },
  title: { color: "#fff", fontWeight: "600", fontSize: 14 },
  members: { color: "#A1A1AA", fontSize: 12, marginTop: 2 },
  playBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center" },
});
