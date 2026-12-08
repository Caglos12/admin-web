import { z } from 'zod'
import type { PermissionAction } from '@/shared/domain/permissions'

export interface AuthUser {
  id: number
  name: string
  email: string
  is_active: boolean
  last_login_at: string | null
  role: { id: number; name: string; display_name: string } | null
  permissions?: string[]
  is_super_admin?: boolean
}

/** Respuesta de POST /auth/login y /auth/refresh */
export interface AuthTokensResponse {
  token_type: 'Bearer'
  access_token: string
  access_token_expires_at: string
  refresh_token: string
  refresh_token_expires_at: string
  user: AuthUser
}

/** Nodo de GET /auth/menu */
export interface MenuItem {
  id: number
  parent_id: number | null
  key: string
  name: string
  icon: string | null
  route: string | null
  order: number
  is_active: boolean
  permissions: PermissionAction[]
  children: MenuItem[]
}

export const loginSchema = z.object({
  email: z.email('Ingresa un correo válido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
})

export type LoginInput = z.infer<typeof loginSchema>
