import { isAxiosError } from 'axios'
import type { ApiErrorBody } from './types'

/** Error normalizado de la API (mismo formato para HTTP, red y validación). */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly errors: Record<string, string[]>
  readonly context: Record<string, unknown> | undefined

  constructor(message: string, status: number, code: string, errors?: Record<string, string[]> | null, context?: Record<string, unknown>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.errors = errors ?? {}
    this.context = context
  }

  get isValidation(): boolean {
    return this.status === 422 && Object.keys(this.errors).length > 0
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) return error

    if (isAxiosError(error)) {
      const body = error.response?.data as Partial<ApiErrorBody> | undefined
      if (error.response && body && typeof body === 'object' && 'message' in body) {
        return new ApiError(body.message ?? 'Error', error.response.status, body.code ?? 'HTTP_ERROR', body.errors, body.context)
      }
      if (error.response) {
        return new ApiError(error.message, error.response.status, 'HTTP_ERROR')
      }
      return new ApiError('No se pudo conectar con el servidor.', 0, 'NETWORK_ERROR')
    }

    return new ApiError(error instanceof Error ? error.message : 'Error inesperado', 0, 'UNKNOWN')
  }
}
