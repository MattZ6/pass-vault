import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  return StyleSheet.create({
    scrollView: {
      flexGrow: 0,
      backgroundColor: theme.colors.surface.base,
    },
    container: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[3],
    },
    fadingEdgeLength: {
      start: theme.size[4],
      end: theme.size[4],
    },
    separator: {
      width: theme.spacing[2],
    },
    addButtonWrapper: {
      width: theme.size[9],
      height: theme.size[9],
      borderRadius: theme.radii.full,
      overflow: "hidden",
      backgroundColor: theme.colors.surface.element,
    },
    footer: {
      marginLeft: theme.spacing[2],
    },
  });
}
