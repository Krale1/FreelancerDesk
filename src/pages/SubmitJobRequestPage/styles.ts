import { Platform, StyleSheet } from "react-native";
import type { TextStyle, ViewStyle } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeSubmitJobRequestPageStyles = (theme: MD3Theme) => {
  const headerBg = "#000000";
  const borderH = Platform.OS === "web" ? 2 : 3;

  return StyleSheet.create<{
    screen: ViewStyle;
    appbarWrap: ViewStyle;
    appbar: ViewStyle;
    appbarTitle: TextStyle;
    appbarBorder: ViewStyle;
    scrollContent: ViewStyle;
    successBanner: ViewStyle;
    successBannerInner: ViewStyle;
    successBannerText: TextStyle;
    container: ViewStyle;
    header: ViewStyle;
    title: TextStyle;
    subtitle: TextStyle;
    card: ViewStyle;
    cardContent: ViewStyle;
    field: ViewStyle;
    saveButton: ViewStyle;
    saveButtonContent: ViewStyle;
    helper: TextStyle;
    loadingContainer: ViewStyle;
    errorContainer: ViewStyle;
    errorText: TextStyle;
    retryButton: ViewStyle;
  }>({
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

    successBanner: {
      position: "absolute",
      left: 16,
      right: 16,
      top: Platform.OS === "web" ? 66 : 62,
      zIndex: 50,
    },
    successBannerInner: {
      alignSelf: "center",
      backgroundColor: "#16a34a",
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 8,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.16)",
    },
    successBannerText: {
      color: "#fff",
      fontWeight: "800",
      letterSpacing: -0.1,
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

    field: {
      backgroundColor: theme.colors.surface,
    },

    saveButton: {
      borderRadius: 14,
      marginTop: 6,
    },

    saveButtonContent: {
      paddingVertical: 10,
    },

    helper: {
      marginTop: -8,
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
