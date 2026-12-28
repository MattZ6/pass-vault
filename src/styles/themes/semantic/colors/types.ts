import type { OpaqueColorValue } from "react-native";
// biome-ignore lint/correctness/useReactNativePlatformComponents: type-only import, used to model the Android ripple color in a cross-platform theme type
import type { PressableAndroidRippleConfig } from "react-native";

type AppColorValue = OpaqueColorValue | string;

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
  default: AppColorValue;
  element: AppColorValue;
  active: AppColorValue;
  error: AppColorValue;
};

type AccentColors = {
  default: AppColorValue;
  content: AppColorValue;
};

export type AccentColorsOptions = keyof AccentColors;

export type Colors = {
  surface: SurfaceColors;
  content: ContentColors;
  border: Border;
  accent: AccentColors;
  androidRipple: PressableAndroidRippleConfig;
};
