import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

import { episodesMock } from "../mocks/episodes";
import { EpisodeRow } from "../components/EpisodeRow";
import { usePlayerStore } from "../store/playerStore";
import { useFavoritesStore } from "../store/favoritesStore";
import type { RootStackParamList } from "../navigation/types";

/** Fase 3 #6 — Biblioteca: Favoritos (AsyncStorage); empty state com CTA explorar. */
export function LibraryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const favoriteIds = useFavoritesStore((s) => s.favoriteIds);
  const favorites = episodesMock.filter((ep) => favoriteIds.includes(ep.id));

  const openDetail = (id: string) => navigation.navigate("EpisodeDetail", { id });
  const play = (id: string) => {
    const idx = favorites.findIndex((e) => e.id === id);
    usePlayerStore.getState().playList(favorites, Math.max(0, idx));
  };
  const explore = () => navigation.navigate("Tabs", { screen: "Home" });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Biblioteca</Text>
        <Text style={styles.subtitle}>{favorites.length} favorito{favorites.length === 1 ? "" : "s"}</Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <EpisodeRow episode={item} onPress={() => openDetail(item.id)} onPlay={() => play(item.id)} />}
        contentContainerStyle={{ paddingBottom: tabBarHeight + 96 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={44} color="#3F3F46" />
            <Text style={styles.emptyTitle}>Nenhum favorito ainda</Text>
            <Text style={styles.emptySub}>Toque no coração para salvar episódios.</Text>
            <TouchableOpacity onPress={explore} style={styles.cta} activeOpacity={0.85}>
              <Ionicons name="compass-outline" size={18} color="#fff" />
              <Text style={styles.ctaText}>Explorar episódios</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  title: { color: "#fff", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "#A1A1AA", fontSize: 13, marginTop: 4 },
  empty: { alignItems: "center", justifyContent: "center", padding: 40, gap: 10 },
  emptyTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  emptySub: { color: "#A1A1AA", fontSize: 14, textAlign: "center" },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#7C3AED",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginTop: 8,
  },
  ctaText: { color: "#fff", fontWeight: "700" },
});
