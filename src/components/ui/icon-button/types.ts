import type { PressableProps } from "react-native";
import type { SpringConfig } from "react-native-reanimated/lib/typescript/animation/spring";

import type { SizeOptions } from "@/styles/themes/tokens/size";

export const IOS_SCALE_CONFIG = {
  PRESSED: 0.97,
  RELEASED: 1,
};

export const IOS_SPRING_CONFIG: SpringConfig = { damping: 100 };

export type IconButtonStyledOptions = {
  size: SizeOptions;
};

export type IconButtonProps = Omit<
  PressableProps,
  | "android_disableSound"
  | "android_ripple"
  | "style"
  | "onPressIn"
  | "onPressOut"
> &
  Partial<IconButtonStyledOptions> & {
    iosPressedScale?: number;
    iosSpringConfig?: SpringConfig;
  };
