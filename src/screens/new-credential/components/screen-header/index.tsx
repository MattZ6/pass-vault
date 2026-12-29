import { useRouter } from "expo-router";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { SheetHeader } from "@/components/ui/sheet-header";

export function ScreenHeader() {
  const router = useRouter();
  const { t } = useTranslation("new-credential", { keyPrefix: "meta" });
  const { t: tCommon } = useTranslation("common", { keyPrefix: "actions" });

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    }
  }, [router.back, router.canGoBack]);

  return (
    <SheetHeader.Root>
      <SheetHeader.LeftActions>
        <SheetHeader.LeftActions.Button
          onPress={handleBack}
          iosIcon="xmark"
          androidIcon="close"
          accessibilityLabel={tCommon("close")}
        />
      </SheetHeader.LeftActions>
      <SheetHeader.Title>{t("title")}</SheetHeader.Title>
    </SheetHeader.Root>
  );
}
