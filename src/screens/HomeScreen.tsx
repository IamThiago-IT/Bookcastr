import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import { episodesMock } from "../mocks/episodes";
import { Episode } from "../types/episode";
import { usePlayerStore } from "../store/playerStore";
import { EpisodeCard, EPISODE_CARD_WIDTH } from "../components/EpisodeCard";
import {
  EpisodeRow,
  EPISODE_ROW_HEIGHT,
  EPISODE_ROW_SEPARATOR,
  EPISODE_SEPARATOR_COLOR,
} from "../components/EpisodeRow";
import type { RootStackParamList } from "../navigation/types";

const CAROUSEL_GAP = 12;
const CAROUSEL_SNAP = EPISODE_CARD_WIDTH + CAROUSEL_GAP;
const ROW_STRIDE = EPISODE_ROW_HEIGHT + EPISODE_ROW_SEPARATOR;

const headerDateFormat = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Estado de carregamento da fonte de episódios. */
type EpisodesState =
  | { status: "loading" }
  | { status: "ready"; episodes: Episode[] }
  | { status: "error"; message: string };

/**
 * Home — Fase 1 (#2).
 * Últimos Lançamentos (2 primeiros, carrossel horizontal) + Todos Episódios (lista vertical).
 */
export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const [state, setState] = useState<EpisodesState>({ status: "loading" });
  const [refreshing, setRefreshing] = useState(false);

  const loadEpisodes = useCallback(async () => {
    // Fase 1: fonte mock. Fase 3 troca por API (json-server/Prisma). Ver docs/06-modelo-de-dados.
    try {
      const episodes = await Promise.resolve(episodesMock);
      if (episodes.length === 0) {
        setState({ status: "ready", episodes: [] });
      } else {
        setState({ status: "ready", episodes });
      }
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : "Erro desconhecido" });
    }
  }, []);

  useEffect(() => {
    void loadEpisodes();
  }, [loadEpisodes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadEpisodes();
    setRefreshing(false);
  }, [loadEpisodes]);

  const episodes = state.status === "ready" ? state.episodes : [];
  const latest = useMemo(() => episodes.slice(0, 2), [episodes]);
  const rest = useMemo(() => episodes.slice(2), [episodes]);

  const playEpisode = useCallback(
    (episodeId: string) => {
      const list = episodes;
      const index = Math.max(0, list.findIndex((ep) => ep.id === episodeId));
      // Fase 1: inicia playback no store. Integração com expo-audio (som) na Fase 2 (#3).
      usePlayerStore.getState().playList(list, index);
    },
    [episodes],
  );

  const openDetail = useCallback(
    (id: string) => navigation.navigate("EpisodeDetail", { id }),
    [navigation],
  );

  const headerDate = headerDateFormat.format(new Date());

  if (state.status === "loading") {
    return <HomeSkeleton topInset={insets.top} />;
  }

  if (state.status === "error") {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.errorTitle}>Não foi possível carregar os episódios</Text>
        <Text style={styles.errorSub}>{state.message}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => void loadEpisodes()}>
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // empty state
  if (episodes.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <HomeHeader date={headerDate} />
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Nenhum episódio ainda</Text>
          <Text style={styles.emptySub}>Volte mais tarde para novos lançamentos.</Text>
        </View>
      </View>
    );
  }

  const listHeader = (
    <View style={styles.headerWrap}>
      <HomeHeader date={headerDate} />
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Últimos Lançamentos</Text>
        <FlatList
          horizontal
          data={latest}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ marginRight: CAROUSEL_GAP }}>
              <EpisodeCard
                episode={item}
                onPress={() => openDetail(item.id)}
                onPlay={() => playEpisode(item.id)}
              />
            </View>
          )}
          snapToInterval={CAROUSEL_SNAP}
          snapToAlignment="start"
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          // índice global no episodesMock para o play
          initialNumToRender={2}
        />
      </View>
      <Text style={[styles.sectionTitle, styles.sectionTitleInline]}>Todos Episódios</Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <FlatList
        data={rest}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <EpisodeRow
            episode={item}
            onPress={() => openDetail(item.id)}
            onPlay={() => playEpisode(item.id)}
          />
        )}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptySub}>Sem mais episódios.</Text>
          </View>
        }
        getItemLayout={(_data, index) => ({ length: ROW_STRIDE, offset: ROW_STRIDE * index, index })}
        contentContainerStyle={{ paddingBottom: tabBarHeight + 96 }}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={11}
        removeClippedSubviews
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor="#A1A1AA" />}
      />
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

function HomeHeader({ date }: { date: string }) {
  return (
    <View style={styles.homeHeader}>
      <Text style={styles.logo}>Bookcastr</Text>
      <Text style={styles.date}>{date}</Text>
    </View>
  );
}

/** Skeleton de carregamento (sem lib externa). */
function HomeSkeleton({ topInset }: { topInset: number }) {
  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <View style={styles.homeHeader}>
        <View style={[styles.skel, { width: 140, height: 28 }]} />
        <View style={[styles.skel, { width: 180, height: 14, marginTop: 8 }]} />
      </View>
      <View style={styles.skelCard} />
      <View style={[styles.skel, { height: 18, width: 140, marginHorizontal: 20, marginTop: 24 }]} />
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.skelRow} />
      ))}
      <ActivityIndicator style={{ marginTop: 16 }} color="#7C3AED" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },

  homeHeader: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  logo: { color: "#fff", fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  date: { color: "#A1A1AA", fontSize: 13, marginTop: 4, textTransform: "capitalize" },

  headerWrap: {},
  section: { marginBottom: 24 },
  sectionTitle: { color: "#fff", fontSize: 20, fontWeight: "700", paddingHorizontal: 20, marginBottom: 12 },
  sectionTitleInline: { marginTop: 8, marginBottom: 4 },
  carouselContent: { paddingHorizontal: 20 },

  separator: { height: EPISODE_ROW_SEPARATOR, backgroundColor: EPISODE_SEPARATOR_COLOR, marginHorizontal: 20 },

  // empty
  emptyTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  emptySub: { color: "#A1A1AA", fontSize: 14, textAlign: "center" },

  // error
  errorTitle: { color: "#fff", fontSize: 18, fontWeight: "700", textAlign: "center" },
  errorSub: { color: "#A1A1AA", fontSize: 13, textAlign: "center", marginTop: 4 },
  retryBtn: { marginTop: 16, backgroundColor: "#7C3AED", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  retryText: { color: "#fff", fontWeight: "600" },

  // skeleton
  skel: { backgroundColor: "#18181B", borderRadius: 8 },
  skelCard: {
    height: 104,
    backgroundColor: "#18181B",
    borderRadius: 12,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  skelRow: { height: EPISODE_ROW_HEIGHT, backgroundColor: "#18181B", borderRadius: 8, marginHorizontal: 20, marginTop: 8 },
});
