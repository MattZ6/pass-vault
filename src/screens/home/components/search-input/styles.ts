import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing[2],
      height: theme.size[11],
      borderRadius: theme.radii.full,
      paddingHorizontal: theme.spacing[4],
      backgroundColor: theme.colors.surface.element,
    },
    input: {
      flex: 1,
      height: "100%",
      fontFamily: theme.fontFamily.regular,
      fontSize: theme.typography.body.fontSize,
      color: theme.colors.content.base,
    },
  });
}
