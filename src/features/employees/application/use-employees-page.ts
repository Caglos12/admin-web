import { useState } from "react";
import type { ExportFormat } from "@/shared/api/types";
import { useListParams } from "@/shared/hooks/use-list-params";
import { EMPLOYEE_FILTERS, type Employee } from "../domain/employee.types";
import {
  useDeleteEmployee,
  useEmployees,
  useExportEmployees,
  useToggleEmployeeStatus,
} from "./employees.queries";

/** Controlador del listado: estado en la URL, confirmación de borrado y acciones rápidas. */
export function useEmployeesPage() {
  const list = useListParams({
    filters: EMPLOYEE_FILTERS,
    defaultSort: "full_name",
  });
  const query = useEmployees(list.params);
  const [toDelete, setToDelete] = useState<Employee | null>(null);

  const deleteEmployee = useDeleteEmployee();
  const toggleStatus = useToggleEmployeeStatus();
  const exportEmployees = useExportEmployees();

  return {
    list,
    query,
    toDelete,
    askDelete: setToDelete,
    cancelDelete: () => setToDelete(null),
    confirmDelete: () =>
      toDelete &&
      deleteEmployee.mutate(toDelete.id, {
        onSettled: () => setToDelete(null),
      }),
    isDeleting: deleteEmployee.isPending,
    toggleStatus: (employee: Employee) =>
      toggleStatus.mutate({ id: employee.id, isActive: !employee.is_active }),
    exportList: (format: ExportFormat) =>
      exportEmployees.mutate({ format, params: list.params }),
    isExporting: exportEmployees.isPending,
  };
}
