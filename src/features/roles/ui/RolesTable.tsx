import { useMemo } from 'react'
import { Eye, KeyRound, Lock, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { DataTable } from '@/shared/components/DataTable'
import { ToneBadge } from '@/shared/components/StatusBadge'
import { useBackState } from '@/shared/hooks/use-back-state'
import { columnHelper } from '@/shared/lib/data-table'
import { Button } from '@/shared/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu'
import { Switch } from '@/shared/ui/switch'
import { rolePaths, type Role } from '../domain/role.types'

interface RolesTableProps {
  roles: Role[]
  sort?: string
  onSortChange: (sort: string | undefined) => void
  isLoading: boolean
  isFetching: boolean
  onDelete: (role: Role) => void
  onToggleStatus: (role: Role) => void
}

const col = columnHelper<Role>()

export function RolesTable({ roles, sort, onSortChange, isLoading, isFetching, onDelete, onToggleStatus }: RolesTableProps) {
  const can = useCan()
  const state = useBackState()

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor('display_name', {
          header: 'Perfil',
          cell: ({ row }) => (
            <Link to={rolePaths.detail(row.original.id)} state={state} className="group block">
              <p className="flex items-center gap-1.5 font-medium group-hover:text-primary group-hover:underline">
                {row.original.display_name}
                {row.original.is_protected && <Lock className="size-3.5 text-warning" aria-label="Protegido" />}
              </p>
              <p className="font-mono text-xs text-muted-foreground">{row.original.name}</p>
            </Link>
          ),
        }),
        col.accessor('description', { header: 'Descripción', enableSorting: false, cell: (info) => info.getValue() ?? '—' }),
        col.accessor('users_count', { header: 'Usuarios', cell: (info) => <ToneBadge tone="info">{info.getValue() ?? 0}</ToneBadge> }),
        col.accessor('is_active', {
          header: 'Estado',
          cell: ({ row }) => (
            <Switch
              checked={row.original.is_active}
              disabled={!can('roles.deactivate') || row.original.is_protected}
              onCheckedChange={() => onToggleStatus(row.original)}
              aria-label={`${row.original.is_active ? 'Desactivar' : 'Activar'} ${row.original.display_name}`}
              className="data-[state=checked]:bg-success"
            />
          ),
        }),
        col.display({
          id: 'actions',
          header: () => <span className="sr-only">Acciones</span>,
          cell: ({ row }) => {
            const role = row.original
            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-8" aria-label={`Acciones de ${role.display_name}`}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {can('roles.view') && (
                    <DropdownMenuItem asChild>
                      <Link to={rolePaths.detail(role.id)} state={state}>
                        <Eye /> Ver detalle
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {can('roles.update') && !role.is_protected && (
                    <DropdownMenuItem asChild>
                      <Link to={rolePaths.edit(role.id)} state={state}>
                        <Pencil /> Editar
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {can('roles.view') && !role.is_protected && (
                    <DropdownMenuItem asChild>
                      <Link to={rolePaths.permissions(role.id)} state={state}>
                        <KeyRound /> Permisos
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {can('roles.delete') && !role.is_protected && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(role)}>
                        <Trash2 /> Eliminar
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )
          },
        }),
      ]),
    [can, onDelete, onToggleStatus, state],
  )

  return (
    <DataTable
      columns={columns}
      data={roles}
      sort={sort}
      onSortChange={onSortChange}
      isLoading={isLoading}
      isFetching={isFetching}
      getRowId={(r) => String(r.id)}
      empty="No hay perfiles con esos filtros"
    />
  )
}
