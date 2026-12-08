import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { Can } from '@/shared/auth/Can'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DataTablePagination } from '@/shared/components/DataTablePagination'
import { ExportMenu } from '@/shared/components/ExportMenu'
import { PageHeader } from '@/shared/components/PageHeader'
import { QueryError } from '@/shared/components/QueryError'
import { SearchInput } from '@/shared/components/SearchInput'
import { useBackState } from '@/shared/hooks/use-back-state'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { useModulesPage } from '../application/use-modules-page'
import { modulePaths } from '../domain/module.types'
import { ModulesTable } from './ModulesTable'
import { ModuleTree } from './ModuleTree'

export function ModulesPage() {
  const page = useModulesPage()
  const { params } = page.list
  const state = useBackState()

  return (
    <>
      <PageHeader
        title="Módulos"
        description="Define el menú del sistema. Cada módulo genera sus 7 permisos."
        actions={
          <>
            <Can permission="modules.export">
              <ExportMenu onExport={page.exportList} isPending={page.isExporting} />
            </Can>
            <Can permission="modules.create">
              <Button asChild data-tour="create">
                <Link to={modulePaths.create} state={state}>
                  <Plus /> Nuevo módulo
                </Link>
              </Button>
            </Can>
          </>
        }
      />

      <Tabs defaultValue="tree">
        <TabsList>
          <TabsTrigger value="tree">Árbol</TabsTrigger>
          <TabsTrigger value="list">Lista</TabsTrigger>
        </TabsList>

        <TabsContent value="tree" className="mt-4">
          {page.tree.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : page.tree.isError ? (
            <QueryError error={page.tree.error} onRetry={() => page.tree.refetch()} />
          ) : (
            <ModuleTree nodes={page.tree.data ?? []} onDelete={page.askDelete} />
          )}
        </TabsContent>

        <TabsContent value="list" className="mt-4 flex flex-col gap-4">
          <SearchInput value={params.filters.search} onChange={(v) => page.list.setFilter('search', v)} placeholder="Buscar por nombre o clave" />
          {page.query.isError ? (
            <QueryError error={page.query.error} onRetry={() => page.query.refetch()} />
          ) : (
            <div>
              <ModulesTable
                modules={page.query.data?.data ?? []}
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
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={page.toDelete !== null}
        onOpenChange={(open) => !open && page.cancelDelete()}
        title="Eliminar módulo"
        description={`¿Eliminar "${page.toDelete?.name ?? ''}"? También se eliminan sus permisos y las asignaciones a perfiles y usuarios.`}
        confirmLabel="Eliminar"
        destructive
        isPending={page.isDeleting}
        onConfirm={page.confirmDelete}
      />
    </>
  )
}
