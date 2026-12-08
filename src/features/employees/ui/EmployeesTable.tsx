import { useMemo } from "react";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { useCan } from "@/shared/auth/permissions";
import { DataTable } from "@/shared/components/DataTable";
import { ToneBadge } from "@/shared/components/StatusBadge";
import { useBackState } from "@/shared/hooks/use-back-state";
import { columnHelper } from "@/shared/lib/data-table";
import { initials } from "@/shared/lib/format";
import { accentClass } from "@/shared/lib/tones";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Switch } from "@/shared/ui/switch";
import {
  employeePaths,
  formatPhone,
  type Employee,
} from "../domain/employee.types";

interface EmployeesTableProps {
  employees: Employee[];
  sort?: string;
  onSortChange: (sort: string | undefined) => void;
  isLoading: boolean;
  isFetching: boolean;
  onDelete: (employee: Employee) => void;
  onToggleStatus: (employee: Employee) => void;
}

const col = columnHelper<Employee>();

export function EmployeesTable({
  employees,
  sort,
  onSortChange,
  isLoading,
  isFetching,
  onDelete,
  onToggleStatus,
}: EmployeesTableProps) {
  const can = useCan();
  const state = useBackState();

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("full_name", {
          header: "Empleado",
          cell: ({ row }) => (
            <Link
              to={employeePaths.detail(row.original.id)}
              state={state}
              className="group flex items-center gap-3"
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold",
                  accentClass(row.original.id),
                )}
              >
                {initials(row.original.full_name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium group-hover:text-primary group-hover:underline">
                  {row.original.full_name}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {row.original.institutional_email}
                </span>
              </span>
            </Link>
          ),
        }),
        col.accessor("position", {
          header: "Puesto",
          cell: (info) => <ToneBadge tone="info">{info.getValue()}</ToneBadge>,
        }),
        col.accessor("curp", {
          header: "CURP",
          enableSorting: false,
          cell: (info) => <code className="text-xs">{info.getValue()}</code>,
        }),
        col.accessor("phone", {
          header: "Teléfono",
          enableSorting: false,
          cell: (info) => (
            <span className="whitespace-nowrap">
              {formatPhone(info.getValue())}
            </span>
          ),
        }),
        col.accessor("is_active", {
          header: "Estado",
          cell: ({ row }) => (
            <Switch
              checked={row.original.is_active}
              disabled={!can("employees.deactivate")}
              onCheckedChange={() => onToggleStatus(row.original)}
              aria-label={`${row.original.is_active ? "Desactivar" : "Activar"} ${row.original.full_name}`}
              className="data-[state=checked]:bg-success"
            />
          ),
        }),
        col.display({
          id: "actions",
          header: () => <span className="sr-only">Acciones</span>,
          cell: ({ row }) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`Acciones de ${row.original.full_name}`}
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {can("employees.view") && (
                  <DropdownMenuItem asChild>
                    <Link
                      to={employeePaths.detail(row.original.id)}
                      state={state}
                    >
                      <Eye /> Ver detalle
                    </Link>
                  </DropdownMenuItem>
                )}
                {can("employees.update") && (
                  <DropdownMenuItem asChild>
                    <Link
                      to={employeePaths.edit(row.original.id)}
                      state={state}
                    >
                      <Pencil /> Editar
                    </Link>
                  </DropdownMenuItem>
                )}
                {can("employees.delete") && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => onDelete(row.original)}
                    >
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
  );

  return (
    <DataTable
      columns={columns}
      data={employees}
      sort={sort}
      onSortChange={onSortChange}
      isLoading={isLoading}
      isFetching={isFetching}
      getRowId={(e) => String(e.id)}
      empty="No hay empleados con esos filtros"
    />
  );
}
