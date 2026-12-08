import type { SessionUser } from '@/shared/auth/session.store'
import type { AuthUser } from './auth.types'

export function toSessionUser(user: AuthUser): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    roleName: user.role?.display_name ?? null,
    isSuperAdmin: user.is_super_admin ?? false,
    permissions: user.permissions ?? [],
  }
}
