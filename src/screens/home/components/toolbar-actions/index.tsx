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
    router.navigate("/credentials/new");
  }, [router.navigate]);

  const handleNavigateToSettings = useCallback(() => {
    router.navigate("/settings");
  }, [router.navigate]);

  return (
    <>
      <Stack.Toolbar
        placement="left"
        buttonContainerColor={theme.colors.surface.element}
      >
        <Stack.Toolbar.Button
          accessibilityLabel={t("settings.label")}
          icon={settingsIcon ?? undefined}
          onPress={handleNavigateToSettings}
          tintColor={theme.colors.content.muted}
        />
        <Stack.Toolbar.Spacer width={theme.spacing["4"]} />
      </Stack.Toolbar>

      <Stack.Toolbar
        placement="right"
        buttonContainerColor={theme.colors.accent.element}
      >
        <Stack.Toolbar.Button
          accessibilityLabel={t("add_credential.label")}
          icon={addIcon ?? undefined}
          onPress={handleNavigateToNewCredential}
          tintColor={theme.colors.accent.content}
        />
      </Stack.Toolbar>
    </>
  );
}
