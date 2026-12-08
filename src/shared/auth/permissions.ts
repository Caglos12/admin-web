import { useCallback } from 'react'
import { useSessionStore, type SessionUser } from './session.store'

/** ¿El usuario tiene el permiso "{modulo}.{accion}"? El super admin siempre sí. */
export function can(user: SessionUser | null, permission: string): boolean {
  if (!user) return false
  return user.isSuperAdmin || user.permissions.includes(permission)
}

export function canAny(user: SessionUser | null, permissions: string[]): boolean {
  return permissions.some((p) => can(user, p))
}

/** Hook: devuelve una función `can(permiso)` reactiva a la sesión. */
export function useCan(): (permission: string) => boolean {
  const user = useSessionStore((s) => s.user)
  return useCallback((permission: string) => can(user, permission), [user])
}
