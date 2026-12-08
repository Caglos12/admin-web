import { useState } from "react";
import { useNavigate } from "react-router";
import { employeePaths } from "../domain/employee.types";
import {
  useDeleteEmployee,
  useEmployee,
  useToggleEmployeeStatus,
} from "./employees.queries";

export function useEmployeeDetail(id: number | undefined) {
  const navigate = useNavigate();
  const query = useEmployee(id);
  const toggleStatus = useToggleEmployeeStatus();
  const deleteEmployee = useDeleteEmployee();
  const [confirmDelete, setConfirmDelete] = useState(false);

  return {
    query,
    toggleStatus: () =>
      query.data &&
      toggleStatus.mutate({
        id: query.data.id,
        isActive: !query.data.is_active,
      }),
    isToggling: toggleStatus.isPending,
    confirmDelete,
    setConfirmDelete,
    remove: () =>
      query.data &&
      deleteEmployee.mutate(query.data.id, {
        onSuccess: () => navigate(employeePaths.list, { replace: true }),
        onSettled: () => setConfirmDelete(false),
      }),
    isDeleting: deleteEmployee.isPending,
  };
}
