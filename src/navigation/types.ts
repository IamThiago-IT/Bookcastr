import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";

/** Abas da navegação inferior (TabNavigator). */
export type TabParamList = {
  /** Início — Home com Últimos Lançamentos + Todos Episódios */
  Home: undefined;
  /** Buscar — placeholder Fase 1 (implementação Fase 3) */
  Search: undefined;
  /** Biblioteca — placeholder Fase 1 (implementação Fase 3) */
  Library: undefined;
};

/** Pilha raiz (RootNavigator). */
export type RootStackParamList = {
  /** Container das abas */
  Tabs: NavigatorScreenParams<TabParamList>;
  /** Detalhe do episódio (placeholder Fase 1; completa Fase 3) */
  EpisodeDetail: { id: string };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
