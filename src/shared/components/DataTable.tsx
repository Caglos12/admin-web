import { useMemo, type ReactNode } from 'react'
import { FlexRender, functionalUpdate, useTable, type RowData } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { dataTableFeatures, fromSortingState, toSortingState, type DataTableColumn } from '@/shared/lib/data-table'
import { cn } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

interface DataTableProps<T extends RowData> {
  columns: DataTableColumn<T>[]
  data: T[]
  /** Orden en formato de la API ("name", "-created_at"). El orden lo hace el servidor. */
  sort?: string
  onSortChange?: (sort: string | undefined) => void
  isLoading?: boolean
  isFetching?: boolean
  empty?: ReactNode
  getRowId?: (row: T) => string
}

const SKELETON_ROWS = 5

export function DataTable<T extends RowData>({ columns, data, sort, onSortChange, isLoading, isFetching, empty, getRowId }: DataTableProps<T>) {
  const sorting = useMemo(() => toSortingState(sort), [sort])

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    manualSorting: true,
    enableMultiSort: false,
    state: { sorting },
    onSortingChange: (updater) => onSortChange?.(fromSortingState(functionalUpdate(updater, sorting))),
  })

  const rows = table.getRowModel().rows
  const columnCount = table.getAllLeafColumns().length

  return (
    <div className={cn('overflow-hidden rounded-lg border transition-opacity', isFetching && !isLoading && 'opacity-60')}>
      <Table>
        <TableHeader className="bg-muted/50">
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const canSort = header.column.getCanSort() && Boolean(onSortChange)
                const direction = header.column.getIsSorted()
                return (
                  <TableHead key={header.id} aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}>
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="-ml-2 inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-accent"
                      >
                        <FlexRender header={header} />
                        {direction === 'asc' ? (
                          <ArrowUp className="size-3.5" />
                        ) : direction === 'desc' ? (
                          <ArrowDown className="size-3.5" />
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-40" />
                        )}
                      </button>
                    ) : (
                      <FlexRender header={header} />
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <TableRow key={`skeleton-${i}`}>
                {Array.from({ length: columnCount }, (__, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-5 w-full max-w-40" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columnCount} className="h-32 text-center text-muted-foreground">
                {empty ?? 'Sin registros'}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
