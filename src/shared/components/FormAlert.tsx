import { AlertCircle } from 'lucide-react'
import { ApiError } from '@/shared/api/api-error'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'

interface FormAlertProps {
  error: ApiError | null
  /** Campos que el formulario ya muestra junto a su input (no se repiten aquí) */
  fields?: readonly string[]
}

/**
 * Muestra tal cual lo que responde el backend: su `message` y, si hay errores de
 * validación de campos que no están en el formulario, también esos mensajes.
 */
export function FormAlert({ error, fields = [] }: FormAlertProps) {
  if (!error) return null

  const extra = Object.entries(error.errors)
    .filter(([field]) => !fields.includes(field))
    .flatMap(([, messages]) => messages)

  return (
    <Alert variant="destructive" role="alert" className="border-destructive/30 bg-destructive/10">
      <AlertCircle />
      <AlertTitle>{error.message}</AlertTitle>
      {(error.isValidation || extra.length > 0) && (
        <AlertDescription>
          {extra.length > 0 ? (
            <ul className="list-inside list-disc">
              {extra.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          ) : (
            'Revisa los campos marcados en rojo.'
          )}
        </AlertDescription>
      )}
    </Alert>
  )
}
