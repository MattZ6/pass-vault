import { useRouter } from "expo-router";
import { useCallback } from "react";
import { useFormContext } from "react-hook-form";

import { useHaptics } from "@/hooks/use-haptics";

import {
  IncorrectMasterPasswordError,
  MasterPasswordService,
} from "@/services/vault/master-password";

import type { ChangeMasterPasswordSchemaType } from "./schema";

export function useSubmitChangeMasterPasswordForm() {
  const router = useRouter();
  const form = useFormContext<ChangeMasterPasswordSchemaType>();
  const { notifySuccess, notifyFailure } = useHaptics();

  const onSubmit = useCallback(
    async (values: ChangeMasterPasswordSchemaType) => {
      try {
        await MasterPasswordService.changePassword({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        });

        notifySuccess();
        router.back();
      } catch (error) {
        notifyFailure();

        if (error instanceof IncorrectMasterPasswordError) {
          form.setError("currentPassword", { type: "manual" });
        } else {
          console.log(error); // TODO: tratar aqui o erro
          form.setError("root", { type: "manual" });
        }
      }
    },
    [router.back, form.setError, notifySuccess, notifyFailure],
  );

  const submit = useCallback(() => {
    form.clearErrors("root");

    const fn = form.handleSubmit(onSubmit);
    return fn();
  }, [form.handleSubmit, form.clearErrors, onSubmit]);

  return { submit };
}
