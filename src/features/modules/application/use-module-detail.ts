import { useState } from 'react'
import { useNavigate } from 'react-router'
import { modulePaths } from '../domain/module.types'
import { useDeleteModule, useModule, useToggleModuleStatus } from './modules.queries'

export function useModuleDetail(id: number | undefined) {
  const navigate = useNavigate()
  const query = useModule(id)
  const toggleStatus = useToggleModuleStatus()
  const deleteModule = useDeleteModule()
  const [confirmDelete, setConfirmDelete] = useState(false)

  return {
    query,
    toggleStatus: () => query.data && toggleStatus.mutate({ id: query.data.id, isActive: !query.data.is_active }),
    isToggling: toggleStatus.isPending,
    confirmDelete,
    setConfirmDelete,
    remove: () =>
      query.data &&
      deleteModule.mutate(query.data.id, {
        onSuccess: () => navigate(modulePaths.list, { replace: true }),
        onSettled: () => setConfirmDelete(false),
      }),
    isDeleting: deleteModule.isPending,
  }
}
