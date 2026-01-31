import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, useTheme } from "react-native-paper";

import FreelancerDashboardPage from "../pages/FreelancerDashboardPage";
import FreelancerPortfolioPage from "../pages/FreelancerPortfolioPage";
import FreelancerProfileSettingsPage from "../pages/FreelancerProfileSettingsPage";
import FreelancerContractsPage from "../pages/FreelancerContractsPage";
import FreelancerInvoicesPage from "../pages/FreelancerInvoicesPage";
import FreelancerClientsPage from "../pages/FreelancerClientsPage";
import { FreelancerMessagesNavigator } from "./FreelancerMessagesNavigator";
import { useAuth } from "../context/AuthContext";
import { useNotificationCounts } from "../notifications";

export type FreelancerTabParamList = {
  Dashboard: undefined;
  Portfolio: { openDialog?: "project" | "service" } | undefined;
  Clients: undefined;
  Invoices: undefined;
  Contracts: undefined;
  Messages: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<FreelancerTabParamList>();

export function FreelancerNavigator() {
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
        name="Dashboard"
        component={FreelancerDashboardPage}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="view-dashboard" size={size} color={color} />
          ),
          tabBarLabel: "Dashboard",
        }}
      />
      <Tab.Screen
        name="Portfolio"
        component={FreelancerPortfolioPage}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="briefcase" size={size} color={color} />
          ),
          tabBarLabel: "Portfolio",
        }}
      />
      <Tab.Screen
        name="Clients"
        component={FreelancerClientsPage}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="account-group" size={size} color={color} />
          ),
          tabBarLabel: "Clients",
        }}
      />
      <Tab.Screen
        name="Invoices"
        component={FreelancerInvoicesPage}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="file-document" size={size} color={color} />
          ),
          tabBarLabel: "Invoices",
        }}
      />
      <Tab.Screen
        name="Contracts"
        component={FreelancerContractsPage}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="file-sign" size={size} color={color} />
          ),
          tabBarLabel: "Contracts",
          tabBarBadge: counts.contracts > 0 ? counts.contracts : undefined,
        }}
      />
      <Tab.Screen
        name="Messages"
        component={FreelancerMessagesNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon source="message-outline" size={size} color={color} />
          ),
          tabBarLabel: "Messages",
          tabBarBadge: counts.messages > 0 ? counts.messages : undefined,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={FreelancerProfileSettingsPage}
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

