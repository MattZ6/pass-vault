import { Platform, StyleSheet } from "react-native";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { Theme } from "@/styles/themes/types";

export function getStyles(theme: Theme, safeInsets: EdgeInsets) {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContainer: {
      paddingTop: Platform.select({ ios: 0, default: theme.spacing[2] }),
      paddingBottom: Platform.select({
        ios: 0,
        default: theme.spacing[4] + safeInsets.bottom,
      }),
    },
    fixedHeader: {
      gap: theme.spacing[3],
      paddingTop: theme.spacing[2],
      backgroundColor: theme.colors.surface.base,
    },
    searchInputWrapper: {
      paddingHorizontal: theme.spacing[4],
    },
    stickyChipsOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1,
      backgroundColor: theme.colors.surface.base,
    },
  });
}
