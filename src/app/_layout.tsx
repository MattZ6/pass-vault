import "@/contexts/language/i18n";

import { Stack } from "expo-router";
import * as ExpoSplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Platform } from "react-native";

import { Provider } from "@/contexts/provider";

import { useFontFamily } from "@/hooks/use-font-family";
import { useTheme } from "@/hooks/use-theme";

import { AppLockGate } from "@/screens/app-lock";

import { ChangelogService } from "@/services/changelog/changelog";

ExpoSplashScreen.preventAutoHideAsync();
ChangelogService.initialize();

function RootLayout() {
  const [fontsLoaded] = useFontFamily();

  useEffect(() => {
    if (fontsLoaded) {
      ExpoSplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Provider>
      <AppLockGate>
        <RootStack />
      </AppLockGate>
    </Provider>
  );
}

function RootStack() {
  const { theme } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerShown: false,
        contentStyle: {
          backgroundColor: theme.colors.surface.base,
        },
      }}
    >
      <Stack.Screen
        name="(modal)"
        options={{
          headerStyle: {
            backgroundColor: Platform.select({
              ios: "transparent",
              default: theme.colors.surface.base.toString(),
            }),
          },
          presentation: Platform.select({
            ios: "formSheet",
            default: "card",
          }),
          sheetAllowedDetents: [1],
          contentStyle: {
            backgroundColor: Platform.select({
              ios: theme.colors.surface.elevated,
              default: theme.colors.surface.base,
            }),
          },
        }}
      />
    </Stack>
  );
}

export default RootLayout;
