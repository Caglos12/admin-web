import { useListParams } from '@/shared/hooks/use-list-params'
import { ACTIVITY_FILTERS } from '../domain/activity.types'
import { useActivities } from './audit.queries'

export function useAuditPage() {
  const list = useListParams({ filters: ACTIVITY_FILTERS, defaultSort: '-created_at' })
  const query = useActivities(list.params)
  return { list, query }
}
