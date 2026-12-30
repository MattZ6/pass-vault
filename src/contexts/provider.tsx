import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from "react-native-safe-area-context";

import { ConfirmProvider } from "./confirm";
import { LanguageProvider } from "./language";
import { NavigationProvider } from "./navigation";
import { PreferencesProvider } from "./preferences";
import { ThemeProvider } from "./theme";

type Props = {
  children: ReactNode;
};

const queryClient = new QueryClient();

export function Provider(props: Props) {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <GestureHandlerRootView style={styles.fill}>
        <KeyboardProvider>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <LanguageProvider>
                <PreferencesProvider defaultHapticsEnabled={true}>
                  <ConfirmProvider>
                    <NavigationProvider {...props} />
                  </ConfirmProvider>
                </PreferencesProvider>
              </LanguageProvider>
            </ThemeProvider>
          </QueryClientProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
