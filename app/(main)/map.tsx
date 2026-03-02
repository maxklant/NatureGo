// ==========================================
// Nature GO  Map / Explore Screen
// Core gameplay: walk, find, catch plants & trees
// ==========================================
import ScannerModal from "@/src/components/ScannerModal";
import { GAME } from "@/src/constants/game";
import {
    COLORS,
    KINGDOM_EMOJI,
    RARITY_COLORS,
    RARITY_STARS,
} from "@/src/constants/theme";
import { Rarity, Spawn } from "@/src/constants/types";
import { SPECIMENS_MAP } from "@/src/data/specimens";
import { startLocationTracking } from "@/src/services/location";
import { useAuthStore } from "@/src/store/useAuthStore";
import { generateSpawns, useGameStore } from "@/src/store/useGameStore";
import { useGroveStore } from "@/src/store/useGroveStore";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    Alert,
    Animated,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";

const { height: SCREEN_H } = Dimensions.get("window");

const DARK_MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#0D1B0E" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#A5C8A7" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0D1B0E" }] },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#1F3B24" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6FAE75" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0A2A3B" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#1E6E82" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#132B16" }],
  },
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [{ color: "#111D12" }],
  },
];

const RARITY_EMOJI: Record<Rarity, string> = { C: "", U: "", R: "", L: "" };

export default function MapScreen() {
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [selectedSpawn, setSelectedSpawn] = useState<Spawn | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const mapRef = useRef<MapView>(null);
  const sheetAnim = useRef(new Animated.Value(0)).current;
  const lastLocationRef = useRef<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const stopTrackingRef = useRef<(() => void) | null>(null);

  const { user, addXp, addKm } = useAuthStore();
  const {
    collections,
    loadCollections,
    addCollection,
    spawns,
    setSpawns,
    clearSpawns,
    hasCollected,
  } = useGameStore();
  const { loadSlots, updateWalkedKm } = useGroveStore();

  useEffect(() => {
    loadCollections();
    loadSlots();
    startWatching();
    return () => {
      stopTrackingRef.current?.();
    };
  }, []);

  const startWatching = useCallback(async () => {
    try {
      const stop = startLocationTracking((coords) => {
        const { latitude, longitude } = coords;
        if (lastLocationRef.current) {
          const deltaKm = haversineKm(lastLocationRef.current, {
            latitude,
            longitude,
          });
          if (deltaKm > 0.005 && deltaKm < 0.5) {
            updateWalkedKm(deltaKm);
            addKm(deltaKm);
          }
        }
        lastLocationRef.current = { latitude, longitude };
        setUserLocation({ latitude, longitude });
        if (!spawns.length || Math.random() < 0.08) {
          setSpawns(generateSpawns(latitude, longitude));
        }
      });
      stopTrackingRef.current = stop;
    } catch {
      Alert.alert("Location", "Enable location to play NatureGo!");
    }
  }, []);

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
    }).start(() => setSelectedSpawn(null));
  }, [sheetAnim]);

  const handleMarkerPress = useCallback(
    (spawn: Spawn) => {
      setSelectedSpawn(spawn);
      openSheet();
    },
    [openSheet],
  );

  const handleCatch = useCallback(
    async (spawn: Spawn) => {
      const specimen = SPECIMENS_MAP[spawn.specimenId];
      if (!specimen) return;
      await addCollection(spawn.specimenId, spawn.lat, spawn.lng);
      await addXp(GAME.XP_COLLECT);
      clearSpawns();
      if (userLocation)
        setSpawns(
          generateSpawns(userLocation.latitude, userLocation.longitude),
        );
      closeSheet();
      Alert.alert(
        `${KINGDOM_EMOJI[specimen.kingdom]} Caught!`,
        `${specimen.name} added!\n+${GAME.XP_COLLECT} XP`,
        [{ text: "Nice!" }],
      );
    },
    [addCollection, addXp, clearSpawns, setSpawns, userLocation, closeSheet],
  );

  const handleScanMatch = useCallback(
    async (specimenId: number) => {
      const specimen = SPECIMENS_MAP[specimenId];
      if (!specimen) return;
      const bonus = Math.round(GAME.XP_COLLECT * GAME.XP_SCAN_MULTIPLIER);
      await addXp(bonus);
      Alert.alert(" Scan Bonus!", `${specimen.name}\n+${bonus} XP!`, [
        { text: "Amazing!" },
      ]);
    },
    [addXp],
  );

  const handleRefresh = useCallback(() => {
    if (!userLocation || refreshing) return;
    setRefreshing(true);
    setTimeout(() => {
      clearSpawns();
      setSpawns(generateSpawns(userLocation.latitude, userLocation.longitude));
      setRefreshing(false);
    }, 800);
  }, [userLocation, clearSpawns, setSpawns, refreshing]);

  const handleRecenter = useCallback(() => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        ...userLocation,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });
    }
  }, [userLocation]);

  const sheetTranslateY = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_H, 0],
  });
  const selectedSpecimen = selectedSpawn
    ? SPECIMENS_MAP[selectedSpawn.specimenId]
    : null;
  const alreadyCaught = selectedSpawn
    ? hasCollected(selectedSpawn.specimenId)
    : false;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        customMapStyle={DARK_MAP_STYLE}
        showsUserLocation
        showsMyLocationButton={false}
        initialRegion={
          userLocation
            ? { ...userLocation, latitudeDelta: 0.005, longitudeDelta: 0.005 }
            : {
                latitude: 52.3676,
                longitude: 4.9041,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
        }
      >
        {userLocation && (
          <Circle
            center={userLocation}
            radius={GAME.SPAWN_RADIUS_M}
            fillColor="rgba(76,175,80,0.06)"
            strokeColor="rgba(76,175,80,0.3)"
            strokeWidth={1}
          />
        )}
        {spawns.map((spawn) => {
          const spec = SPECIMENS_MAP[spawn.specimenId];
          if (!spec) return null;
          const caught = hasCollected(spawn.specimenId);
          return (
            <Marker
              key={spawn.id}
              coordinate={{ latitude: spawn.lat, longitude: spawn.lng }}
              onPress={() => handleMarkerPress(spawn)}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={[styles.marker, caught && styles.markerCaught]}>
                <Text style={styles.markerEmoji}>
                  {caught ? "" : RARITY_EMOJI[spec.rarity]}
                </Text>
                <View
                  style={[
                    styles.markerDot,
                    { backgroundColor: RARITY_COLORS[spec.rarity] },
                  ]}
                />
              </View>
            </Marker>
          );
        })}
      </MapView>

      <View style={styles.hudTop}>
        <View style={styles.hudPill}>
          <Text style={styles.hudLevel}>Lv {user?.level ?? 1}</Text>
          <Text style={styles.hudXp}>{user?.xp ?? 0} XP</Text>
        </View>
        <View style={styles.hudPill}>
          <Text style={styles.hudSpawns}> {spawns.length}</Text>
          <Text style={styles.hudCaught}> {collections.length}</Text>
        </View>
      </View>

      <View style={styles.fabRow}>
        <TouchableOpacity style={styles.fabSmall} onPress={handleRecenter}>
          <Text style={styles.fabIcon}></Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.fabSmall, refreshing && styles.fabDisabled]}
          onPress={handleRefresh}
          disabled={refreshing}
        >
          <Text style={styles.fabIcon}>{refreshing ? "" : ""}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.fabCamera}
          onPress={() => setScannerOpen(true)}
        >
          <Text style={styles.fabCameraText}> SCAN</Text>
        </TouchableOpacity>
      </View>

      {selectedSpawn && selectedSpecimen && (
        <Animated.View
          style={[
            styles.sheet,
            { transform: [{ translateY: sheetTranslateY }] },
          ]}
        >
          <View style={styles.handle} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.sheetMeta}>
              <Text style={styles.metaKingdom}>
                {KINGDOM_EMOJI[selectedSpecimen.kingdom]}{" "}
                {selectedSpecimen.kingdom}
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
            {selectedSpecimen.scientificName && (
              <Text style={styles.sheetSci}>
                {selectedSpecimen.scientificName}
              </Text>
            )}
            <Text style={styles.sheetDesc}>{selectedSpecimen.description}</Text>
            {alreadyCaught && (
              <View style={styles.caughtBanner}>
                <Text style={styles.caughtText}> Already in collection</Text>
              </View>
            )}
            <TouchableOpacity
              style={[styles.actionBtn, alreadyCaught && styles.actionBtnDim]}
              onPress={() => handleCatch(selectedSpawn)}
            >
              <Text style={styles.actionBtnText}>
                {" "}
                Catch! +{GAME.XP_COLLECT} XP
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtnGold}
              onPress={() => {
                closeSheet();
                setScannerOpen(true);
              }}
            >
              <Text style={styles.actionBtnText}>
                {" "}
                Scan Bonus +
                {Math.round(GAME.XP_COLLECT * GAME.XP_SCAN_MULTIPLIER)} XP
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dismissBtn} onPress={closeSheet}>
              <Text style={styles.dismissText}>Dismiss</Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      )}

      <ScannerModal
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onMatch={handleScanMatch}
      />
    </View>
  );
}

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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  map: { flex: 1 },
  hudTop: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  hudPill: {
    backgroundColor: "rgba(13,27,14,0.85)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  hudLevel: { color: COLORS.accent, fontWeight: "bold", fontSize: 15 },
  hudXp: { color: COLORS.text, fontSize: 12 },
  hudSpawns: { color: COLORS.text, fontSize: 13 },
  hudCaught: { color: COLORS.text, fontSize: 13 },
  fabRow: {
    position: "absolute",
    bottom: 90,
    right: 16,
    alignItems: "flex-end",
    gap: 10,
  },
  fabSmall: {
    backgroundColor: "rgba(13,27,14,0.9)",
    borderRadius: 24,
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.primary,
    elevation: 4,
  },
  fabDisabled: { opacity: 0.5 },
  fabIcon: { fontSize: 20 },
  fabCamera: {
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 20,
    elevation: 6,
  },
  fabCameraText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  marker: {
    alignItems: "center",
    backgroundColor: "rgba(13,27,14,0.9)",
    borderRadius: 20,
    padding: 4,
    borderWidth: 1,
    borderColor: "rgba(76,175,80,0.6)",
  },
  markerCaught: { borderColor: "rgba(76,175,80,0.2)", opacity: 0.55 },
  markerEmoji: { fontSize: 18 },
  markerDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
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
    elevation: 12,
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
});
