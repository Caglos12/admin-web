import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface SessionTokens {
  accessToken: string
  accessTokenExpiresAt: string
  refreshToken: string
  refreshTokenExpiresAt: string
}

export interface SessionUser {
  id: number
  name: string
  email: string
  roleName: string | null
  isSuperAdmin: boolean
  permissions: string[]
}

/** Por qué terminó la sesión (para explicarlo en el login). null = cierre voluntario. */
export type SessionEndReason = 'expired' | 'inactive' | null

interface SessionState {
  tokens: SessionTokens | null
  user: SessionUser | null
  endReason: SessionEndReason
  setSession: (tokens: SessionTokens, user: SessionUser) => void
  setTokens: (tokens: SessionTokens) => void
  setUser: (user: SessionUser) => void
  clear: (reason?: SessionEndReason) => void
}

/**
 * Sesión global (tokens + usuario). Se persiste en localStorage para sobrevivir recargas.
 * Es estado transversal: lo usan el cliente HTTP, los guards y los botones con permisos.
 */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      tokens: null,
      user: null,
      endReason: null,
      setSession: (tokens, user) => set({ tokens, user, endReason: null }),
      setTokens: (tokens) => set({ tokens }),
      setUser: (user) => set({ user }),
      clear: (reason = null) => set({ tokens: null, user: null, endReason: reason }),
    }),
    { name: 'app-session' },
  ),
)

export const selectIsAuthenticated = (s: SessionState): boolean => s.tokens !== null && s.user !== null

/** Respuesta de /auth/login y /auth/refresh → tokens de sesión. */
export function toSessionTokens(data: {
  access_token: string
  access_token_expires_at: string
  refresh_token: string
  refresh_token_expires_at: string
}): SessionTokens {
  return {
    accessToken: data.access_token,
    accessTokenExpiresAt: data.access_token_expires_at,
    refreshToken: data.refresh_token,
    refreshTokenExpiresAt: data.refresh_token_expires_at,
  }
}
