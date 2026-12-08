import { useMemo } from 'react'
import {
  PERMISSION_ACTION_LABELS,
  PERMISSION_ACTIONS,
  toggleAction,
  toggleColumn,
  toggleRow,
  type PermissionAction,
  type PermissionMatrixModule,
  type PermissionSelection,
} from '@/shared/domain/permissions'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'

export interface PermissionMatrixRow extends PermissionMatrixModule {
  /** Acciones que existen para el módulo */
  available: PermissionAction[]
  /** Acciones que otorga el perfil (solo en la matriz de usuario) */
  inherited?: PermissionAction[]
}

interface PermissionMatrixProps {
  rows: PermissionMatrixRow[]
  value: PermissionSelection
  onChange: (next: PermissionSelection) => void
  readOnly?: boolean
  /** Muestra la diferencia contra el perfil (otorgado / retirado) */
  showInheritance?: boolean
}

/** Matriz módulo × acción para perfiles y usuarios. Solo UI: el estado vive en el padre. */
export function PermissionMatrix({ rows, value, onChange, readOnly = false, showInheritance = false }: PermissionMatrixProps) {
  const columnRows = useMemo(() => rows.map((r) => ({ module_id: r.module_id, available: r.available })), [rows])

  return (
    <div className="overflow-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="sticky top-0 z-10 bg-muted">
          <tr>
            <th className="px-3 py-2 text-left font-medium">Módulo</th>
            {PERMISSION_ACTIONS.map((action) => (
              <th key={action} className="px-2 py-2 text-center font-medium">
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => onChange(toggleColumn(value, columnRows, action))}
                  className="rounded px-1.5 py-0.5 hover:bg-accent disabled:hover:bg-transparent"
                  title={`Marcar/desmarcar "${PERMISSION_ACTION_LABELS[action]}" en todos`}
                >
                  {PERMISSION_ACTION_LABELS[action]}
                </button>
              </th>
            ))}
            <th className="px-2 py-2 text-center font-medium">Todo</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const checked = value[row.module_id] ?? []
            const allChecked = row.available.length > 0 && row.available.every((a) => checked.includes(a))
            const someChecked = !allChecked && row.available.some((a) => checked.includes(a))

            return (
              <tr key={row.module_id} className={cn('border-t', !row.is_active && 'opacity-60')}>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2" style={{ paddingLeft: row.depth * 18 }}>
                    <span className={cn(row.depth === 0 && 'font-medium')}>{row.name}</span>
                    {!row.is_active && <Badge variant="outline">Inactivo</Badge>}
                  </div>
                </td>
                {PERMISSION_ACTIONS.map((action) => {
                  const available = row.available.includes(action)
                  const isChecked = checked.includes(action)
                  const inherited = row.inherited?.includes(action) ?? false
                  const granted = showInheritance && isChecked && !inherited
                  const revoked = showInheritance && !isChecked && inherited

                  return (
                    <td key={action} className="px-2 py-2 text-center">
                      {available && (
                        <Checkbox
                          checked={isChecked}
                          disabled={readOnly}
                          onCheckedChange={() => onChange(toggleAction(value, row.module_id, action))}
                          aria-label={`${row.name}: ${PERMISSION_ACTION_LABELS[action]}`}
                          className={cn(granted && 'ring-2 ring-success/60', revoked && 'ring-2 ring-destructive/60')}
                        />
                      )}
                    </td>
                  )
                })}
                <td className="px-2 py-2 text-center">
                  <Checkbox
                    checked={allChecked ? true : someChecked ? 'indeterminate' : false}
                    disabled={readOnly || row.available.length === 0}
                    onCheckedChange={() => onChange(toggleRow(value, row.module_id, row.available))}
                    aria-label={`${row.name}: todos los permisos`}
                  />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {showInheritance && (
        <div className="flex flex-wrap gap-4 border-t px-3 py-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm ring-2 ring-success/60" /> Otorgado solo a este usuario
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm ring-2 ring-destructive/60" /> Retirado (el perfil sí lo tiene)
          </span>
        </div>
      )}
    </div>
  )
}
