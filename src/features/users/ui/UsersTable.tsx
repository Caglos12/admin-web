import { useMemo } from 'react'
import { Eye, KeyRound, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { useSessionStore } from '@/shared/auth/session.store'
import { DataTable } from '@/shared/components/DataTable'
import { ToneBadge } from '@/shared/components/StatusBadge'
import { useBackState } from '@/shared/hooks/use-back-state'
import { columnHelper } from '@/shared/lib/data-table'
import { formatDateTime, initials } from '@/shared/lib/format'
import { accentClass } from '@/shared/lib/tones'
import { cn } from '@/shared/lib/utils'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu'
import { Switch } from '@/shared/ui/switch'
import { userPaths, type User } from '../domain/user.types'

interface UsersTableProps {
  users: User[]
  sort?: string
  onSortChange: (sort: string | undefined) => void
  isLoading: boolean
  isFetching: boolean
  onDelete: (user: User) => void
  onToggleStatus: (user: User) => void
}

const col = columnHelper<User>()

export function UsersTable({ users, sort, onSortChange, isLoading, isFetching, onDelete, onToggleStatus }: UsersTableProps) {
  const can = useCan()
  const currentUserId = useSessionStore((s) => s.user?.id)
  const state = useBackState()

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor('name', {
          header: 'Nombre',
          cell: ({ row }) => (
            <Link to={userPaths.detail(row.original.id)} state={state} className="group flex items-center gap-3">
              <Avatar className="size-8">
                <AvatarFallback className={cn('text-xs font-semibold', accentClass(row.original.id))}>{initials(row.original.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium group-hover:text-primary group-hover:underline">{row.original.name}</p>
                <p className="text-xs text-muted-foreground">{row.original.email}</p>
              </div>
            </Link>
          ),
        }),
        col.display({
          id: 'role',
          header: 'Perfil',
          cell: ({ row }) => (row.original.role ? <ToneBadge>{row.original.role.display_name}</ToneBadge> : '—'),
        }),
        col.accessor('is_active', {
          header: 'Estado',
          cell: ({ row }) => (
            <Switch
              checked={row.original.is_active}
              disabled={!can('users.deactivate') || row.original.id === currentUserId}
              onCheckedChange={() => onToggleStatus(row.original)}
              aria-label={`${row.original.is_active ? 'Desactivar' : 'Activar'} a ${row.original.name}`}
              className="data-[state=checked]:bg-success"
            />
          ),
        }),
        col.accessor('last_login_at', { header: 'Último acceso', cell: (info) => formatDateTime(info.getValue()) }),
        col.accessor('created_at', { header: 'Alta', cell: (info) => formatDateTime(info.getValue()) }),
        col.display({
          id: 'actions',
          header: () => <span className="sr-only">Acciones</span>,
          cell: ({ row }) => {
            const user = row.original
            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-8" aria-label={`Acciones de ${user.name}`}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {can('users.view') && (
                    <DropdownMenuItem asChild>
                      <Link to={userPaths.detail(user.id)} state={state}>
                        <Eye /> Ver detalle
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {can('users.update') && (
                    <DropdownMenuItem asChild>
                      <Link to={userPaths.edit(user.id)} state={state}>
                        <Pencil /> Editar
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {can('users.view') && (
                    <DropdownMenuItem asChild>
                      <Link to={userPaths.permissions(user.id)} state={state}>
                        <KeyRound /> Permisos
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {can('users.delete') && user.id !== currentUserId && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(user)}>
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
    [can, currentUserId, onDelete, onToggleStatus, state],
  )

  return (
    <DataTable
      columns={columns}
      data={users}
      sort={sort}
      onSortChange={onSortChange}
      isLoading={isLoading}
      isFetching={isFetching}
      getRowId={(u) => String(u.id)}
      empty="No hay usuarios con esos filtros"
    />
  )
}
