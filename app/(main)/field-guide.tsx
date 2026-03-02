// ==========================================
// Nature GO -- Field Guide Screen
// Collected species reference book
// ==========================================
import {
    COLORS,
    KINGDOM_EMOJI,
    RARITY_COLORS,
    RARITY_STARS,
} from "@/src/constants/theme";
import { Kingdom, Rarity } from "@/src/constants/types";
import { ALL_SPECIMENS, SPECIMENS_MAP } from "@/src/data/specimens";
import { useGameStore } from "@/src/store/useGameStore";
import React, { useMemo, useState } from "react";
import {
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

type FilterKingdom = Kingdom | "All";
type FilterRarity = Rarity | "All";

export default function FieldGuideScreen() {
  const { collections, hasCollected, getCollectionCount } = useGameStore();
  const [search, setSearch] = useState("");
  const [filterKingdom, setFilterKingdom] = useState<FilterKingdom>("All");
  const [filterRarity, setFilterRarity] = useState<FilterRarity>("All");
  const [selected, setSelected] = useState<number | null>(null);

  const filteredSpecimens = useMemo(() => {
    return ALL_SPECIMENS.filter((s) => {
      if (filterKingdom !== "All" && s.kingdom !== filterKingdom) return false;
      if (filterRarity !== "All" && s.rarity !== filterRarity) return false;
      if (search && !s.name.toLowerCase().includes(search.toLowerCase()))
        return false;
      return true;
    });
  }, [filterKingdom, filterRarity, search]);

  const collectedCount = ALL_SPECIMENS.filter((s) => hasCollected(s.id)).length;
  const selectedSpecimen = selected !== null ? SPECIMENS_MAP[selected] : null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}> Field Guide</Text>
        <Text style={styles.headerSub}>
          {collectedCount} / {ALL_SPECIMENS.length} discovered
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search species..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {(["All", "Tree", "Plant"] as FilterKingdom[]).map((k) => (
          <TouchableOpacity
            key={k}
            style={[
              styles.filterChip,
              filterKingdom === k && styles.filterChipActive,
            ]}
            onPress={() => setFilterKingdom(k)}
          >
            <Text
              style={[
                styles.filterChipText,
                filterKingdom === k && styles.filterChipTextActive,
              ]}
            >
              {k === "All" ? " All" : KINGDOM_EMOJI[k as Kingdom] + " " + k}
            </Text>
          </TouchableOpacity>
        ))}
        {(["All", "C", "U", "R", "L"] as FilterRarity[]).map((r) => (
          <TouchableOpacity
            key={r}
            style={[
              styles.filterChip,
              filterRarity === r && styles.filterChipActive,
            ]}
            onPress={() => setFilterRarity(r)}
          >
            <Text
              style={[
                styles.filterChipText,
                filterRarity === r && styles.filterChipTextActive,
                r !== "All" && { color: RARITY_COLORS[r as Rarity] },
              ]}
            >
              {r === "All" ? "All " : RARITY_STARS[r as Rarity]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Grid */}
      <FlatList
        data={filteredSpecimens}
        keyExtractor={(s) => String(s.id)}
        numColumns={2}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => {
          const caught = hasCollected(item.id);
          const count = getCollectionCount(item.id);
          return (
            <TouchableOpacity
              style={[styles.card, !caught && styles.cardLocked]}
              onPress={() => setSelected(item.id)}
              activeOpacity={0.75}
            >
              <Text style={styles.cardEmoji}>
                {caught ? KINGDOM_EMOJI[item.kingdom] : ""}
              </Text>
              <Text
                style={[styles.cardName, !caught && styles.cardNameLocked]}
                numberOfLines={1}
              >
                {caught ? item.name : "???"}
              </Text>
              <View style={styles.cardMeta}>
                <Text
                  style={[
                    styles.cardRarity,
                    { color: caught ? RARITY_COLORS[item.rarity] : "#555" },
                  ]}
                >
                  {RARITY_STARS[item.rarity]}
                </Text>
                {caught && count > 1 && (
                  <Text style={styles.cardCount}>x{count}</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>No species match your filters.</Text>
        }
      />

      {/* Detail modal */}
      <Modal
        visible={selected !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelected(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSelected(null)}
        >
          <View style={styles.detailSheet}>
            <View style={styles.detailHandle} />
            {selectedSpecimen && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailHeader}>
                  <Text style={styles.detailEmoji}>
                    {KINGDOM_EMOJI[selectedSpecimen.kingdom]}
                  </Text>
                  <View>
                    <Text style={styles.detailName}>
                      {selectedSpecimen.name}
                    </Text>
                    {selectedSpecimen.scientificName && (
                      <Text style={styles.detailSci}>
                        {selectedSpecimen.scientificName}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.badges}>
                  <View
                    style={[
                      styles.badge,
                      { borderColor: RARITY_COLORS[selectedSpecimen.rarity] },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        { color: RARITY_COLORS[selectedSpecimen.rarity] },
                      ]}
                    >
                      {RARITY_STARS[selectedSpecimen.rarity]}{" "}
                      {selectedSpecimen.rarity}
                    </Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {KINGDOM_EMOJI[selectedSpecimen.kingdom]}{" "}
                      {selectedSpecimen.kingdom}
                    </Text>
                  </View>
                  {hasCollected(selectedSpecimen.id) && (
                    <View
                      style={[styles.badge, { borderColor: COLORS.primary }]}
                    >
                      <Text
                        style={[styles.badgeText, { color: COLORS.primary }]}
                      >
                        Caught x{getCollectionCount(selectedSpecimen.id)}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.detailDesc}>
                  {selectedSpecimen.description}
                </Text>
                {selectedSpecimen.evolvesTo && (
                  <View style={styles.evolutionRow}>
                    <Text style={styles.evolveLabel}>Evolves into:</Text>
                    <Text style={styles.evolveTarget}>
                      {SPECIMENS_MAP[selectedSpecimen.evolvesTo]?.name ?? "???"}{" "}
                      (plant in Grove to evolve)
                    </Text>
                  </View>
                )}
                <View style={{ height: 32 }} />
              </ScrollView>
            )}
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.card,
  },
  headerTitle: { color: COLORS.text, fontSize: 28, fontWeight: "bold" },
  headerSub: { color: COLORS.textSecondary, fontSize: 14, marginTop: 4 },
  searchRow: { paddingHorizontal: 16, paddingTop: 12 },
  searchInput: {
    backgroundColor: COLORS.card,
    color: COLORS.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#2A4A2B",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    paddingTop: 10,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: "#2A4A2B",
  },
  filterChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: "rgba(76,175,80,0.15)",
  },
  filterChipText: { color: COLORS.textSecondary, fontSize: 13 },
  filterChipTextActive: { color: COLORS.primary, fontWeight: "600" },
  grid: { padding: 12, gap: 12 },
  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    margin: 4,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A4A2B",
    minHeight: 110,
  },
  cardLocked: { opacity: 0.45 },
  cardEmoji: { fontSize: 32, marginBottom: 6 },
  cardName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  cardNameLocked: { color: COLORS.textSecondary },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  cardRarity: { fontSize: 13 },
  cardCount: { color: COLORS.accent, fontSize: 12, fontWeight: "bold" },
  empty: {
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 60,
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  detailSheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: "75%",
  },
  detailHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#555",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  detailEmoji: { fontSize: 48 },
  detailName: { color: COLORS.text, fontSize: 22, fontWeight: "bold" },
  detailSci: {
    color: COLORS.accent,
    fontSize: 14,
    fontStyle: "italic",
    marginTop: 2,
  },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  badge: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#444",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { color: COLORS.textSecondary, fontSize: 13 },
  detailDesc: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  evolutionRow: {
    backgroundColor: "rgba(76,175,80,0.08)",
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  evolveLabel: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 13,
    marginBottom: 4,
  },
  evolveTarget: { color: COLORS.text, fontSize: 14 },
});
