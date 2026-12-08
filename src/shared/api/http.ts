import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { toSessionTokens, useSessionStore } from '@/shared/auth/session.store'
import { ApiError } from './api-error'

export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api/v1'

/** Margen para renovar el access token antes de que expire. */
const REFRESH_MARGIN_MS = 30_000
const AUTH_ENDPOINTS = ['/auth/login', '/auth/refresh']

export const http = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
})

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

const isAuthEndpoint = (url = ''): boolean => AUTH_ENDPOINTS.some((path) => url.endsWith(path))

let refreshInFlight: Promise<string> | null = null

/**
 * Renueva el par de tokens con el refresh token. Las llamadas concurrentes
 * comparten la misma promesa (un solo POST /auth/refresh aunque fallen 10 requests).
 */
export function refreshAccessToken(): Promise<string> {
  refreshInFlight ??= (async () => {
    const refreshToken = useSessionStore.getState().tokens?.refreshToken
    if (!refreshToken) throw new ApiError('Sesión expirada', 401, 'UNAUTHENTICATED')

    try {
      const { data } = await axios.post(`${API_URL}/auth/refresh`, null, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${refreshToken}` },
      })
      const tokens = toSessionTokens(data.data)
      useSessionStore.getState().setTokens(tokens)
      return tokens.accessToken
    } catch (error) {
      const apiError = ApiError.from(error)
      // Sin red no se cierra la sesión: el refresh token sigue siendo válido
      if (apiError.status !== 0) useSessionStore.getState().clear('expired')
      throw apiError
    }
  })().finally(() => {
    refreshInFlight = null
  })

  return refreshInFlight
}

function isExpiringSoon(isoDate: string | undefined): boolean {
  if (!isoDate) return true
  return Date.parse(isoDate) - Date.now() < REFRESH_MARGIN_MS
}

// 1) Antes de cada request: agrega el Bearer y renueva si el access token está por expirar
http.interceptors.request.use(async (config) => {
  if (isAuthEndpoint(config.url)) return config

  const tokens = useSessionStore.getState().tokens
  if (!tokens) return config

  let accessToken = tokens.accessToken
  if (isExpiringSoon(tokens.accessTokenExpiresAt) && !isExpiringSoon(tokens.refreshTokenExpiresAt)) {
    accessToken = await refreshAccessToken()
  }

  config.headers.set('Authorization', `Bearer ${accessToken}`)
  return config
})

// 2) Si aun así llega un 401: refresca una vez y reintenta. Todo error sale como ApiError.
http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined

    if (
      error.response?.status === 401 &&
      config &&
      !config._retried &&
      !isAuthEndpoint(config.url) &&
      useSessionStore.getState().tokens?.refreshToken
    ) {
      config._retried = true
      try {
        const accessToken = await refreshAccessToken()
        config.headers.set('Authorization', `Bearer ${accessToken}`)
        return http(config)
      } catch (refreshError) {
        return Promise.reject(ApiError.from(refreshError))
      }
    }

    if (error.response?.status === 401 && !isAuthEndpoint(config?.url)) {
      useSessionStore.getState().clear('expired')
    }

    // El usuario fue desactivado mientras tenía sesión abierta
    const code = (error.response?.data as { code?: string } | undefined)?.code
    if (error.response?.status === 403 && code === 'USER_INACTIVE') {
      useSessionStore.getState().clear('inactive')
    }

    // Descargas (responseType: blob): el cuerpo del error también llega como Blob
    if (error.response?.data instanceof Blob && error.response.data.type.includes('json')) {
      error.response.data = JSON.parse(await error.response.data.text())
    }

    return Promise.reject(ApiError.from(error))
  },
)
