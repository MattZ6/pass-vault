import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SheetHeader } from "@/components/ui/sheet-header";

import type { EditCredentialNotesSchemaType } from "@/screens/edit-notes/hooks/schema";
import { useSubmitCredentialNotesForm } from "@/screens/edit-notes/hooks/use-submit-credential-notes-form";

type Props = {
  credentialId: string;
};

export function ScreenHeader({ credentialId }: Props) {
  const form = useFormContext<EditCredentialNotesSchemaType>();
  const { submit } = useSubmitCredentialNotesForm();
  const { t } = useTranslation("edit-notes", { keyPrefix: "meta" });
  const { t: tActions } = useTranslation("edit-notes", {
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
