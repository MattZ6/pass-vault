import { useCallback } from "react";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useStyles } from "@/hooks/use-styles";

import { getStyles } from "./styles";
import {
  IOS_SCALE_CONFIG,
  IOS_SPRING_CONFIG,
  type IconButtonProps,
} from "./types";

export type { IconButtonProps } from "./types";

export function IconButton({
  children,
  size = 12,
  accessibilityRole = "button",
  iosPressedScale = IOS_SCALE_CONFIG.PRESSED,
  iosSpringConfig = IOS_SPRING_CONFIG,
  ...props
}: IconButtonProps) {
  const { styles } = useStyles((input) => getStyles(input, { size }));

  const scale = useSharedValue(IOS_SCALE_CONFIG.RELEASED);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(iosPressedScale, iosSpringConfig);
  }, [scale, iosPressedScale, iosSpringConfig]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(IOS_SCALE_CONFIG.RELEASED, iosSpringConfig);
  }, [scale, iosSpringConfig]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scale.value,
      [iosPressedScale, IOS_SCALE_CONFIG.RELEASED],
      [0.75, 1],
      "clamp",
    ),
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <Pressable
        {...props}
        accessibilityRole={accessibilityRole}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.content}>{children as ReactNode}</View>
      </Pressable>
    </Animated.View>
  );
}
