import { forwardRef, useCallback, useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
  type BottomSheetModal as BottomSheetModalType,
} from "@gorhom/bottom-sheet";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Slider from "@react-native-community/slider";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { usePlayer } from "../providers/playerContext";
import { usePlayerStore, useCurrentEpisode, useHasNext, useHasPrevious } from "../store/playerStore";
import { convertDurationToTimeString } from "../lib/format";

const ACCENT = "#7C3AED";
const RATES = [1, 1.5, 2];

/**
 * Fase 2 #5 — FullPlayerSheet.
 * BottomSheetModal snapPoints ['55%','92%'], pan-down-to-close, backdrop 0.5,
 * artwork scale 40->240 (animatedIndex), Slider (seekTo segundos), controles.
 */
export const FullPlayerSheet = forwardRef<BottomSheetModalType, object>(function FullPlayerSheet(_props, ref) {
  const insets = useSafeAreaInsets();
  const { currentTime, duration, seekTo, setPlaybackRate, dismissFullPlayer } = usePlayer();

  const episode = useCurrentEpisode();
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLooping = usePlayerStore((s) => s.isLooping);
  const isShuffling = usePlayerStore((s) => s.isShuffling);
  const playbackRate = usePlayerStore((s) => s.playbackRate);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const playNext = usePlayerStore((s) => s.playNext);
  const playPrevious = usePlayerStore((s) => s.playPrevious);
  const toggleLoop = usePlayerStore((s) => s.toggleLoop);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const hasNext = useHasNext();
  const hasPrevious = useHasPrevious();

  const snapPoints = useMemo(() => ["55%", "92%"], []);
  const animatedIndex = useSharedValue(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const artworkStyle = useAnimatedStyle(() => {
    const size = interpolate(animatedIndex.value, [0, 1], [40, 240], Extrapolation.CLAMP);
    const radius = interpolate(animatedIndex.value, [0, 1], [12, 16], Extrapolation.CLAMP);
    return { width: size, height: size, borderRadius: radius };
  });

  const titleStyle = useAnimatedStyle(() => ({
    fontSize: interpolate(animatedIndex.value, [0, 1], [15, 22], Extrapolation.CLAMP),
  }));

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.5} pressBehavior="close" />
    ),
    [],
  );

  const onSheetChange = useCallback((index: number) => {
    setIsExpanded(index >= 1);
  }, []);

  const maxValue = duration > 0 ? duration : 1;
  const clampedCurrent = Math.min(Math.max(0, currentTime), maxValue);
  const currentFormatted = convertDurationToTimeString(Math.floor(clampedCurrent));
  const durationFormatted = duration > 0 ? convertDurationToTimeString(Math.floor(duration)) : "--:--";

  const cycleRate = useCallback(() => {
    const idx = RATES.indexOf(playbackRate);
    const next = RATES[(idx + 1) % RATES.length];
    setPlaybackRate(next);
  }, [playbackRate, setPlaybackRate]);

  if (!episode) {
    // nada a renderizar sem episódio; hooks já foram chamados
    return null;
  }

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snapPoints}
      animatedIndex={animatedIndex}
      enablePanDownToClose
      enableContentPanningGesture={isExpanded}
      backdropComponent={renderBackdrop}
      onChange={onSheetChange}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={[styles.content, { paddingBottom: insets.bottom + 16 }]}>
        {/* header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={dismissFullPlayer} style={styles.iconBtn} hitSlop={12}>
            <Ionicons name="chevron-down" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {episode.title}
          </Text>
          <View style={{ width: 26 }} />
        </View>

        {/* artwork + título */}
        <View style={styles.artworkWrap}>
          <Animated.Image source={{ uri: episode.thumbnail }} style={[styles.artwork, artworkStyle]} />
          <Animated.Text style={[styles.title, titleStyle]} numberOfLines={1}>
            {episode.title}
          </Animated.Text>
          <Text style={styles.members} numberOfLines={1}>
            {episode.members}
          </Text>
        </View>

        {/* slider */}
        <View style={styles.sliderWrap}>
          <Slider
            style={styles.slider}
            value={clampedCurrent}
            minimumValue={0}
            maximumValue={maxValue}
            onSlidingComplete={(v) => seekTo(v)}
            minimumTrackTintColor={ACCENT}
            maximumTrackTintColor="#3F3F46"
            thumbTintColor={ACCENT}
          />
          <View style={styles.times}>
            <Text style={styles.time}>{currentFormatted}</Text>
            <Text style={styles.time}>{durationFormatted}</Text>
          </View>
        </View>

        {/* controles */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={toggleShuffle} hitSlop={8}>
            <Ionicons name="shuffle" size={24} color={isShuffling ? ACCENT : "#A1A1AA"} />
          </TouchableOpacity>
          <TouchableOpacity onPress={playPrevious} disabled={!hasPrevious} hitSlop={8} style={!hasPrevious && styles.disabled}>
            <Ionicons name="play-skip-back" size={30} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={togglePlay} style={styles.playBtn} activeOpacity={0.85}>
            <Ionicons name={isPlaying ? "pause" : "play"} size={32} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={playNext} disabled={!hasNext} hitSlop={8} style={!hasNext && styles.disabled}>
            <Ionicons name="play-skip-forward" size={30} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleLoop} hitSlop={8}>
            <Ionicons name="repeat" size={24} color={isLooping ? ACCENT : "#A1A1AA"} />
          </TouchableOpacity>
        </View>

        {/* velocidade (opcional) */}
        <Pressable onPress={cycleRate} style={styles.rateBtn} hitSlop={8}>
          <Text style={[styles.rateText, { color: ACCENT }]}>{playbackRate}x</Text>
        </Pressable>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

const styles = StyleSheet.create({
  sheetBg: { backgroundColor: "#18181B" },
  handle: { backgroundColor: "#3F3F46" },
  content: { paddingHorizontal: 24, paddingTop: 4, gap: 16 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { flex: 1, color: "#A1A1AA", fontSize: 13, textAlign: "center", paddingHorizontal: 8 },
  iconBtn: { width: 26, alignItems: "center" },
  artworkWrap: { alignItems: "center", gap: 12, paddingVertical: 8 },
  artwork: { backgroundColor: "#27272A" },
  title: { color: "#fff", fontWeight: "700", maxWidth: "100%" },
  members: { color: "#A1A1AA", fontSize: 14 },
  sliderWrap: { gap: 4 },
  slider: { width: "100%", height: 32 },
  times: { flexDirection: "row", justifyContent: "space-between" },
  time: { color: "#71717A", fontSize: 12 },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 24, paddingHorizontal: 8 },
  playBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.3 },
  rateBtn: { alignSelf: "center", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, backgroundColor: "#27272A" },
  rateText: { fontWeight: "700", fontSize: 13 },
});
