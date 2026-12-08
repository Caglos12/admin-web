import { downloadFile } from '@/shared/api/download'
import { http } from '@/shared/api/http'
import { toQueryParams } from '@/shared/api/query-params'
import type { ApiResponse, ExportFormat, ListParams, Paginated } from '@/shared/api/types'
import type { ModulePermissionInput } from '@/shared/domain/permissions'
import type { Role, RolePermissionRow } from '../domain/role.types'

export interface RolePayload {
  name: string
  display_name: string
  description: string | null
}

export const rolesApi = {
  async list(params: ListParams): Promise<Paginated<Role>> {
    const { data } = await http.get<Paginated<Role>>('/roles', { params: toQueryParams(params) })
    return data
  },

  async get(id: number): Promise<Role> {
    const { data } = await http.get<ApiResponse<Role>>(`/roles/${id}`)
    return data.data
  },

  async create(payload: RolePayload): Promise<Role> {
    const { data } = await http.post<ApiResponse<Role>>('/roles', payload)
    return data.data
  },

  async update(id: number, payload: RolePayload): Promise<Role> {
    const { data } = await http.put<ApiResponse<Role>>(`/roles/${id}`, payload)
    return data.data
  },

  async remove(id: number): Promise<void> {
    await http.delete(`/roles/${id}`)
  },

  async setStatus(id: number, isActive: boolean): Promise<Role> {
    const { data } = await http.patch<ApiResponse<Role>>(`/roles/${id}/status`, { is_active: isActive })
    return data.data
  },

  export(format: ExportFormat, params: ListParams): Promise<void> {
    return downloadFile('/roles/export', { ...toQueryParams({ sort: params.sort, filters: params.filters }), format }, `perfiles.${format}`)
  },

  async permissions(id: number): Promise<RolePermissionRow[]> {
    const { data } = await http.get<ApiResponse<RolePermissionRow[]>>(`/roles/${id}/permissions`)
    return data.data
  },

  async savePermissions(id: number, permissions: ModulePermissionInput[]): Promise<{ users_affected: number }> {
    const { data } = await http.put<ApiResponse<{ users_affected: number }>>(`/roles/${id}/permissions`, { permissions })
    return data.data
  },
}
