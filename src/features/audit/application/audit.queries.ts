import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { ListParams } from '@/shared/api/types'
import { activityApi } from '../data/activity.api'

export const auditKeys = {
  all: ['audit'] as const,
  list: (params: ListParams) => [...auditKeys.all, 'list', params] as const,
  detail: (id: number) => [...auditKeys.all, 'detail', id] as const,
}

export function useActivities(params: ListParams) {
  return useQuery({ queryKey: auditKeys.list(params), queryFn: () => activityApi.list(params), placeholderData: keepPreviousData })
}

export function useActivity(id: number | undefined) {
  return useQuery({ queryKey: auditKeys.detail(id ?? 0), queryFn: () => activityApi.get(id as number), enabled: id !== undefined })
}
