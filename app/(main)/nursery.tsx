// ==========================================
// Nature GO -- Grove Screen
// Walk-to-evolve sapling system
// ==========================================
import SwipeWrapper from "@/src/components/SwipeWrapper";
import { GAME } from "@/src/constants/game";
import {
    COLORS,
    KINGDOM_EMOJI,
    RARITY_COLORS,
    RARITY_LABELS,
    RARITY_STARS,
} from "@/src/constants/theme";
import { Rarity } from "@/src/constants/types";
import { SPECIMENS_MAP } from "@/src/data/specimens";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useBonsaiStore } from "@/src/store/useBonsaiStore";
import { useGameStore } from "@/src/store/useGameStore";
import { useGroveStore } from "@/src/store/useGroveStore";
import { usePlantomonStore } from "@/src/store/usePlantomonStore";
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
  const {
    eggs,
    coupons,
    initialized: bonsaiInit,
    initialize: initBonsai,
    addEgg,
    hatchEgg,
    forceHatch,
  } = useBonsaiStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [tab, setTab] = useState<"grove" | "eggs" | "coupons" | "plantomons">(
    "grove",
  );

  const {
    plantomons,
    candies,
    canEvolve,
    evolve: evolvePlantomon,
    getEvolveCost,
    getCandyCount,
    initialize: initPlantomon,
  } = usePlantomonStore();

  useEffect(() => {
    loadSlots();
    initBonsai();
    initPlantomon();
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

  // ---- Egg handlers ----
  const handleAddTestEgg = useCallback(() => {
    const rarities: Rarity[] = ["C", "U", "R", "L"];
    const r = rarities[Math.floor(Math.random() * rarities.length)];
    addEgg(r);
  }, [addEgg]);

  const handleHatch = useCallback(
    (eggId: string) => {
      const coupon = hatchEgg(eggId);
      if (coupon) {
        Alert.alert(
          "🥚 Egg Hatched!",
          `You got a coupon code:\n\n${coupon.code}\n\nCheck the Coupons tab!`,
          [{ text: "Nice!" }],
        );
      }
    },
    [hatchEgg],
  );

  const handleForceHatch = useCallback(
    (eggId: string) => {
      const coupon = forceHatch(eggId);
      if (coupon) {
        Alert.alert("🧪 Test Hatch!", `Coupon: ${coupon.code}`, [
          { text: "OK" },
        ]);
      }
    },
    [forceHatch],
  );

  return (
    <SwipeWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}> Grove & Eggs</Text>
          <Text style={styles.headerSub}>
            {activeCount()} / {GAME.MAX_GROVE_ACTIVE} growing {grownCount()}{" "}
            ready
          </Text>
        </View>

        {/* Tab switcher */}
        <View style={styles.tabRow}>
          {(["grove", "eggs", "coupons", "plantomons"] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
              onPress={() => setTab(t)}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  tab === t && styles.tabBtnTextActive,
                ]}
              >
                {t === "grove"
                  ? "🌱 Grove"
                  : t === "eggs"
                    ? "🥚 Eggs"
                    : t === "plantomons"
                      ? "🌿 Plantomons"
                      : "🎟️ Coupons"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* ===== GROVE TAB ===== */}
          {tab === "grove" && (
            <>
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
                            <Text style={styles.slotEvolves}>
                              {" "}
                              {target.name}
                            </Text>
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
                                  backgroundColor:
                                    RARITY_COLORS[rarity as Rarity],
                                },
                              ]}
                            />
                          </View>
                          <Text style={styles.progressLabel}>
                            {slot.walkedKm.toFixed(2)} / {slot.requiredKm} km
                            walked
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
            </>
          )}

          {/* ===== EGGS TAB ===== */}
          {tab === "eggs" && (
            <>
              <TouchableOpacity
                style={styles.testEggBtn}
                onPress={handleAddTestEgg}
              >
                <Text style={styles.testEggBtnText}>🧪 Add Test Egg</Text>
              </TouchableOpacity>

              {eggs.filter((e) => !e.hatched).length === 0 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyIcon}>🥚</Text>
                  <Text style={styles.emptyTitle}>No Eggs</Text>
                  <Text style={styles.emptySub}>
                    Eggs are earned by walking. Use the test button above to try
                    one out!
                  </Text>
                </View>
              ) : (
                eggs
                  .filter((e) => !e.hatched)
                  .map((egg) => {
                    const progress = Math.min(egg.walkedKm / egg.requiredKm, 1);
                    const ready = egg.walkedKm >= egg.requiredKm;
                    return (
                      <View
                        key={egg.id}
                        style={[styles.slotCard, ready && styles.slotCardGrown]}
                      >
                        <View style={styles.slotTop}>
                          <Text style={styles.slotEmoji}>
                            {ready ? "🐣" : "🥚"}
                          </Text>
                          <View style={styles.slotInfo}>
                            <Text style={styles.slotName}>Bonsai Egg</Text>
                            <Text
                              style={[
                                styles.slotRarity,
                                { color: RARITY_COLORS[egg.rarity] },
                              ]}
                            >
                              {RARITY_LABELS[egg.rarity]}{" "}
                              {RARITY_STARS[egg.rarity]}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.progressBg}>
                          <View
                            style={[
                              styles.progressFill,
                              {
                                width: `${progress * 100}%`,
                                backgroundColor: RARITY_COLORS[egg.rarity],
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.progressLabel}>
                          {egg.walkedKm.toFixed(2)} / {egg.requiredKm} km walked
                        </Text>

                        <View
                          style={{ flexDirection: "row", gap: 8, marginTop: 8 }}
                        >
                          {ready && (
                            <TouchableOpacity
                              style={[styles.evolveBtn, { flex: 1 }]}
                              onPress={() => handleHatch(egg.id)}
                            >
                              <Text style={styles.evolveBtnText}>
                                🐣 Hatch!
                              </Text>
                            </TouchableOpacity>
                          )}
                          <TouchableOpacity
                            style={[
                              styles.evolveBtn,
                              { flex: 1, backgroundColor: COLORS.textMuted },
                            ]}
                            onPress={() => handleForceHatch(egg.id)}
                          >
                            <Text style={styles.evolveBtnText}>
                              🧪 Test Hatch
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })
              )}
            </>
          )}

          {/* ===== COUPONS TAB ===== */}
          {tab === "coupons" && (
            <>
              {coupons.length === 0 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyIcon}>🎟️</Text>
                  <Text style={styles.emptyTitle}>No Coupons Yet</Text>
                  <Text style={styles.emptySub}>
                    Hatch Bonsai Eggs to earn coupon codes!
                  </Text>
                </View>
              ) : (
                coupons.map((c) => (
                  <View key={c.id} style={styles.slotCard}>
                    <View style={styles.slotTop}>
                      <Text style={styles.slotEmoji}>🎟️</Text>
                      <View style={styles.slotInfo}>
                        <Text style={[styles.slotName, { letterSpacing: 2 }]}>
                          {c.code}
                        </Text>
                        <Text
                          style={[
                            styles.slotRarity,
                            { color: RARITY_COLORS[c.rarity] },
                          ]}
                        >
                          {RARITY_LABELS[c.rarity]} {RARITY_STARS[c.rarity]}
                        </Text>
                        <Text style={styles.progressLabel}>
                          Earned {new Date(c.redeemedAt).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </>
          )}

          {/* ===== PLANTOMONS TAB ===== */}
          {tab === "plantomons" && (
            <>
              {/* Evolution section */}
              <Text style={styles.sectionTitle}>🔬 Evolve into Plantomon</Text>
              <Text style={styles.smallNote}>
                Collect candies by catching specimens. Spend candy to evolve
                into a Plantomon with random stats!
              </Text>
              {eligibleSpecimens.length === 0 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyIcon}>🌿</Text>
                  <Text style={styles.emptyTitle}>No Evolutions Available</Text>
                  <Text style={styles.emptySub}>
                    Catch species with an evolution chain to get started.
                  </Text>
                </View>
              ) : (
                eligibleSpecimens.map((spec) => {
                  if (!spec) return null;
                  const familyCandy = getCandyCount(spec.seedFamilyId);
                  const cost = getEvolveCost(spec.id);
                  const canDo = canEvolve(spec.id);
                  const target = spec.evolvesTo
                    ? SPECIMENS_MAP[spec.evolvesTo]
                    : null;
                  return (
                    <View key={spec.id} style={styles.slotCard}>
                      <View style={styles.slotTop}>
                        <Text style={styles.slotEmoji}>
                          {spec.kingdom === "Tree" ? "🌳" : "🌿"}
                        </Text>
                        <View style={styles.slotInfo}>
                          <Text style={styles.slotName}>{spec.name}</Text>
                          <Text
                            style={[
                              styles.slotRarity,
                              { color: RARITY_COLORS[spec.rarity] },
                            ]}
                          >
                            {RARITY_STARS[spec.rarity]} → {target?.name ?? "?"}
                          </Text>
                          <Text style={styles.progressLabel}>
                            🍬 {familyCandy} / {cost} candy
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={[
                            styles.evolveBtn,
                            !canDo && styles.evolveBtnDisabled,
                          ]}
                          disabled={!canDo}
                          onPress={() => {
                            const result = evolvePlantomon(spec.id);
                            if (result) {
                              addXp(GAME.XP_EVOLVE);
                              Alert.alert(
                                "🌿 Plantomon Evolved!",
                                `${result.name}\nCP: ${result.cp}\nATK IV: ${result.atkIV}/15  DEF IV: ${result.defIV}/15  STA IV: ${result.staIV}/15\n+${GAME.XP_EVOLVE} XP`,
                                [{ text: "Amazing!" }],
                              );
                            }
                          }}
                        >
                          <Text style={styles.evolveBtnText}>Evolve</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}

              {/* Collection section */}
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
                ⚔️ Your Plantomons
              </Text>
              {plantomons.length === 0 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyIcon}>⚔️</Text>
                  <Text style={styles.emptyTitle}>No Plantomons Yet</Text>
                  <Text style={styles.emptySub}>
                    Evolve caught specimens into battle-ready Plantomons!
                  </Text>
                </View>
              ) : (
                plantomons.map((p) => (
                  <View key={p.id} style={styles.slotCard}>
                    <View style={styles.slotTop}>
                      <Text style={styles.slotEmoji}>
                        {p.kingdom === "Tree" ? "🌳" : "🌿"}
                      </Text>
                      <View style={styles.slotInfo}>
                        <Text
                          style={[
                            styles.slotName,
                            { color: RARITY_COLORS[p.rarity] },
                          ]}
                        >
                          {p.name}
                        </Text>
                        <Text style={styles.progressLabel}>
                          CP {p.cp} | HP {p.currentHp}/{p.maxHp}
                        </Text>
                        <Text style={styles.slotKm}>
                          IV: {p.atkIV}/{p.defIV}/{p.staIV} ATK:{p.atk} DEF:
                          {p.def} STA:{p.sta}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </>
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
                  No eligible species.{"\n"}Catch species with an evolution
                  first!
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
    </SwipeWrapper>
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
  tabRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primary,
  },
  tabBtnText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: "600" },
  tabBtnTextActive: { color: COLORS.text },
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
  testEggBtn: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  testEggBtnText: { color: COLORS.accent, fontWeight: "bold", fontSize: 15 },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 4,
  },
  smallNote: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  slotKm: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  evolveBtnDisabled: {
    opacity: 0.35,
  },
});
