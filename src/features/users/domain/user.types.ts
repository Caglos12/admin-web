import { z } from 'zod'
import type { PermissionMatrixModule } from '@/shared/domain/permissions'

export interface User {
  id: number
  name: string
  email: string
  is_active: boolean
  last_login_at: string | null
  role: { id: number; name: string; display_name: string } | null
  permissions?: string[]
  is_super_admin?: boolean
  created_at: string | null
  updated_at: string | null
}

export interface RoleOption {
  id: number
  name: string
  display_name: string
}

export interface UserPermissionCell {
  allowed: boolean
  inherited: boolean
  override: 'grant' | 'revoke' | null
}

/** Fila de GET /users/{id}/permissions (acción null = el permiso no existe) */
export interface UserPermissionRow extends PermissionMatrixModule {
  actions: Record<string, UserPermissionCell | null>
}

export const USER_FILTERS = ['search', 'is_active', 'role_id'] as const

const passwordRule = z
  .string()
  .min(8, 'Mínimo 8 caracteres')
  .regex(/[A-Za-z]/, 'Debe incluir al menos una letra')
  .regex(/\d/, 'Debe incluir al menos un número')

/** En edición la contraseña es opcional (vacía = no cambiarla). */
export function userFormSchema(mode: 'create' | 'edit') {
  return z.object({
    name: z.string().trim().min(1, 'Ingresa el nombre').max(120, 'Máximo 120 caracteres'),
    email: z.email('Ingresa un correo válido'),
    password: mode === 'create' ? passwordRule : z.union([z.literal(''), passwordRule]),
    role_id: z.string().min(1, 'Selecciona un perfil'),
  })
}

export type UserFormValues = z.infer<ReturnType<typeof userFormSchema>>

export const USER_FORM_FIELDS = ['name', 'email', 'password', 'role_id'] as const

/** Rutas de la feature (coinciden con el campo "route" del módulo en la API). */
export const userPaths = {
  list: '/seguridad/usuarios',
  create: '/seguridad/usuarios/nuevo',
  detail: (id: number) => `/seguridad/usuarios/${id}`,
  edit: (id: number) => `/seguridad/usuarios/${id}/editar`,
  permissions: (id: number) => `/seguridad/usuarios/${id}/permisos`,
}
