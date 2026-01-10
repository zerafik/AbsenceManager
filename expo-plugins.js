// expo-plugins.js
module.exports = {
  prebuild: async (config) => {
    // Désactive bridgeless pour iOS
    if (config.ios) {
      config.ios.newArchEnabled = false;
      config.ios.bridgelessEnabled = false;
    }
    return config;
  },
};