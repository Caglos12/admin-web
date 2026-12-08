import { downloadFile } from '@/shared/api/download'
import { http } from '@/shared/api/http'
import { toQueryParams } from '@/shared/api/query-params'
import type { ApiResponse, ExportFormat, ListParams, Paginated } from '@/shared/api/types'
import type { Module, ModuleTreeNode } from '../domain/module.types'

export interface ModulePayload {
  key?: string
  name: string
  parent_id: number | null
  icon: string | null
  route: string | null
  order: number
  description: string | null
}

export const modulesApi = {
  async list(params: ListParams): Promise<Paginated<Module>> {
    const { data } = await http.get<Paginated<Module>>('/modules', { params: toQueryParams(params) })
    return data
  },

  async get(id: number): Promise<Module> {
    const { data } = await http.get<ApiResponse<Module>>(`/modules/${id}`)
    return data.data
  },

  async tree(): Promise<ModuleTreeNode[]> {
    const { data } = await http.get<ApiResponse<ModuleTreeNode[]>>('/modules/tree')
    return data.data
  },

  async create(payload: ModulePayload): Promise<Module> {
    const { data } = await http.post<ApiResponse<Module>>('/modules', payload)
    return data.data
  },

  async update(id: number, payload: ModulePayload): Promise<Module> {
    const { key: _immutable, ...rest } = payload
    const { data } = await http.put<ApiResponse<Module>>(`/modules/${id}`, rest)
    return data.data
  },

  async remove(id: number): Promise<void> {
    await http.delete(`/modules/${id}`)
  },

  async setStatus(id: number, isActive: boolean): Promise<Module> {
    const { data } = await http.patch<ApiResponse<Module>>(`/modules/${id}/status`, { is_active: isActive })
    return data.data
  },

  export(format: ExportFormat, params: ListParams): Promise<void> {
    return downloadFile('/modules/export', { ...toQueryParams({ sort: params.sort, filters: params.filters }), format }, `modulos.${format}`)
  },
}
