import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SheetHeader } from "@/components/ui/sheet-header";

import type { EditCredentialUsernameSchemaType } from "@/screens/edit-username/hooks/schema";
import { useSubmitCredentialUsernameForm } from "@/screens/edit-username/hooks/use-submit-credential-username-form";

type Props = {
  credentialId: string;
};

export function ScreenHeader({ credentialId }: Props) {
  const form = useFormContext<EditCredentialUsernameSchemaType>();
  const { submit } = useSubmitCredentialUsernameForm();
  const { t } = useTranslation("edit-username", { keyPrefix: "meta" });
  const { t: tActions } = useTranslation("edit-username", {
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
