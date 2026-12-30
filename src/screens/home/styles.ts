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
