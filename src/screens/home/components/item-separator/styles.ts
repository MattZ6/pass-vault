import { StyleSheet } from "react-native";

import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme) {
  // Matches CredentialItem's layout: the row's own horizontal padding, plus
  // the leading icon's width and the gap after it, so the divider starts
  // at the same x as the title/description text instead of under the icon.
  const contentStart =
    theme.spacing["4"] + theme.size["11"] + theme.spacing["4"];

  return StyleSheet.create({
    separator: {
      height: 1,
      backgroundColor: theme.colors.border.subtle,
      marginLeft: contentStart,
      marginRight: theme.spacing["4"],
    },
  });
}
