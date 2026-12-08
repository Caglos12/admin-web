import { Navigate, Outlet, useLocation, useMatches } from 'react-router'
import { can } from '@/shared/auth/permissions'
import { selectIsAuthenticated, useSessionStore } from '@/shared/auth/session.store'
import type { RouteHandle } from './route-handle'

/** Solo usuarios con sesión; si no, a /login recordando a dónde iba. */
export function RequireAuth() {
  const isAuthenticated = useSessionStore(selectIsAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

/**
 * Login y demás páginas públicas: si ya hay sesión, regresa a donde iba el usuario
 * (la ruta protegida que lo mandó al login) o al inicio.
 */
export function GuestOnly() {
  const isAuthenticated = useSessionStore(selectIsAuthenticated)
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  return isAuthenticated ? <Navigate to={from} replace /> : <Outlet />
}

/** Verifica el `handle.permission` de la ruta activa más profunda. */
export function RequirePermission() {
  const user = useSessionStore((s) => s.user)
  const matches = useMatches()
  const permission = [...matches].reverse().find((m) => (m.handle as RouteHandle | undefined)?.permission)?.handle as RouteHandle | undefined

  if (permission?.permission && !can(user, permission.permission)) {
    return <Navigate to="/403" replace />
  }
  return <Outlet />
}
