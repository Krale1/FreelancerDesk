import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeFreelancerPortfolioPageStyles = (theme: MD3Theme) => {
  const headerBg = "#000000";
  const borderH = Platform.OS === "web" ? 2 : 3;

  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    // Header wrapper + manual border (Android-safe)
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
      gap: 22,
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

    // Section tabs/buttons
    sectionButtons: {
      flexDirection: "row",
      gap: 10,
      marginTop: 6,
    },

    sectionButton: {
      flex: 1,
      borderRadius: 14,
    },

    sectionButtonContent: {
      paddingVertical: 10,
    },

    // Section content
    section: {
      gap: 14,
      marginTop: 4,
    },

    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
    },

    sectionTitle: {
      color: theme.colors.onBackground,
      fontWeight: "800",
      letterSpacing: -0.2,
      flex: 1,
    },

    addButton: {
      borderRadius: 14,
    },

    addButtonContent: {
      paddingVertical: 8,
      paddingHorizontal: 10,
    },

    // Lists
    list: {
      gap: 12,
    },

    listItem: {
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      overflow: "hidden",
    },

    listItemContent: {
      padding: 16,
      gap: 10,
    },

    listItemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 12,
    },

    listItemTitle: {
      flex: 1,
      color: theme.colors.onSurface,
      fontWeight: "800",
      letterSpacing: -0.1,
    },

    listItemActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },

    listItemDescription: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },

    tagsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 2,
    },

    galleryActions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },

    galleryRow: {
      flexDirection: "row",
      gap: 10,
    },

    galleryThumb: {
      width: 120,
      height: 88,
      borderRadius: 12,
      backgroundColor: theme.colors.surfaceVariant,
    },

    galleryThumbLarge: {
      width: 150,
      height: 100,
      borderRadius: 12,
      backgroundColor: theme.colors.surfaceVariant,
    },

    galleryThumbWrap: {
      position: "relative",
    },

    galleryRemoveButton: {
      position: "absolute",
      top: -8,
      right: -8,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },

    galleryClearButton: {
      alignSelf: "flex-start",
    },

    tagChip: {
      backgroundColor: theme.colors.primaryContainer,
      maxWidth: "100%",
    },

    tagChipText: {
      color: theme.colors.onPrimaryContainer,
      fontSize: 11,
      fontWeight: "700",
    },

    linkButton: {
      alignSelf: "flex-start",
      marginTop: -6,
      marginLeft: -8,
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

    // Loading/Error
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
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

    // Dialog layout helpers
    dialog: {
      borderRadius: 18,
    },
    dialogContent: {
      gap: 14,
      paddingTop: 6,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    techAddButton: {
      borderRadius: 12,
      alignSelf: "flex-end",
    },
  });
};
