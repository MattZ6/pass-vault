import { useEffect, useLayoutEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { TextInput, View } from "react-native";

import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";

import { useStyles } from "@/hooks/use-styles";

import type { EditCredentialWebsiteSchemaType } from "@/screens/edit-website/hooks/schema";
import { useSubmitCredentialWebsiteForm } from "@/screens/edit-website/hooks/use-submit-credential-website-form";

import { getStyles } from "./styles";

type Props = {
  credentialId: string;
  website?: string;
};

export function EditCredentialWebsiteForm({ credentialId, website }: Props) {
  const { styles, theme, resolvedThemeOption } = useStyles(getStyles);
  const form = useFormContext<EditCredentialWebsiteSchemaType>();
  const { submit } = useSubmitCredentialWebsiteForm();
  const { t } = useTranslation("edit-website", {
    keyPrefix: "screen.form.fields",
  });

  useEffect(
    () => form.reset({ website: website ?? "" }),
    [form.reset, website],
  );

  useLayoutEffect(() => {
    setTimeout(() => {
      form.setFocus("website");
    }, 300);
  }, [form.setFocus]);

  return (
    <View style={styles.container}>
      <Section.Root>
        <Card color="element">
          <Controller
            control={form.control}
            name="website"
            render={({ field, fieldState }) => (
              <TextInput
                ref={field.ref}
                onChangeText={field.onChange}
                value={field.value}
                onBlur={field.onBlur}
                accessibilityLabel={t("website.placeholder")}
                placeholder={t("website.placeholder")}
                placeholderTextColor={theme.colors.content.muted}
                keyboardAppearance={resolvedThemeOption}
                autoComplete="url"
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                enterKeyHint="done"
                onSubmitEditing={() => submit({ credentialId })}
                style={styles.field}
                cursorColor={
                  fieldState.invalid
                    ? theme.colors.content.error
                    : theme.colors.accent.default
                }
                selectionHandleColor={
                  fieldState.invalid
                    ? theme.colors.content.error
                    : theme.colors.accent.default
                }
                selectionColor={
                  fieldState.invalid
                    ? `${theme.colors.content.error.toString()}1F`
                    : `${theme.colors.accent.default.toString()}1F`
                }
              />
            )}
          />
        </Card>
      </Section.Root>
    </View>
  );
}
