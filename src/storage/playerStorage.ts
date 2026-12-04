import AsyncStorage from "@react-native-async-storage/async-storage";
import { Episode } from "../types/episode";

const KEY = "bookcastr.playerState";

export type PlayerSnapshot = {
  episodeList: Episode[];
  currentIndex: number;
  /** posição em segundos */
  currentTime: number;
  isLooping: boolean;
  isShuffling: boolean;
  /** epoch ms */
  savedAt: number;
};

/** Fase 3 #7 — salvar fila + progresso (chamada com throttle 1s). */
export async function savePlayerState(snapshot: Omit<PlayerSnapshot, "savedAt">): Promise<void> {
  try {
    const payload: PlayerSnapshot = { ...snapshot, savedAt: Date.now() };
    await AsyncStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // não derruba o app por falha de persistência
  }
}

/** Fase 3 #7 — carregar no mount do PlayerProvider. */
export async function loadPlayerState(): Promise<PlayerSnapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerSnapshot;
    if (!Array.isArray(parsed.episodeList)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function clearPlayerState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

// ---- histórico de busca (Fase 3 #6) ----
const SEARCH_KEY = "bookcastr.searchHistory";
const SEARCH_MAX = 8;

export async function loadSearchHistory(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(SEARCH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export async function addSearchHistory(term: string): Promise<string[]> {
  const t = term.trim();
  if (!t) return loadSearchHistory();
  const current = await loadSearchHistory();
  const next = [t, ...current.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, SEARCH_MAX);
  try {
    await AsyncStorage.setItem(SEARCH_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export async function clearSearchHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SEARCH_KEY);
  } catch {
    // ignore
  }
}
