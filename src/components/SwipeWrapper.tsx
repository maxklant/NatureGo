// ==========================================
// Nature GO — Swipe Navigation Wrapper
// Adds horizontal swipe to navigate between tabs
// Uses PanResponder (no extra deps needed)
// Wraps non-map tab pages for swipe gesture
// ==========================================
import { usePathname, useRouter } from "expo-router";
import React, { useRef } from "react";
import { Animated, PanResponder, StyleSheet } from "react-native";

// Ordered tab routes (Map excluded from swiping to/from)
const SWIPE_TABS = [
  "/(main)/field-guide",
  "/(main)/nursery",
  "/(main)/social",
  "/(main)/profile",
] as const;

const SWIPE_THRESHOLD = 60; // px to trigger swipe

interface SwipeWrapperProps {
  children: React.ReactNode;
}

export default function SwipeWrapper({ children }: SwipeWrapperProps) {
  const router = useRouter();
  const pathname = usePathname();
  const translateX = useRef(new Animated.Value(0)).current;

  const currentIndex = SWIPE_TABS.findIndex((t) =>
    pathname.includes(t.replace("/(main)/", "")),
  );

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 15 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        translateX.setValue(g.dx * 0.3); // subtle drag feedback
      },
      onPanResponderRelease: (_, g) => {
        // Reset position
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }).start();

        if (Math.abs(g.dx) < SWIPE_THRESHOLD) return;

        const idx = SWIPE_TABS.findIndex((t) =>
          pathname.includes(t.replace("/(main)/", "")),
        );
        if (idx === -1) return;

        if (g.dx > SWIPE_THRESHOLD && idx > 0) {
          // Swipe right → previous tab
          router.replace(SWIPE_TABS[idx - 1] as any);
        } else if (g.dx < -SWIPE_THRESHOLD && idx < SWIPE_TABS.length - 1) {
          // Swipe left → next tab
          router.replace(SWIPE_TABS[idx + 1] as any);
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      },
    }),
  ).current;

  return (
    <Animated.View
      style={[styles.container, { transform: [{ translateX }] }]}
      {...panResponder.panHandlers}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
