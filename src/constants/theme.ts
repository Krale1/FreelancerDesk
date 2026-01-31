import {
  MD3DarkTheme,
  MD3LightTheme,
  type MD3Theme,
  configureFonts,
} from "react-native-paper";
import { DarkTheme as NavDarkTheme, DefaultTheme as NavLightTheme } from "@react-navigation/native";

const PURPLE_PRIMARY = "#8B5CF6";
const PINK_SECONDARY = "#F472B6";
const INK = "#0F172A";

const fonts = configureFonts({
  config: {
    fontFamily: "Inter_400Regular",
  },
});

export const paperLightTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 14,
  fonts,
  colors: {
    ...MD3LightTheme.colors,
    primary: PURPLE_PRIMARY,
    secondary: PINK_SECONDARY,
    background: "#F6F7FB",
    surface: "#FFFFFF",
    surfaceVariant: "#F1F5F9",
    outline: "#D6DEE8",
    outlineVariant: "#E6EDF5",
    primaryContainer: "#EDE9FE",
    onPrimaryContainer: INK,
    secondaryContainer: "#FCE7F3",
    onSecondaryContainer: INK,
  },
};

export const paperDarkTheme: MD3Theme = {
  ...MD3DarkTheme,
  roundness: 14,
  fonts,
  colors: {
    ...MD3DarkTheme.colors,
    primary: PURPLE_PRIMARY,
    secondary: PINK_SECONDARY,
    onPrimary: "#FFFFFF",
    background: "#070A0F",
    surface: "#11102A",
    surfaceVariant: "#17163A",
    outline: "#2A294D",
    outlineVariant: "#23224A",
    primaryContainer: "#1A1633",
    onPrimaryContainer: "#EDE9FE",
    secondaryContainer: "#2A1426",
    onSecondaryContainer: "#FCE7F3",
  },
};

export const navigationLightTheme = {
  ...NavLightTheme,
  colors: {
    ...NavLightTheme.colors,
    primary: PURPLE_PRIMARY,
    background: paperLightTheme.colors.background,
    card: paperLightTheme.colors.surface,
    text: INK,
    border: paperLightTheme.colors.outlineVariant,
  },
};

export const navigationDarkTheme = {
  ...NavDarkTheme,
  colors: {
    ...NavDarkTheme.colors,
    primary: paperDarkTheme.colors.primary,
    background: paperDarkTheme.colors.background,
    card: paperDarkTheme.colors.surface,
    text: "#E5E7EB",
    border: paperDarkTheme.colors.outlineVariant,
  },
};


