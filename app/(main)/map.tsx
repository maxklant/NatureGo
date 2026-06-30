// ==========================================
// Nature GO  Live Map Screen
// Terrain map + GPS character + Real tree markers + Gyms
// ==========================================
import BattleScreen from "@/src/components/BattleScreen";
import CatchMiniGame from "@/src/components/CatchMiniGame";
import ScannerModal from "@/src/components/ScannerModal";
import { GAME } from "@/src/constants/game";
import { MAP_STYLE_NATUREGO } from "@/src/constants/mapStyle";
import {
  COLORS,
  getSpecimenEmoji,
  KINGDOM_EMOJI,
  RARITY_COLORS,
  RARITY_LABELS,
  RARITY_STARS,
} from "@/src/constants/theme";
import { Rarity, Spawn } from "@/src/constants/types";
import { getGymEmoji, Gym, GYMS } from "@/src/data/gyms";
import { SPECIMENS_MAP } from "@/src/data/specimens";
import {
  generateRandomSpawns,
  getTreeSpawnsNear,
  prewarmTreeData,
} from "@/src/data/treeData";
import {
  requestLocationPermission,
  startLocationTracking,
} from "@/src/services/location";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useBonsaiStore } from "@/src/store/useBonsaiStore";
import { useGameStore } from "@/src/store/useGameStore";
import { useGroveStore } from "@/src/store/useGroveStore";
import { GymCharacter, useGymStore } from "@/src/store/useGymStore";
import { usePlantomonStore } from "@/src/store/usePlantomonStore";
import { useThemeStore } from "@/src/store/useThemeStore";
import Constants from "expo-constants";
import { Magnetometer } from "expo-sensors";
import React, {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from "react-native-maps";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// ---- Error boundary: catches render errors and shows them instead of crashing ----
class MapErrorBoundary extends Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  state = { error: null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message + '\n' + (e as Error).stack : String(e) };
  }
  render() {
    if (this.state.error) {
      return (
        <View style={{ flex: 1, backgroundColor: '#0D1B0E', padding: 24, justifyContent: 'center' }}>
          <Text style={{ color: '#EF5350', fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>
            Map Error (tap to copy)
          </Text>
          <Text selectable style={{ color: '#F1F8E9', fontSize: 11, fontFamily: 'monospace' }}>
            {this.state.error}
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

// Expo Go cannot load native modules like react-native-maps
const IS_EXPO_GO =
  Constants.executionEnvironment === "storeClient" ||
  // @ts-ignore — fallback for older Constants shape
  Constants.appOwnership === "expo";

// Default region (Apeldoorn city centre) shown before GPS fix
const DEFAULT_REGION = {
  latitude: 52.2134,
  longitude: 5.9644,
  latitudeDelta: 0.008,
  longitudeDelta: 0.008,
};

//  Helpers
function haversineKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const aa =
    sinLat * sinLat +
    Math.cos((a.latitude * Math.PI) / 180) *
      Math.cos((b.latitude * Math.PI) / 180) *
      sinLon *
      sinLon;
  return R * 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
}

function distanceM(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  return haversineKm(a, b) * 1000;
}

//  Character marker
function CharacterMarker({
  heading,
  avatar,
}: {
  heading: number;
  avatar: string;
}) {
  return (
    <View style={charStyles.wrapper}>
      {/* Heading direction arrow rotates with compass */}
      <View
        style={[
          charStyles.headingWrap,
          { transform: [{ rotate: `${heading}deg` }] },
        ]}
      >
        <View style={charStyles.arrow} />
      </View>
      {/* Soft GPS ring */}
      <View style={charStyles.ring} />
      {/* Avatar bubble */}
      <View style={charStyles.bubble}>
        <Text style={charStyles.avatarText}>{avatar}</Text>
      </View>
    </View>
  );
}

const charStyles = StyleSheet.create({
  wrapper: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  headingWrap: {
    position: "absolute",
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderBottomWidth: 14,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#4CAF50",
    marginTop: 0,
  },
  ring: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: "#4CAF50",
    backgroundColor: "rgba(76,175,80,0.12)",
  },
  bubble: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1A2E1B",
    borderWidth: 2,
    borderColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  avatarText: { fontSize: 18 },
});

//  Tree marker
function TreeMarker({
  rarity,
  caught,
  kingdom,
  seedFamilyId,
}: {
  rarity: Rarity;
  caught: boolean;
  kingdom: "Tree" | "Plant";
  seedFamilyId: number;
}) {
  return (
    <View
      style={[
        treeStyles.dot,
        {
          borderColor: RARITY_COLORS[rarity],
        },
      ]}
    >
      <Text style={treeStyles.emoji}>
        {getSpecimenEmoji(seedFamilyId, kingdom)}
      </Text>
    </View>
  );
}

const treeStyles = StyleSheet.create({
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(13,27,14,0.92)",
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  emoji: { fontSize: 15 },
});

// ==========================================
// Main Screen Component
// ==========================================
function MapScreenInner() {
  const mapRef = useRef<MapView>(null);
  const theme = useThemeStore((s) => s.theme);

  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [heading, setHeading] = useState(0);
  const [followUser, setFollowUser] = useState(true);
  const [nearbySpawns, setNearbySpawns] = useState<Spawn[]>([]);
  const [nearbyGyms, setNearbyGyms] = useState<Gym[]>([]);
  const [selectedSpawn, setSelectedSpawn] = useState<Spawn | null>(null);
  const [selectedGym, setSelectedGym] = useState<Gym | null>(null);
  const [miniGameSpawn, setMiniGameSpawn] = useState<Spawn | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [listVisible, setListVisible] = useState(false);
  const [battleCharId, setBattleCharId] = useState<string | null>(null);
  const [battleVisible, setBattleVisible] = useState(false);
  const [battleGymRef, setBattleGymRef] = useState<Gym | null>(null);

  const sheetAnim = useRef(new Animated.Value(0)).current;
  const listAnim = useRef(new Animated.Value(0)).current;
  const lastLocationRef = useRef<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const stopTrackingRef = useRef<(() => void) | null>(null);
  const lastMoveTimeRef = useRef<number>(0);

  const { user, addXp, addKm } = useAuthStore();
  const {
    collections,
    loadCollections,
    addCollection,
    setSpawns,
    hasCollected,
  } = useGameStore();
  const { loadSlots, updateWalkedKm } = useGroveStore();
  const { initialize: initBonsai, updateWalkedKm: updateEggKm } =
    useBonsaiStore();
  const {
    characters: gymCharacters,
    initialize: initGym,
    battleGym,
    incrementChallengeProgress,
  } = useGymStore();
  const {
    plantomons,
    addCandyForCatch,
    markSpawnCaught,
    isSpawnCaught,
    initialize: initPlantomon,
  } = usePlantomonStore();

  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // On web the stub MapView never fires onMapReady, so fake it immediately.
  useEffect(() => {
    if (Platform.OS === 'web') setMapReady(true);
  }, []);

  // Detect Google Maps load failure (invalid API key, no internet, etc.)
  useEffect(() => {
    if (mapReady) return;
    const timer = setTimeout(() => {
      if (!mapReady) {
        setMapError(
          'Google Maps failed to load.\n\nCheck that your internet is on. If the map stays blank, the API key may need to be updated for this build.',
        );
      }
    }, 12000);
    return () => clearTimeout(timer);
  }, [mapReady]);

  //  Track mount state to prevent state updates after unmount
  const isMountedRef = useRef(true);
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  //  Pre-warm tree data and initialize stores on mount
  useEffect(() => {
    try { prewarmTreeData(); } catch (e) { console.warn('[Map] prewarmTreeData:', e); }
    loadCollections().catch(() => {});
    loadSlots().catch(() => {});
    initBonsai().catch(() => {});
    initGym().catch(() => {});
    initPlantomon().catch(() => {});
  }, []);

  //  Start location tracking only after the map is fully ready (or has errored).
  //  Deferring until mapReady ensures the native MapView is stable before we
  //  start delivering location updates to it — this prevents a race condition
  //  on Android where granting location permission can trigger an Activity
  //  restart while the map is still initializing.
  const locationStartedRef = useRef(false);
  useEffect(() => {
    if (locationStartedRef.current) return;
    if (!mapReady && !mapError) return;
    locationStartedRef.current = true;
    startWatching();
    return () => {
      stopTrackingRef.current?.();
    };
  }, [mapReady, mapError]);

  //  Refresh nearby trees + gyms when location changes
  useEffect(() => {
    if (!userLocation) return;
    const { latitude, longitude } = userLocation;

    try {
    // Real trees within 100m
    let spawns = getTreeSpawnsNear(
      latitude,
      longitude,
      GAME.TREE_VISIBLE_RADIUS_M,
      GAME.MAX_VISIBLE_SPAWNS,
    );

    // If no real trees nearby, generate random spawns as fallback
    if (spawns.length === 0) {
      spawns = generateRandomSpawns(
        latitude,
        longitude,
        GAME.MAX_VISIBLE_SPAWNS,
        GAME.TREE_VISIBLE_RADIUS_M,
      );
    }

    // 20% chance to inject extra random plant/tree spawns
    if (Math.random() < GAME.RANDOM_SPAWN_CHANCE) {
      const extraCount = Math.floor(Math.random() * GAME.RANDOM_SPAWN_MAX) + 1;
      const extras = generateRandomSpawns(
        latitude,
        longitude,
        extraCount,
        GAME.TREE_VISIBLE_RADIUS_M,
      );
      spawns = [...spawns, ...extras];
    }

    // Cap at MAX_VISIBLE_SPAWNS
    spawns = spawns.slice(0, GAME.MAX_VISIBLE_SPAWNS);

    // Filter out already-caught spawns
    spawns = spawns.filter((s) => !isSpawnCaught(s.id));

    setNearbySpawns(spawns);
    setSpawns(spawns);

    // Show ALL gyms on the map at all times
    setNearbyGyms(GYMS);
    } catch (e) { console.warn('[Map] location update error:', e); }

    if (followUser && mapRef.current && mapReady) {
      try {
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.001,
            longitudeDelta: 0.001,
          },
          400,
        );
      } catch {}
    }
  }, [userLocation, mapReady]);

  //  Compass (magnetometer)
  useEffect(() => {
    if (Platform.OS === "web") return;
    let sub: ReturnType<typeof Magnetometer.addListener> | null = null;
    try {
      Magnetometer.setUpdateInterval(150);
      sub = Magnetometer.addListener((data) => {
        if (
          Date.now() - lastMoveTimeRef.current >
          GAME.COMPASS_MOVE_THRESHOLD_MS
        )
          return;
        let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
        angle = (90 - angle + 360) % 360;
        setHeading(angle);
      });
    } catch {
      // Magnetometer unavailable
    }
    return () => sub?.remove();
  }, []);

  //  Location tracking
  const startWatching = useCallback(async () => {
    try {
      const granted = await requestLocationPermission();
      if (!granted) {
        Alert.alert(
          "Location Required",
          "NatureGo needs GPS to find trees near you.",
          [{ text: "OK" }],
        );
        return;
      }
      const stop = startLocationTracking((coords) => {
        const { latitude, longitude } = coords;
        if (lastLocationRef.current) {
          const deltaKm = haversineKm(lastLocationRef.current, {
            latitude,
            longitude,
          });
          if (deltaKm > 0.005 && deltaKm < 0.5) {
            updateWalkedKm(deltaKm);
            updateEggKm(deltaKm);
            addKm(deltaKm);
            lastMoveTimeRef.current = Date.now();
          }
        }
        lastLocationRef.current = { latitude, longitude };
        if (isMountedRef.current) {
          setUserLocation({ latitude, longitude });
        }
      });
      stopTrackingRef.current = stop;
    } catch {
      Alert.alert("Location", "Enable location to play NatureGo!");
    }
  }, []);

  //  Bottom sheet animations
  const openSheet = useCallback(() => {
    Animated.spring(sheetAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 80,
    }).start();
  }, [sheetAnim]);

  const closeSheet = useCallback(() => {
    Animated.spring(sheetAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 80,
    }).start(() => {
      setSelectedSpawn(null);
      setSelectedGym(null);
      setBattleCharId(null);
    });
  }, [sheetAnim]);

  const openList = useCallback(() => {
    setListVisible(true);
    Animated.spring(listAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 70,
    }).start();
  }, [listAnim]);

  const closeList = useCallback(() => {
    Animated.spring(listAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 70,
    }).start(() => setListVisible(false));
  }, [listAnim]);

  //  Recenter camera
  const recenter = useCallback(() => {
    if (!userLocation || !mapRef.current) return;
    setFollowUser(true);
    mapRef.current.animateToRegion(
      {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.001,
        longitudeDelta: 0.001,
      },
      400,
    );
  }, [userLocation]);

  //  Spawn interaction (distance check)
  const handleSpawnPress = useCallback(
    (spawn: Spawn) => {
      if (userLocation) {
        const dist = distanceM(userLocation, {
          latitude: spawn.lat,
          longitude: spawn.lng,
        });
        if (dist > GAME.INTERACTION_RADIUS_M) {
          Alert.alert(
            "Too Far",
            `Get within ${GAME.INTERACTION_RADIUS_M}m to interact! (${Math.round(dist)}m away)`,
          );
          return;
        }
      }
      setSelectedGym(null);
      setSelectedSpawn(spawn);
      if (listVisible) closeList();
      openSheet();
    },
    [openSheet, listVisible, closeList, userLocation],
  );

  //  Gym interaction (distance check)
  const handleGymPress = useCallback(
    (gym: Gym) => {
      if (userLocation) {
        const dist = distanceM(userLocation, {
          latitude: gym.lat,
          longitude: gym.lng,
        });
        if (dist > GAME.GYM_INTERACTION_RADIUS_M) {
          Alert.alert(
            "Too Far",
            `Get within ${GAME.GYM_INTERACTION_RADIUS_M}m to battle! (${Math.round(dist)}m away)`,
          );
          return;
        }
      }
      setSelectedSpawn(null);
      setSelectedGym(gym);
      setBattleCharId(null);
      if (listVisible) closeList();
      openSheet();
    },
    [openSheet, listVisible, closeList, userLocation],
  );

  //  Battle a gym (using Plantomon if available, else old system)
  const handleBattle = useCallback(() => {
    if (!selectedGym) return;

    // Try Plantomon battle first
    const alivePlantomon = plantomons.find((p) => p.currentHp > 0);
    if (alivePlantomon) {
      setBattleGymRef(selectedGym);
      setBattleVisible(true);
      closeSheet();
      return;
    }

    // Fallback to old character battle
    if (!battleCharId) {
      Alert.alert(
        "No fighter",
        "Evolve a Plantomon first, or pick a character!",
      );
      return;
    }
    const result = battleGym(selectedGym.id, battleCharId, selectedGym.level);
    if (!result) return;

    addXp(result.xpEarned);
    if (result.won) {
      incrementChallengeProgress(1);
    }

    Alert.alert(
      result.won ? "Victory!" : "Defeated!",
      `${result.won ? "You won" : "You lost"} at ${selectedGym.name}!\n+${result.xpEarned} XP`,
      [{ text: "OK", onPress: closeSheet }],
    );
  }, [
    selectedGym,
    battleCharId,
    battleGym,
    addXp,
    incrementChallengeProgress,
    closeSheet,
    plantomons,
  ]);

  // Handle Plantomon battle result
  const handleBattleEnd = useCallback(
    (won: boolean) => {
      setBattleVisible(false);
      const gym = battleGymRef;
      if (!gym) return;
      if (won) {
        addXp(GAME.XP_GYM_WIN);
        incrementChallengeProgress(1);
        Alert.alert(
          "🎉 Victory!",
          `You conquered ${gym.name}!\n+${GAME.XP_GYM_WIN} XP`,
        );
      } else {
        addXp(GAME.XP_GYM_LOSE);
        Alert.alert(
          "💀 Defeated",
          `Better luck next time at ${gym.name}\n+${GAME.XP_GYM_LOSE} XP`,
        );
      }
      setBattleGymRef(null);
    },
    [battleGymRef, addXp, incrementChallengeProgress],
  );

  //  Catch
  const handleCatch = useCallback(
    async (spawn: Spawn) => {
      const specimen = SPECIMENS_MAP[spawn.specimenId];
      if (!specimen) return;
      let apiImageUrl: string | null = null;
      try {
        const { getPlantInfoForSpecimen } =
          await import("@/src/services/plantnet");
        const info = await getPlantInfoForSpecimen(specimen.name);
        apiImageUrl = info?.imageUrl ?? null;
      } catch {}
      await addCollection(
        spawn.specimenId,
        spawn.lat,
        spawn.lng,
        null,
        apiImageUrl,
      );
      await addXp(GAME.XP_COLLECT);
      incrementChallengeProgress(1);

      // Mark spawn as caught (removes from map) + earn candy
      markSpawnCaught(spawn.id);
      const candyEarned = addCandyForCatch(spawn.specimenId);
      // Remove from nearbySpawns immediately
      setNearbySpawns((prev) => prev.filter((s) => s.id !== spawn.id));

      closeSheet();
      Alert.alert(
        `${getSpecimenEmoji(specimen.seedFamilyId, specimen.kingdom)} Caught!`,
        `${specimen.name} added!\n+${GAME.XP_COLLECT} XP\n+${candyEarned} 🍬 candy`,
        [{ text: "Nice!" }],
      );
    },
    [
      addCollection,
      addXp,
      closeSheet,
      incrementChallengeProgress,
      markSpawnCaught,
      addCandyForCatch,
    ],
  );

  const handleScanMatch = useCallback(
    async (
      specimenId: number,
      _confidence: number,
      photoUri: string | null,
      apiImageUrl: string | null,
    ) => {
      const specimen = SPECIMENS_MAP[specimenId];
      if (!specimen) return;
      const bonus = Math.round(GAME.XP_COLLECT * GAME.XP_SCAN_MULTIPLIER);
      const lat = userLocation?.latitude ?? 0;
      const lng = userLocation?.longitude ?? 0;
      await addCollection(specimenId, lat, lng, photoUri, apiImageUrl);
      await addXp(bonus);
      incrementChallengeProgress(1);
      Alert.alert(
        `${getSpecimenEmoji(specimen.seedFamilyId, specimen.kingdom)} Caught via Scan!`,
        `${specimen.name} added!\n+${bonus} XP scan bonus!`,
        [{ text: "Amazing!" }],
      );
    },
    [addXp, addCollection, userLocation, incrementChallengeProgress],
  );

  //  Derived
  const sheetTranslateY = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_H, 0],
  });
  const listTranslateY = listAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [400, 0],
  });
  const selectedSpecimen = selectedSpawn
    ? SPECIMENS_MAP[selectedSpawn.specimenId]
    : null;
  const alreadyCaught = selectedSpawn
    ? hasCollected(selectedSpawn.specimenId)
    : false;

  const sortedNearby = useMemo(() => {
    if (!userLocation) return nearbySpawns.map((s) => ({ spawn: s, dist: 0 }));
    return [...nearbySpawns]
      .map((s) => ({
        spawn: s,
        dist: distanceM(userLocation, { latitude: s.lat, longitude: s.lng }),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 30);
  }, [nearbySpawns, userLocation]);

  //  Render

  if (IS_EXPO_GO) {
    return (
      <View style={styles.expoGoContainer}>
        <Text style={styles.expoGoEmoji}>🗺️</Text>
        <Text style={styles.expoGoTitle}>Dev build required</Text>
        <Text style={styles.expoGoBody}>
          {"react-native-maps does not work in Expo Go.\n\nRun:\n\n"}
          <Text style={styles.expoGoCode}>npx expo run:android</Text>
          {"\nor\n"}
          <Text style={styles.expoGoCode}>npx expo run:ios</Text>
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/*  MAP  */}
      {mapError ? (
        <View style={styles.mapErrorContainer}>
          <Text style={styles.mapErrorEmoji}>{"⚠️"}</Text>
          <Text style={styles.mapErrorTitle}>Map failed to load</Text>
          <Text style={styles.mapErrorBody}>{mapError}</Text>
        </View>
      ) : (
        <MapView
          ref={mapRef}
          style={[
            StyleSheet.absoluteFill,
            { width: SCREEN_W, height: SCREEN_H },
          ]}
          provider={PROVIDER_GOOGLE}
          customMapStyle={MAP_STYLE_NATUREGO}
          mapType="terrain"
          minZoomLevel={14}
          showsUserLocation={false}
          showsMyLocationButton={false}
          showsCompass={false}
          loadingEnabled
          loadingIndicatorColor={theme.primary}
          loadingBackgroundColor={theme.background}
          onMapReady={() => setMapReady(true)}
          initialRegion={
            userLocation
              ? {
                  latitude: userLocation.latitude,
                  longitude: userLocation.longitude,
                  latitudeDelta: 0.001,
                  longitudeDelta: 0.001,
                }
              : DEFAULT_REGION
          }
          onPanDrag={() => setFollowUser(false)}
        >
          {mapReady ? (
            <>
              {/* Visible radius circle */}
              {userLocation ? (
                <Circle
                  center={userLocation}
                  radius={GAME.TREE_VISIBLE_RADIUS_M}
                  fillColor={`${theme.primary}10`}
                  strokeColor={`${theme.primary}38`}
                  strokeWidth={1.5}
                  zIndex={1}
                />
              ) : null}

              {/* Tree/Plant spawn markers */}
              {nearbySpawns.map((spawn) => {
                const spec = SPECIMENS_MAP[spawn.specimenId];
                if (!spec) return null;
                const caught = hasCollected(spawn.specimenId);
                return (
                  <Marker
                    key={spawn.id}
                    coordinate={{ latitude: spawn.lat, longitude: spawn.lng }}
                    anchor={{ x: 0.5, y: 0.5 }}
                    tracksViewChanges={false}
                    onPress={() => handleSpawnPress(spawn)}
                  >
                    <TreeMarker
                      rarity={spec.rarity}
                      caught={caught}
                      kingdom={spec.kingdom}
                      seedFamilyId={spec.seedFamilyId}
                    />
                  </Marker>
                );
              })}

              {/* Gym markers */}
              {nearbyGyms.map((gym) => (
                <Marker
                  key={gym.id}
                  coordinate={{ latitude: gym.lat, longitude: gym.lng }}
                  anchor={{ x: 0.5, y: 0.5 }}
                  tracksViewChanges={false}
                  onPress={() => handleGymPress(gym)}
                >
                  <View
                    style={[
                      gymStyles.marker,
                      {
                        borderColor: theme.gymMarker,
                        shadowColor: theme.gymMarker,
                      },
                    ]}
                  >
                    <Text style={gymStyles.emoji}>{getGymEmoji(gym.type)}</Text>
                    <Text style={[gymStyles.level, { color: theme.gymMarker }]}>
                      {"Lv" + gym.level}
                    </Text>
                  </View>
                </Marker>
              ))}

              {/* Player character */}
              {userLocation ? (
                <Marker
                  coordinate={userLocation}
                  anchor={{ x: 0.5, y: 0.5 }}
                  tracksViewChanges={false}
                  zIndex={10}
                >
                  <CharacterMarker
                    heading={heading}
                    avatar={user?.avatar ?? ""}
                  />
                </Marker>
              ) : null}
            </>
          ) : null}
        </MapView>
      )}

      {/* ---- overlays ---- */}
      {!mapError ? (
        <>
          {/*  HUD  */}
          <View style={styles.hudTop} pointerEvents="none">
            <View style={[styles.hudPill, { borderColor: theme.primary }]}>
              <Text style={[styles.hudLevel, { color: theme.accent }]}>
                {"Lv " + (user?.level ?? 1)}
              </Text>
              <Text style={styles.hudXp}>{(user?.xp ?? 0) + " XP"}</Text>
            </View>
            <View style={[styles.hudPill, { borderColor: theme.primary }]}>
              <Text style={styles.hudTrees}>{"🌿 " + nearbySpawns.length}</Text>
              <Text style={styles.hudCaught}>{"📦 " + collections.length}</Text>
            </View>
          </View>

          {/* GPS loading */}
          {!userLocation ? (
            <View style={styles.gpsOverlay} pointerEvents="none">
              <View style={[styles.gpsPill, { borderColor: theme.primary }]}>
                <Text style={styles.gpsText}>{"📡 Searching GPS..."}</Text>
              </View>
            </View>
          ) : null}

          {/*  FABs  */}
          <View style={styles.fabArea}>
            {!followUser ? (
              <TouchableOpacity
                style={[styles.fabRecenter, { borderColor: theme.primary }]}
                onPress={recenter}
              >
                <Text
                  style={[styles.fabRecenterText, { color: theme.primary }]}
                >
                  {"🎯"}
                </Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              style={[styles.fabList, { borderColor: theme.primary }]}
              onPress={listVisible ? closeList : openList}
            >
              <Text style={styles.fabListText}>
                {listVisible ? "✕" : "📋 " + nearbySpawns.length}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.fabScan, { backgroundColor: theme.primary }]}
              onPress={() => setScannerOpen(true)}
            >
              <Text style={styles.fabScanText}>{"📷 SCAN"}</Text>
            </TouchableOpacity>
          </View>

          {/*  Nearby list  */}
          {listVisible ? (
            <Animated.View
              style={[
                styles.listPanel,
                {
                  transform: [{ translateY: listTranslateY }],
                  borderTopColor: theme.primary,
                },
              ]}
            >
              <View style={styles.listHandle} />
              <Text style={styles.listTitle}>
                {"Nearby (" + nearbySpawns.length + ")"}
              </Text>
              <ScrollView
                style={styles.listScroll}
                showsVerticalScrollIndicator={false}
              >
                {sortedNearby.length === 0 ? (
                  <Text style={styles.listEmpty}>
                    {"No trees found nearby — walk towards green areas!"}
                  </Text>
                ) : null}
                {sortedNearby.map(({ spawn, dist }) => {
                  const spec = SPECIMENS_MAP[spawn.specimenId];
                  if (!spec) return null;
                  const caught = hasCollected(spawn.specimenId);
                  return (
                    <TouchableOpacity
                      key={spawn.id}
                      style={[
                        styles.listItem,
                        caught ? styles.listItemCaught : null,
                      ]}
                      onPress={() => handleSpawnPress(spawn)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.listItemLeft}>
                        <Text style={styles.listItemEmoji}>
                          {getSpecimenEmoji(spec.seedFamilyId, spec.kingdom)}
                        </Text>
                        <View>
                          <Text style={styles.listItemName}>
                            {caught ? spec.name : "???"}
                          </Text>
                          <Text
                            style={[
                              styles.listItemRarity,
                              { color: RARITY_COLORS[spec.rarity] },
                            ]}
                          >
                            {RARITY_STARS[spec.rarity] +
                              " " +
                              RARITY_LABELS[spec.rarity]}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.listItemRight}>
                        <Text style={styles.listItemDist}>
                          {dist < 1000
                            ? Math.round(dist) + "m"
                            : (dist / 1000).toFixed(1) + "km"}
                        </Text>
                        {caught ? (
                          <Text style={styles.listItemCaughtBadge}>{"✓"}</Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </Animated.View>
          ) : null}

          {/*  Specimen bottom sheet  */}
          {selectedSpawn && selectedSpecimen ? (
            <Animated.View
              style={[
                styles.sheet,
                {
                  transform: [{ translateY: sheetTranslateY }],
                  borderTopColor: theme.primary,
                },
              ]}
            >
              <View style={styles.handle} />
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.sheetMeta}>
                  <Text style={styles.metaKingdom}>
                    {getSpecimenEmoji(
                      selectedSpecimen.seedFamilyId,
                      selectedSpecimen.kingdom,
                    ) +
                      " " +
                      selectedSpecimen.kingdom}
                  </Text>
                  <Text
                    style={[
                      styles.metaRarity,
                      { color: RARITY_COLORS[selectedSpecimen.rarity] },
                    ]}
                  >
                    {RARITY_STARS[selectedSpecimen.rarity as Rarity]}
                  </Text>
                </View>
                <Text style={styles.sheetName}>{selectedSpecimen.name}</Text>
                {selectedSpecimen.scientificName ? (
                  <Text style={styles.sheetSci}>
                    {selectedSpecimen.scientificName}
                  </Text>
                ) : null}
                <Text style={styles.sheetDesc}>
                  {selectedSpecimen.description}
                </Text>

                {alreadyCaught ? (
                  <View style={styles.caughtBanner}>
                    <Text style={styles.caughtText}>
                      {"✓ Already in collection"}
                    </Text>
                  </View>
                ) : null}

                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    { backgroundColor: theme.primary },
                    alreadyCaught ? styles.actionBtnDim : null,
                  ]}
                  onPress={() => {
                    closeSheet();
                    setMiniGameSpawn(selectedSpawn);
                  }}
                >
                  <Text style={styles.actionBtnText}>
                    {"🌿 Trim & Catch! +" + GAME.XP_COLLECT + " XP"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.actionBtnGold,
                    { backgroundColor: theme.accent },
                  ]}
                  onPress={() => {
                    closeSheet();
                    setScannerOpen(true);
                  }}
                >
                  <Text style={styles.actionBtnText}>
                    {"📷 Scan Bonus +" +
                      Math.round(GAME.XP_COLLECT * GAME.XP_SCAN_MULTIPLIER) +
                      " XP"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.dismissBtn}
                  onPress={closeSheet}
                >
                  <Text style={styles.dismissText}>Dismiss</Text>
                </TouchableOpacity>
              </ScrollView>
            </Animated.View>
          ) : null}

          {/*  Gym bottom sheet  */}
          {selectedGym ? (
            <Animated.View
              style={[
                styles.sheet,
                {
                  transform: [{ translateY: sheetTranslateY }],
                  borderTopColor: theme.gymMarker,
                },
              ]}
            >
              <View style={styles.handle} />
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.sheetName}>
                  {getGymEmoji(selectedGym.type) + " " + selectedGym.name}
                </Text>
                <Text style={styles.sheetDesc}>
                  {"Level " + selectedGym.level + " Gym — " + selectedGym.type}
                </Text>

                <Text style={[styles.sectionLabel, { color: theme.accent }]}>
                  {"Choose your fighter:"}
                </Text>

                {gymCharacters.length === 0 ? (
                  <Text style={styles.sheetDesc}>
                    {
                      "No characters yet! Evolve a collected specimen from the Field Guide."
                    }
                  </Text>
                ) : (
                  gymCharacters.map((c: GymCharacter) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.charCard,
                        battleCharId === c.id
                          ? {
                              borderColor: theme.gymMarker,
                              backgroundColor: theme.gymGlow,
                            }
                          : null,
                      ]}
                      onPress={() => setBattleCharId(c.id)}
                    >
                      <Text style={styles.charName}>
                        {KINGDOM_EMOJI[c.kingdom] + " " + c.name}
                      </Text>
                      <Text
                        style={[
                          styles.charPower,
                          { color: RARITY_COLORS[c.rarity] },
                        ]}
                      >
                        {"⚡ " + c.power}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}

                {battleCharId ? (
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: theme.gymMarker },
                    ]}
                    onPress={handleBattle}
                  >
                    <Text style={styles.actionBtnText}>{"⚔️ Battle!"}</Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  style={styles.dismissBtn}
                  onPress={closeSheet}
                >
                  <Text style={styles.dismissText}>Dismiss</Text>
                </TouchableOpacity>
              </ScrollView>
            </Animated.View>
          ) : null}
        </>
      ) : null}

      {/*  Catch Mini-Game  */}
      {miniGameSpawn && SPECIMENS_MAP[miniGameSpawn.specimenId] ? (
        <CatchMiniGame
          visible={!!miniGameSpawn}
          specimenName={SPECIMENS_MAP[miniGameSpawn.specimenId].name}
          kingdom={SPECIMENS_MAP[miniGameSpawn.specimenId].kingdom}
          rarity={SPECIMENS_MAP[miniGameSpawn.specimenId].rarity}
          onCatch={() => {
            const spawn = miniGameSpawn;
            setMiniGameSpawn(null);
            handleCatch(spawn);
          }}
          onFail={() => {
            setMiniGameSpawn(null);
            Alert.alert("Too Slow!", "The specimen got away", [{ text: "OK" }]);
          }}
          onClose={() => setMiniGameSpawn(null)}
        />
      ) : null}
      <ScannerModal
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onMatch={handleScanMatch}
      />

      {/*  Plantomon Battle Screen  */}
      {battleVisible &&
        plantomons.find((p) => p.currentHp > 0) &&
        battleGymRef && (
          <BattleScreen
            visible={battleVisible}
            playerPlantomon={plantomons.find((p) => p.currentHp > 0)!}
            gymName={battleGymRef.name}
            gymLevel={battleGymRef.level}
            onEnd={handleBattleEnd}
          />
        )}
    </View>
  );
}

export default function MapScreen() {
  return (
    <MapErrorBoundary>
      <MapScreenInner />
    </MapErrorBoundary>
  );
}

// ==========================================
// Gym marker styles
// ==========================================
const gymStyles = StyleSheet.create({
  marker: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(13,27,14,0.95)",
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  emoji: { fontSize: 16, marginTop: -2 },
  level: { fontSize: 8, fontWeight: "bold" },
});

// ==========================================
// Styles
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D1B0E" },

  // HUD  absolute top overlay
  hudTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 8,
  },
  hudPill: {
    backgroundColor: "rgba(13,27,14,0.85)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  hudLevel: { color: COLORS.accent, fontWeight: "bold", fontSize: 14 },
  hudXp: { color: COLORS.text, fontSize: 12 },
  hudTrees: { color: COLORS.text, fontSize: 13 },
  hudCaught: { color: COLORS.text, fontSize: 13 },

  // GPS loading overlay
  gpsOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  gpsPill: {
    backgroundColor: "rgba(13,27,14,0.9)",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  gpsText: { color: COLORS.text, fontSize: 15 },

  // FAB area (bottom right)
  fabArea: {
    position: "absolute",
    bottom: 100,
    right: 16,
    alignItems: "flex-end",
    gap: 10,
  },
  fabRecenter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(13,27,14,0.9)",
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  fabRecenterText: { color: COLORS.primary, fontSize: 22, lineHeight: 26 },
  fabList: {
    backgroundColor: "rgba(13,27,14,0.9)",
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: COLORS.primary,
    elevation: 5,
  },
  fabListText: { color: COLORS.text, fontSize: 13, fontWeight: "600" },
  fabScan: {
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 20,
    elevation: 6,
  },
  fabScanText: { color: "#fff", fontWeight: "bold", fontSize: 14 },

  // Nearby list panel
  listPanel: {
    position: "absolute",
    bottom: 80,
    left: 0,
    right: 0,
    maxHeight: SCREEN_H * 0.48,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.primary,
    elevation: 12,
  },
  listHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#444",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  listTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  listScroll: { flex: 1 },
  listEmpty: {
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 20,
    fontSize: 13,
    lineHeight: 20,
  },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  listItemCaught: { opacity: 0.5 },
  listItemLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  listItemEmoji: { fontSize: 22 },
  listItemName: { color: COLORS.text, fontSize: 14, fontWeight: "600" },
  listItemRarity: { fontSize: 11 },
  listItemRight: { alignItems: "flex-end" },
  listItemDist: { color: COLORS.textSecondary, fontSize: 12 },
  listItemCaughtBadge: { color: COLORS.primary, fontSize: 13, marginTop: 2 },

  // Specimen bottom sheet
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: SCREEN_H * 0.65,
    elevation: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.primary,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#555",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  metaKingdom: { color: COLORS.textSecondary, fontSize: 14 },
  metaRarity: { fontSize: 14, fontWeight: "bold" },
  sheetName: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 2,
  },
  sheetSci: {
    color: COLORS.accent,
    fontSize: 14,
    fontStyle: "italic",
    marginBottom: 8,
  },
  sheetDesc: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  caughtBanner: {
    backgroundColor: "rgba(76,175,80,0.1)",
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  caughtText: { color: COLORS.primary, fontSize: 13 },
  actionBtn: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 10,
  },
  actionBtnDim: { backgroundColor: "#2A4A2B" },
  actionBtnGold: {
    backgroundColor: COLORS.accent,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 10,
  },
  actionBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  dismissBtn: { padding: 12, alignItems: "center" },
  dismissText: { color: COLORS.textSecondary, fontSize: 14 },

  // Expo Go / no-native-build fallback
  expoGoContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  expoGoEmoji: { fontSize: 56, marginBottom: 16 },
  expoGoTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  expoGoBody: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  expoGoCode: {
    color: COLORS.primary,
    fontFamily: "monospace",
    backgroundColor: "rgba(76,175,80,0.12)",
    paddingHorizontal: 6,
    borderRadius: 4,
  },

  // Map load error
  mapErrorContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  mapErrorEmoji: { fontSize: 48, marginBottom: 12 },
  mapErrorTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  mapErrorBody: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },

  // Gym battle sheet extras
  sectionLabel: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 8,
  },
  charCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  charName: { color: COLORS.text, fontSize: 15, fontWeight: "600" },
  charPower: { fontSize: 14, fontWeight: "bold" },
});
