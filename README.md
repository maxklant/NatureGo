# NatureGo

A Pokémon GO-style mobile game where players walk to real public trees in the Netherlands, identify plants using the PlantNet camera API, and collect them through growth stages.

Built during a hackathon. Android demo available below.

## Demo

<video src="https://github.com/maxklant/NatureGo/releases/download/v1.0/demo.mp4" controls width="360"></video>

## Download

**[Download APK (Android)](app-release.apk)**

Sideload it on any Android device: Settings → Security → Install unknown apps.

## Stack

- Expo + React Native + TypeScript
- Google Maps (react-native-maps)
- PlantNet API — plant identification via camera
- Zustand stores for all game state
- AsyncStorage for local persistence
- Dutch public tree dataset (bomen openbare ruimte)

## Features

- Walk to real trees on the map
- Scan a plant with the camera to identify and catch it
- Growth stages: Seedling → Sapling → Young → Adult
- Field guide to browse your collection
- Nursery, Gym, and Grove mechanics
- Bonsai mini-game

## Build from source

```bash
npm install
npm run android   # requires Android SDK / connected device
```

Needs a `.env` with:
```
GOOGLE_MAPS_API_KEY=...
EXPO_PUBLIC_PLANTNET_API_KEY=...
```
