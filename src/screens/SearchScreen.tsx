import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

import { episodesMock } from "../mocks/episodes";
import { EpisodeRow } from "../components/EpisodeRow";
import { usePlayerStore } from "../store/playerStore";
import { addSearchHistory, clearSearchHistory, loadSearchHistory } from "../storage/playerStorage";
import type { RootStackParamList } from "../navigation/types";

const DEBOUNCE_MS = 300;

/** Fase 3 #6 — Buscar: TextInput + debounce 300ms, filtro title/members, empty, histórico (AsyncStorage). */
export function SearchScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void loadSearchHistory().then(setHistory);
  }, []);

  // debounce 300ms
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDebounced(query), DEBOUNCE_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [query]);

  const commitSearch = useCallback((term: string) => {
    const t = term.trim();
    if (!t) return;
    void addSearchHistory(t).then(setHistory);
  }, []);

  const results = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return [];
    return episodesMock.filter(
      (ep) => ep.title.toLowerCase().includes(q) || ep.members.toLowerCase().includes(q),
    );
  }, [debounced]);

  const openDetail = (id: string) => navigation.navigate("EpisodeDetail", { id });
  const play = (id: string) => {
    const list = episodesMock;
    usePlayerStore.getState().playList(list, Math.max(0, list.findIndex((e) => e.id === id)));
  };

  const showingHistory = debounced.trim() === "" && query.trim() === "" && history.length > 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Buscar</Text>
      </View>

      <View style={styles.inputWrap}>
        <Ionicons name="search" size={18} color="#71717A" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => {
            commitSearch(query);
          }}
          onBlur={() => commitSearch(query)}
          placeholder="Buscar por título ou membros"
          placeholderTextColor="#71717A"
          style={styles.input}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {query.length > 0 ? (
          <TouchableOpacity onPress={() => setQuery("")} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color="#71717A" />
          </TouchableOpacity>
        ) : null}
      </View>

      {showingHistory ? (
        <View style={styles.history}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>Recentes</Text>
            <TouchableOpacity onPress={() => { void clearSearchHistory().then(() => setHistory([])); }}>
              <Text style={styles.clearText}>Limpar</Text>
            </TouchableOpacity>
          </View>
          {history.map((h) => (
            <TouchableOpacity
              key={h}
              style={styles.historyItem}
              onPress={() => {
                setQuery(h);
                setDebounced(h);
                commitSearch(h);
              }}
            >
              <Ionicons name="time-outline" size={16} color="#71717A" />
              <Text style={styles.historyText} numberOfLines={1}>
                {h}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <EpisodeRow episode={item} onPress={() => openDetail(item.id)} onPlay={() => play(item.id)} />
        )}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: tabBarHeight + 96 }}
        ListEmptyComponent={
          debounced.trim() ? (
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={40} color="#3F3F46" />
              <Text style={styles.emptyText}>Nenhum resultado para "{debounced.trim()}"</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { color: "#fff", fontSize: 24, fontWeight: "800" },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: "#18181B",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  input: { flex: 1, color: "#fff", fontSize: 15 },
  history: { marginHorizontal: 20, marginBottom: 8 },
  historyHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8 },
  historyTitle: { color: "#A1A1AA", fontSize: 13, fontWeight: "600" },
  clearText: { color: "#7C3AED", fontSize: 13 },
  historyItem: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  historyText: { color: "#D4D4D8", fontSize: 14 },
  empty: { alignItems: "center", justifyContent: "center", padding: 40, gap: 12 },
  emptyText: { color: "#A1A1AA", fontSize: 14, textAlign: "center" },
});
