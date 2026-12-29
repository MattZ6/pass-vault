import { Platform, StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  return StyleSheet.create({
    rowContainer: {
      flexGrow: 0,
    },
    scrollView: {
      flexGrow: 0,
      // On iOS, GlassBackground renders a Liquid Glass panel behind the
      // row instead — a solid background here would hide it.
      backgroundColor:
        Platform.OS === "ios" ? "transparent" : theme.colors.surface.base,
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
