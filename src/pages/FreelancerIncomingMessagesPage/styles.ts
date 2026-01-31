import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeFreelancerIncomingMessagesPageStyles = (theme: MD3Theme) => {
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
      paddingBottom: Platform.OS === "web" ? 40 : 100,
    },

    container: {
      paddingHorizontal: 16,
      paddingTop: 18,
      paddingBottom: 20,
      gap: 12,
    },

    header: {
      gap: 6,
      marginTop: 2,
      paddingHorizontal: 4,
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

    bubbleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
    },

    avatar: {
      backgroundColor: theme.colors.primaryContainer,
    },

    avatarLabel: {
      color: theme.colors.onPrimaryContainer,
      fontWeight: "700",
    },

    bubble: {
      maxWidth: "78%",
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 16,
      backgroundColor: theme.colors.surface,
    },

    bubbleMeta: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 4,
    },

    bubbleName: {
      color: theme.colors.onSurfaceVariant,
      fontSize: 11,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.4,
    },

    bubbleTime: {
      color: theme.colors.onSurfaceVariant,
      fontSize: 11,
      opacity: 0.8,
    },

    bubbleTitle: {
      color: theme.colors.onSurface,
      fontWeight: "700",
      marginBottom: 4,
    },

    bubbleText: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },

    emptyState: {
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      overflow: "hidden",
    },

    emptyStateContent: {
      paddingVertical: 28,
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
