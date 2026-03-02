// ==========================================
// Nature GO — Dynamic Expo Config
// ==========================================
// This file reads API keys from .env and injects them into the Expo config.
// The .env file is loaded automatically by Expo (SDK 49+).

const IS_DEV = process.env.APP_VARIANT === "development";

/** @type {import('expo/config').ExpoConfig} */
module.exports = ({ config }) => {
  const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  return {
    ...config,
    name: config.name ?? "NatureGo",
    slug: config.slug ?? "naturego",
    scheme: config.scheme ?? "naturego",

    ios: {
      ...config.ios,
      config: {
        ...config.ios?.config,
        googleMapsApiKey: googleMapsApiKey,
      },
    },

    android: {
      ...config.android,
      package: config.android?.package ?? "com.yourname.naturego",
      config: {
        ...config.android?.config,
        googleMaps: {
          apiKey: googleMapsApiKey,
        },
      },
    },
  };
};
