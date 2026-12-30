import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as ExpoSystemUI from "expo-system-ui";
import { type ReactNode, useEffect } from "react";

import { useTheme } from "@/hooks/use-theme";

type Props = {
  children: ReactNode;
};

export function NavigationProvider({ children }: Props) {
  const { resolvedThemeOption, theme } = useTheme();

  useEffect(() => {
    ExpoSystemUI.setBackgroundColorAsync(theme.colors.surface.base);
  }, [theme.colors.surface.base]);

  return (
    <NavigationThemeProvider
      value={resolvedThemeOption === "dark" ? DarkTheme : DefaultTheme}
    >
      <StatusBar
        animated
        style={resolvedThemeOption === "dark" ? "light" : "dark"}
      />
      {children}
    </NavigationThemeProvider>
  );
}
