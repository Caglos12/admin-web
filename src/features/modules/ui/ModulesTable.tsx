import { useMemo } from 'react'
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { DataTable } from '@/shared/components/DataTable'
import { useBackState } from '@/shared/hooks/use-back-state'
import { columnHelper } from '@/shared/lib/data-table'
import { resolveIcon } from '@/shared/lib/icons'
import { accentClass } from '@/shared/lib/tones'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu'
import { Switch } from '@/shared/ui/switch'
import type { ModuleRef } from '../application/use-modules-page'
import { modulePaths, type Module } from '../domain/module.types'

interface ModulesTableProps {
  modules: Module[]
  sort?: string
  onSortChange: (sort: string | undefined) => void
  isLoading: boolean
  isFetching: boolean
  onDelete: (module: ModuleRef) => void
  onToggleStatus: (module: ModuleRef) => void
}

const col = columnHelper<Module>()

export function ModulesTable({ modules, sort, onSortChange, isLoading, isFetching, onDelete, onToggleStatus }: ModulesTableProps) {
  const can = useCan()
  const state = useBackState()

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor('name', {
          header: 'Módulo',
          cell: ({ row }) => {
            const Icon = resolveIcon(row.original.icon)
            return (
              <Link to={modulePaths.detail(row.original.id)} state={state} className="group flex items-center gap-2">
                <span className={cn('grid size-8 place-items-center rounded-md', accentClass(row.original.id))}>
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="font-medium group-hover:text-primary group-hover:underline">{row.original.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{row.original.key}</p>
                </div>
              </Link>
            )
          },
        }),
        col.display({ id: 'parent', header: 'Padre', cell: ({ row }) => row.original.parent?.name ?? '—' }),
        col.accessor('route', { header: 'Ruta', enableSorting: false, cell: (info) => <code className="text-xs">{info.getValue() ?? '—'}</code> }),
        col.accessor('order', { header: 'Orden' }),
        col.accessor('is_active', {
          header: 'Estado',
          cell: ({ row }) => (
            <Switch
              checked={row.original.is_active}
              disabled={!can('modules.deactivate')}
              onCheckedChange={() => onToggleStatus(row.original)}
              aria-label={`${row.original.is_active ? 'Desactivar' : 'Activar'} ${row.original.name}`}
              className="data-[state=checked]:bg-success"
            />
          ),
        }),
        col.display({
          id: 'actions',
          header: () => <span className="sr-only">Acciones</span>,
          cell: ({ row }) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8" aria-label={`Acciones de ${row.original.name}`}>
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {can('modules.view') && (
                  <DropdownMenuItem asChild>
                    <Link to={modulePaths.detail(row.original.id)} state={state}>
                      <Eye /> Ver detalle
                    </Link>
                  </DropdownMenuItem>
                )}
                {can('modules.update') && (
                  <DropdownMenuItem asChild>
                    <Link to={modulePaths.edit(row.original.id)} state={state}>
                      <Pencil /> Editar
                    </Link>
                  </DropdownMenuItem>
                )}
                {can('modules.delete') && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onSelect={() => onDelete(row.original)}>
                      <Trash2 /> Eliminar
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ),
        }),
      ]),
    [can, onDelete, onToggleStatus, state],
  )

  return (
    <DataTable
      columns={columns}
      data={modules}
      sort={sort}
      onSortChange={onSortChange}
      isLoading={isLoading}
      isFetching={isFetching}
      getRowId={(m) => String(m.id)}
      empty="No hay módulos con esos filtros"
    />
  )
}
