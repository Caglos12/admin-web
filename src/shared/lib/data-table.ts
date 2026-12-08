import { createColumnHelper, rowSortingFeature, tableFeatures, type ColumnDef, type RowData, type SortingState } from '@tanstack/react-table'

/** Features registradas en todas las tablas de la app (TanStack Table v9). */
export const dataTableFeatures = tableFeatures({ rowSortingFeature })
export type DataTableFeatures = typeof dataTableFeatures
export type DataTableColumn<T extends RowData> = ColumnDef<DataTableFeatures, T, unknown>

/** Helper tipado para definir columnas: const col = columnHelper<User>() */
export const columnHelper = <T extends RowData>() => createColumnHelper<DataTableFeatures, T>()

/** "-created_at" ⇄ [{ id: 'created_at', desc: true }] */
export function toSortingState(sort: string | undefined): SortingState {
  if (!sort) return []
  const desc = sort.startsWith('-')
  return [{ id: desc ? sort.slice(1) : sort, desc }]
}

export function fromSortingState(state: SortingState): string | undefined {
  const first = state[0]
  return first ? `${first.desc ? '-' : ''}${first.id}` : undefined
}
