import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { useStyles } from "@/hooks/use-styles";

import { getStyles } from "./styles";
import type { IconButtonProps } from "./types";

export type { IconButtonProps } from "./types";

export function IconButton({
  children,
  size = 12,
  accessibilityRole = "button",
  ...props
}: IconButtonProps) {
  const { styles, theme } = useStyles((input) => getStyles(input, { size }));

  return (
    <View style={styles.wrapper}>
      <Pressable
        android_disableSound
        android_ripple={theme.colors.androidRipple}
        {...props}
        accessibilityRole={accessibilityRole}
      >
        <View style={styles.content}>{children as ReactNode}</View>
      </Pressable>
    </View>
  );
}
