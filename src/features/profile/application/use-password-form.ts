import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@/shared/api/api-error";
import { applyServerErrors } from "@/shared/api/form-errors";
import {
  PASSWORD_FIELDS,
  passwordSchema,
  type PasswordFormValues,
} from "../domain/profile.types";
import { useChangePassword } from "./profile.queries";

const EMPTY: PasswordFormValues = {
  current_password: "",
  password: "",
  password_confirmation: "",
};

export function usePasswordForm() {
  const change = useChangePassword();
  const [serverError, setServerError] = useState<ApiError | null>(null);

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    mode: "onTouched",
    defaultValues: EMPTY,
  });

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    change.mutate(values, {
      // No se dejan contraseñas escritas en pantalla
      onSuccess: () => form.reset(EMPTY),
      onError: (error) => {
        const apiError = ApiError.from(error);
        applyServerErrors(apiError, form.setError, PASSWORD_FIELDS);
        setServerError(apiError);
      },
    });
  });

  return { form, serverError, onSubmit, isPending: change.isPending };
}
