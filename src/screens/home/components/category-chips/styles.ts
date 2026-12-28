import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing[2],
      paddingHorizontal: theme.spacing[4],
      paddingBottom: theme.spacing[4],
    },
    addButtonWrapper: {
      width: theme.size[9],
      height: theme.size[9],
      borderRadius: theme.radii.full,
      overflow: "hidden",
      backgroundColor: theme.colors.surface.element,
    },
  });
}
