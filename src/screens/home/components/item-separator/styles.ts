import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  const contentStart =
    theme.spacing["4"] + theme.size["12"] + theme.spacing["4"];

  return StyleSheet.create({
    separator: {
      height: 1,
      backgroundColor: theme.colors.border.subtle,
      marginLeft: contentStart,
      marginRight: theme.spacing["4"],
    },
  });
}
