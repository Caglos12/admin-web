import { useMemo, useState } from 'react'
import type { PermissionMatrixRow } from '@/shared/components/PermissionMatrix'
import { PERMISSION_ACTIONS, selectionToInput, type PermissionAction, type PermissionSelection } from '@/shared/domain/permissions'
import type { RolePermissionRow } from '../domain/role.types'
import { useRolePermissions, useSaveRolePermissions } from './roles.queries'

export function toMatrix(rows: RolePermissionRow[]) {
  const selection: PermissionSelection = {}
  const matrixRows: PermissionMatrixRow[] = rows.map((row) => {
    const available = PERMISSION_ACTIONS.filter((a) => row.actions[a] !== null && row.actions[a] !== undefined)
    selection[row.module_id] = available.filter((a) => row.actions[a] === true) as PermissionAction[]
    return { ...row, available }
  })
  return { rows: matrixRows, selection }
}

export function useRolePermissionsEditor(roleId: number | undefined) {
  const query = useRolePermissions(roleId)
  const save = useSaveRolePermissions(roleId ?? 0)
  const matrix = useMemo(() => toMatrix(query.data ?? []), [query.data])
  // Borrador local: null = sin cambios (se muestra lo que vino del servidor)
  const [draft, setDraft] = useState<PermissionSelection | null>(null)
  const selection = draft ?? matrix.selection

  return {
    query,
    rows: matrix.rows,
    selection,
    setSelection: setDraft,
    isDirty: draft !== null && JSON.stringify(draft) !== JSON.stringify(matrix.selection),
    save: (onDone: () => void) =>
      save.mutate(selectionToInput(selection), {
        onSuccess: () => {
          setDraft(null)
          onDone()
        },
      }),
    isSaving: save.isPending,
  }
}
