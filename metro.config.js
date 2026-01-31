// metro.config.js
// Fixes Expo web bundling for expo-sqlite (needs .wasm treated as an asset)
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Ensure Metro can bundle WebAssembly used by expo-sqlite on web.
config.resolver.assetExts = Array.from(
  new Set([...(config.resolver.assetExts || []), "wasm"])
);
// Avoid Metro export-map warnings from packages that provide legacy entrypoints.
config.resolver.unstable_enablePackageExports = false;

module.exports = config;


