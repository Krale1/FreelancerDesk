import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeFreelancerClientsPageStyles = (theme: MD3Theme) => {
  const headerBg = "#000000";
  const borderH = Platform.OS === "web" ? 2 : 3;

  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    appbarWrap: {
      backgroundColor: headerBg,
    },
    appbar: {
      backgroundColor: headerBg,
      elevation: 0,
    },
    appbarTitle: {
      color: "#fff",
      fontWeight: "700",
      letterSpacing: -0.2,
    },
    appbarBorder: {
      height: borderH,
      backgroundColor: theme.colors.primary,
    },

    scrollContent: {
      paddingBottom: Platform.OS === "web" ? 40 : 120,
    },

    container: {
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 20,
      gap: 18,
    },

    header: {
      gap: 6,
      marginTop: 2,
    },

    title: {
      color: theme.colors.onBackground,
      fontWeight: "800",
      letterSpacing: -0.3,
    },

    subtitle: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },

    list: {
      gap: 12,
    },

    card: {
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      overflow: "hidden",
    },

    cardContent: {
      padding: 16,
      gap: 10,
    },

    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },

    avatar: {
      backgroundColor: theme.colors.primaryContainer,
    },

    avatarLabel: {
      color: theme.colors.onPrimaryContainer,
      fontWeight: "700",
    },

    cardTitle: {
      color: theme.colors.onSurface,
      fontWeight: "800",
    },

    metaText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },

    statsRow: {
      flexDirection: "row",
      gap: 12,
    },

    statChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: theme.colors.surfaceVariant,
    },

    statLabel: {
      fontSize: 12,
      fontWeight: "700",
      color: theme.colors.onSurfaceVariant,
    },

    emptyState: {
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      overflow: "hidden",
    },

    emptyStateContent: {
      paddingVertical: 24,
      paddingHorizontal: 18,
      alignItems: "center",
      gap: 10,
    },

    emptyStateText: {
      color: theme.colors.onSurfaceVariant,
      textAlign: "center",
      opacity: 0.75,
      lineHeight: 20,
    },

    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      gap: 12,
    },

    errorContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      gap: 16,
    },

    errorText: {
      color: theme.colors.error,
      textAlign: "center",
    },

    retryButton: {
      marginTop: 4,
      borderRadius: 14,
    },
  });
};
