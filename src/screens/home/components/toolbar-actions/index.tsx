import { Stack, useRouter } from "expo-router";
import { unstable_getMaterialSymbolSourceAsync } from "expo-symbols";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ImageSourcePropType } from "react-native";

import { useTheme } from "@/hooks/use-theme";

const ICON_SIZE = 24;

export function ToolbarActions() {
  const router = useRouter();
  const { t } = useTranslation("home", { keyPrefix: "toolbar.actions" });
  const { theme } = useTheme();

  const [addIcon, setAddIcon] = useState<ImageSourcePropType | null>(null);
  const [settingsIcon, setSettingsIcon] = useState<ImageSourcePropType | null>(
    null,
  );

  useEffect(() => {
    let isActive = true;
    const tintColor = theme.colors.content.muted as string;

    unstable_getMaterialSymbolSourceAsync("add", ICON_SIZE, tintColor).then(
      (source) => {
        if (isActive) setAddIcon(source);
      },
    );

    unstable_getMaterialSymbolSourceAsync(
      "more_horiz",
      ICON_SIZE,
      tintColor,
    ).then((source) => {
      if (isActive) setSettingsIcon(source);
    });

    return () => {
      isActive = false;
    };
  }, [theme.colors.content.muted]);

  const handleNavigateToNewCredential = useCallback(() => {
    router.push("/credentials/new");
  }, [router.push]);

  const handleNavigateToSettings = useCallback(() => {
    router.push("/settings");
  }, [router.push]);

  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button
        accessibilityLabel={t("add_credential.label")}
        icon={addIcon ?? undefined}
        onPress={handleNavigateToNewCredential}
      />

      <Stack.Toolbar.Button
        accessibilityLabel={t("settings.label")}
        icon={settingsIcon ?? undefined}
        onPress={handleNavigateToSettings}
      />
    </Stack.Toolbar>
  );
}
