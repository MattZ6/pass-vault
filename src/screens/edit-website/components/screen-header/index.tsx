import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SheetHeader } from "@/components/ui/sheet-header";

import type { EditCredentialWebsiteSchemaType } from "@/screens/edit-website/hooks/schema";
import { useSubmitCredentialWebsiteForm } from "@/screens/edit-website/hooks/use-submit-credential-website-form";

type Props = {
  credentialId: string;
};

export function ScreenHeader({ credentialId }: Props) {
  const form = useFormContext<EditCredentialWebsiteSchemaType>();
  const { submit } = useSubmitCredentialWebsiteForm();
  const { t } = useTranslation("edit-website", { keyPrefix: "meta" });
  const { t: tActions } = useTranslation("edit-website", {
    keyPrefix: "screen.form.actions",
  });

  const handleSubmit = useCallback(() => {
    submit({ credentialId });
  }, [submit, credentialId]);

  return (
    <SheetHeader.Root>
      <SheetHeader.BackButton />
      <SheetHeader.Title>{t("title")}</SheetHeader.Title>
      <SheetHeader.RightActions>
        <SheetHeader.RightActions.TextButton
          label={tActions("submit.label")}
          disabled={!form.formState.isValid}
          onPress={handleSubmit}
        />
      </SheetHeader.RightActions>
    </SheetHeader.Root>
  );
}
