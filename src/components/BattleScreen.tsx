// ==========================================
// Nature GO — Battle Screen (Tap-to-Attack)
// Real-time battle like Pokémon GO
// ==========================================
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS, RARITY_COLORS } from "../constants/theme";
import { Plantomon } from "../constants/types";
import { CHARGED_MOVES, FAST_MOVES, PlantMove } from "../data/moves";

const { width: W, height: H } = Dimensions.get("window");

interface BattleScreenProps {
  visible: boolean;
  playerPlantomon: Plantomon;
  gymName: string;
  gymLevel: number;
  onEnd: (won: boolean) => void;
}

const BATTLE_TIMER = 60; // seconds

export default function BattleScreen({
  visible,
  playerPlantomon,
  gymName,
  gymLevel,
  onEnd,
}: BattleScreenProps) {
  // Opponent stats scale with gym level
  const oppMaxHp = gymLevel * 500;
  const oppAtk = gymLevel * 15;

  const [playerHp, setPlayerHp] = useState(playerPlantomon.maxHp);
  const [oppHp, setOppHp] = useState(oppMaxHp);
  const [energy, setEnergy] = useState(0);
  const [timer, setTimer] = useState(BATTLE_TIMER);
  const [battleOver, setBattleOver] = useState(false);
  const [log, setLog] = useState("");
  const [chargedReady, setChargedReady] = useState(false);

  // Shake animation
  const oppShake = useRef(new Animated.Value(0)).current;
  const playerShake = useRef(new Animated.Value(0)).current;

  // Move data
  const fastMove: PlantMove =
    FAST_MOVES.find((m) => m.id === playerPlantomon.fastMoveId) ??
    FAST_MOVES[0];
  const chargedMove: PlantMove =
    CHARGED_MOVES.find((m) => m.id === playerPlantomon.chargedMoveId) ??
    CHARGED_MOVES[0];

  // Cooldown
  const canAttack = useRef(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const oppTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset on open
  useEffect(() => {
    if (visible) {
      setPlayerHp(playerPlantomon.maxHp);
      setOppHp(oppMaxHp);
      setEnergy(0);
      setTimer(BATTLE_TIMER);
      setBattleOver(false);
      setLog("Battle start!");
      setChargedReady(false);
      canAttack.current = true;
    }
  }, [visible]);

  // Countdown timer
  useEffect(() => {
    if (!visible || battleOver) return;
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          setBattleOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [visible, battleOver]);

  // Opponent attacks every 2s
  useEffect(() => {
    if (!visible || battleOver) return;
    oppTimerRef.current = setInterval(() => {
      const dmg = Math.max(1, oppAtk - Math.floor(playerPlantomon.def * 0.2));
      setPlayerHp((hp) => {
        const next = hp - dmg;
        if (next <= 0) setBattleOver(true);
        return Math.max(0, next);
      });
      // Shake player side
      Animated.sequence([
        Animated.timing(playerShake, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(playerShake, {
          toValue: -10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(playerShake, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
      setLog("Gym attacks!");
    }, 2000);
    return () => {
      if (oppTimerRef.current) clearInterval(oppTimerRef.current);
    };
  }, [visible, battleOver]);

  // Check battle end
  useEffect(() => {
    if (!battleOver) return;
    const won = oppHp <= 0;
    // Small delay so user can see the result
    const t = setTimeout(() => onEnd(won), 1200);
    return () => clearTimeout(t);
  }, [battleOver]);

  // Update charged readiness
  useEffect(() => {
    setChargedReady(energy >= chargedMove.energy);
  }, [energy, chargedMove.energy]);

  const shakeOpponent = useCallback(() => {
    Animated.sequence([
      Animated.timing(oppShake, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(oppShake, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(oppShake, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [oppShake]);

  /** Tap = fast attack */
  const handleFastAttack = useCallback(() => {
    if (battleOver || !canAttack.current) return;
    canAttack.current = false;

    const dmg = Math.max(
      1,
      Math.floor(playerPlantomon.atk * (fastMove.power / 10)),
    );
    setOppHp((hp) => {
      const next = hp - dmg;
      if (next <= 0) setBattleOver(true);
      return Math.max(0, next);
    });
    setEnergy((e) => Math.min(100, e + fastMove.energy));
    setLog(`${fastMove.name}! -${dmg}`);
    shakeOpponent();

    setTimeout(() => {
      canAttack.current = true;
    }, fastMove.cooldownMs);
  }, [battleOver, playerPlantomon.atk, fastMove, shakeOpponent]);

  /** Long press = charged attack */
  const handleChargedAttack = useCallback(() => {
    if (battleOver || energy < chargedMove.energy) return;

    const dmg = Math.max(
      1,
      Math.floor(playerPlantomon.atk * (chargedMove.power / 10)),
    );
    setOppHp((hp) => {
      const next = hp - dmg;
      if (next <= 0) setBattleOver(true);
      return Math.max(0, next);
    });
    setEnergy((e) => Math.max(0, e - chargedMove.energy));
    setLog(`💥 ${chargedMove.name}!! -${dmg}`);
    shakeOpponent();
  }, [battleOver, energy, playerPlantomon.atk, chargedMove, shakeOpponent]);

  if (!visible) return null;

  const oppHpPct = Math.max(0, oppHp / oppMaxHp);
  const playerHpPct = Math.max(0, playerHp / playerPlantomon.maxHp);
  const energyPct = Math.min(1, energy / 100);

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={s.root}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.gymName}>{gymName}</Text>
          <Text style={s.timerText}>{timer}s</Text>
        </View>

        {/* Opponent section */}
        <View style={s.oppSection}>
          <Text style={s.oppLabel}>Gym Defender (Lv {gymLevel})</Text>
          <View style={s.hpBarBg}>
            <View
              style={[
                s.hpBarFill,
                {
                  width: `${oppHpPct * 100}%`,
                  backgroundColor:
                    oppHpPct > 0.5
                      ? "#66BB6A"
                      : oppHpPct > 0.2
                        ? "#FFA726"
                        : "#EF5350",
                },
              ]}
            />
          </View>
          <Text style={s.hpText}>
            {oppHp} / {oppMaxHp}
          </Text>
          <Animated.View
            style={[s.oppAvatar, { transform: [{ translateX: oppShake }] }]}
          >
            <Text style={s.avatarEmoji}>🏛️</Text>
          </Animated.View>
        </View>

        {/* Battle log */}
        <View style={s.logBox}>
          <Text style={s.logText}>{log}</Text>
        </View>

        {/* Player section */}
        <View style={s.playerSection}>
          <Animated.View
            style={[
              s.playerAvatar,
              { transform: [{ translateX: playerShake }] },
            ]}
          >
            <Text style={s.avatarEmoji}>🌿</Text>
          </Animated.View>
          <Text
            style={[
              s.playerName,
              { color: RARITY_COLORS[playerPlantomon.rarity] },
            ]}
          >
            {playerPlantomon.name} (CP {playerPlantomon.cp})
          </Text>
          {/* HP bar */}
          <View style={s.hpBarBg}>
            <View
              style={[
                s.hpBarFill,
                {
                  width: `${playerHpPct * 100}%`,
                  backgroundColor:
                    playerHpPct > 0.5
                      ? "#66BB6A"
                      : playerHpPct > 0.2
                        ? "#FFA726"
                        : "#EF5350",
                },
              ]}
            />
          </View>
          <Text style={s.hpText}>
            {playerHp} / {playerPlantomon.maxHp}
          </Text>

          {/* Energy bar */}
          <View style={s.energyBarBg}>
            <View style={[s.energyBarFill, { width: `${energyPct * 100}%` }]} />
          </View>
          <Text style={s.energyText}>⚡ {energy}/100</Text>
        </View>

        {/* Battle over overlay */}
        {battleOver && (
          <View style={s.overOverlay}>
            <Text style={s.overText}>
              {oppHp <= 0 ? "🎉 YOU WIN!" : "💀 DEFEATED"}
            </Text>
          </View>
        )}

        {/* Controls */}
        <View style={s.controls}>
          <TouchableOpacity
            style={s.fastBtn}
            onPress={handleFastAttack}
            activeOpacity={0.6}
          >
            <Text style={s.fastBtnText}>⚔️ {fastMove.name}</Text>
            <Text style={s.fastBtnSub}>Tap to attack</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.chargedBtn, !chargedReady && s.chargedBtnDisabled]}
            onPress={handleChargedAttack}
            disabled={!chargedReady}
            activeOpacity={0.6}
          >
            <Text style={s.chargedBtnText}>💥 {chargedMove.name}</Text>
            <Text style={s.chargedBtnSub}>
              {chargedReady ? "READY!" : `Need ${chargedMove.energy} ⚡`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  gymName: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },
  timerText: {
    color: COLORS.accent,
    fontSize: 24,
    fontWeight: "bold",
  },
  oppSection: {
    alignItems: "center",
    paddingVertical: 10,
  },
  oppLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 6,
  },
  hpBarBg: {
    width: W * 0.7,
    height: 14,
    backgroundColor: "#333",
    borderRadius: 7,
    overflow: "hidden",
  },
  hpBarFill: {
    height: "100%",
    borderRadius: 7,
  },
  hpText: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  oppAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  logBox: {
    alignItems: "center",
    paddingVertical: 12,
    minHeight: 44,
  },
  logText: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: "bold",
  },
  playerSection: {
    alignItems: "center",
    paddingVertical: 10,
  },
  playerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryDark,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  playerName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 6,
  },
  energyBarBg: {
    width: W * 0.7,
    height: 10,
    backgroundColor: "#333",
    borderRadius: 5,
    overflow: "hidden",
    marginTop: 6,
  },
  energyBarFill: {
    height: "100%",
    backgroundColor: COLORS.accent,
    borderRadius: 5,
  },
  energyText: {
    color: COLORS.accent,
    fontSize: 12,
    marginTop: 2,
  },
  overOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  overText: {
    fontSize: 36,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  controls: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  fastBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    minWidth: W * 0.38,
  },
  fastBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  fastBtnSub: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    marginTop: 2,
  },
  chargedBtn: {
    backgroundColor: COLORS.accentLight,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    minWidth: W * 0.38,
  },
  chargedBtnDisabled: {
    opacity: 0.4,
  },
  chargedBtnText: {
    color: "#222",
    fontWeight: "bold",
    fontSize: 16,
  },
  chargedBtnSub: {
    color: "rgba(0,0,0,0.6)",
    fontSize: 11,
    marginTop: 2,
  },
});
