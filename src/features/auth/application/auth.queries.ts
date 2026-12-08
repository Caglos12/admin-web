import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { selectIsAuthenticated, useSessionStore } from '@/shared/auth/session.store'
import { authApi } from '../data/auth.api'
import { toSessionUser } from '../domain/auth.mappers'

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
  menu: () => [...authKeys.all, 'menu'] as const,
}

/** Menú del usuario (árbol de módulos visibles). */
export function useMenu() {
  const isAuthenticated = useSessionStore(selectIsAuthenticated)

  return useQuery({
    queryKey: authKeys.menu(),
    queryFn: authApi.menu,
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  })
}

/**
 * Mantiene sincronizados el usuario y sus permisos con el servidor
 * (al montar y al volver a la pestaña). Si un admin cambia tus permisos, se reflejan solos.
 */
export function useProfileSync() {
  const isAuthenticated = useSessionStore(selectIsAuthenticated)
  const setUser = useSessionStore((s) => s.setUser)

  const query = useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.me,
    enabled: isAuthenticated,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    if (query.data) setUser(toSessionUser(query.data))
  }, [query.data, setUser])

  return query
}

export function useLogout() {
  const queryClient = useQueryClient()
  const clear = useSessionStore((s) => s.clear)

  return useMutation({
    mutationFn: (everywhere: boolean = false) => (everywhere ? authApi.logoutAll() : authApi.logout()),
    // Aunque la API falle (token ya vencido) la sesión local se cierra igual
    onSettled: () => {
      clear()
      queryClient.clear()
    },
  })
}
