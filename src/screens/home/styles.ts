import { Platform, StyleSheet } from "react-native";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { Theme } from "@/styles/themes/types";

export type HomeHeaderMetrics = {
  searchRowHeight: number;
  headerGap: number;
  fixedHeaderHeight: number;
};

const NO_HEADER_METRICS: HomeHeaderMetrics = {
  searchRowHeight: 0,
  headerGap: 0,
  fixedHeaderHeight: 0,
};

export function getStyles(
  theme: Theme,
  safeInsets: EdgeInsets,
  // Only used by the Android screen, for its absolutely positioned fixed
  // header — iOS keeps the chips row in the list's own header instead
  // (see index.ios.tsx) and never reads these style keys.
  header: HomeHeaderMetrics = NO_HEADER_METRICS,
) {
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
    // Android only: the fixed header (search + chips) is positioned
    // absolutely on top of the list, so the list needs its own height
    // reserved as top padding instead of relying on normal flex flow.
    // A `minHeight` is added on top of this at the call site (where the
    // list's own viewport height is known) to guarantee enough scrollable
    // range for the header to collapse even with few/short credentials.
    scrollContainerWithHeader: {
      paddingTop: header.fixedHeaderHeight,
      paddingBottom: theme.spacing[4] + safeInsets.bottom,
    },
    fixedHeader: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1,
      paddingTop: theme.spacing[2],
      backgroundColor: theme.colors.surface.base,
    },
    searchInputWrapper: {
      height: header.searchRowHeight,
      marginBottom: header.headerGap,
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
