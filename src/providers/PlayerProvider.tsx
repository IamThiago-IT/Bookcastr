import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";

import { useSetupPlayer } from "../hooks/useSetupPlayer";
import { MiniPlayer } from "../components/MiniPlayer";
import { FullPlayerSheet } from "../components/FullPlayerSheet";
import { TAB_BAR_HEIGHT } from "../navigation/TabNavigator";
import { PlayerContext, type PlayerContextValue } from "./playerContext";
import { usePlayerStore } from "../store/playerStore";
import { clearPlayerState, loadPlayerState, savePlayerState } from "../storage/playerStorage";
import { convertDurationToTimeString } from "../lib/format";

export { usePlayer, usePlayerSheet, type PlayerContextValue } from "./playerContext";

const SAVE_THROTTLE_MS = 1000; // Fase 3 #7 — throttle 1s

/** Player global. Deve ficar dentro de BottomSheetModalProvider. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const { player, status, seekTo, setPlaybackRate } = useSetupPlayer();
  const bottomSheetRef = useRef<BottomSheetModal | null>(null);
  const insets = useSafeAreaInsets();

  const presentFullPlayer = useCallback(() => bottomSheetRef.current?.present(), []);
  const dismissFullPlayer = useCallback(() => bottomSheetRef.current?.dismiss(), []);

  const currentTime = Number.isFinite(status.currentTime) ? status.currentTime : 0;
  const duration = Number.isFinite(status.duration) ? status.duration : 0;

  // ---- Fase 3 #7: persistência ----
  const currentTimeRef = useRef(0);
  currentTimeRef.current = currentTime;
  const lastSaveRef = useRef(0);

  const persist = useCallback((time = currentTimeRef.current) => {
    const s = usePlayerStore.getState();
    if (s.episodeList.length === 0) return;
    void savePlayerState({
      episodeList: s.episodeList,
      currentIndex: s.currentIndex,
      currentTime: Math.max(0, time),
      isLooping: s.isLooping,
      isShuffling: s.isShuffling,
    });
  }, []);

  // salvar ao mudar fila/índice/flags (throttle 1s) + limpar quando esvazia
  useEffect(() => {
    const unsub = usePlayerStore.subscribe((s) => {
      if (s.episodeList.length === 0) {
        void clearPlayerState();
        return;
      }
      const now = Date.now();
      if (now - lastSaveRef.current < SAVE_THROTTLE_MS) return;
      lastSaveRef.current = now;
      persist();
    });
    return unsub;
  }, [persist]);

  // salvar currentTime a cada 1s se isPlaying
  useEffect(() => {
    const id = setInterval(() => {
      const s = usePlayerStore.getState();
      if (s.isPlaying && s.episodeList.length > 0) {
        lastSaveRef.current = Date.now();
        persist();
      }
    }, SAVE_THROTTLE_MS);
    return () => clearInterval(id);
  }, [persist]);

  // recuperar ao abrir + oferecer "Continuar de MM:SS?"
  const [continueOffer, setContinueOffer] = useState<{ time: number } | null>(null);
  const savedTimeRef = useRef(0);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await loadPlayerState();
      if (cancelled || !saved || saved.episodeList.length === 0) return;
      const idx = Math.min(Math.max(0, saved.currentIndex), saved.episodeList.length - 1);
      usePlayerStore.setState({
        episodeList: saved.episodeList,
        currentIndex: idx,
        isLooping: saved.isLooping,
        isShuffling: saved.isShuffling,
        isPlaying: false,
      });
      const ep = saved.episodeList[idx];
      const dur = ep?.duration ?? 0;
      if (saved.currentTime > 10 && saved.currentTime < dur - 10) {
        savedTimeRef.current = saved.currentTime;
        setContinueOffer({ time: saved.currentTime });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onContinue = useCallback(() => {
    seekTo(savedTimeRef.current);
    usePlayerStore.getState().setPlayingState(true);
    setContinueOffer(null);
  }, [seekTo]);

  const onDismissContinue = useCallback(() => setContinueOffer(null), []);

  const value = useMemo<PlayerContextValue>(
    () => ({
      player,
      status,
      currentTime,
      duration,
      isLoaded: status.isLoaded,
      isPlaying: status.playing,
      seekTo,
      setPlaybackRate,
      bottomSheetRef,
      presentFullPlayer,
      dismissFullPlayer,
    }),
    [player, status, currentTime, duration, seekTo, setPlaybackRate, presentFullPlayer, dismissFullPlayer],
  );

  const miniBottom = insets.bottom + TAB_BAR_HEIGHT + 12;

  return (
    <PlayerContext.Provider value={value}>
      <View style={styles.flex}>{children}</View>
      <MiniPlayer bottom={miniBottom} />
      <FullPlayerSheet ref={bottomSheetRef} />

      {continueOffer ? (
        <View style={[styles.snackbar, { bottom: miniBottom + 12 }]}>
          <Text style={styles.snackbarText} numberOfLines={1}>
            Continuar de {convertDurationToTimeString(Math.floor(continueOffer.time))}?
          </Text>
          <View style={styles.snackbarActions}>
            <TouchableOpacity onPress={onDismissContinue} hitSlop={8}>
              <Text style={styles.snackbarGhost}>Agora não</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onContinue} style={styles.snackbarBtn} hitSlop={8}>
              <Text style={styles.snackbarBtnText}>Continuar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </PlayerContext.Provider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  snackbar: {
    position: "absolute",
    left: 12,
    right: 12,
    backgroundColor: "#18181B",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 12,
    padding: 12,
    gap: 10,
    elevation: 10,
  },
  snackbarText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  snackbarActions: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 16 },
  snackbarGhost: { color: "#A1A1AA", fontSize: 13 },
  snackbarBtn: { backgroundColor: "#7C3AED", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  snackbarBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
});
