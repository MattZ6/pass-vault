import type { NativeColorValue } from "react-native";

type AppColorValue = NativeColorValue | string;

type SurfaceColors = {
  base: AppColorValue;
  elevated: AppColorValue;
  element: AppColorValue;
};

export type SurfaceColorsOptions = keyof SurfaceColors;

type ContentColors = {
  base: AppColorValue;
  muted: AppColorValue;
  element: AppColorValue;
  error: AppColorValue;
};

export type ContentColorsOptions = keyof ContentColors;

type Border = {
  subtle: AppColorValue;
  default: AppColorValue;
  element: AppColorValue;
  active: AppColorValue;
  error: AppColorValue;
};

type AccentColors = {
  element: AppColorValue;
  default: AppColorValue;
  content: AppColorValue;
};

export type AccentColorsOptions = keyof AccentColors;

export type Colors = {
  surface: SurfaceColors;
  content: ContentColors;
  border: Border;
  accent: AccentColors;
  androidRipple: AndroidRipple;
};

type AndroidRipple = {
  color?: NativeColorValue | string;
  borderless?: boolean;
  radius?: number;
  foreground?: boolean;
  alpha?: number;
};
