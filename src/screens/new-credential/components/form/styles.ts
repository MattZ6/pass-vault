import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing[8],
    },
    field: {
      padding: theme.spacing[4],
      fontFamily: theme.fontFamily.regular,
      fontSize: theme.typography.body.fontSize,
      color: theme.colors.content.base,
    },
    textarea: {
      alignItems: "flex-start",
      justifyContent: "flex-start",
      verticalAlign: "top",
      padding: theme.spacing[4],
      fontFamily: theme.fontFamily.regular,
      fontSize: theme.typography.body.fontSize,
      color: theme.colors.content.base,
      minHeight: 128,
    },
    buttonWrapper: {
      height: theme.size[12],
      borderRadius: theme.radii.full,
      overflow: "hidden",
    },
    buttonContent: {
      alignItems: "center",
      justifyContent: "center",
      height: theme.size[12],
      backgroundColor: theme.colors.accent.default,
    },
    buttonText: {
      textAlign: "center",
      color: theme.colors.accent.content,
    },
  });
}
