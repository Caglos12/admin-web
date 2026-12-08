import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { PERMISSION_ACTIONS, type PermissionAction } from '@/shared/domain/permissions'
import { rolePaths } from '../domain/role.types'
import { useDeleteRole, useRole, useRolePermissions, useToggleRoleStatus } from './roles.queries'

export interface ModuleGrant {
  moduleId: number
  name: string
  depth: number
  actions: PermissionAction[]
}

export function useRoleDetail(id: number | undefined) {
  const navigate = useNavigate()
  const query = useRole(id)
  const matrix = useRolePermissions(id)
  const toggleStatus = useToggleRoleStatus()
  const deleteRole = useDeleteRole()
  const [confirmDelete, setConfirmDelete] = useState(false)

  /** Resumen: solo los módulos con al menos un permiso otorgado */
  const grants = useMemo<ModuleGrant[]>(
    () =>
      (matrix.data ?? [])
        .map((row) => ({
          moduleId: row.module_id,
          name: row.name,
          depth: row.depth,
          actions: PERMISSION_ACTIONS.filter((a) => row.actions[a] === true),
        }))
        .filter((g) => g.actions.length > 0),
    [matrix.data],
  )

  return {
    query,
    grants,
    isLoadingGrants: matrix.isLoading,
    toggleStatus: () => query.data && toggleStatus.mutate({ id: query.data.id, isActive: !query.data.is_active }),
    isToggling: toggleStatus.isPending,
    confirmDelete,
    setConfirmDelete,
    remove: () =>
      query.data &&
      deleteRole.mutate(query.data.id, {
        onSuccess: () => navigate(rolePaths.list, { replace: true }),
        onSettled: () => setConfirmDelete(false),
      }),
    isDeleting: deleteRole.isPending,
  }
}
