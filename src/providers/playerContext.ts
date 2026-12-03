import { createContext, useContext } from "react";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import type { AudioPlayer, AudioStatus } from "expo-audio";

export type PlayerContextValue = {
  player: AudioPlayer;
  status: AudioStatus;
  /** currentTime (segundos). */
  currentTime: number;
  /** duration (segundos; pode ser undefined/0 ao carregar). */
  duration: number;
  isLoaded: boolean;
  isPlaying: boolean;
  seekTo: (seconds: number) => void;
  setPlaybackRate: (rate: number) => void;
  // ---- FullPlayerSheet (Fase 2 #5) ----
  bottomSheetRef: React.RefObject<BottomSheetModal | null>;
  presentFullPlayer: () => void;
  dismissFullPlayer: () => void;
};

export const PlayerContext = createContext<PlayerContextValue | null>(null);

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within a PlayerProvider");
  return ctx;
}

/** Fase 2 #5 — acesso ao FullPlayerSheet (ref + present/dismiss). */
export function usePlayerSheet(): Pick<PlayerContextValue, "bottomSheetRef" | "presentFullPlayer" | "dismissFullPlayer"> {
  const ctx = usePlayer();
  return {
    bottomSheetRef: ctx.bottomSheetRef,
    presentFullPlayer: ctx.presentFullPlayer,
    dismissFullPlayer: ctx.dismissFullPlayer,
  };
}
