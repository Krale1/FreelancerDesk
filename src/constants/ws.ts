import { Platform } from "react-native";

const LOCALHOST_WS_URL = "ws://localhost:4001";
const ANDROID_EMULATOR_WS_URL = "ws://10.0.2.2:4001";

export const WS_BASE_URL = Platform.select({
  android: ANDROID_EMULATOR_WS_URL,
  ios: LOCALHOST_WS_URL,
  default: LOCALHOST_WS_URL,
})!;

