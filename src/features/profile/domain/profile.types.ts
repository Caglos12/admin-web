import { z } from "zod";

/** Respuesta de GET /profile (mismo formato que un usuario). */
export interface Profile {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
  role: { id: number; name: string; display_name: string } | null;
  permissions?: string[];
  is_super_admin?: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Mínimo 3 caracteres")
    .max(120, "Máximo 120 caracteres"),
  email: z.email("Ingresa un correo válido").max(255, "Máximo 255 caracteres"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const PROFILE_FIELDS = ["name", "email"] as const;

/** Mismas reglas que el backend: mínimo 8, letras y números, distinta de la actual y confirmada. */
export const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Ingresa tu contraseña actual"),
    password: z
      .string()
      .min(8, "Mínimo 8 caracteres")
      .regex(/[A-Za-z]/, "Debe incluir al menos una letra")
      .regex(/\d/, "Debe incluir al menos un número"),
    password_confirmation: z.string().min(1, "Confirma la nueva contraseña"),
  })
  .refine((v) => v.password === v.password_confirmation, {
    path: ["password_confirmation"],
    message: "Las contraseñas no coinciden",
  })
  .refine((v) => v.password !== v.current_password, {
    path: ["password"],
    message: "La nueva contraseña debe ser distinta de la actual",
  });

export type PasswordFormValues = z.infer<typeof passwordSchema>;

export const PASSWORD_FIELDS = [
  "current_password",
  "password",
  "password_confirmation",
] as const;

export const PROFILE_PATH = "/perfil";
