import { palette } from "@/styles/themes/tokens/palette/light";

import type { Colors } from "./types";

export const colors: Colors = {
  surface: {
    base: palette.gray["1"],
    elevated: palette.gray["2"],
    element: palette.gray["3"],
  },

  content: {
    base: palette.gray["12"],
    muted: palette.gray["11"],
    element: palette.gray["9"],
    error: palette.red["9"],
  },

  border: {
    default: palette.gray["6"],
    element: palette.gray["7"],
    active: palette.gray["8"],
    error: palette.red["7"],
  },

  accent: {
    default: palette.violet["9"],
    content: "#ffffff",
  },

  androidRipple: {
    foreground: true,
    color: `${palette.gray["12"]}1A`,
  },
} as const;
