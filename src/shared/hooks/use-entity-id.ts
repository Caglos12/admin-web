import { useParams } from 'react-router'

/** Lee el parámetro :id de la ruta como número (undefined si no es válido). */
export function useEntityId(param = 'id'): number | undefined {
  const value = Number(useParams()[param])
  return Number.isInteger(value) && value > 0 ? value : undefined
}
