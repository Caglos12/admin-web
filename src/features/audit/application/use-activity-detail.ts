import { useMemo } from 'react'
import { splitProperties } from '../domain/activity.types'
import { useActivity } from './audit.queries'

export function useActivityDetail(id: number | undefined) {
  const query = useActivity(id)
  const properties = useMemo(() => splitProperties(query.data?.properties ?? {}), [query.data?.properties])
  return { query, ...properties }
}
