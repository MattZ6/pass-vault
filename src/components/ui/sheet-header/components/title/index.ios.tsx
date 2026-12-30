import { Stack } from "expo-router";

import { useTheme } from "@/hooks/use-theme";

import type { SheetHeaderTitleProps } from "./types";

export function SheetHeaderTitle(props: SheetHeaderTitleProps) {
  const { theme } = useTheme();

  return (
    <Stack.Screen.Title
      style={{
        fontFamily: theme.fontFamily.semiBold,
        color: theme.colors.content.base,
      }}
      {...props}
    />
  );
}
