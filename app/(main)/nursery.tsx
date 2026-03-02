// ==========================================
// Nature GO -- Grove Screen
// Walk-to-evolve sapling system
// ==========================================
import { GAME } from "@/src/constants/game";
import {
    COLORS,
    KINGDOM_EMOJI,
    RARITY_COLORS,
    RARITY_STARS,
} from "@/src/constants/theme";
import { Rarity } from "@/src/constants/types";
import { SPECIMENS_MAP } from "@/src/data/specimens";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useGameStore } from "@/src/store/useGameStore";
import { useGroveStore } from "@/src/store/useGroveStore";
import React, { useCallback, useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function GroveScreen() {
  const {
    slots,
    loadSlots,
    addSlot,
    evolveSlot,
    removeSlot,
    markShown,
    activeCount,
    grownCount,
  } = useGroveStore();
  const { collections, addCollection } = useGameStore();
  const { addXp } = useAuthStore();
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    loadSlots();
  }, []);

  // Unique caught species that can evolve and are not already in grove
  const eligibleSpecimens = Array.from(
    new Set(collections.map((c) => c.specimenId)),
  )
    .map((id) => SPECIMENS_MAP[id])
    .filter((s) => s && s.evolvesTo !== null && s.evolvesTo !== undefined)
    .filter((s) => !slots.some((sl) => sl.specimenId === s!.id && !sl.isGrown));

  const handlePlant = useCallback(
    async (specimenId: number) => {
      setPickerOpen(false);
      const result = await addSlot(specimenId);
      if (!result.success) {
        Alert.alert("Cannot plant", result.reason ?? "Unknown error");
      }
    },
    [addSlot],
  );

  const handleEvolve = useCallback(
    async (slotId: string) => {
      const targetId = await evolveSlot(slotId);
      if (targetId !== null) {
        const slot = slots.find((s) => s.id === slotId);
        const current = slot ? SPECIMENS_MAP[slot.specimenId] : null;
        const target = SPECIMENS_MAP[targetId];
        await addCollection(targetId, 0, 0);
        await addXp(GAME.XP_EVOLVE);
        Alert.alert(
          " Evolution!",
          `${current?.name ?? "Specimen"} evolved into ${target?.name ?? "a new form"}!\n+${GAME.XP_EVOLVE} XP`,
          [{ text: "Amazing!" }],
        );
      }
    },
    [evolveSlot, addCollection, addXp, slots],
  );

  const handleRemove = useCallback(
    (slotId: string) => {
      Alert.alert("Remove from Grove", "Remove this sapling from the grove?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeSlot(slotId),
        },
      ]);
    },
    [removeSlot],
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}> Grove</Text>
        <Text style={styles.headerSub}>
          {activeCount()} / {GAME.MAX_GROVE_ACTIVE} growing {grownCount()} ready
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {slots.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}></Text>
            <Text style={styles.emptyTitle}>Grove is empty</Text>
            <Text style={styles.emptySub}>
              Catch species that can evolve, then plant them here.{"\n"}
              Walk to grow them into their evolved form!
            </Text>
          </View>
        ) : (
          slots.map((slot) => {
            const specimen = SPECIMENS_MAP[slot.specimenId];
            const target = SPECIMENS_MAP[slot.targetSpecimenId];
            const progress = Math.min(slot.walkedKm / slot.requiredKm, 1);
            const isGrown = slot.isGrown;
            const rarity = specimen?.rarity ?? "C";
            return (
              <View
                key={slot.id}
                style={[styles.slotCard, isGrown && styles.slotCardGrown]}
              >
                <View style={styles.slotTop}>
                  <Text style={styles.slotEmoji}>
                    {isGrown ? "" : progress > 0.5 ? "" : ""}
                  </Text>
                  <View style={styles.slotInfo}>
                    <Text style={styles.slotName}>
                      {specimen?.name ?? "Unknown"}
                    </Text>
                    <Text
                      style={[
                        styles.slotRarity,
                        { color: RARITY_COLORS[rarity as Rarity] },
                      ]}
                    >
                      {RARITY_STARS[rarity as Rarity]} {rarity}{" "}
                      {KINGDOM_EMOJI[specimen?.kingdom ?? "Plant"]}
                    </Text>
                    {target && (
                      <Text style={styles.slotEvolves}> {target.name}</Text>
                    )}
                  </View>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => handleRemove(slot.id)}
                  >
                    <Text style={styles.removeBtnText}></Text>
                  </TouchableOpacity>
                </View>

                {/* Progress bar */}
                {!isGrown && (
                  <>
                    <View style={styles.progressBg}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${progress * 100}%`,
                            backgroundColor: RARITY_COLORS[rarity as Rarity],
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressLabel}>
                      {slot.walkedKm.toFixed(2)} / {slot.requiredKm} km walked
                    </Text>
                  </>
                )}

                {isGrown && (
                  <TouchableOpacity
                    style={styles.evolveBtn}
                    onPress={() => handleEvolve(slot.id)}
                  >
                    <Text style={styles.evolveBtnText}>
                      {" "}
                      EVOLVE +{GAME.XP_EVOLVE} XP
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      {slots.length < GAME.MAX_GROVE_SLOTS && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setPickerOpen(true)}
        >
          <Text style={styles.fabText}>+ Plant</Text>
        </TouchableOpacity>
      )}

      {/* Picker modal */}
      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPickerOpen(false)}
        >
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerTitle}>Choose a species to plant</Text>
            {eligibleSpecimens.length === 0 ? (
              <Text style={styles.pickerEmpty}>
                No eligible species.{"\n"}Catch species with an evolution first!
              </Text>
            ) : (
              <FlatList
                data={eligibleSpecimens}
                keyExtractor={(s) => String(s!.id)}
                renderItem={({ item }) => {
                  if (!item) return null;
                  const rarity = item.rarity as Rarity;
                  const targetSpec = item.evolvesTo
                    ? SPECIMENS_MAP[item.evolvesTo]
                    : null;
                  return (
                    <TouchableOpacity
                      style={styles.pickerItem}
                      onPress={() => handlePlant(item.id)}
                    >
                      <View>
                        <Text style={styles.pickerItemName}>{item.name}</Text>
                        {targetSpec && (
                          <Text style={styles.pickerItemEvolves}>
                            {" "}
                            {targetSpec.name}
                          </Text>
                        )}
                      </View>
                      <View style={styles.pickerItemRight}>
                        <Text
                          style={[
                            styles.pickerItemRarity,
                            { color: RARITY_COLORS[rarity] },
                          ]}
                        >
                          {RARITY_STARS[rarity]}
                        </Text>
                        <Text style={styles.pickerItemKm}>
                          {GAME.EVOLVE_KM[rarity]} km
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                }}
                style={{ maxHeight: 380 }}
              />
            )}
            <TouchableOpacity
              style={styles.pickerClose}
              onPress={() => setPickerOpen(false)}
            >
              <Text style={styles.pickerCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.card,
  },
  headerTitle: { color: COLORS.text, fontSize: 28, fontWeight: "bold" },
  headerSub: { color: COLORS.textSecondary, fontSize: 14, marginTop: 4 },
  content: { padding: 16 },
  empty: { alignItems: "center", paddingTop: 60, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  emptySub: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  slotCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A4A2B",
  },
  slotCardGrown: { borderColor: COLORS.accent },
  slotTop: { flexDirection: "row", alignItems: "flex-start", marginBottom: 12 },
  slotEmoji: { fontSize: 36, marginRight: 12 },
  slotInfo: { flex: 1 },
  slotName: { color: COLORS.text, fontSize: 18, fontWeight: "bold" },
  slotRarity: { fontSize: 13, marginTop: 2 },
  slotEvolves: { color: COLORS.textSecondary, fontSize: 13, marginTop: 2 },
  removeBtn: { padding: 4 },
  removeBtnText: { color: COLORS.textSecondary, fontSize: 18 },
  progressBg: {
    backgroundColor: "#1A2E1B",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 4,
  },
  progressFill: { height: "100%", borderRadius: 5 },
  progressLabel: { color: COLORS.textSecondary, fontSize: 12 },
  evolveBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  evolveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  fab: {
    position: "absolute",
    bottom: 32,
    right: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 28,
    elevation: 6,
  },
  fabText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  pickerSheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  pickerTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  pickerEmpty: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    paddingVertical: 24,
  },
  pickerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#1A2E1B",
  },
  pickerItemName: { color: COLORS.text, fontSize: 16, fontWeight: "600" },
  pickerItemEvolves: { color: COLORS.textSecondary, fontSize: 13 },
  pickerItemRight: { alignItems: "flex-end" },
  pickerItemRarity: { fontSize: 16 },
  pickerItemKm: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  pickerClose: {
    marginTop: 16,
    padding: 14,
    backgroundColor: "#1A2E1B",
    borderRadius: 14,
    alignItems: "center",
  },
  pickerCloseText: { color: COLORS.text, fontSize: 15 },
});
