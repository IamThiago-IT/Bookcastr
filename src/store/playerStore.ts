import { create } from "zustand";
import { Episode } from "../types/episode";

type PlayerState = {
  episodeList: Episode[];
  currentIndex: number;
  isPlaying: boolean;
  isLooping: boolean;
  isShuffling: boolean;
  /** Velocidade de reprodução (1x/1.5x/2x). Fase 2 #5. */
  playbackRate: number;

  play: (episode: Episode) => void;
  playList: (list: Episode[], index: number) => void;
  togglePlay: () => void;
  setPlayingState: (state: boolean) => void;
  playNext: () => void;
  playPrevious: () => void;
  /** Fase 3 #6 — adicionar à fila. */
  addToQueue: (episode: Episode) => void;
  toggleLoop: () => void;
  toggleShuffle: () => void;
  setPlaybackRate: (rate: number) => void;
  clearPlayer: () => void;
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  episodeList: [],
  currentIndex: 0,
  isPlaying: false,
  isLooping: false,
  isShuffling: false,
  playbackRate: 1,

  play: (episode) => set({ episodeList: [episode], currentIndex: 0, isPlaying: true }),

  playList: (list, index) => {
    if (list.length === 0) {
      set({ episodeList: [], currentIndex: 0, isPlaying: false });
      return;
    }
    const safeIndex = Math.min(Math.max(0, index), list.length - 1);
    set({ episodeList: list, currentIndex: safeIndex, isPlaying: true });
  },

  togglePlay: () => {
    // nada a tocar sem episódio atual
    if (get().episodeList.length === 0) return;
    set((s) => ({ isPlaying: !s.isPlaying }));
  },

  setPlayingState: (isPlaying) => set({ isPlaying }),

  playNext: () => {
    const { episodeList, currentIndex, isShuffling, isLooping } = get();
    const len = episodeList.length;
    if (len === 0) return;

    if (isShuffling) {
      if (len === 1) {
        set({ currentIndex: 0, isPlaying: true });
        return;
      }
      // aleatório, evitando repetir o atual
      let next = currentIndex;
      while (next === currentIndex) next = Math.floor(Math.random() * len);
      set({ currentIndex: next, isPlaying: true });
      return;
    }

    if (currentIndex + 1 < len) {
      set({ currentIndex: currentIndex + 1, isPlaying: true });
    } else if (isLooping) {
      set({ currentIndex: 0, isPlaying: true });
    } else {
      // fim da fila sem loop
      set({ isPlaying: false });
    }
  },

  playPrevious: () => {
    const { currentIndex, episodeList } = get();
    if (episodeList.length === 0) return;
    if (currentIndex > 0) set({ currentIndex: currentIndex - 1, isPlaying: true });
  },

  addToQueue: (episode) =>
    set((s) => {
      if (s.episodeList.some((e) => e.id === episode.id)) return s;
      return { episodeList: [...s.episodeList, episode] };
    }),

  toggleLoop: () => set((s) => ({ isLooping: !s.isLooping })),
  toggleShuffle: () => set((s) => ({ isShuffling: !s.isShuffling })),
  setPlaybackRate: (rate) => set({ playbackRate: rate }),
  clearPlayer: () => set({ episodeList: [], currentIndex: 0, isPlaying: false, playbackRate: 1 }),
}));

// ---- Selectors (Fase 2 #3: Zustand NÃO suporta getters; usar selectors) ----

/** Episódio atual (currentEpisode). */
export const selectCurrentEpisode = (s: PlayerState): Episode | null => s.episodeList[s.currentIndex] ?? null;

/** hasNext — há próximo OU shuffle ativo (recomputado). */
export const selectHasNext = (s: PlayerState): boolean =>
  s.episodeList.length > 0 && (s.isShuffling || s.currentIndex + 1 < s.episodeList.length);

/** hasPrevious — há anterior (recomputado). */
export const selectHasPrevious = (s: PlayerState): boolean => s.currentIndex > 0;

/** Hooks convenientes. */
export const useCurrentEpisode = (): Episode | null => usePlayerStore(selectCurrentEpisode);
export const useHasNext = (): boolean => usePlayerStore(selectHasNext);
export const useHasPrevious = (): boolean => usePlayerStore(selectHasPrevious);
export const usePlaybackRate = (): number => usePlayerStore((s) => s.playbackRate);

/** Helper fora de componentes. */
export const getCurrentEpisode = (): Episode | null => selectCurrentEpisode(usePlayerStore.getState());
