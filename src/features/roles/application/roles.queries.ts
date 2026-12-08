import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/shared/api/api-error'
import type { ExportFormat, ListParams } from '@/shared/api/types'
import type { ModulePermissionInput } from '@/shared/domain/permissions'
import { rolesApi, type RolePayload } from '../data/roles.api'

export const rolesKeys = {
  all: ['roles'] as const,
  lists: () => [...rolesKeys.all, 'list'] as const,
  list: (params: ListParams) => [...rolesKeys.lists(), params] as const,
  detail: (id: number) => [...rolesKeys.all, 'detail', id] as const,
  permissions: (id: number) => [...rolesKeys.all, 'permissions', id] as const,
}

const notifyError = (error: unknown) => toast.error(ApiError.from(error).message)

export function useRoles(params: ListParams) {
  return useQuery({ queryKey: rolesKeys.list(params), queryFn: () => rolesApi.list(params), placeholderData: keepPreviousData })
}

export function useRole(id: number | undefined) {
  return useQuery({ queryKey: rolesKeys.detail(id ?? 0), queryFn: () => rolesApi.get(id as number), enabled: id !== undefined })
}

export function useSaveRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: RolePayload }) => (id ? rolesApi.update(id, payload) : rolesApi.create(payload)),
    onSuccess: (_role, { id }) => {
      toast.success(id ? 'Perfil actualizado' : 'Perfil creado')
      return queryClient.invalidateQueries({ queryKey: rolesKeys.all })
    },
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: rolesApi.remove,
    onSuccess: () => {
      toast.success('Perfil eliminado')
      return queryClient.invalidateQueries({ queryKey: rolesKeys.all })
    },
    // 409 ROLE_IN_USE / 403 PROTECTED_ROLE: se muestra el mensaje del backend
    onError: notifyError,
  })
}

export function useToggleRoleStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => rolesApi.setStatus(id, isActive),
    onSuccess: (role) => {
      toast.success(role.is_active ? 'Perfil activado' : 'Perfil desactivado: sus usuarios pierden esos permisos')
      return queryClient.invalidateQueries({ queryKey: rolesKeys.all })
    },
    onError: notifyError,
  })
}

export function useExportRoles() {
  return useMutation({
    mutationFn: ({ format, params }: { format: ExportFormat; params: ListParams }) => rolesApi.export(format, params),
    onError: notifyError,
  })
}

export function useRolePermissions(id: number | undefined) {
  return useQuery({ queryKey: rolesKeys.permissions(id ?? 0), queryFn: () => rolesApi.permissions(id as number), enabled: id !== undefined })
}

export function useSaveRolePermissions(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (permissions: ModulePermissionInput[]) => rolesApi.savePermissions(id, permissions),
    onSuccess: ({ users_affected }) => {
      toast.success(`Permisos guardados. Se están aplicando a ${users_affected} usuario(s).`)
      return queryClient.invalidateQueries({ queryKey: rolesKeys.all })
    },
    onError: notifyError,
  })
}
