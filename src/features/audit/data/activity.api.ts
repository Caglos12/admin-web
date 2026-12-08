import { http } from '@/shared/api/http'
import { toQueryParams } from '@/shared/api/query-params'
import type { ApiResponse, ListParams, Paginated } from '@/shared/api/types'
import type { Activity } from '../domain/activity.types'

export const activityApi = {
  async list(params: ListParams): Promise<Paginated<Activity>> {
    const { data } = await http.get<Paginated<Activity>>('/activity-logs', { params: toQueryParams(params) })
    return data
  },

  async get(id: number): Promise<Activity> {
    const { data } = await http.get<ApiResponse<Activity>>(`/activity-logs/${id}`)
    return data.data
  },
}
