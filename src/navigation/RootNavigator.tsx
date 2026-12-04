import { NavigationContainer, type LinkingOptions } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { TabNavigator } from "./TabNavigator";
import { EpisodeDetailScreen } from "../screens/EpisodeDetailScreen";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Fase 3 #6 — deep link bookcastr://episode/:id + rotas. */
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["bookcastr://", "https://bookcastr.app", "https://www.bookcastr.app"],
  config: {
    screens: {
      Tabs: {
        screens: {
          Home: "home",
          Search: "search",
          Library: "library",
        },
      },
      EpisodeDetail: "episode/:id",
    },
  },
};

/** NativeStack raiz: Tabs + EpisodeDetail, sem perder o player. */
export function RootNavigator() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#0F0F0F" } }}>
        <Stack.Screen name="Tabs" component={TabNavigator} />
        <Stack.Screen
          name="EpisodeDetail"
          component={EpisodeDetailScreen}
          options={{
            headerShown: true,
            title: "Episódio",
            headerTintColor: "#fff",
            headerStyle: { backgroundColor: "#0F0F0F" },
            headerBackTitle: "Voltar",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
