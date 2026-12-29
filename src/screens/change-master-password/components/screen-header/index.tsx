import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SheetHeader } from "@/components/ui/sheet-header";

import type { ChangeMasterPasswordSchemaType } from "@/screens/change-master-password/hooks/schema";
import { useSubmitChangeMasterPasswordForm } from "@/screens/change-master-password/hooks/use-submit-change-master-password-form";

export function ScreenHeader() {
  const form = useFormContext<ChangeMasterPasswordSchemaType>();
  const { submit } = useSubmitChangeMasterPasswordForm();
  const { t } = useTranslation("change-master-password", {
    keyPrefix: "meta",
  });
  const { t: tActions } = useTranslation("change-master-password", {
    keyPrefix: "screen.form.actions",
  });

  const handleSubmit = useCallback(() => {
    submit();
  }, [submit]);

  const disabled = !form.formState.isValid || form.formState.isSubmitting;

  return (
    <SheetHeader.Root>
      <SheetHeader.BackButton />
      <SheetHeader.Title>{t("title")}</SheetHeader.Title>
      <SheetHeader.RightActions>
        <SheetHeader.RightActions.TextButton
          label={tActions("submit.label")}
          disabled={disabled}
          onPress={handleSubmit}
        />
      </SheetHeader.RightActions>
    </SheetHeader.Root>
  );
}
