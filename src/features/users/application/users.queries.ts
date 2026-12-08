import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/shared/api/api-error'
import type { ExportFormat, ListParams } from '@/shared/api/types'
import type { ModulePermissionInput } from '@/shared/domain/permissions'
import { usersApi, type UserPayload } from '../data/users.api'

export const usersKeys = {
  all: ['users'] as const,
  lists: () => [...usersKeys.all, 'list'] as const,
  list: (params: ListParams) => [...usersKeys.lists(), params] as const,
  detail: (id: number) => [...usersKeys.all, 'detail', id] as const,
  permissions: (id: number) => [...usersKeys.all, 'permissions', id] as const,
  roleOptions: () => [...usersKeys.all, 'role-options'] as const,
}

/** Errores de acciones sin formulario: se muestra el mensaje tal cual lo manda el backend. */
const notifyError = (error: unknown) => toast.error(ApiError.from(error).message)

export function useUsers(params: ListParams) {
  return useQuery({ queryKey: usersKeys.list(params), queryFn: () => usersApi.list(params), placeholderData: keepPreviousData })
}

export function useUser(id: number | undefined) {
  return useQuery({ queryKey: usersKeys.detail(id ?? 0), queryFn: () => usersApi.get(id as number), enabled: id !== undefined })
}

export function useRoleOptions() {
  return useQuery({ queryKey: usersKeys.roleOptions(), queryFn: usersApi.roleOptions, staleTime: 5 * 60_000 })
}

export function useSaveUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: UserPayload }) => (id ? usersApi.update(id, payload) : usersApi.create(payload)),
    onSuccess: (_user, { id }) => {
      toast.success(id ? 'Usuario actualizado' : 'Usuario creado')
      return queryClient.invalidateQueries({ queryKey: usersKeys.all })
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: usersApi.remove,
    onSuccess: () => {
      toast.success('Usuario eliminado')
      return queryClient.invalidateQueries({ queryKey: usersKeys.all })
    },
    onError: notifyError,
  })
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => usersApi.setStatus(id, isActive),
    onSuccess: (user) => {
      toast.success(user.is_active ? 'Usuario activado' : 'Usuario desactivado: se cerraron sus sesiones')
      return queryClient.invalidateQueries({ queryKey: usersKeys.all })
    },
    onError: notifyError,
  })
}

export function useExportUsers() {
  return useMutation({
    mutationFn: ({ format, params }: { format: ExportFormat; params: ListParams }) => usersApi.export(format, params),
    onError: notifyError,
  })
}

export function useUserPermissions(id: number | undefined) {
  return useQuery({ queryKey: usersKeys.permissions(id ?? 0), queryFn: () => usersApi.permissions(id as number), enabled: id !== undefined })
}

export function useSaveUserPermissions(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (permissions: ModulePermissionInput[]) => usersApi.savePermissions(id, permissions),
    onSuccess: ({ grants, revokes }) => {
      toast.success(`Permisos guardados (${grants} otorgados, ${revokes} retirados respecto al perfil)`)
      return queryClient.invalidateQueries({ queryKey: usersKeys.all })
    },
    onError: notifyError,
  })
}

export function useResetUserPermissions(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => usersApi.resetPermissions(id),
    onSuccess: () => {
      toast.success('Permisos restablecidos a los del perfil')
      return queryClient.invalidateQueries({ queryKey: usersKeys.all })
    },
    onError: notifyError,
  })
}
