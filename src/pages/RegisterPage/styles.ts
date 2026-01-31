import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeRegisterPageStyles = (theme: MD3Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    appbar: {
      backgroundColor: "#000000",
      borderBottomWidth: Platform.OS === "web" ? 1 : 2,
      borderBottomColor: theme.colors.primary,
    },

    content: {
      padding: 20,
      paddingBottom: 30,
    },
    container: {
      width: "100%",
      alignSelf: "center",
      maxWidth: Platform.OS === "web" ? 560 : undefined,
    },

    header: {
      marginTop: 6,
      marginBottom: 14,
      gap: 6,
    },

    title: {
      fontWeight: "800",
      color: theme.colors.onBackground,
    },

    subtitle: {
      color: theme.colors.onSurfaceVariant,
      lineHeight: 20,
    },

    card: {
      padding: 18,
      borderRadius: 18,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },

    sectionTitle: {
      marginBottom: 10,
    },

    roleRow: {
      flexDirection: "row",
      gap: 10,
    },

    roleBtn: {
      flex: 1,
      borderRadius: 14,
    },

    roleBtnContent: {
      paddingVertical: 6,
    },

    field: {
      marginTop: 10,
    },

    helper: {
      marginTop: 2,
      marginBottom: 2,
    },

    button: {
      marginTop: 14,
      borderRadius: 14,
    },

    buttonContent: {
      paddingVertical: 8,
    },

    footer: {
      marginTop: 14,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 6,
    },

    footerText: {
      color: theme.colors.onSurfaceVariant,
    },

    link: {
      color: theme.colors.primary,
      fontWeight: "700",
    },
  });
