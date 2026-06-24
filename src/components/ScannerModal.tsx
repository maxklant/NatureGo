// ==========================================
// Nature GO — Plant Scanner Modal
// Full-screen camera + PlantNet identification
// ==========================================
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import React, { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { GAME } from "../constants/game";
import {
    COLORS,
    KINGDOM_EMOJI,
    RARITY_COLORS,
    RARITY_STARS,
} from "../constants/theme";
import { Rarity, Specimen } from "../constants/types";
import { SPECIMENS_MAP } from "../data/specimens";
import { identifyPlant } from "../services/plantnet";

interface ScannerModalProps {
  visible: boolean;
  onClose: () => void;
  /** Called when species confirmed — grants scan bonus XP + collects */
  onMatch: (
    specimenId: number,
    confidence: number,
    photoUri: string | null,
    apiImageUrl: string | null,
  ) => void;
}

interface ScanResult {
  specimen: Specimen;
  confidence: number;
  scientificName: string;
  commonNames: string[];
  imageUrl: string | null;
  userPhotoUri: string | null;
}

export default function ScannerModal({
  visible,
  onClose,
  onMatch,
}: ScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing] = useState<CameraType>("back");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const cameraRef = useRef<CameraView>(null);

  const reset = useCallback(() => {
    setResult(null);
    setScanning(false);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const handleScan = useCallback(async () => {
    if (!cameraRef.current || scanning) return;
    setScanning(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: false,
      });

      if (!photo?.uri) throw new Error("Camera failed");

      const plantInfo = await identifyPlant(photo.uri);
      if (!plantInfo) {
        Alert.alert(
          "No match",
          "Could not identify a plant. Try again with a clearer photo.",
        );
        setScanning(false);
        return;
      }

      if (plantInfo.confidence < GAME.SCAN_CONFIDENCE_THRESHOLD) {
        Alert.alert(
          "Low confidence",
          `Best match: ${plantInfo.scientificName} (${Math.round(plantInfo.confidence * 100)}%)\nTry a clearer photo.`,
        );
        setScanning(false);
        return;
      }

      // Match to our specimen database by scientific name
      const sciLower = plantInfo.scientificName.toLowerCase();
      const allSpecimens = Object.values(SPECIMENS_MAP);
      let matched: Specimen | undefined;

      // Try exact scientific name match
      matched = allSpecimens.find(
        (s) =>
          s.scientificName?.toLowerCase() === sciLower ||
          plantInfo.commonNames.some(
            (cn) =>
              s.name.toLowerCase().includes(cn.toLowerCase()) ||
              cn.toLowerCase().includes(s.name.toLowerCase()),
          ),
      );

      if (!matched) {
        Alert.alert(
          "Unknown species",
          `Identified: ${plantInfo.scientificName}\nThis species isn't in our database yet.`,
        );
        setScanning(false);
        return;
      }

      setResult({
        specimen: matched,
        confidence: plantInfo.confidence,
        scientificName: plantInfo.scientificName,
        commonNames: plantInfo.commonNames,
        imageUrl: plantInfo.imageUrl,
        userPhotoUri: photo.uri,
      });
    } catch (err) {
      Alert.alert("Error", "Scan failed. Please try again.");
    } finally {
      setScanning(false);
    }
  }, [scanning]);

  const handleConfirm = useCallback(() => {
    if (!result) return;
    onMatch(
      result.specimen.id,
      result.confidence,
      result.userPhotoUri,
      result.imageUrl,
    );
    handleClose();
  }, [result, onMatch, handleClose]);

  // --- Permission screens ---
  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionTitle}>Camera Required</Text>
          <Text style={styles.permissionText}>
            NatureGo needs camera access to scan and identify plants.
          </Text>
          <TouchableOpacity style={styles.btn} onPress={requestPermission}>
            <Text style={styles.btnText}>Grant Permission</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnSecondary} onPress={handleClose}>
            <Text style={styles.btnSecondaryText}>Not now</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <View style={styles.container}>
        {/* Result view */}
        {result ? (
          <ScrollView contentContainerStyle={styles.resultContainer}>
            {result.imageUrl && (
              <Image
                source={{ uri: result.imageUrl }}
                style={styles.plantImage}
              />
            )}
            <View style={styles.resultCard}>
              <Text style={styles.scanLabel}>🔬 PlantNet Scan Result</Text>
              <View style={styles.rarityRow}>
                <Text
                  style={[
                    styles.rarityBadge,
                    { color: RARITY_COLORS[result.specimen.rarity as Rarity] },
                  ]}
                >
                  {RARITY_STARS[result.specimen.rarity as Rarity]}{" "}
                  {result.specimen.rarity === "L"
                    ? "LEGENDARY"
                    : result.specimen.rarity === "R"
                      ? "RARE"
                      : result.specimen.rarity === "U"
                        ? "UNCOMMON"
                        : "COMMON"}
                </Text>
                <Text style={styles.kingdomBadge}>
                  {KINGDOM_EMOJI[result.specimen.kingdom]}{" "}
                  {result.specimen.kingdom}
                </Text>
              </View>
              <Text style={styles.specimenName}>{result.specimen.name}</Text>
              <Text style={styles.sciName}>{result.scientificName}</Text>
              {result.commonNames.length > 0 && (
                <Text style={styles.commonNames}>
                  {result.commonNames.slice(0, 3).join(" · ")}
                </Text>
              )}
              <View style={styles.confidenceBar}>
                <View
                  style={[
                    styles.confidenceFill,
                    {
                      width: `${Math.round(result.confidence * 100)}%`,
                      backgroundColor:
                        result.confidence > 0.7
                          ? COLORS.primary
                          : result.confidence > 0.5
                            ? COLORS.accent
                            : "#FF9800",
                    },
                  ]}
                />
              </View>
              <Text style={styles.confidenceText}>
                {Math.round(result.confidence * 100)}% confidence
              </Text>
              <Text style={styles.bonusText}>
                🎁 +{Math.round(GAME.XP_COLLECT * GAME.XP_SCAN_MULTIPLIER)} XP
                scan bonus!
              </Text>
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleConfirm}>
              <Text style={styles.btnText}>✅ Confirm & Claim Bonus</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSecondary} onPress={reset}>
              <Text style={styles.btnSecondaryText}>📷 Scan Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnDanger} onPress={handleClose}>
              <Text style={styles.btnSecondaryText}>✖ Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        ) : (
          /* Camera view */
          <View style={styles.cameraContainer}>
            <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
              {/* Overlay */}
              <View style={styles.overlay}>
                <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>

                <View style={styles.scanFrame} />

                <Text style={styles.scanHint}>
                  Point at a leaf, flower, or bark
                </Text>

                <TouchableOpacity
                  style={[
                    styles.captureBtn,
                    scanning && styles.captureBtnDisabled,
                  ]}
                  onPress={handleScan}
                  disabled={scanning}
                >
                  {scanning ? (
                    <ActivityIndicator color="#fff" size="large" />
                  ) : (
                    <Text style={styles.captureBtnText}>🔍 IDENTIFY</Text>
                  )}
                </TouchableOpacity>
              </View>
            </CameraView>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 50,
  },
  closeBtn: {
    alignSelf: "flex-end",
    marginRight: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  closeBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  scanFrame: {
    width: 240,
    height: 240,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 16,
    backgroundColor: "transparent",
  },
  scanHint: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  captureBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 32,
    minWidth: 160,
    alignItems: "center",
    elevation: 4,
  },
  captureBtnDisabled: {
    backgroundColor: "#555",
  },
  captureBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  // Result styles
  resultContainer: {
    backgroundColor: COLORS.background,
    padding: 16,
    paddingTop: 60,
    alignItems: "center",
  },
  plantImage: {
    width: "100%",
    height: 220,
    borderRadius: 16,
    marginBottom: 16,
  },
  resultCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    width: "100%",
    marginBottom: 16,
  },
  scanLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 8,
  },
  rarityRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  rarityBadge: {
    fontSize: 14,
    fontWeight: "bold",
  },
  kingdomBadge: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  specimenName: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  sciName: {
    color: COLORS.accent,
    fontSize: 14,
    fontStyle: "italic",
    marginBottom: 4,
  },
  commonNames: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 12,
  },
  confidenceBar: {
    backgroundColor: "#333",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  confidenceFill: {
    height: "100%",
    borderRadius: 4,
  },
  confidenceText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },
  bonusText: {
    color: COLORS.accent,
    fontSize: 15,
    fontWeight: "bold",
  },
  btn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 28,
    width: "100%",
    alignItems: "center",
    marginBottom: 10,
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  btnSecondary: {
    backgroundColor: COLORS.card,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 28,
    width: "100%",
    alignItems: "center",
    marginBottom: 10,
  },
  btnSecondaryText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "500",
  },
  btnDanger: {
    backgroundColor: "#331111",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 28,
    width: "100%",
    alignItems: "center",
    marginBottom: 10,
  },
  // Permission screen
  permissionContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  permissionTitle: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  permissionText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
  },
});
