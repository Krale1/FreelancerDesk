import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeFreelancerProfileSettingsPageStyles = (theme: MD3Theme) => {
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
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 20,
      gap: 20,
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

    card: {
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      overflow: "hidden",
    },

    cardContent: {
      padding: 16,
      gap: 14,
    },

    avatarRow: {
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

    avatarMeta: {
      flex: 1,
      gap: 4,
    },

    sectionTitle: {
      color: theme.colors.onBackground,
      fontWeight: "700",
    },

    field: {
      backgroundColor: theme.colors.surface,
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },

    skillInput: {
      flex: 1,
    },

    skillAddButton: {
      borderRadius: 12,
    },

    skillsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },

    skillChip: {
      backgroundColor: theme.colors.primaryContainer,
      maxWidth: "100%",
    },

    skillChipText: {
      color: theme.colors.onPrimaryContainer,
      fontSize: 11,
      fontWeight: "700",
    },

    saveButton: {
      borderRadius: 14,
      marginTop: 4,
    },

    saveButtonContent: {
      paddingVertical: 10,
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
