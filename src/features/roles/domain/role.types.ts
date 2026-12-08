import { z } from 'zod'
import type { PermissionMatrixModule } from '@/shared/domain/permissions'

export interface Role {
  id: number
  name: string
  display_name: string
  description: string | null
  is_active: boolean
  is_protected: boolean
  users_count?: number
  permissions?: string[]
  created_at: string | null
  updated_at: string | null
}

/** Fila de GET /roles/{id}/permissions (acción null = el permiso no existe) */
export interface RolePermissionRow extends PermissionMatrixModule {
  actions: Record<string, boolean | null>
}

export const ROLE_FILTERS = ['search', 'is_active'] as const

export const roleFormSchema = z.object({
  display_name: z.string().trim().min(1, 'Ingresa el nombre').max(120, 'Máximo 120 caracteres'),
  name: z
    .string()
    .trim()
    .min(1, 'Ingresa la clave')
    .max(60, 'Máximo 60 caracteres')
    .regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/, 'Solo minúsculas, números y guiones (ej. supervisor-ventas)'),
  description: z.string().max(255, 'Máximo 255 caracteres'),
})

export type RoleFormValues = z.infer<typeof roleFormSchema>

export const ROLE_FORM_FIELDS = ['display_name', 'name', 'description'] as const

export const rolePaths = {
  list: '/seguridad/perfiles',
  create: '/seguridad/perfiles/nuevo',
  detail: (id: number) => `/seguridad/perfiles/${id}`,
  edit: (id: number) => `/seguridad/perfiles/${id}/editar`,
  permissions: (id: number) => `/seguridad/perfiles/${id}/permisos`,
}
