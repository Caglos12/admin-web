import { KeyRound, ShieldAlert } from "lucide-react";
import { FormAlert } from "@/shared/components/FormAlert";
import { FormInput } from "@/shared/components/FormInput";
import { Alert, AlertDescription } from "@/shared/ui/alert";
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
import { usePasswordForm } from "../application/use-password-form";
import { PASSWORD_FIELDS } from "../domain/profile.types";

export function PasswordForm() {
  const { form, serverError, onSubmit, isPending } = usePasswordForm();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cambiar contraseña</CardTitle>
        <CardDescription>
          Mínimo 8 caracteres, con letras y números.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit} noValidate aria-label="Cambiar contraseña">
        <CardContent>
          <FieldGroup>
            <Alert className="border-info/30 bg-info/10 text-info">
              <ShieldAlert />
              <AlertDescription className="text-info/90">
                Al cambiarla se cerrarán tus sesiones en otros navegadores y
                dispositivos. Esta sesión sigue abierta.
              </AlertDescription>
            </Alert>
            <FormAlert error={serverError} fields={PASSWORD_FIELDS} />
            <FormInput
              control={form.control}
              name="current_password"
              label="Contraseña actual"
              type="password"
              autoComplete="current-password"
              required
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormInput
                control={form.control}
                name="password"
                label="Nueva contraseña"
                type="password"
                autoComplete="new-password"
                required
              />
              <FormInput
                control={form.control}
                name="password_confirmation"
                label="Confirmar nueva contraseña"
                type="password"
                autoComplete="new-password"
                required
              />
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" disabled={isPending}>
            {isPending ? <Spinner /> : <KeyRound />}
            Cambiar contraseña
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
