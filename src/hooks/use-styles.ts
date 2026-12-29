import type { ImageStyle, TextStyle, ViewStyle } from "react-native";

import type { Theme } from "@/styles/themes/types";

import { useTheme } from "./use-theme";

type NamedStyles<T> = {
  [P in keyof T]: ViewStyle | TextStyle | ImageStyle;
};

export type StyleFactory<T extends NamedStyles<T>> = (theme: Theme) => T;

export type UseStylesOptions = {
  cacheKey?: string;
};

export function useStyles<T extends NamedStyles<T>>(
  factory: StyleFactory<T>,
  _options: UseStylesOptions = {},
) {
  const { theme, resolvedThemeOption } = useTheme();

  // `factory` often closes over props besides `theme` (e.g. Text's
  // `weight`/`typography`/`color`), so it must be re-run on every render,
  // not only when `theme` changes, or styles go stale when those props change.
  return {
    theme,
    resolvedThemeOption,
    styles: factory(theme),
  };
}
