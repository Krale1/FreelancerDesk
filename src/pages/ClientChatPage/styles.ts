import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeClientChatPageStyles = (theme: MD3Theme) => {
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

    list: {
      flex: 1,
      paddingHorizontal: 16,
      paddingTop: 12,
    },

    listContent: {
      paddingBottom: 12,
      gap: 10,
    },

    rowOutgoing: {
      flexDirection: "row",
      justifyContent: "flex-end",
    },

    rowIncoming: {
      flexDirection: "row",
      justifyContent: "flex-start",
    },

    bubbleOutgoing: {
      maxWidth: "82%",
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 18,
      backgroundColor: theme.colors.primary,
    },

    bubbleIncoming: {
      maxWidth: "82%",
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 18,
      backgroundColor: theme.colors.surfaceVariant,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },

    bubbleMeta: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 4,
    },

    bubbleTime: {
      color: theme.colors.onPrimary,
      fontSize: 11,
      opacity: 0.8,
    },

    bubbleTitle: {
      color: theme.colors.onPrimary,
      fontWeight: "700",
      marginBottom: 4,
    },

    bubbleText: {
      color: theme.colors.onPrimary,
      lineHeight: 20,
    },

    bubbleTextIncoming: {
      color: theme.colors.onSurface,
      lineHeight: 20,
    },

    bubbleTimeIncoming: {
      color: theme.colors.onSurfaceVariant,
      fontSize: 11,
      opacity: 0.8,
    },

    composerWrap: {
      padding: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.background,
    },

    composerRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 10,
    },

    composerInput: {
      flex: 1,
      backgroundColor: theme.colors.surfaceVariant,
    },

    sendButton: {
      marginBottom: 2,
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
