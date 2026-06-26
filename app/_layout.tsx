import { useAuthStore } from "@/src/store/useAuthStore";
import { useGymStore } from "@/src/store/useGymStore";
import { useThemeStore } from "@/src/store/useThemeStore";
import { useFonts } from "expo-font";
import * as NavigationBar from "expo-navigation-bar";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });
  const initialize = useAuthStore((s) => s.initialize);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    if (error) console.warn('[NatureGo] Font load error:', error);
  }, [error]);

  useEffect(() => {
    initialize();
    useThemeStore.getState().initialize();
    useGymStore.getState().initialize();
    // Hide Android navigation bar for immersive fullscreen
    NavigationBar.setVisibilityAsync("hidden").catch(() => {});
    NavigationBar.setBackgroundColorAsync("#00000000").catch(() => {});
    NavigationBar.setBehaviorAsync("overlay-swipe").catch(() => {});
  }, []);

  useEffect(() => {
    if (loaded && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [loaded, isLoading]);

  if (!loaded || isLoading) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const inAuth = segments[0] === "(auth)";
    if (!isLoggedIn && !inAuth) {
      router.replace("/(auth)/login");
    } else if (isLoggedIn && inAuth) {
      router.replace("/(main)/map");
    }
  }, [isLoggedIn, segments]);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(main)" />
      </Stack>
    </>
  );
}
