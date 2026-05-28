# NatureGo

A location-based mobile app that turns getting outside into a game — discover, log, and learn about nature wherever you are.

Built with Expo (React Native) for iOS, Android, and web.

## Features

- **Discover nearby nature** — find points of interest around your current location
- **Camera + sensors** — capture observations using the device camera (`expo-camera`) and motion sensors (`expo-sensors`)
- **GPS tracking** — real-time location with `expo-location`
- **Authentication** — sign-in flow via a dedicated `(auth)` route group
- **Audio** — record or play back audio observations with `expo-av`
- **Haptic feedback** — tactile cues using `expo-haptics`
- **Persistent storage** — local state via `@react-native-async-storage/async-storage`
- **Cross-platform** — iOS, Android, and web from a single codebase

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Expo SDK 55 + React Native 0.81 |
| Routing | `expo-router` v55 (file-based) |
| Language | TypeScript |
| Maps | Google Maps (key injected via `app.config.js`) |
| Storage | AsyncStorage |

## Project structure

```
app/
├── (auth)/         # sign-in / sign-up screens
├── (main)/         # authenticated app surface
├── _layout.tsx     # root layout
└── index.tsx       # entry / redirect
src/                # shared components, hooks, services
assets/             # images, fonts, icons
```

## Quick start

```bash
npm install
npm start            # Expo dev server (press i / a / w)
```

### Native builds

```bash
npm run android      # expo run:android
npm run ios          # expo run:ios
npm run web          # web preview
```

## Configuration

NatureGo uses a dynamic `app.config.js` that reads keys from `.env`:

```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=...
```

Create a `.env` file at the project root before building.

## Active branch

Development happens on the `max` branch.

## Status

In active development.

## License

MIT — see `LICENSE` once added.
