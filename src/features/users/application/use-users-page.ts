import { useState } from 'react'
import type { ExportFormat } from '@/shared/api/types'
import { useListParams } from '@/shared/hooks/use-list-params'
import { USER_FILTERS, type User } from '../domain/user.types'
import { useDeleteUser, useExportUsers, useToggleUserStatus, useUsers } from './users.queries'

/** Controlador del listado: estado en la URL, confirmación de borrado y acciones rápidas. */
export function useUsersPage() {
  const list = useListParams({ filters: USER_FILTERS, defaultSort: '-created_at' })
  const query = useUsers(list.params)
  const [toDelete, setToDelete] = useState<User | null>(null)

  const deleteUser = useDeleteUser()
  const toggleStatus = useToggleUserStatus()
  const exportUsers = useExportUsers()

  return {
    list,
    query,
    toDelete,
    askDelete: setToDelete,
    cancelDelete: () => setToDelete(null),
    confirmDelete: () => toDelete && deleteUser.mutate(toDelete.id, { onSettled: () => setToDelete(null) }),
    isDeleting: deleteUser.isPending,
    toggleStatus: (user: User) => toggleStatus.mutate({ id: user.id, isActive: !user.is_active }),
    exportList: (format: ExportFormat) => exportUsers.mutate({ format, params: list.params }),
    isExporting: exportUsers.isPending,
  }
}
