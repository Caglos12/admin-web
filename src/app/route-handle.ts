import { useMatches } from 'react-router'

/** Metadatos de cada ruta (`handle`): permiso requerido y título del header. */
export interface RouteHandle {
  /** Permiso requerido "{modulo}.{accion}" */
  permission?: string
  title?: string
}

export function useRouteTitle(): string | undefined {
  const matches = useMatches()
  return [...matches].reverse().map((m) => (m.handle as RouteHandle | undefined)?.title).find(Boolean)
}
