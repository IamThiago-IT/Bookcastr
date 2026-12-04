import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type FavoritesState = {
  /** ids de episódios favoritos */
  favoriteIds: string[];
  toggleFavorite: (id: string) => void;
  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  clearFavorites: () => void;
};

/**
 * Fase 3 #6 — Favoritos (heart).
 * Zustand + persist (AsyncStorage). Sobrevive a reload/restart.
 */
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      favoriteIds: [],
      toggleFavorite: (id) =>
        set((s) =>
          s.favoriteIds.includes(id)
            ? { favoriteIds: s.favoriteIds.filter((x) => x !== id) }
            : { favoriteIds: [...s.favoriteIds, id] },
        ),
      addFavorite: (id) => set((s) => (s.favoriteIds.includes(id) ? s : { favoriteIds: [...s.favoriteIds, id] })),
      removeFavorite: (id) => set((s) => ({ favoriteIds: s.favoriteIds.filter((x) => x !== id) })),
      clearFavorites: () => set({ favoriteIds: [] }),
    }),
    {
      name: "bookcastr.favorites",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ---- selectors ----
export const selectIsFavorite = (id: string) => (s: FavoritesState) => s.favoriteIds.includes(id);
export const useIsFavorite = (id: string): boolean => useFavoritesStore(selectIsFavorite(id));
