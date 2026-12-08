import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { Can } from '@/shared/auth/Can'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DataTablePagination } from '@/shared/components/DataTablePagination'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { PageHeader } from '@/shared/components/PageHeader'
import { QueryError } from '@/shared/components/QueryError'
import { useBackState } from '@/shared/hooks/use-back-state'
import { Button } from '@/shared/ui/button'
import { useRoleOptions } from '../application/users.queries'
import { useUsersPage } from '../application/use-users-page'
import { userPaths } from '../domain/user.types'
import { UsersTable } from './UsersTable'
import { UsersToolbar } from './UsersToolbar'

export function UsersPage() {
  const page = useUsersPage()
  const roles = useRoleOptions()
  const state = useBackState()
  const { params } = page.list

  return (
    <>
      <PageHeader
        title="Usuarios"
        description="Administra las cuentas, su perfil y sus permisos."
        actions={
          <>
            <Can permission="users.export">
              <ExportMenu onExport={page.exportList} isPending={page.isExporting} />
            </Can>
            <Can permission="users.create">
              <Button asChild data-tour="create">
                <Link to={userPaths.create} state={state}>
                  <Plus /> Nuevo usuario
                </Link>
              </Button>
            </Can>
          </>
        }
      />

      <UsersToolbar filters={params.filters} onFilterChange={page.list.setFilter} roles={roles.data ?? []} />

      {page.query.isError ? (
        <QueryError error={page.query.error} onRetry={() => page.query.refetch()} />
      ) : (
        <div>
          <UsersTable
            users={page.query.data?.data ?? []}
            sort={params.sort}
            onSortChange={page.list.setSort}
            isLoading={page.query.isLoading}
            isFetching={page.query.isFetching}
            onDelete={page.askDelete}
            onToggleStatus={page.toggleStatus}
          />
          <DataTablePagination meta={page.query.data?.meta} onPageChange={page.list.setPage} onPerPageChange={page.list.setPerPage} />
        </div>
      )}

      <ConfirmDialog
        open={page.toDelete !== null}
        onOpenChange={(open) => !open && page.cancelDelete()}
        title="Eliminar usuario"
        description={
          <>
            ¿Eliminar a <strong>{page.toDelete?.name}</strong>? Se cerrarán todas sus sesiones.
          </>
        }
        confirmLabel="Eliminar"
        destructive
        isPending={page.isDeleting}
        onConfirm={page.confirmDelete}
      />
    </>
  )
}
