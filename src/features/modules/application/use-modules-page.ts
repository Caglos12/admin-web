import { useState } from 'react'
import type { ExportFormat } from '@/shared/api/types'
import { useListParams } from '@/shared/hooks/use-list-params'
import { MODULE_FILTERS } from '../domain/module.types'
import { useDeleteModule, useExportModules, useModules, useModuleTree, useToggleModuleStatus } from './modules.queries'

/** Datos mínimos que usan las acciones (sirve tanto para filas de la tabla como nodos del árbol). */
export interface ModuleRef {
  id: number
  name: string
  is_active: boolean
}

export function useModulesPage() {
  const list = useListParams({ filters: MODULE_FILTERS, defaultSort: 'order' })
  const query = useModules(list.params)
  const tree = useModuleTree()
  const [toDelete, setToDelete] = useState<ModuleRef | null>(null)

  const deleteModule = useDeleteModule()
  const toggleStatus = useToggleModuleStatus()
  const exportModules = useExportModules()

  return {
    list,
    query,
    tree,
    toDelete,
    askDelete: (module: ModuleRef) => setToDelete(module),
    cancelDelete: () => setToDelete(null),
    confirmDelete: () => toDelete && deleteModule.mutate(toDelete.id, { onSettled: () => setToDelete(null) }),
    isDeleting: deleteModule.isPending,
    toggleStatus: (module: ModuleRef) => toggleStatus.mutate({ id: module.id, isActive: !module.is_active }),
    exportList: (format: ExportFormat) => exportModules.mutate({ format, params: list.params }),
    isExporting: exportModules.isPending,
  }
}
