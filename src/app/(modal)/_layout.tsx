import { Stack } from "expo-router";
import { Platform } from "react-native";

import { useTheme } from "@/hooks/use-theme";

export default function ModalLayout() {
  const { theme } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: Platform.select({
            ios: "transparent",
            default: theme.colors.surface.base.toString(),
          }),
        },
        contentStyle: {
          backgroundColor: Platform.select({
            ios: theme.colors.surface.elevated,
            default: theme.colors.surface.base,
          }),
        },
      }}
    />
  );
}
