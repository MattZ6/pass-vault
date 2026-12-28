import { StyleSheet } from "react-native";

import type { ResolvedThemeOptions, Theme } from "@/styles/themes/types";

export function getStyles(
  theme: Theme,
  resolvedThemeOption: ResolvedThemeOptions,
) {
  const initialsColorMap = {
    light: theme.colors.accent.default,
    dark: theme.colors.accent.content,
  };

  return StyleSheet.create({
    wrapper: {},
    button: {
      padding: theme.spacing["3"],
    },
    iconContainer: {
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      width: theme.size["11"],
      height: theme.size["11"],
      borderRadius: theme.radii["5"],
      backgroundColor: theme.colors.accent.element,
    },
    initials: {
      textAlign: "center",
      color: initialsColorMap[resolvedThemeOption],
    },
    title: {
      lineHeight: undefined,
    },
    description: {
      lineHeight: undefined,
    },
  });
}
