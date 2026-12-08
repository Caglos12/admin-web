import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import { Button } from '@/shared/ui/button'

function Status({ code, title, description }: { code: string; title: string; description: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <p className="text-6xl font-bold text-muted-foreground/40">{code}</p>
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      <Button asChild variant="outline" className="mt-2">
        <Link to="/">Ir al inicio</Link>
      </Button>
    </div>
  )
}

export const NotFoundPage = () => <Status code="404" title="Página no encontrada" description="La dirección no existe o fue movida." />

export const ForbiddenPage = () => (
  <Status code="403" title="Sin permiso" description="Tu perfil no tiene acceso a esta sección. Pide a un administrador que te lo asigne." />
)

export function RouteErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return <Status code="Error" title="Algo salió mal" description={error instanceof Error ? error.message : 'Error inesperado'} />
}

/** Se muestra mientras carga el código de una ruta diferida (lazy) en la primera visita. */
export function PageLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <div className="size-8 animate-spin rounded-full border-2 border-muted border-t-primary" role="status" aria-label="Cargando" />
    </div>
  )
}
