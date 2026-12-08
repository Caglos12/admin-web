import { useLocation } from 'react-router'

/**
 * State para los links que salen de un listado: guarda la URL actual (con filtros
 * y página) para que el botón ← regrese exactamente ahí.
 */
export function useBackState(): { back: string } {
  const location = useLocation()
  return { back: location.pathname + location.search }
}
