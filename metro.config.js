const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// expo-sqlite loads its bundled WebAssembly database on web.
if (!config.resolver.assetExts.includes("wasm")) {
  config.resolver.assetExts.push("wasm");
}

// SQLite's web worker requires SharedArrayBuffer. Preserve any middleware
// already installed by Expo or another Metro configuration layer.
const metroConfig = withNativeWind(config, { input: "./global.css" });
const enhanceMiddleware = metroConfig.server.enhanceMiddleware;

metroConfig.server.enhanceMiddleware = (middleware, metroServer) => {
  const enhancedMiddleware = enhanceMiddleware
    ? enhanceMiddleware(middleware, metroServer)
    : middleware;

  return (req, res, next) => {
    res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    return enhancedMiddleware(req, res, next);
  };
};

module.exports = metroConfig;
