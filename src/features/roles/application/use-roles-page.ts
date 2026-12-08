import { useState } from 'react'
import type { ExportFormat } from '@/shared/api/types'
import { useListParams } from '@/shared/hooks/use-list-params'
import { ROLE_FILTERS, type Role } from '../domain/role.types'
import { useDeleteRole, useExportRoles, useRoles, useToggleRoleStatus } from './roles.queries'

export function useRolesPage() {
  const list = useListParams({ filters: ROLE_FILTERS, defaultSort: 'display_name' })
  const query = useRoles(list.params)
  const [toDelete, setToDelete] = useState<Role | null>(null)

  const deleteRole = useDeleteRole()
  const toggleStatus = useToggleRoleStatus()
  const exportRoles = useExportRoles()

  return {
    list,
    query,
    toDelete,
    askDelete: setToDelete,
    cancelDelete: () => setToDelete(null),
    confirmDelete: () => toDelete && deleteRole.mutate(toDelete.id, { onSettled: () => setToDelete(null) }),
    isDeleting: deleteRole.isPending,
    toggleStatus: (role: Role) => toggleStatus.mutate({ id: role.id, isActive: !role.is_active }),
    exportList: (format: ExportFormat) => exportRoles.mutate({ format, params: list.params }),
    isExporting: exportRoles.isPending,
  }
}
