import { downloadFile } from '@/shared/api/download'
import { http } from '@/shared/api/http'
import { toQueryParams } from '@/shared/api/query-params'
import type { ApiResponse, ExportFormat, ListParams, Paginated } from '@/shared/api/types'
import type { ModulePermissionInput } from '@/shared/domain/permissions'
import type { RoleOption, User, UserPermissionRow } from '../domain/user.types'

export interface UserPayload {
  name: string
  email: string
  password?: string
  role_id: number
}

export const usersApi = {
  async list(params: ListParams): Promise<Paginated<User>> {
    const { data } = await http.get<Paginated<User>>('/users', { params: toQueryParams(params) })
    return data
  },

  async get(id: number): Promise<User> {
    const { data } = await http.get<ApiResponse<User>>(`/users/${id}`)
    return data.data
  },

  async create(payload: UserPayload): Promise<User> {
    const { data } = await http.post<ApiResponse<User>>('/users', payload)
    return data.data
  },

  async update(id: number, payload: Partial<UserPayload>): Promise<User> {
    const { data } = await http.put<ApiResponse<User>>(`/users/${id}`, payload)
    return data.data
  },

  async remove(id: number): Promise<void> {
    await http.delete(`/users/${id}`)
  },

  async setStatus(id: number, isActive: boolean): Promise<User> {
    const { data } = await http.patch<ApiResponse<User>>(`/users/${id}/status`, { is_active: isActive })
    return data.data
  },

  export(format: ExportFormat, params: ListParams): Promise<void> {
    return downloadFile('/users/export', { ...toQueryParams({ ...params, page: undefined, perPage: undefined }), format }, `usuarios.${format}`)
  },

  async permissions(id: number): Promise<UserPermissionRow[]> {
    const { data } = await http.get<ApiResponse<UserPermissionRow[]>>(`/users/${id}/permissions`)
    return data.data
  },

  async savePermissions(id: number, permissions: ModulePermissionInput[]): Promise<{ grants: number; revokes: number }> {
    const { data } = await http.put<ApiResponse<{ grants: number; revokes: number }>>(`/users/${id}/permissions`, { permissions })
    return data.data
  },

  async resetPermissions(id: number): Promise<void> {
    await http.delete(`/users/${id}/permissions`)
  },

  /** Catálogo de perfiles para el select (la feature pide sus propios datos: no importa "roles"). */
  async roleOptions(): Promise<RoleOption[]> {
    const { data } = await http.get<Paginated<RoleOption>>('/roles', {
      params: { per_page: 100, sort: 'display_name', 'filter[is_active]': 1 },
    })
    return data.data
  },
}
