import { Stack, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { IconButton } from "@/components/ui/icon-button";

import { useTheme } from "@/hooks/use-theme";

export function SheetHeaderBackButton() {
  const router = useRouter();
  const { theme } = useTheme();

  function handleBack() {
    if (!router.canGoBack()) {
      return;
    }

    router.back();
  }

  return (
    <Stack.Toolbar placement="left" asChild>
      <View
        style={{
          width: theme.size[10],
          height: theme.size[10],
          backgroundColor: theme.colors.surface.element,
          borderRadius: theme.radii.full,
          marginRight: theme.spacing[5],
        }}
      >
        <IconButton size={10} onPress={handleBack}>
          <View style={{ backgroundColor: theme.colors.surface.element }}>
            <SymbolView
              name={{ android: "arrow_back" }}
              tintColor={theme.colors.content.muted}
            />
          </View>
        </IconButton>
      </View>
    </Stack.Toolbar>
  );
}
