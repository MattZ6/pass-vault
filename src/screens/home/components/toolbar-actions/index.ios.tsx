import { Stack, useRouter } from "expo-router";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { useTheme } from "@/hooks/use-theme";

export function ToolbarActions() {
  const router = useRouter();
  const { t } = useTranslation("home", { keyPrefix: "toolbar.actions" });
  const { theme } = useTheme();

  const handleNavigateToSettings = useCallback(() => {
    router.navigate("/settings");
  }, [router.navigate]);

  const handleNavigateToNewCredential = useCallback(() => {
    router.navigate("/credentials/new");
  }, [router.navigate]);

  return (
    <>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          accessibilityLabel={t("settings.label")}
          onPress={handleNavigateToSettings}
          tintColor={theme.colors.content.base}
          icon="ellipsis"
        />
      </Stack.Toolbar>

      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          accessibilityLabel={t("add_credential.label")}
          onPress={handleNavigateToNewCredential}
          tintColor={theme.colors.accent.default}
          variant="prominent"
          icon="plus"
        />
      </Stack.Toolbar>
    </>
  );
}
