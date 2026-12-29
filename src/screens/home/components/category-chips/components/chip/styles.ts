import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  return StyleSheet.create({
    wrapper: {
      height: theme.size[9],
      borderRadius: theme.radii.full,
      overflow: "hidden",
    },
    content: {
      flexGrow: 1,
      alignItems: "center",
      justifyContent: "center",
      height: theme.size[9],
      paddingHorizontal: theme.spacing[4],
      borderRadius: theme.radii.full,
    },
  });
}
