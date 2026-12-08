import { Save } from "lucide-react";
import { FormAlert } from "@/shared/components/FormAlert";
import { FormInput } from "@/shared/components/FormInput";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { FieldGroup } from "@/shared/ui/field";
import { Spinner } from "@/shared/ui/spinner";
import { useProfileForm } from "../application/use-profile-form";
import { PROFILE_FIELDS, type Profile } from "../domain/profile.types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const { form, serverError, onSubmit, isPending, isDirty } =
    useProfileForm(profile);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos de la cuenta</CardTitle>
        <CardDescription>
          Tu nombre y el correo con el que inicias sesión.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit} noValidate aria-label="Datos de la cuenta">
        <CardContent>
          <FieldGroup>
            <FormAlert error={serverError} fields={PROFILE_FIELDS} />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormInput
                control={form.control}
                name="name"
                label="Nombre"
                autoComplete="name"
                required
              />
              <FormInput
                control={form.control}
                name="email"
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                required
              />
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={!isDirty || isPending}>
            {isPending ? <Spinner /> : <Save />}
            Guardar cambios
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
