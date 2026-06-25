// ==========================================
// Nature GO — Catch Mini-Game v2
// Phase 1: Chop the tree (alternate L/R taps)
// Phase 2: Quick-Time Events (directional swipes)
// Phase 3: TIMBER! Final power chop
// ==========================================
import { GAME } from "@/src/constants/game";
import { COLORS, KINGDOM_EMOJI, RARITY_COLORS } from "@/src/constants/theme";
import { Kingdom, Rarity } from "@/src/constants/types";
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    Animated,
    Dimensions,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View,
} from "react-native";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const SCENE_SIZE = Math.min(SCREEN_W - 40, 360);

// ---- Types ----

type Phase = "chop" | "qte" | "timber" | "success" | "fail";
type ChopSide = "left" | "right";
type QTEDirection = "⬆️" | "⬇️" | "⬅️" | "➡️";

interface QTEEvent {
  id: number;
  direction: QTEDirection;
  resolved: boolean;
  success: boolean;
}

interface CatchMiniGameProps {
  visible: boolean;
  specimenName: string;
  kingdom: Kingdom;
  rarity: Rarity;
  onCatch: () => void;
  onFail: () => void;
  onClose: () => void;
}

const DIRECTIONS: QTEDirection[] = ["⬆️", "⬇️", "⬅️", "➡️"];
const DIR_LABELS: Record<QTEDirection, string> = {
  "⬆️": "UP",
  "⬇️": "DOWN",
  "⬅️": "LEFT",
  "➡️": "RIGHT",
};

function vibrate() {
  if (Platform.OS !== "web") {
    try {
      Vibration.vibrate(40);
    } catch {}
  }
}

// ==========================================
// Component
// ==========================================
export default function CatchMiniGame({
  visible,
  specimenName,
  kingdom,
  rarity,
  onCatch,
  onFail,
  onClose,
}: CatchMiniGameProps) {
  const totalChops = GAME.TRIM_TAPS[rarity] as number;
  const timeLimit = GAME.TRIM_TIME_S[rarity] as number;
  const qteCount = GAME.QTE_COUNT[rarity] as number;
  const qteWindowMs = GAME.QTE_WINDOW_MS as number;

  // ---- State ----
  const [phase, setPhase] = useState<Phase>("chop");
  const [chopCount, setChopCount] = useState(0);
  const [nextSide, setNextSide] = useState<ChopSide>("right");
  const [timeLeft, setTimeLeft] = useState<number>(timeLimit);
  const [started, setStarted] = useState(false);

  // QTE state
  const [qteList, setQteList] = useState<QTEEvent[]>([]);
  const [currentQteIdx, setCurrentQteIdx] = useState(0);
  const [qteTimeLeft, setQteTimeLeft] = useState(qteWindowMs);
  const [qteFlash, setQteFlash] = useState<"none" | "green" | "red">("none");

  // Timber state
  const [timberTaps, setTimberTaps] = useState(0);
  const TIMBER_TAPS_NEEDED = 5;

  // Animations
  const timerBarAnim = useRef(new Animated.Value(1)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const sceneScaleAnim = useRef(new Animated.Value(0.8)).current;
  const treeShakeAnim = useRef(new Animated.Value(0)).current;
  const treeFallAnim = useRef(new Animated.Value(0)).current;
  const chopScaleAnim = useRef(new Animated.Value(1)).current;
  const qteBarAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const qteTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const qteAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const failTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const catchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const qteFlashTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const qtePhaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Prevents triggerFail / triggerSuccess from firing more than once per game
  const gameEndedRef = useRef(false);

  const isTree = kingdom === "Tree";

  // ---- Cleanup helper ----
  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (qteTimerRef.current) {
      clearInterval(qteTimerRef.current);
      qteTimerRef.current = null;
    }
    if (qteAnimRef.current) {
      qteAnimRef.current.stop();
      qteAnimRef.current = null;
    }
    if (failTimeoutRef.current) {
      clearTimeout(failTimeoutRef.current);
      failTimeoutRef.current = null;
    }
    if (catchTimeoutRef.current) {
      clearTimeout(catchTimeoutRef.current);
      catchTimeoutRef.current = null;
    }
    if (qteFlashTimeoutRef.current) {
      clearTimeout(qteFlashTimeoutRef.current);
      qteFlashTimeoutRef.current = null;
    }
    if (qtePhaseTimeoutRef.current) {
      clearTimeout(qtePhaseTimeoutRef.current);
      qtePhaseTimeoutRef.current = null;
    }
  }, []);

  // ---- Initialize game when modal opens ----
  useEffect(() => {
    if (visible) {
      setPhase("chop");
      setChopCount(0);
      setNextSide("right");
      setTimeLeft(timeLimit);
      setStarted(false);
      setQteList([]);
      setCurrentQteIdx(0);
      setQteTimeLeft(qteWindowMs);
      setQteFlash("none");
      setTimberTaps(0);

      gameEndedRef.current = false;
      timerBarAnim.setValue(1);
      flashAnim.setValue(0);
      sceneScaleAnim.setValue(0.8);
      treeShakeAnim.setValue(0);
      treeFallAnim.setValue(0);
      chopScaleAnim.setValue(1);
      qteBarAnim.setValue(1);

      Animated.spring(sceneScaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 60,
        friction: 8,
      }).start();
    } else {
      clearTimers();
    }
  }, [visible, kingdom, totalChops, timeLimit]);

  // ---- Start countdown on first tap ----
  const startTimer = useCallback(() => {
    if (started) return;
    setStarted(true);

    Animated.timing(timerBarAnim, {
      toValue: 0,
      duration: timeLimit * 1000,
      useNativeDriver: false,
    }).start();

    let remaining = timeLimit;
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }
    }, 1000);
  }, [started, timeLimit, timerBarAnim]);

  // ---- Check for timeout (all active phases) ----
  useEffect(() => {
    if (
      timeLeft <= 0 &&
      (phase === "chop" || phase === "qte" || phase === "timber") &&
      started
    ) {
      triggerFail();
    }
  }, [timeLeft, phase, started]);

  // ---- Transition: chop complete → QTE ----
  useEffect(() => {
    if (chopCount >= totalChops && phase === "chop" && started) {
      // Timer keeps running — it covers all phases

      // Generate QTEs
      const qtes: QTEEvent[] = Array.from({ length: qteCount }, (_, i) => ({
        id: i,
        direction: DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)],
        resolved: false,
        success: false,
      }));
      setQteList(qtes);
      setCurrentQteIdx(0);
      setPhase("qte");
    }
  }, [chopCount, totalChops, phase, started, qteCount]);

  // ---- QTE timer per event ----
  useEffect(() => {
    if (phase !== "qte") return;
    if (currentQteIdx >= qteList.length) return;

    setQteTimeLeft(qteWindowMs);
    qteBarAnim.setValue(1);

    const anim = Animated.timing(qteBarAnim, {
      toValue: 0,
      duration: qteWindowMs,
      useNativeDriver: false,
    });
    qteAnimRef.current = anim;
    anim.start();

    let remaining = qteWindowMs;
    qteTimerRef.current = setInterval(() => {
      remaining -= 50;
      setQteTimeLeft(remaining);
      if (remaining <= 0) {
        if (qteTimerRef.current) {
          clearInterval(qteTimerRef.current);
          qteTimerRef.current = null;
        }
        // Missed QTE — fail!
        triggerFail();
      }
    }, 50);

    return () => {
      if (qteTimerRef.current) {
        clearInterval(qteTimerRef.current);
        qteTimerRef.current = null;
      }
      if (qteAnimRef.current) {
        qteAnimRef.current.stop();
        qteAnimRef.current = null;
      }
    };
  }, [phase, currentQteIdx, qteList.length]);

  // ---- Handle QTE button press ----
  const handleQtePress = useCallback(
    (dir: QTEDirection) => {
      if (phase !== "qte") return;
      if (currentQteIdx >= qteList.length) return;

      const current = qteList[currentQteIdx];
      if (current.resolved) return;

      // Stop QTE timer
      if (qteTimerRef.current) {
        clearInterval(qteTimerRef.current);
        qteTimerRef.current = null;
      }
      if (qteAnimRef.current) {
        qteAnimRef.current.stop();
        qteAnimRef.current = null;
      }

      if (dir === current.direction) {
        // Correct!
        vibrate();
        setQteFlash("green");
        qteFlashTimeoutRef.current = setTimeout(() => setQteFlash("none"), 300);

        const updated = qteList.map((q, i) =>
          i === currentQteIdx ? { ...q, resolved: true, success: true } : q,
        );
        setQteList(updated);

        const nextIdx = currentQteIdx + 1;
        if (nextIdx >= qteList.length) {
          // All QTEs done → timber phase
          qtePhaseTimeoutRef.current = setTimeout(() => setPhase("timber"), 400);
        } else {
          setCurrentQteIdx(nextIdx);
        }
      } else {
        // Wrong direction — fail
        setQteFlash("red");
        triggerFail();
      }
    },
    [phase, currentQteIdx, qteList],
  );

  // ---- Handle chop tap ----
  const handleChop = useCallback(
    (side: ChopSide) => {
      if (phase !== "chop") return;
      if (side !== nextSide) {
        // Wrong side — small penalty shake
        Animated.sequence([
          Animated.timing(treeShakeAnim, {
            toValue: -8,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(treeShakeAnim, {
            toValue: 8,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(treeShakeAnim, {
            toValue: 0,
            duration: 50,
            useNativeDriver: true,
          }),
        ]).start();
        return;
      }

      if (!started) startTimer();

      vibrate();
      setChopCount((c) => c + 1);
      setNextSide(side === "left" ? "right" : "left");

      // Chop animation — tree shake + scale pulse
      Animated.parallel([
        Animated.sequence([
          Animated.timing(treeShakeAnim, {
            toValue: side === "left" ? 12 : -12,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(treeShakeAnim, {
            toValue: 0,
            duration: 120,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(chopScaleAnim, {
            toValue: 1.08,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(chopScaleAnim, {
            toValue: 1,
            duration: 120,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    },
    [phase, nextSide, started, startTimer],
  );

  // ---- Handle timber tap ----
  const handleTimberTap = useCallback(() => {
    if (phase !== "timber") return;
    vibrate();
    const next = timberTaps + 1;
    setTimberTaps(next);

    // Shake each tap
    Animated.sequence([
      Animated.timing(treeShakeAnim, {
        toValue: -15,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(treeShakeAnim, {
        toValue: 15,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(treeShakeAnim, {
        toValue: 0,
        duration: 60,
        useNativeDriver: true,
      }),
    ]).start();

    if (next >= TIMBER_TAPS_NEEDED) {
      triggerSuccess();
    }
  }, [phase, timberTaps]);

  // ---- Trigger fail ----
  const triggerFail = useCallback(() => {
    if (gameEndedRef.current) return;
    gameEndedRef.current = true;
    setPhase("fail");
    clearTimers();
    Animated.sequence([
      Animated.timing(flashAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: false,
      }),
    ]).start(() => {
      failTimeoutRef.current = setTimeout(onFail, 300);
    });
  }, [clearTimers, onFail, flashAnim]);

  // ---- Trigger success ----
  const triggerSuccess = useCallback(() => {
    if (gameEndedRef.current) return;
    gameEndedRef.current = true;
    setPhase("success");
    clearTimers();

    // Tree fall animation
    Animated.timing(treeFallAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    Animated.sequence([
      Animated.timing(flashAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: false,
      }),
    ]).start(() => {
      catchTimeoutRef.current = setTimeout(onCatch, 500);
    });
  }, [clearTimers, onCatch, flashAnim, treeFallAnim]);

  // ---- Computed ----
  const chopProgress = totalChops > 0 ? chopCount / totalChops : 0;
  const trunkEmoji = isTree ? "🌲" : "🌱";
  const actionWord = isTree ? "Chop" : "Cut";

  const flashBg = useMemo(
    () =>
      flashAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [
          "rgba(0,0,0,0)",
          phase === "success" ? "rgba(76,175,80,0.4)" : "rgba(239,83,80,0.4)",
        ],
      }),
    [phase, flashAnim],
  );

  const timerBarWidth = timerBarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const qteBarWidth = qteBarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const timerColor =
    timeLeft <= 3
      ? COLORS.error
      : timeLeft <= 5
        ? COLORS.warning
        : COLORS.primary;

  const treeFallRotate = treeFallAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "75deg"],
  });

  const treeFallTranslateX = treeFallAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 100],
  });

  // Chop damage visual — trunk crack
  const damageLevel = Math.min(Math.floor((chopCount / totalChops) * 5), 4);
  const DAMAGE_EMOJI = ["🪵", "🪓", "💥", "🔥", "💀"];
  const CUT_MARKS = ["▰", "▰▰", "▰▰▰", "▰▰▰▰", "▰▰▰▰▰"];

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
    >
      <View style={s.overlay}>
        {/* Flash overlay */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: flashBg, zIndex: 10 },
          ]}
          pointerEvents="none"
        />

        <View style={s.container}>
          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity style={s.closeBtn} onPress={onClose}>
              <Text style={s.closeBtnText}>✕</Text>
            </TouchableOpacity>
            <Text style={s.title}>
              {phase === "chop" &&
                (isTree ? "🪓 Chop it down!" : "✂️ Cut it down!")}
              {phase === "qte" && "⚡ Quick Time!"}
              {phase === "timber" && "🌲 TIMBER!!!"}
              {phase === "success" && "🎉 Caught!"}
              {phase === "fail" && "💀 Failed!"}
            </Text>
            <Text style={s.subtitle}>
              {phase === "chop" &&
                `${specimenName} — Alternate L/R to ${actionWord.toLowerCase()}!`}
              {phase === "qte" && `Tap the correct direction!`}
              {phase === "timber" && `Smash to bring it down!`}
              {phase === "success" && specimenName}
              {phase === "fail" && "Better luck next time..."}
            </Text>
          </View>

          {/* Timer bar (Phase 1 only) */}
          {phase === "chop" && (
            <View style={s.timerBarOuter}>
              <Animated.View
                style={[
                  s.timerBarInner,
                  { width: timerBarWidth, backgroundColor: timerColor },
                ]}
              />
              <Text style={s.timerText}>
                {started ? `⏱ ${timeLeft}s` : "Tap to start!"}
              </Text>
            </View>
          )}

          {/* QTE timer bar */}
          {phase === "qte" && (
            <View style={s.timerBarOuter}>
              <Animated.View
                style={[
                  s.timerBarInner,
                  {
                    width: qteBarWidth,
                    backgroundColor:
                      qteFlash === "red"
                        ? COLORS.error
                        : qteFlash === "green"
                          ? COLORS.success
                          : COLORS.accent,
                  },
                ]}
              />
              <Text style={s.timerText}>
                ⚡ QTE {currentQteIdx + 1}/{qteList.length}
              </Text>
            </View>
          )}

          {/* Progress bar (Phase 1) */}
          {phase === "chop" && (
            <View style={s.progressOuter}>
              <View
                style={[
                  s.progressInner,
                  {
                    width: `${Math.min(chopProgress * 100, 100)}%`,
                    backgroundColor: RARITY_COLORS[rarity],
                  },
                ]}
              />
              <Text style={s.progressText}>
                {chopCount}/{totalChops} {DAMAGE_EMOJI[damageLevel]}
              </Text>
            </View>
          )}

          {/* Timber progress */}
          {phase === "timber" && (
            <View style={s.progressOuter}>
              <View
                style={[
                  s.progressInner,
                  {
                    width: `${Math.min((timberTaps / TIMBER_TAPS_NEEDED) * 100, 100)}%`,
                    backgroundColor: COLORS.accent,
                  },
                ]}
              />
              <Text style={s.progressText}>
                {timberTaps}/{TIMBER_TAPS_NEEDED} 💥
              </Text>
            </View>
          )}

          {/* Scene */}
          <Animated.View
            style={[
              s.scene,
              {
                width: SCENE_SIZE,
                height: SCENE_SIZE,
                transform: [{ scale: sceneScaleAnim }],
              },
            ]}
          >
            {/* Tree / Plant visual */}
            <Animated.View
              style={[
                s.treeContainer,
                {
                  transform: [
                    { translateX: treeShakeAnim },
                    ...(phase === "success"
                      ? [
                          { rotate: treeFallRotate },
                          { translateX: treeFallTranslateX },
                        ]
                      : []),
                  ],
                },
              ]}
            >
              <Text style={s.treeEmoji}>{trunkEmoji}</Text>
              {isTree ? (
                <View style={s.trunkBar} />
              ) : (
                <View style={s.stemBar} />
              )}
              {/* Damage cut marks */}
              {phase === "chop" && damageLevel > 0 && (
                <Text style={s.cutMarks}>{CUT_MARKS[damageLevel - 1]}</Text>
              )}
            </Animated.View>

            {/* ---- Phase: CHOP ---- */}
            {phase === "chop" && (
              <View style={s.chopButtons}>
                <TouchableOpacity
                  style={[
                    s.chopBtn,
                    s.chopLeft,
                    nextSide === "left" && s.chopBtnActive,
                  ]}
                  onPress={() => handleChop("left")}
                  activeOpacity={0.6}
                >
                  <Text style={s.chopBtnEmoji}>🪓</Text>
                  <Text
                    style={[
                      s.chopBtnLabel,
                      nextSide === "left" && s.chopBtnLabelActive,
                    ]}
                  >
                    LEFT
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    s.chopBtn,
                    s.chopRight,
                    nextSide === "right" && s.chopBtnActive,
                  ]}
                  onPress={() => handleChop("right")}
                  activeOpacity={0.6}
                >
                  <Text
                    style={[s.chopBtnEmoji, { transform: [{ scaleX: -1 }] }]}
                  >
                    🪓
                  </Text>
                  <Text
                    style={[
                      s.chopBtnLabel,
                      nextSide === "right" && s.chopBtnLabelActive,
                    ]}
                  >
                    RIGHT
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ---- Phase: QTE ---- */}
            {phase === "qte" && currentQteIdx < qteList.length && (
              <View style={s.qteContainer}>
                <Text style={s.qteDirectionEmoji}>
                  {qteList[currentQteIdx].direction}
                </Text>
                <Text style={s.qteDirectionLabel}>
                  Tap {DIR_LABELS[qteList[currentQteIdx].direction]}!
                </Text>
                <View style={s.qteButtons}>
                  {DIRECTIONS.map((dir) => (
                    <TouchableOpacity
                      key={dir}
                      style={s.qteBtn}
                      onPress={() => handleQtePress(dir)}
                      activeOpacity={0.5}
                    >
                      <Text style={s.qteBtnEmoji}>{dir}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* ---- Phase: TIMBER ---- */}
            {phase === "timber" && (
              <TouchableOpacity
                style={s.timberZone}
                onPress={handleTimberTap}
                activeOpacity={0.7}
              >
                <Text style={s.timberEmoji}>💥</Text>
                <Text style={s.timberText}>TAP FAST!</Text>
              </TouchableOpacity>
            )}

            {/* Success / Fail overlay */}
            {phase === "success" && (
              <View style={s.resultOverlay}>
                <Text style={s.resultEmoji}>{KINGDOM_EMOJI[kingdom]}</Text>
                <Text style={[s.resultText, { color: COLORS.primary }]}>
                  🪓 TIMBER!
                </Text>
              </View>
            )}
            {phase === "fail" && (
              <View style={s.resultOverlay}>
                <Text style={s.resultEmoji}>💀</Text>
                <Text style={[s.resultText, { color: COLORS.error }]}>
                  {phase === "fail" && timeLeft <= 0 ? "Too Slow!" : "Missed!"}
                </Text>
              </View>
            )}
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

// ==========================================
// Styles
// ==========================================
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: SCREEN_W - 24,
    maxHeight: SCREEN_H * 0.88,
    backgroundColor: COLORS.background,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  header: { alignItems: "center", marginBottom: 10 },
  closeBtn: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtnText: { color: COLORS.textSecondary, fontSize: 18 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: "bold", marginTop: 4 },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
    textAlign: "center",
  },
  timerBarOuter: {
    height: 28,
    backgroundColor: "rgba(76,175,80,0.1)",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 8,
    justifyContent: "center",
  },
  timerBarInner: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 14,
  },
  timerText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "center",
    zIndex: 1,
  },
  progressOuter: {
    height: 24,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 10,
    justifyContent: "center",
  },
  progressInner: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 12,
  },
  progressText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    zIndex: 1,
  },
  scene: {
    alignSelf: "center",
    borderRadius: 24,
    backgroundColor: "rgba(13,27,14,0.6)",
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    position: "relative",
  },
  treeContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    top: "20%",
    left: "32%",
    width: "36%",
    height: "35%",
  },
  treeEmoji: { fontSize: 72, zIndex: 2 },
  trunkBar: {
    width: 16,
    height: 50,
    backgroundColor: "#8D6030",
    borderRadius: 4,
    marginTop: -10,
  },
  stemBar: {
    width: 8,
    height: 36,
    backgroundColor: "#4CAF50",
    borderRadius: 4,
    marginTop: -10,
  },
  cutMarks: {
    color: COLORS.error,
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 2,
  },

  // Chop buttons
  chopButtons: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
  },
  chopBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(141,96,48,0.3)",
    borderWidth: 3,
    borderColor: "rgba(141,96,48,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  chopLeft: {},
  chopRight: {},
  chopBtnActive: {
    borderColor: COLORS.accent,
    backgroundColor: "rgba(255,193,7,0.2)",
    elevation: 8,
  },
  chopBtnEmoji: { fontSize: 36 },
  chopBtnLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 2,
  },
  chopBtnLabelActive: {
    color: COLORS.accent,
  },

  // QTE
  qteContainer: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  qteDirectionEmoji: {
    fontSize: 56,
    marginBottom: 4,
  },
  qteDirectionLabel: {
    color: COLORS.accent,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  qteButtons: {
    flexDirection: "row",
    gap: 12,
  },
  qteBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  qteBtnEmoji: { fontSize: 28 },

  // Timber
  timberZone: {
    position: "absolute",
    bottom: 20,
    left: "20%",
    right: "20%",
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(239,83,80,0.2)",
    borderWidth: 3,
    borderColor: COLORS.error,
    alignItems: "center",
    justifyContent: "center",
  },
  timberEmoji: { fontSize: 44 },
  timberText: {
    color: COLORS.error,
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
  },

  // Result overlay
  resultOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13,27,14,0.8)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  resultEmoji: { fontSize: 64, marginBottom: 12 },
  resultText: { fontSize: 28, fontWeight: "bold" },
});
