import { Stack, useRouter } from "expo-router";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { useHaptics } from "@/hooks/use-haptics";
import { useTheme } from "@/hooks/use-theme";

export function ToolbarActions() {
  const router = useRouter();
  const { t } = useTranslation("home", { keyPrefix: "toolbar.actions" });
  const { performTapFeedback } = useHaptics();
  const { theme } = useTheme();

  const handleNavigateToSettings = useCallback(() => {
    performTapFeedback();
    router.push("/settings");
  }, [router.push, performTapFeedback]);

  const handleNavigateToNewCredential = useCallback(() => {
    performTapFeedback();
    router.push("/credentials/new");
  }, [router.push, performTapFeedback]);

  return (
    <>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          accessibilityLabel={t("settings.label")}
          onPress={handleNavigateToSettings}
          tintColor={theme.colors.accent.content}
        >
          <Stack.Toolbar.Icon sf="ellipsis" />
        </Stack.Toolbar.Button>
      </Stack.Toolbar>

      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          accessibilityLabel={t("add_credential.label")}
          onPress={handleNavigateToNewCredential}
          tintColor={theme.colors.accent.default}
          variant="prominent"
        >
          <Stack.Toolbar.Icon sf="plus" />
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}
