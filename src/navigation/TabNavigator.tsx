import { StyleSheet, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HomeScreen } from "../screens/HomeScreen";
import { SearchScreen } from "../screens/SearchScreen";
import { LibraryScreen } from "../screens/LibraryScreen";
import { MiniPlayer } from "../components/MiniPlayer";
import { usePlayerStore, useCurrentEpisode } from "../store/playerStore";
import type { TabParamList } from "./types";

const Tab = createBottomTabNavigator<TabParamList>();

/** Altura base da tab bar (sem safe-area inferior). */
export const TAB_BAR_HEIGHT = 56;
/** Altura do MiniPlayer docked. */
export const MINI_PLAYER_HEIGHT = 64;

type IconName = React.ComponentProps<typeof Ionicons>["name"];

function tabIcon(routeName: keyof TabParamList, focused: boolean): IconName {
  switch (routeName) {
    case "Home":
      return focused ? "home" : "home-outline";
    case "Search":
      return focused ? "search" : "search-outline";
    case "Library":
      return focused ? "library" : "library-outline";
    default:
      return "ellipse-outline";
  }
}

/**
 * Bottom Tabs (Fase 1 #1): Início | Buscar | Biblioteca.
 * tabBar escura (#0F0F0F), Ionicons, headerShown: false.
 * MiniPlayer docked acima da TabBar (não coberto).
 */
export function TabNavigator() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = TAB_BAR_HEIGHT + insets.bottom;

  // MiniPlayer ligado ao playerStore (Fase 1). Som real na Fase 2 (#3).
  const episode = useCurrentEpisode();
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const screenOptions = ({ route }: { route: { name: keyof TabParamList } }): BottomTabNavigationOptions => ({
    headerShown: false,
    tabBarActiveTintColor: "#7C3AED",
    tabBarInactiveTintColor: "#A1A1AA",
    tabBarStyle: {
      backgroundColor: "#0F0F0F",
      borderTopColor: "#27272A",
      borderTopWidth: 1,
      height: tabBarHeight,
      paddingBottom: insets.bottom,
      paddingTop: 6,
    },
    tabBarIcon: ({ focused, color, size }) => (
      <Ionicons name={tabIcon(route.name, focused)} size={size} color={color} />
    ),
  });

  return (
    <View style={styles.container}>
      <Tab.Navigator screenOptions={screenOptions}>
        <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Início" }} />
        <Tab.Screen name="Search" component={SearchScreen} options={{ title: "Buscar" }} />
        <Tab.Screen name="Library" component={LibraryScreen} options={{ title: "Biblioteca" }} />
      </Tab.Navigator>

      <MiniPlayer
        episode={episode}
        isPlaying={isPlaying}
        onPlayPause={togglePlay}
        onExpand={() => {}}
        bottom={tabBarHeight + 12}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
