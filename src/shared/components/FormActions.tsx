import { Save } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Spinner } from '@/shared/ui/spinner'

interface FormActionsProps {
  cancelTo: string
  submitLabel: string
  isPending: boolean
  disabled?: boolean
  form?: string
}

/** Pie de formulario: Cancelar (regresa) + Guardar. */
export function FormActions({ cancelTo, submitLabel, isPending, disabled = false, form }: FormActionsProps) {
  const location = useLocation()
  const back = (location.state as { back?: string } | null)?.back ?? cancelTo

  return (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button variant="outline" asChild disabled={isPending}>
        <Link to={back}>Cancelar</Link>
      </Button>
      <Button type="submit" form={form} disabled={isPending || disabled}>
        {isPending ? <Spinner /> : <Save />}
        {submitLabel}
      </Button>
    </div>
  )
}
