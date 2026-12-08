import { ArrowLeft, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { ApiError } from '@/shared/api/api-error'
import { Button } from '@/shared/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'

interface QueryErrorProps {
  error: unknown
  onRetry?: () => void
  /** Ruta para regresar (pantallas de detalle) */
  backTo?: string
}

/** Muestra el mensaje que mandó el backend (404, 403, 500…) con opción de reintentar o volver. */
export function QueryError({ error, onRetry, backTo }: QueryErrorProps) {
  const apiError = ApiError.from(error)
  const notFound = apiError.status === 404

  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon" className={notFound ? 'bg-warning/10 text-warning' : 'bg-destructive/10 text-destructive'}>
          {notFound ? <SearchX /> : <TriangleAlert />}
        </EmptyMedia>
        <EmptyTitle>{notFound ? 'No encontrado' : 'No se pudo cargar la información'}</EmptyTitle>
        <EmptyDescription>{apiError.message}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center gap-2">
        {backTo && (
          <Button variant="outline" asChild>
            <Link to={backTo}>
              <ArrowLeft /> Volver
            </Link>
          </Button>
        )}
        {onRetry && !notFound && (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCw /> Reintentar
          </Button>
        )}
      </EmptyContent>
    </Empty>
  )
}
