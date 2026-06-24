// ==========================================
// Nature GO — Dynamic Expo Config
// ==========================================
// API keys are read from .env (never hardcoded in app.json)

/** @type {import('expo/config').ExpoConfig} */
module.exports = ({ config }) => {
  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY ?? "";

  return {
    ...config,
    android: {
      ...config.android,
      config: {
        ...config.android?.config,
        googleMaps: { apiKey: googleMapsApiKey },
      },
    },
    plugins: [
      "expo-router",
      [
        "expo-location",
        {
          locationAlwaysAndWhenInUsePermission:
            "Nature GO needs your location to show nearby specimens and track walking distance.",
        },
      ],
      [
        "react-native-maps",
        { googleMapsApiKey },
      ],
    ],
  };
};
