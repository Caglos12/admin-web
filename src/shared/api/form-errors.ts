import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from './api-error'

/**
 * Pasa los errores 422 de Laravel a react-hook-form.
 * Devuelve true si eran errores de validación (ya mostrados en sus campos).
 */
export function applyServerErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, fields: readonly string[]): boolean {
  const apiError = ApiError.from(error)
  if (!apiError.isValidation) return false

  let applied = false
  for (const [field, messages] of Object.entries(apiError.errors)) {
    if (fields.includes(field) && messages[0]) {
      setError(field as Path<T>, { type: 'server', message: messages[0] })
      applied = true
    }
  }
  return applied
}
