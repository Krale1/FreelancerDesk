import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, useTheme } from "react-native-paper";
import type { NavigatorScreenParams } from "@react-navigation/native";

import { BrowseNavigator } from "./BrowseNavigator";
import { ClientMessagesNavigator, type ClientMessagesStackParamList } from "./ClientMessagesNavigator";
import ClientProfilePage from "../pages/ClientProfilePage";
import ClientRequestsPage from "../pages/ClientRequestsPage";
import { useAuth } from "../context/AuthContext";
import { useNotificationCounts } from "../notifications";

export type ClientTabParamList = {
  Freelancers: undefined;
  Requests: undefined;
  Messages: NavigatorScreenParams<ClientMessagesStackParamList> | undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<ClientTabParamList>();

export function ClientNavigator() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { counts } = useNotificationCounts(user?.id ?? "");

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.outlineVariant,
          height: Platform.OS === "web" ? 64 : 56 + Math.max(insets.bottom, 8),
          paddingBottom: Platform.OS === "web" ? 8 : Math.max(insets.bottom, 8),
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarBadgeStyle: {
          backgroundColor: "#e11d48",
          color: "#fff",
        },
      }}
    >
      <Tab.Screen
        name="Freelancers"
        component={BrowseNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="account-search" size={size} color={color} />
          ),
          tabBarLabel: "Freelancers",
        }}
      />
      <Tab.Screen
        name="Requests"
        component={ClientRequestsPage}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="clipboard-text" size={size} color={color} />
          ),
          tabBarLabel: "My Requests",
          tabBarBadge: counts.requests > 0 ? counts.requests : undefined,
        }}
      />
      <Tab.Screen
        name="Messages"
        component={ClientMessagesNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="message-outline" size={size} color={color} />
          ),
          tabBarLabel: "My Messages",
          tabBarBadge: counts.messages > 0 ? counts.messages : undefined,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ClientProfilePage}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="account-circle" size={size} color={color} />
          ),
          tabBarLabel: "Profile",
        }}
      />
    </Tab.Navigator>
  );
}
