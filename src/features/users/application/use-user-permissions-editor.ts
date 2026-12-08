import { useMemo, useState } from 'react'
import type { PermissionMatrixRow } from '@/shared/components/PermissionMatrix'
import { PERMISSION_ACTIONS, selectionToInput, type PermissionAction, type PermissionSelection } from '@/shared/domain/permissions'
import type { UserPermissionRow } from '../domain/user.types'
import { useResetUserPermissions, useSaveUserPermissions, useUserPermissions } from './users.queries'

/** API → filas para <PermissionMatrix> + selección inicial (permisos efectivos). */
export function toMatrix(rows: UserPermissionRow[]) {
  const selection: PermissionSelection = {}
  const matrixRows: PermissionMatrixRow[] = rows.map((row) => {
    const available: PermissionAction[] = []
    const inherited: PermissionAction[] = []
    const allowed: PermissionAction[] = []

    for (const action of PERMISSION_ACTIONS) {
      const cell = row.actions[action]
      if (!cell) continue
      available.push(action)
      if (cell.inherited) inherited.push(action)
      if (cell.allowed) allowed.push(action)
    }

    selection[row.module_id] = allowed
    return { ...row, available, inherited }
  })

  return { rows: matrixRows, selection }
}

export function useUserPermissionsEditor(userId: number | undefined) {
  const query = useUserPermissions(userId)
  const save = useSaveUserPermissions(userId ?? 0)
  const reset = useResetUserPermissions(userId ?? 0)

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
    reset: () => reset.mutate(undefined, { onSuccess: () => setDraft(null) }),
    isResetting: reset.isPending,
  }
}
