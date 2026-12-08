/** Las 7 acciones que la API genera para cada módulo ("{modulo}.{accion}"). */
export const PERMISSION_ACTIONS = ['list', 'view', 'create', 'update', 'delete', 'deactivate', 'export'] as const

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]

export const PERMISSION_ACTION_LABELS: Record<PermissionAction, string> = {
  list: 'Listar',
  view: 'Ver',
  create: 'Crear',
  update: 'Editar',
  delete: 'Eliminar',
  deactivate: 'Desactivar',
  export: 'Exportar',
}

/** Body de PUT /roles/{id}/permissions y PUT /users/{id}/permissions */
export interface ModulePermissionInput {
  module_id: number
  actions: PermissionAction[]
}

/** Fila común de las matrices de permisos (perfil y usuario). */
export interface PermissionMatrixModule {
  module_id: number
  parent_id: number | null
  depth: number
  key: string
  name: string
  is_active: boolean
}

/** Selección editable: id de módulo → acciones marcadas. */
export type PermissionSelection = Record<number, PermissionAction[]>

export function selectionToInput(selection: PermissionSelection): ModulePermissionInput[] {
  return Object.entries(selection)
    .filter(([, actions]) => actions.length > 0)
    .map(([moduleId, actions]) => ({ module_id: Number(moduleId), actions }))
}

/** Marca/desmarca una acción de un módulo. */
export function toggleAction(selection: PermissionSelection, moduleId: number, action: PermissionAction): PermissionSelection {
  const current = selection[moduleId] ?? []
  const next = current.includes(action) ? current.filter((a) => a !== action) : [...current, action]
  return { ...selection, [moduleId]: sortActions(next) }
}

/** Fila completa: si ya tiene todas las disponibles las quita; si no, las marca todas. */
export function toggleRow(selection: PermissionSelection, moduleId: number, available: readonly PermissionAction[]): PermissionSelection {
  const current = selection[moduleId] ?? []
  const allChecked = available.every((a) => current.includes(a))
  return { ...selection, [moduleId]: allChecked ? [] : sortActions([...available]) }
}

/** Columna completa (una acción en todos los módulos que la tienen). */
export function toggleColumn(
  selection: PermissionSelection,
  rows: ReadonlyArray<{ module_id: number; available: readonly PermissionAction[] }>,
  action: PermissionAction,
): PermissionSelection {
  const targets = rows.filter((r) => r.available.includes(action))
  const allChecked = targets.every((r) => (selection[r.module_id] ?? []).includes(action))
  const next = { ...selection }

  for (const row of targets) {
    const current = next[row.module_id] ?? []
    next[row.module_id] = allChecked
      ? current.filter((a) => a !== action)
      : sortActions(current.includes(action) ? current : [...current, action])
  }
  return next
}

function sortActions(actions: PermissionAction[]): PermissionAction[] {
  return PERMISSION_ACTIONS.filter((a) => actions.includes(a))
}
