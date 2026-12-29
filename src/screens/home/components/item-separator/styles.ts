import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  return StyleSheet.create({
    separator: {
      height: 1,
      backgroundColor: theme.colors.border.subtle,
      marginHorizontal: theme.spacing["4"],
    },
  });
}
