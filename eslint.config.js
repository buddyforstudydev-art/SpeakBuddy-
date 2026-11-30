const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  { ignores: ["tools/ai-runtime-lab/**"] },
  expoConfig,
]);
