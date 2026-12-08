import type { ReactNode } from "react";
import {
  BriefcaseBusiness,
  HeartHandshake,
  Phone,
  UserRound,
} from "lucide-react";
import { FormActions } from "@/shared/components/FormActions";
import { FormAlert } from "@/shared/components/FormAlert";
import { FormInput } from "@/shared/components/FormInput";
import { Card, CardContent, CardFooter } from "@/shared/ui/card";
import {
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/shared/ui/field";
import { useEmployeeForm } from "../application/use-employee-form";
import {
  EMPLOYEE_FORM_FIELDS,
  employeePaths,
  type Employee,
} from "../domain/employee.types";

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <FieldSet>
      <FieldLegend className="flex items-center gap-2 text-primary [&>svg]:size-4">
        {icon}
        {title}
      </FieldLegend>
      <FieldGroup>{children}</FieldGroup>
    </FieldSet>
  );
}

export function EmployeeForm({ employee }: { employee?: Employee }) {
  const { form, mode, serverError, onSubmit, onCurpChange, isPending } =
    useEmployeeForm(employee);
  const { control } = form;

  return (
    <Card className="max-w-4xl">
      <CardContent>
        <form id="employee-form" onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <FormAlert error={serverError} fields={EMPLOYEE_FORM_FIELDS} />

            <Section icon={<UserRound />} title="Datos personales">
              <div className="grid gap-6 sm:grid-cols-2">
                <FormInput
                  control={control}
                  name="first_name"
                  label="Nombre(s)"
                  autoComplete="off"
                  required
                />
                <FormInput
                  control={control}
                  name="last_name"
                  label="Apellidos"
                  autoComplete="off"
                  required
                  description="Paterno y materno."
                />
              </div>
              <div className="grid gap-6 sm:grid-cols-3">
                <FormInput
                  control={control}
                  name="curp"
                  label="CURP"
                  autoComplete="off"
                  maxLength={18}
                  className="font-mono uppercase"
                  required
                  onChange={(e) => onCurpChange(e.target.value)}
                  description="18 caracteres. Llena la fecha de nacimiento."
                />
                <FormInput
                  control={control}
                  name="rfc"
                  label="RFC"
                  autoComplete="off"
                  maxLength={13}
                  className="font-mono uppercase"
                  required
                  description="Con homoclave (13)."
                />
                <FormInput
                  control={control}
                  name="birth_date"
                  label="Fecha de nacimiento"
                  type="date"
                  required
                />
              </div>
              <FormInput
                control={control}
                name="address"
                label="Dirección"
                autoComplete="off"
                required
                placeholder="Calle, número, colonia, municipio, estado, C.P."
              />
            </Section>

            <FieldSeparator />

            <Section icon={<BriefcaseBusiness />} title="Datos laborales">
              <div className="grid gap-6 sm:grid-cols-2">
                <FormInput
                  control={control}
                  name="position"
                  label="Puesto"
                  autoComplete="off"
                  required
                />
                <FormInput
                  control={control}
                  name="institutional_email"
                  label="Correo institucional"
                  type="email"
                  autoComplete="off"
                  required
                />
              </div>
            </Section>

            <FieldSeparator />

            <Section icon={<Phone />} title="Contacto">
              <div className="grid gap-6 sm:grid-cols-2">
                <FormInput
                  control={control}
                  name="phone"
                  label="Número telefónico"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  description="10 dígitos."
                />
                <FormInput
                  control={control}
                  name="personal_email"
                  label="Correo personal"
                  type="email"
                  autoComplete="off"
                  description="Opcional."
                />
              </div>
            </Section>

            <FieldSeparator />

            <Section icon={<HeartHandshake />} title="Contacto de emergencia">
              <div className="grid gap-6 sm:grid-cols-2">
                <FormInput
                  control={control}
                  name="emergency_contact_name"
                  label="Nombre del contacto"
                  autoComplete="off"
                  required
                />
                <FormInput
                  control={control}
                  name="emergency_contact_phone"
                  label="Teléfono del contacto"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                />
              </div>
            </Section>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="border-t">
        <div className="w-full">
          <FormActions
            form="employee-form"
            cancelTo={
              employee ? employeePaths.detail(employee.id) : employeePaths.list
            }
            submitLabel={
              mode === "create" ? "Registrar empleado" : "Guardar cambios"
            }
            isPending={isPending}
          />
        </div>
      </CardFooter>
    </Card>
  );
}
