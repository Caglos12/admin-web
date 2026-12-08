import { z } from "zod";
import {
  curpBirthDate,
  isValidCurp,
  isValidRfc,
  rfcMatchesBirthDate,
} from "./mexican-ids";

/** Respuesta de la API (EmployeeResource). */
export interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  curp: string;
  rfc: string;
  birth_date: string;
  age: number;
  position: string;
  address: string;
  personal_email: string | null;
  institutional_email: string;
  phone: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export const EMPLOYEE_FILTERS = ["search", "is_active", "position"] as const;

const phone = (label: string) =>
  z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(z.string().regex(/^\d{10}$/, `${label} debe tener 10 dígitos`));

const upper = (v: string) => v.trim().toUpperCase();

export const employeeSchema = z
  .object({
    first_name: z
      .string()
      .trim()
      .min(1, "Ingresa el nombre")
      .max(80, "Máximo 80 caracteres"),
    last_name: z
      .string()
      .trim()
      .min(1, "Ingresa los apellidos")
      .max(120, "Máximo 120 caracteres"),
    curp: z
      .string()
      .transform(upper)
      .pipe(
        z
          .string()
          .min(1, "Ingresa la CURP")
          .length(18, "La CURP tiene 18 caracteres")
          .refine(
            isValidCurp,
            "La CURP no es válida. Revisa los 18 caracteres.",
          ),
      ),
    rfc: z
      .string()
      .transform(upper)
      .pipe(
        z
          .string()
          .min(1, "Ingresa el RFC")
          .length(13, "El RFC tiene 13 caracteres")
          .refine(
            isValidRfc,
            "El RFC no es válido (persona física, 13 caracteres).",
          ),
      ),
    birth_date: z.iso.date("Selecciona la fecha de nacimiento"),
    position: z
      .string()
      .trim()
      .min(1, "Ingresa el puesto")
      .max(120, "Máximo 120 caracteres"),
    address: z
      .string()
      .trim()
      .min(1, "Ingresa la dirección")
      .max(500, "Máximo 500 caracteres"),
    personal_email: z.union([
      z.literal(""),
      z.email("Ingresa un correo válido"),
    ]),
    institutional_email: z.email("Ingresa un correo válido"),
    phone: phone("El teléfono"),
    emergency_contact_name: z
      .string()
      .trim()
      .min(1, "Ingresa el nombre del contacto")
      .max(150, "Máximo 150 caracteres"),
    emergency_contact_phone: phone("El teléfono del contacto"),
  })
  // Reglas entre campos (las mismas que valida el backend)
  .superRefine((v, ctx) => {
    const fromCurp = curpBirthDate(v.curp);
    if (fromCurp && fromCurp !== v.birth_date) {
      ctx.addIssue({
        code: "custom",
        path: ["birth_date"],
        message: "La fecha de nacimiento no coincide con la CURP.",
      });
    }
    if (isValidRfc(v.rfc) && !rfcMatchesBirthDate(v.rfc, v.birth_date)) {
      ctx.addIssue({
        code: "custom",
        path: ["rfc"],
        message: "El RFC no corresponde a la fecha de nacimiento.",
      });
    }
  });

/** Lo que el usuario escribe (antes de transformar) y lo que se envía a la API (ya normalizado). */
export type EmployeeFormInput = z.input<typeof employeeSchema>;
export type EmployeePayload = z.output<typeof employeeSchema>;

export const EMPLOYEE_FORM_FIELDS = [
  "first_name",
  "last_name",
  "curp",
  "rfc",
  "birth_date",
  "position",
  "address",
  "personal_email",
  "institutional_email",
  "phone",
  "emergency_contact_name",
  "emergency_contact_phone",
] as const;

export function toFormValues(
  employee: Employee | undefined,
): EmployeeFormInput {
  return {
    first_name: employee?.first_name ?? "",
    last_name: employee?.last_name ?? "",
    curp: employee?.curp ?? "",
    rfc: employee?.rfc ?? "",
    birth_date: employee?.birth_date ?? "",
    position: employee?.position ?? "",
    address: employee?.address ?? "",
    personal_email: employee?.personal_email ?? "",
    institutional_email: employee?.institutional_email ?? "",
    phone: employee?.phone ?? "",
    emergency_contact_name: employee?.emergency_contact_name ?? "",
    emergency_contact_phone: employee?.emergency_contact_phone ?? "",
  };
}

/** 5512345678 → 55 1234 5678 */
export function formatPhone(phone: string): string {
  return phone.replace(/^(\d{2})(\d{4})(\d{4})$/, "$1 $2 $3");
}

/** Rutas de la feature (coinciden con el campo "route" del módulo en la API). */
export const employeePaths = {
  list: "/empleados",
  create: "/empleados/nuevo",
  detail: (id: number) => `/empleados/${id}`,
  edit: (id: number) => `/empleados/${id}/editar`,
};
