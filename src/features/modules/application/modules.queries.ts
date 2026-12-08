import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/shared/api/api-error'
import type { ExportFormat, ListParams } from '@/shared/api/types'
import { modulesApi, type ModulePayload } from '../data/modules.api'

export const modulesKeys = {
  all: ['modules'] as const,
  lists: () => [...modulesKeys.all, 'list'] as const,
  list: (params: ListParams) => [...modulesKeys.lists(), params] as const,
  tree: () => [...modulesKeys.all, 'tree'] as const,
  detail: (id: number) => [...modulesKeys.all, 'detail', id] as const,
}

/** El menú del usuario depende de los módulos: se invalida también. */
const MENU_KEY = ['auth', 'menu'] as const

const notifyError = (error: unknown) => toast.error(ApiError.from(error).message)

function useInvalidateModules() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: modulesKeys.all }),
      queryClient.invalidateQueries({ queryKey: MENU_KEY }),
    ])
}

export function useModules(params: ListParams) {
  return useQuery({ queryKey: modulesKeys.list(params), queryFn: () => modulesApi.list(params), placeholderData: keepPreviousData })
}

export function useModule(id: number | undefined) {
  return useQuery({ queryKey: modulesKeys.detail(id ?? 0), queryFn: () => modulesApi.get(id as number), enabled: id !== undefined })
}

export function useModuleTree() {
  return useQuery({ queryKey: modulesKeys.tree(), queryFn: modulesApi.tree })
}

export function useSaveModule() {
  const invalidate = useInvalidateModules()
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: ModulePayload }) => (id ? modulesApi.update(id, payload) : modulesApi.create(payload)),
    onSuccess: (_m, { id }) => {
      toast.success(id ? 'Módulo actualizado' : 'Módulo creado con sus 7 permisos')
      return invalidate()
    },
  })
}

export function useDeleteModule() {
  const invalidate = useInvalidateModules()
  return useMutation({
    mutationFn: modulesApi.remove,
    onSuccess: () => {
      toast.success('Módulo eliminado')
      return invalidate()
    },
    onError: notifyError,
  })
}

export function useToggleModuleStatus() {
  const invalidate = useInvalidateModules()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => modulesApi.setStatus(id, isActive),
    onSuccess: (module) => {
      toast.success(module.is_active ? 'Módulo activado' : 'Módulo desactivado')
      return invalidate()
    },
    onError: notifyError,
  })
}

export function useExportModules() {
  return useMutation({
    mutationFn: ({ format, params }: { format: ExportFormat; params: ListParams }) => modulesApi.export(format, params),
    onError: notifyError,
  })
}
