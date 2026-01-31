import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeFreelancersListPageStyles = (theme: MD3Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    appbarWrap: {
      backgroundColor: "#000000",
    },

    appbar: {
      backgroundColor: "#000000",
      elevation: 0,
    },

    appbarTitle: {
      color: "#fff",
      fontWeight: "700",
      letterSpacing: -0.2,
    },

    appbarBorder: {
      height: Platform.OS === "web" ? 2 : 3,
      backgroundColor: theme.colors.primary,
    },

    list: {
      flex: 1,
    },

    listContent: {
      padding: 20,
      paddingTop: 14,
      paddingBottom: 30,

      // NOTE: "gap" works in newer RN/web. FlatList spacing here is mostly
      // handled via wrappers + columnWrapper.
      gap: 16,
    },

    columnWrapper: {
      // horizontal spacing between the 3 columns
      gap: 14,
    },

    headerContainer: {
      width: "100%",
      marginBottom: 10,
      gap: 16,
    },

    // ---- HERO ----
    hero: {
      borderRadius: 22,
      backgroundColor: theme.colors.surfaceVariant,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      overflow: "hidden",
    },

    heroAccent: {
      height: 6,
      width: "100%",
      backgroundColor: theme.colors.primary,
      opacity: 0.95,
    },

    heroContent: {
      paddingTop: 16,
      paddingBottom: 16,
    },

    heroTitle: {
      color: theme.colors.onSurface,
    },

    heroSubtitle: {
      marginTop: 8,
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },

    searchRow: {
      marginTop: 14,
      gap: 10,
    },

    searchRowDesktop: {
      flexDirection: "row",
      alignItems: "center",
    },

    search: {
      borderRadius: 16,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,

      // Make it feel more “primary”
      minHeight: 52,

      // Desktop: let it expand, count pill stays fixed
      flex: Platform.OS === "web" ? 1 : undefined,
    },

    searchInput: {
      minHeight: 0,
      color: theme.colors.onSurface,
      fontSize: 16,
    },

    countPill: {
      alignSelf: "flex-start",
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      borderRadius: 999,
      paddingVertical: 10,
      paddingHorizontal: 14,

      // Desktop: keep it aligned nicely next to search
      ...(Platform.OS === "web"
        ? {
            alignSelf: "stretch",
            justifyContent: "center",
          }
        : null),
    },

    countText: {
      color: theme.colors.onSurface,
    },

    heroHelper: {
      marginTop: 10,
      color: theme.colors.onSurfaceVariant,
    },

    // ---- SECTION HEADER ----
    sectionHeader: {
      gap: 4,
      marginTop: 2,
    },

    sectionTitle: {
      color: theme.colors.onBackground,
    },

    sectionSubtitle: {
      color: theme.colors.onSurfaceVariant,
    },

    // ---- GRID WRAP ----
    cardWrap: {
      width: "100%",
    },

    // Make 3 columns distribute evenly on web
    cardWrapDesktop: {
      flex: 1,
    },

    // ---- CARD ----
    card: {
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      overflow: "hidden",
    },

    cardContent: {
      paddingTop: 16,
      paddingBottom: 12,
    },

    cardTopRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },

    avatar: {
      backgroundColor: theme.colors.primary,
    },

    avatarLabel: {
      color: theme.colors.onPrimary,
      fontWeight: "700",
    },

    meta: {
      flex: 1,
      gap: 3,
    },

    name: {
      color: theme.colors.onSurface,
    },

    headline: {
      color: theme.colors.onSurfaceVariant,
    },

    bio: {
      marginTop: 10,
      color: theme.colors.onSurface,
      opacity: 0.9,
      lineHeight: 20,
    },

    chipsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 12,
    },

    chip: {
      backgroundColor: theme.colors.surfaceVariant,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },

    chipText: {
      color: theme.colors.onSurfaceVariant,
      fontSize: 12,
    },

    cardFooter: {
      paddingHorizontal: 16,
      paddingBottom: 16,
    },

    profileBtn: {
      borderRadius: 14,
    },

    profileBtnContent: {
      paddingVertical: 8,
    },

    profileBtnLabel: {
      fontSize: 14,
      fontWeight: "700",
    },

    error: {
      marginTop: 12,
      opacity: 0.8,
      textAlign: "center",
    },

    errorContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      gap: 16,
    },

    retryBtn: {
      marginTop: 8,
    },

    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 60,
      paddingHorizontal: 20,
    },

    emptyTitle: {
      color: theme.colors.onSurface,
      marginBottom: 8,
      textAlign: "center",
    },

    emptySubtitle: {
      color: theme.colors.onSurfaceVariant,
      textAlign: "center",
      opacity: 0.7,
    },

    listContentEmpty: {
      flexGrow: 1,
    },
  });
