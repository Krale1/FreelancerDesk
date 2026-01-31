import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigatorScreenParams } from "@react-navigation/native";
import React from "react";
import { Platform, View } from "react-native";

import { AuthNavigator } from "./AuthNavigator";
import type { AuthStackParamList } from "./AuthNavigator";
import { ClientNavigator } from "./ClientNavigator";
import { FreelancerNavigator } from "./FreelancerNavigator";
import { useAuth } from "../context/AuthContext";
import {
  ActivityIndicator,
  Button,
  Text,
  useTheme,
} from "react-native-paper";
import { PublicNavigator } from "./PublicNavigator";

type RootStackParamList = {
  Public: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Client: undefined;
  Freelancer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
export function RootNavigator() {
  const theme = useTheme();
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }
  const navKey = isAuthenticated ? `authed-${user?.role ?? "user"}` : "guest";
  const isFreelancer = isAuthenticated && user?.role === "freelancer";
  const isClient = isAuthenticated && user?.role === "client";
  const initialRoute = isAuthenticated
    ? user?.role === "freelancer"
      ? "Freelancer"
      : "Client"
    : "Public";

  return (
    <Stack.Navigator
      key={navKey}
      initialRouteName={initialRoute}
      screenOptions={({ navigation, route }) => {
        if (route.name === "Public") {
          return {};
        }
        return {
          headerShown: route.name === "Auth" || route.name === "Freelancer" || route.name === "Client" ? false : true,
          headerTitle: "",
          headerShadowVisible: false,
          headerTransparent: false,
          headerStyle: {
            backgroundColor: "#000000",
            borderBottomWidth: Platform.OS === "web" ? 2 : 3,
            borderBottomColor: theme.colors.primary,
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          },
          headerLeft: () => (
            <Text
              variant="titleMedium"
              style={{ marginLeft: 12, fontWeight: "400", color: theme.colors.onBackground }}
            >
              Freelance Desk
            </Text>
          ),
          headerRight: () => null,
        };
      }}
    >
      {!isAuthenticated && (
        <Stack.Screen
          name="Public"
          component={PublicNavigator}
          options={({ navigation }) => {
            const state = navigation.getState();
            const publicRoute = state?.routes?.find((r: { name: string }) => r.name === "Public");
            const publicState = publicRoute?.state as { routes: Array<{ name: string }>; index: number } | undefined;
            const currentRoute = publicState?.routes?.[publicState?.index || 0];
            const isFreelancerProfile = currentRoute?.name === "FreelancerProfile";
            const isSubmitRequest = currentRoute?.name === "SubmitJobRequest";
            const isSubmitMessage = currentRoute?.name === "SubmitMessage";

            return { headerShown: false };
          }}
        />
      )}
      {!isAuthenticated && (
        <Stack.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />
      )}
      {isFreelancer && (
        <Stack.Screen
          name="Freelancer"
          component={FreelancerNavigator}
          options={{ headerShown: false }}
        />
      )}
      {isClient && (
        <Stack.Screen
          name="Client"
          component={ClientNavigator}
          options={{ headerShown: false }}
        />
      )}
    </Stack.Navigator>
  );
}


