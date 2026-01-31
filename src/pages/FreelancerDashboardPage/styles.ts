import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeFreelancerDashboardPageStyles = (theme: MD3Theme) => {
  const headerBg = "#000000";
  const borderH = Platform.OS === "web" ? 2 : 3;

  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    // Header wrapper + manual border (works on Android)
    appbar: {
      backgroundColor: headerBg,
      elevation: 0,
    },
    appbarInner: {
      backgroundColor: headerBg,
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

    // Better grid: use gap and 2 columns without fragile margins
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      gap: 12,
    },

    statCard: {
      width: "48%",
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      overflow: "hidden",
    },

    statCardContent: {
      alignItems: "center",
      paddingVertical: 18,
      paddingHorizontal: 16,
      gap: 10,
    },

    statIconContainer: {
      width: 54,
      height: 54,
      borderRadius: 27,
      backgroundColor: theme.colors.primaryContainer,
      alignItems: "center",
      justifyContent: "center",
    },

    statValue: {
      color: theme.colors.onSurface,
      fontWeight: "800",
      marginTop: 2,
    },

    statLabel: {
      color: theme.colors.onSurfaceVariant,
      textAlign: "center",
      opacity: 0.9,
    },

    section: {
      marginTop: 10,
      gap: 12,
    },

    sectionTitle: {
      color: theme.colors.onBackground,
      fontWeight: "800",
      letterSpacing: -0.2,
    },

    actionsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      gap: 12,
    },

    actionButton: {
      width: "48%",
      borderRadius: 14,
      borderColor: theme.colors.outlineVariant,
    },

    actionButtonContent: {
      paddingVertical: 10,
    },

    activityCard: {
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
    },

    activityCardContent: {
      padding: 18,
    },

    emptyStateText: {
      color: theme.colors.onSurfaceVariant,
      textAlign: "center",
      opacity: 0.75,
      lineHeight: 22,
    },

    list: {
      gap: 12,
    },

    testimonialHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },

    testimonialName: {
      color: theme.colors.onSurface,
      fontWeight: "800",
    },

    testimonialTitle: {
      color: theme.colors.onSurfaceVariant,
    },

    testimonialRating: {
      color: theme.colors.primary,
      fontWeight: "800",
    },

    testimonialComment: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },
  });
};
