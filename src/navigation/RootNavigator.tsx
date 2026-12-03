import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { TabNavigator } from "./TabNavigator";
import { EpisodeDetailScreen } from "../screens/EpisodeDetailScreen";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

/** NativeStack raiz (Fase 1 #1): Tabs + EpisodeDetail, sem perder o player. */
export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#0F0F0F" } }}>
        <Stack.Screen name="Tabs" component={TabNavigator} />
        <Stack.Screen
          name="EpisodeDetail"
          component={EpisodeDetailScreen}
          options={{ headerShown: true, title: "Episódio", headerTintColor: "#fff", headerStyle: { backgroundColor: "#0F0F0F" } }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
