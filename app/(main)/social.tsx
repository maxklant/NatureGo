// ==========================================
// Nature GO — Social Page
// Team selection, friends, clubs
// ==========================================
import SwipeWrapper from "@/src/components/SwipeWrapper";
import { COLORS } from "@/src/constants/theme";
import { Team } from "@/src/constants/types";
import { TeamChallenge, useGymStore } from "@/src/store/useGymStore";
import { useSocialStore } from "@/src/store/useSocialStore";
import React, { useCallback, useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const TEAM_INFO: Record<Team, { emoji: string; color: string; desc: string }> =
  {
    Plant: {
      emoji: "🌿",
      color: COLORS.primary,
      desc: "Herbs, flowers, and small plants",
    },
    Tree: {
      emoji: "🌳",
      color: "#8D6030",
      desc: "Mighty trees, oaks, and forest giants",
    },
  };

export default function SocialScreen() {
  const {
    team,
    friends,
    clubs,
    initialized,
    initialize,
    setTeam,
    addFriend,
    removeFriend,
    joinClub,
    leaveClub,
  } = useSocialStore();

  const {
    challenges,
    generateDailyChallenge,
    generateWeeklyChallenge,
    generateMonthlyChallenge,
    cleanupExpired,
  } = useGymStore();

  const [friendInput, setFriendInput] = useState("");
  const [clubInput, setClubInput] = useState("");

  useEffect(() => {
    initialize();
    cleanupExpired();
  }, []);

  const handleSetTeam = useCallback(
    (t: Team) => {
      if (team) {
        Alert.alert("Team Locked", "You already chose a team!");
        return;
      }
      Alert.alert(
        `Join Team ${t}?`,
        `${TEAM_INFO[t].emoji} ${TEAM_INFO[t].desc}\n\nThis is permanent!`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: `Join ${t}!`,
            onPress: () => setTeam(t),
          },
        ],
      );
    },
    [team, setTeam],
  );

  const handleAddFriend = useCallback(() => {
    const name = friendInput.trim();
    if (!name) return;
    addFriend(name);
    setFriendInput("");
  }, [friendInput, addFriend]);

  const handleRemoveFriend = useCallback(
    (id: string, name: string) => {
      Alert.alert("Remove Friend", `Remove ${name}?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeFriend(id),
        },
      ]);
    },
    [removeFriend],
  );

  const handleJoinClub = useCallback(() => {
    const name = clubInput.trim();
    if (!name) return;
    joinClub(name);
    setClubInput("");
  }, [clubInput, joinClub]);

  const handleLeaveClub = useCallback(
    (id: string, name: string) => {
      Alert.alert("Leave Club", `Leave ${name}?`, [
        { text: "Cancel", style: "cancel" },
        { text: "Leave", style: "destructive", onPress: () => leaveClub(id) },
      ]);
    },
    [leaveClub],
  );

  return (
    <SwipeWrapper>
      <View style={st.container}>
        <View style={st.header}>
          <Text style={st.headerTitle}>👥 Social</Text>
          {team && (
            <Text style={[st.headerSub, { color: TEAM_INFO[team].color }]}>
              {TEAM_INFO[team].emoji} Team {team}
            </Text>
          )}
        </View>

        <ScrollView
          contentContainerStyle={st.content}
          showsVerticalScrollIndicator={false}
        >
          {/* ===== TEAM SELECTION ===== */}
          <Text style={st.sectionTitle}>⚔️ Choose Your Team</Text>
          {!team ? (
            <View style={st.teamRow}>
              {(["Plant", "Tree"] as Team[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[st.teamCard, { borderColor: TEAM_INFO[t].color }]}
                  onPress={() => handleSetTeam(t)}
                >
                  <Text style={st.teamEmoji}>{TEAM_INFO[t].emoji}</Text>
                  <Text style={[st.teamName, { color: TEAM_INFO[t].color }]}>
                    Team {t}
                  </Text>
                  <Text style={st.teamDesc}>{TEAM_INFO[t].desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View
              style={[
                st.teamBadge,
                {
                  borderColor: TEAM_INFO[team].color,
                  backgroundColor: TEAM_INFO[team].color + "15",
                },
              ]}
            >
              <Text style={st.teamBadgeEmoji}>{TEAM_INFO[team].emoji}</Text>
              <View>
                <Text
                  style={[st.teamBadgeName, { color: TEAM_INFO[team].color }]}
                >
                  Team {team}
                </Text>
                <Text style={st.teamBadgeDesc}>You're locked in!</Text>
              </View>
            </View>
          )}

          {/* ===== FRIENDS ===== */}
          <Text style={st.sectionTitle}>🤝 Friends ({friends.length})</Text>
          <View style={st.inputRow}>
            <TextInput
              style={st.input}
              placeholder="Friend name..."
              placeholderTextColor={COLORS.textMuted}
              value={friendInput}
              onChangeText={setFriendInput}
              onSubmitEditing={handleAddFriend}
            />
            <TouchableOpacity style={st.addBtn} onPress={handleAddFriend}>
              <Text style={st.addBtnText}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {friends.length === 0 ? (
            <Text style={st.emptyText}>No friends yet — add someone!</Text>
          ) : (
            friends.map((f) => (
              <View key={f.id} style={st.listItem}>
                <Text style={st.listEmoji}>{f.avatar}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={st.listName}>{f.name}</Text>
                  <Text style={st.listSub}>
                    Added {new Date(f.addedAt).toLocaleDateString()}
                  </Text>
                </View>
                <TouchableOpacity
                  style={st.removeBtn}
                  onPress={() => handleRemoveFriend(f.id, f.name)}
                >
                  <Text style={st.removeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))
          )}

          {/* ===== CLUBS ===== */}
          <Text style={st.sectionTitle}>🏠 Clubs ({clubs.length})</Text>
          <View style={st.inputRow}>
            <TextInput
              style={st.input}
              placeholder="Club name..."
              placeholderTextColor={COLORS.textMuted}
              value={clubInput}
              onChangeText={setClubInput}
              onSubmitEditing={handleJoinClub}
            />
            <TouchableOpacity style={st.addBtn} onPress={handleJoinClub}>
              <Text style={st.addBtnText}>+ Join</Text>
            </TouchableOpacity>
          </View>

          {clubs.length === 0 ? (
            <Text style={st.emptyText}>
              No clubs joined — create or join one!
            </Text>
          ) : (
            clubs.map((c) => (
              <View key={c.id} style={st.listItem}>
                <Text style={st.listEmoji}>🏠</Text>
                <View style={{ flex: 1 }}>
                  <Text style={st.listName}>{c.name}</Text>
                  <Text style={st.listSub}>
                    {c.memberCount} members · Joined{" "}
                    {new Date(c.joinedAt).toLocaleDateString()}
                  </Text>
                </View>
                <TouchableOpacity
                  style={st.removeBtn}
                  onPress={() => handleLeaveClub(c.id, c.name)}
                >
                  <Text style={st.removeBtnText}>Leave</Text>
                </TouchableOpacity>
              </View>
            ))
          )}

          {/* ===== TEAM CHALLENGES ===== */}
          <Text style={st.sectionTitle}>{"🏆"} Team Challenges</Text>
          {!team ? (
            <Text style={st.emptyText}>
              {"Choose a team above to unlock challenges!"}
            </Text>
          ) : (
            <>
              <View style={st.challengeBtnRow}>
                <TouchableOpacity
                  style={st.challengeBtn}
                  onPress={() => generateDailyChallenge(team)}
                >
                  <Text style={st.challengeBtnText}>{"+ Daily"}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={st.challengeBtn}
                  onPress={() => generateWeeklyChallenge(team)}
                >
                  <Text style={st.challengeBtnText}>{"+ Weekly"}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={st.challengeBtn}
                  onPress={() => generateMonthlyChallenge(team)}
                >
                  <Text style={st.challengeBtnText}>{"+ Monthly"}</Text>
                </TouchableOpacity>
              </View>

              {challenges.length === 0 ? (
                <Text style={st.emptyText}>
                  {"No active challenges. Generate one above!"}
                </Text>
              ) : (
                challenges
                  .filter(
                    (c: TeamChallenge) =>
                      !c.completed && new Date(c.expiresAt) > new Date(),
                  )
                  .map((c: TeamChallenge) => {
                    const pct =
                      c.target > 0 ? Math.min(c.progress / c.target, 1) : 0;
                    return (
                      <View key={c.id} style={st.challengeCard}>
                        <View style={st.challengeHeader}>
                          <Text style={st.challengeTitle}>{c.title}</Text>
                          <Text style={st.challengeType}>
                            {c.type.toUpperCase()}
                          </Text>
                        </View>
                        <Text style={st.challengeDesc}>{c.description}</Text>
                        <View style={st.challengeBarBg}>
                          <View
                            style={[
                              st.challengeBarFill,
                              { width: `${pct * 100}%` },
                            ]}
                          />
                        </View>
                        <View style={st.challengeFooter}>
                          <Text style={st.challengeProgress}>
                            {c.progress + " / " + c.target}
                          </Text>
                          <Text style={st.challengeXp}>
                            {"🌟 " + c.xpReward + " XP"}
                          </Text>
                        </View>
                      </View>
                    );
                  })
              )}

              {/* Show completed challenges */}
              {challenges.filter((c: TeamChallenge) => c.completed).length >
              0 ? (
                <>
                  <Text
                    style={[st.sectionTitle, { fontSize: 15, marginTop: 12 }]}
                  >
                    {"✅ Completed"}
                  </Text>
                  {challenges
                    .filter((c: TeamChallenge) => c.completed)
                    .map((c: TeamChallenge) => (
                      <View
                        key={c.id}
                        style={[st.challengeCard, { opacity: 0.6 }]}
                      >
                        <Text style={st.challengeTitle}>{c.title}</Text>
                        <Text style={st.challengeXp}>
                          {"🌟 " + c.xpReward + " XP earned!"}
                        </Text>
                      </View>
                    ))}
                </>
              ) : null}
            </>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
    </SwipeWrapper>
  );
}

const st = StyleSheet.create({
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
  headerSub: { fontSize: 15, marginTop: 4, fontWeight: "600" },
  content: { padding: 16 },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 12,
  },

  // Team
  teamRow: { flexDirection: "row", gap: 12 },
  teamCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
  },
  teamEmoji: { fontSize: 48, marginBottom: 8 },
  teamName: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  teamDesc: { color: COLORS.textSecondary, fontSize: 12, textAlign: "center" },
  teamBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
  },
  teamBadgeEmoji: { fontSize: 40 },
  teamBadgeName: { fontSize: 18, fontWeight: "bold" },
  teamBadgeDesc: { color: COLORS.textSecondary, fontSize: 13 },

  // Input row
  inputRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },

  // List items
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  listEmoji: { fontSize: 28 },
  listName: { color: COLORS.text, fontSize: 16, fontWeight: "600" },
  listSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  removeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "rgba(239,83,80,0.15)",
  },
  removeBtnText: { color: COLORS.error, fontSize: 13, fontWeight: "bold" },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 20,
  },

  // Challenge styles
  challengeBtnRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  challengeBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  challengeBtnText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  challengeCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  challengeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  challengeTitle: { color: COLORS.text, fontSize: 15, fontWeight: "bold" },
  challengeType: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: "bold",
    backgroundColor: "rgba(255,193,7,0.15)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  challengeDesc: { color: COLORS.textSecondary, fontSize: 13, marginBottom: 8 },
  challengeBarBg: {
    backgroundColor: "#1A2E1B",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 6,
  },
  challengeBarFill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  challengeFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  challengeProgress: { color: COLORS.textSecondary, fontSize: 12 },
  challengeXp: { color: COLORS.accent, fontSize: 12, fontWeight: "bold" },
});
