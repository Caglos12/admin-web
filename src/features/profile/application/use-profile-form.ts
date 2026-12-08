import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@/shared/api/api-error";
import { applyServerErrors } from "@/shared/api/form-errors";
import {
  PROFILE_FIELDS,
  profileSchema,
  type Profile,
  type ProfileFormValues,
} from "../domain/profile.types";
import { useUpdateProfile } from "./profile.queries";

export function useProfileForm(profile: Profile) {
  const update = useUpdateProfile();
  const [serverError, setServerError] = useState<ApiError | null>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: { name: profile.name, email: profile.email },
  });

  // Si llegan datos nuevos del servidor, el formulario parte de ellos (y deja de estar "sucio")
  useEffect(
    () => form.reset({ name: profile.name, email: profile.email }),
    [profile.name, profile.email, form],
  );

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    update.mutate(values, {
      onError: (error) => {
        const apiError = ApiError.from(error);
        applyServerErrors(apiError, form.setError, PROFILE_FIELDS);
        setServerError(apiError);
      },
    });
  });

  return {
    form,
    serverError,
    onSubmit,
    isPending: update.isPending,
    isDirty: form.formState.isDirty,
  };
}
