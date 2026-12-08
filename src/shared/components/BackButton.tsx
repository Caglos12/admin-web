import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/shared/ui/button'

/**
 * Regresa al listado. Si el usuario llegó desde el listado con filtros/página,
 * vuelve exactamente ahí (state.back); si no, a la ruta `to`.
 */
export function BackButton({ to, label = 'Volver al listado' }: { to: string; label?: string }) {
  const location = useLocation()
  const back = (location.state as { back?: string } | null)?.back ?? to

  return (
    <Button variant="outline" size="icon" asChild className="shrink-0">
      <Link to={back} aria-label={label} title={label}>
        <ArrowLeft />
      </Link>
    </Button>
  )
}
