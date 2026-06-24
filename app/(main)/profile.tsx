// ==========================================
// Nature GO -- Profile Screen
// Player stats, theme/font picker, gym characters
// ==========================================
import SwipeWrapper from "@/src/components/SwipeWrapper";
import { GAME } from "@/src/constants/game";
import { COLORS, RARITY_COLORS } from "@/src/constants/theme";
import { ThemeId, THEMES } from "@/src/constants/themes";
import { Rarity } from "@/src/constants/types";
import { ALL_SPECIMENS, SPECIMENS_MAP } from "@/src/data/specimens";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useGameStore } from "@/src/store/useGameStore";
import { useGroveStore } from "@/src/store/useGroveStore";
import { GymCharacter, useGymStore } from "@/src/store/useGymStore";
import { FONT_OPTIONS, useThemeStore } from "@/src/store/useThemeStore";
import React from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const AVATARS = ["", "", "", "", "", "", "", ""];
const MAX_LEVEL = 40;

function XpBar({ xp, level }: { xp: number; level: number }) {
  const xpNeeded = level * 1000;
  const progress = Math.min(xp / xpNeeded, 1);
  return (
    <View style={barStyles.container}>
      <View style={barStyles.track}>
        <View style={[barStyles.fill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={barStyles.label}>
        {xp} / {xpNeeded} XP
      </Text>
    </View>
  );
}

const barStyles = StyleSheet.create({
  container: { marginTop: 8 },
  track: {
    backgroundColor: "#1A2E1B",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: 5, backgroundColor: COLORS.primary },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
    textAlign: "right",
  },
});

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { collections, hasCollected } = useGameStore();
  const { slots } = useGroveStore();
  const { themeId, setTheme, font, setFont, theme } = useThemeStore();
  const { characters, evolveToCharacter } = useGymStore();

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: logout },
    ]);
  };

  if (!user) return null;

  // Stats
  const totalDiscovered = ALL_SPECIMENS.filter((s) =>
    hasCollected(s.id),
  ).length;
  const totalCatches = collections.length;
  const kmWalked = (user.totalKmWalked ?? 0).toFixed(2);
  const groveActive = slots.filter((s) => !s.isGrown).length;
  const groveGrown = slots.filter((s) => s.isGrown).length;

  const byRarity: Record<Rarity, number> = { C: 0, U: 0, R: 0, L: 0 };
  collections.forEach((c) => {
    const spec = SPECIMENS_MAP[c.specimenId];
    if (spec) byRarity[spec.rarity] = (byRarity[spec.rarity] ?? 0) + 1;
  });

  return (
    <SwipeWrapper>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar & name */}
        <View style={styles.heroCard}>
          <Text style={styles.avatar}>{user.avatar}</Text>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userLogin}>@{user.login}</Text>
          <View style={styles.levelRow}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>Lv {user.level}</Text>
            </View>
            {user.level >= MAX_LEVEL && (
              <Text style={styles.maxLevel}>MAX</Text>
            )}
          </View>
          <XpBar xp={user.xp} level={user.level} />
        </View>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalDiscovered}</Text>
            <Text style={styles.statLabel}>Discovered</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalCatches}</Text>
            <Text style={styles.statLabel}>Total Catches</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{kmWalked}</Text>
            <Text style={styles.statLabel}>km Walked</Text>
          </View>
        </View>

        {/* Grove stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{"\uD83C\uDF33"} Grove</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{groveActive}</Text>
              <Text style={styles.statLabel}>Growing</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{groveGrown}</Text>
              <Text style={styles.statLabel}>Ready</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {GAME.MAX_GROVE_ACTIVE - groveActive}
              </Text>
              <Text style={styles.statLabel}>Free Slots</Text>
            </View>
          </View>
        </View>

        {/* Rarity breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {"\uD83D\uDCCA"} Collection by Rarity
          </Text>
          {(["C", "U", "R", "L"] as Rarity[]).map((r) => {
            const total = ALL_SPECIMENS.filter((s) => s.rarity === r).length;
            const got = byRarity[r];
            const pct = total > 0 ? got / total : 0;
            const labels: Record<Rarity, string> = {
              C: "Common",
              U: "Uncommon",
              R: "Rare",
              L: "Legendary",
            };
            return (
              <View key={r} style={styles.rarityRow}>
                <Text style={[styles.rarityLabel, { color: RARITY_COLORS[r] }]}>
                  {labels[r]}
                </Text>
                <View style={styles.rarityBarBg}>
                  <View
                    style={[
                      styles.rarityBarFill,
                      {
                        width: `${pct * 100}%`,
                        backgroundColor: RARITY_COLORS[r],
                      },
                    ]}
                  />
                </View>
                <Text style={styles.rarityCount}>
                  {got}/{total}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Account info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{"\u2139\uFE0F"} Account</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Member since</Text>
            <Text style={styles.infoValue}>
              {new Date(user.registeredAt).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {/* ===== THEME PICKER ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{"🎨"} Design Theme</Text>
          <View style={styles.themeRow}>
            {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
              const t = THEMES[tid];
              const active = themeId === tid;
              return (
                <TouchableOpacity
                  key={tid}
                  style={[
                    styles.themeCard,
                    { borderColor: t.primary },
                    active && {
                      backgroundColor: t.primary + "25",
                      borderWidth: 3,
                    },
                  ]}
                  onPress={() => setTheme(tid)}
                >
                  <Text style={styles.themeEmoji}>{t.emoji}</Text>
                  <Text style={[styles.themeName, { color: t.primary }]}>
                    {t.label}
                  </Text>
                  <Text style={styles.themeDesc}>{t.description}</Text>
                  {active ? (
                    <Text style={[styles.themeActive, { color: t.primary }]}>
                      {"✓ Active"}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ===== FONT PICKER ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{"🔤"} Font</Text>
          <View style={styles.fontGrid}>
            {FONT_OPTIONS.map((opt) => {
              const active = font === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.fontChip,
                    active && {
                      backgroundColor: theme.primary + "30",
                      borderColor: theme.primary,
                    },
                  ]}
                  onPress={() => setFont(opt.value)}
                >
                  <Text
                    style={[
                      styles.fontChipText,
                      active && { color: theme.primary, fontWeight: "bold" },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ===== GYM CHARACTERS ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {"⚔️"} Gym Characters ({characters.length})
          </Text>
          {characters.length === 0 ? (
            <Text style={styles.emptyCharText}>
              {
                "No gym characters yet. Evolve collected specimens to create fighters!"
              }
            </Text>
          ) : (
            characters.map((c: GymCharacter) => (
              <View key={c.id} style={styles.charRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.charName}>{c.name}</Text>
                  <Text
                    style={[
                      styles.charRarity,
                      { color: RARITY_COLORS[c.rarity] },
                    ]}
                  >
                    {c.rarity === "C"
                      ? "Common"
                      : c.rarity === "U"
                        ? "Uncommon"
                        : c.rarity === "R"
                          ? "Rare"
                          : "Legendary"}
                  </Text>
                </View>
                <Text
                  style={[styles.charPower, { color: RARITY_COLORS[c.rarity] }]}
                >
                  {"⚡ " + c.power}
                </Text>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SwipeWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingTop: 56 },
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  avatar: { fontSize: 64, marginBottom: 8 },
  userName: { color: COLORS.text, fontSize: 24, fontWeight: "bold" },
  userLogin: { color: COLORS.textSecondary, fontSize: 14, marginBottom: 8 },
  levelRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  levelBadge: {
    backgroundColor: "rgba(76,175,80,0.15)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  levelText: { color: COLORS.primary, fontWeight: "bold", fontSize: 16 },
  maxLevel: { color: COLORS.accent, fontWeight: "bold", fontSize: 14 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A4A2B",
  },
  statValue: { color: COLORS.text, fontSize: 22, fontWeight: "bold" },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
    textAlign: "center",
  },
  section: { marginBottom: 16 },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  rarityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 10,
  },
  rarityLabel: { width: 88, fontSize: 13, fontWeight: "600" },
  rarityBarBg: {
    flex: 1,
    backgroundColor: "#1A2E1B",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  rarityBarFill: { height: "100%", borderRadius: 4 },
  rarityCount: {
    color: COLORS.textSecondary,
    fontSize: 13,
    width: 40,
    textAlign: "right",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 12,
  },
  infoLabel: { color: COLORS.textSecondary, fontSize: 14 },
  infoValue: { color: COLORS.text, fontSize: 14 },
  logoutBtn: {
    backgroundColor: "#2A1A1A",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#5A2A2A",
  },
  logoutText: { color: "#FF6B6B", fontWeight: "bold", fontSize: 15 },

  // Theme picker
  themeRow: { flexDirection: "row", gap: 10 },
  themeCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    borderWidth: 2,
  },
  themeEmoji: { fontSize: 32, marginBottom: 4 },
  themeName: { fontSize: 13, fontWeight: "bold", marginBottom: 2 },
  themeDesc: { color: COLORS.textSecondary, fontSize: 10, textAlign: "center" },
  themeActive: { fontSize: 11, fontWeight: "bold", marginTop: 4 },

  // Font picker
  fontGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  fontChip: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fontChipText: { color: COLORS.text, fontSize: 13 },

  // Gym characters
  emptyCharText: {
    color: COLORS.textMuted,
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 16,
  },
  charRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  charName: { color: COLORS.text, fontSize: 15, fontWeight: "600" },
  charRarity: { fontSize: 12, marginTop: 2 },
  charPower: { fontSize: 16, fontWeight: "bold" },
});
