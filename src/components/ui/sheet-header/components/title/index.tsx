import { Stack } from "expo-router";

import { useTheme } from "@/hooks/use-theme";

import type { SheetHeaderTitleProps } from "./types";

export function SheetHeaderTitle(props: SheetHeaderTitleProps) {
  const { theme } = useTheme();

  return (
    <Stack.Screen.Title
      style={{
        fontFamily: theme.fontFamily.medium,
        fontSize: theme.typography.subtitle.fontSize,
        color: theme.colors.content.base.toString(),
      }}
      {...props}
    />
  );
}
