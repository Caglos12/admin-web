import { Plus } from "lucide-react";
import { Link } from "react-router";
import { Can } from "@/shared/auth/Can";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { DataTablePagination } from "@/shared/components/DataTablePagination";
import { ExportMenu } from "@/shared/components/ExportMenu";
import { PageHeader } from "@/shared/components/PageHeader";
import { QueryError } from "@/shared/components/QueryError";
import { SearchInput } from "@/shared/components/SearchInput";
import { useBackState } from "@/shared/hooks/use-back-state";
import { Button } from "@/shared/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { useEmployeesPage } from "../application/use-employees-page";
import { employeePaths } from "../domain/employee.types";
import { EmployeesTable } from "./EmployeesTable";

export function EmployeesPage() {
  const page = useEmployeesPage();
  const state = useBackState();
  const { params } = page.list;

  return (
    <>
      <PageHeader
        title="Empleados"
        description="Expediente básico del personal: datos personales, laborales y de contacto."
        actions={
          <>
            <Can permission="employees.export">
              <ExportMenu
                onExport={page.exportList}
                isPending={page.isExporting}
              />
            </Can>
            <Can permission="employees.create">
              <Button asChild data-tour="create">
                <Link to={employeePaths.create} state={state}>
                  <Plus /> Nuevo empleado
                </Link>
              </Button>
            </Can>
          </>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row" data-tour="filters">
        <SearchInput
          value={params.filters.search}
          onChange={(v) => page.list.setFilter("search", v)}
          placeholder="Buscar por nombre, CURP, RFC o correo"
        />
        <SearchInput
          value={params.filters.position}
          onChange={(v) => page.list.setFilter("position", v)}
          placeholder="Filtrar por puesto"
        />
        <Select
          value={params.filters.is_active ?? "all"}
          onValueChange={(v) =>
            page.list.setFilter("is_active", v === "all" ? undefined : v)
          }
        >
          <SelectTrigger
            className="w-full sm:w-44"
            aria-label="Filtrar por estado"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="1">Activos</SelectItem>
            <SelectItem value="0">Inactivos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {page.query.isError ? (
        <QueryError
          error={page.query.error}
          onRetry={() => page.query.refetch()}
        />
      ) : (
        <div>
          <EmployeesTable
            employees={page.query.data?.data ?? []}
            sort={params.sort}
            onSortChange={page.list.setSort}
            isLoading={page.query.isLoading}
            isFetching={page.query.isFetching}
            onDelete={page.askDelete}
            onToggleStatus={page.toggleStatus}
          />
          <DataTablePagination
            meta={page.query.data?.meta}
            onPageChange={page.list.setPage}
            onPerPageChange={page.list.setPerPage}
          />
        </div>
      )}

      <ConfirmDialog
        open={page.toDelete !== null}
        onOpenChange={(open) => !open && page.cancelDelete()}
        title="Eliminar empleado"
        description={`¿Eliminar a "${page.toDelete?.full_name ?? ""}"? Esta acción no se puede deshacer (queda registro en la bitácora).`}
        confirmLabel="Eliminar"
        destructive
        isPending={page.isDeleting}
        onConfirm={page.confirmDelete}
      />
    </>
  );
}
