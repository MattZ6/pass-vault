import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export type ChipStyledOptions = {
  selected: boolean;
};

export function getStyles(theme: Theme, options: ChipStyledOptions) {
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
      backgroundColor: options.selected
        ? theme.colors.accent.element
        : theme.colors.surface.element,
    },
    label: {
      color: options.selected
        ? theme.colors.accent.default
        : theme.colors.content.muted,
    },
  });
}
