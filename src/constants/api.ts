import { Platform } from "react-native";

const LOCALHOST_BASE_URL = "http://localhost:4000";
const ANDROID_EMULATOR_BASE_URL = "http://10.0.2.2:4000";

export const API_BASE_URL = Platform.select({
  android: ANDROID_EMULATOR_BASE_URL,
  ios: LOCALHOST_BASE_URL,
  default: LOCALHOST_BASE_URL,
})!;
