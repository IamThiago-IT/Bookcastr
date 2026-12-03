import { useCallback, useMemo, useRef, type ReactNode } from "react";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View, StyleSheet } from "react-native";

import { useSetupPlayer } from "../hooks/useSetupPlayer";
import { MiniPlayer } from "../components/MiniPlayer";
import { FullPlayerSheet } from "../components/FullPlayerSheet";
import { TAB_BAR_HEIGHT } from "../navigation/TabNavigator";
import { PlayerContext, type PlayerContextValue } from "./playerContext";

export { usePlayer, usePlayerSheet, type PlayerContextValue } from "./playerContext";

/** Player global. Deve ficar dentro de BottomSheetModalProvider. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const { player, status, seekTo, setPlaybackRate } = useSetupPlayer();
  const bottomSheetRef = useRef<BottomSheetModal | null>(null);
  const insets = useSafeAreaInsets();

  const presentFullPlayer = useCallback(() => bottomSheetRef.current?.present(), []);
  const dismissFullPlayer = useCallback(() => bottomSheetRef.current?.dismiss(), []);

  const currentTime = Number.isFinite(status.currentTime) ? status.currentTime : 0;
  const duration = Number.isFinite(status.duration) ? status.duration : 0;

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

  // MiniPlayer global (Fase 2 #4), fora das tabs, acima da TabBar.
  const miniBottom = insets.bottom + TAB_BAR_HEIGHT + 12;

  return (
    <PlayerContext.Provider value={value}>
      <View style={styles.flex}>{children}</View>
      <MiniPlayer bottom={miniBottom} />
      <FullPlayerSheet ref={bottomSheetRef} />
    </PlayerContext.Provider>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
