import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/shared/api/api-error";
import type { ExportFormat, ListParams } from "@/shared/api/types";
import { employeesApi } from "../data/employees.api";
import type { EmployeePayload } from "../domain/employee.types";

export const employeesKeys = {
  all: ["employees"] as const,
  list: (params: ListParams) => [...employeesKeys.all, "list", params] as const,
  detail: (id: number) => [...employeesKeys.all, "detail", id] as const,
};

/** Errores de acciones sin formulario: se muestra el mensaje tal cual lo manda el backend. */
const notifyError = (error: unknown) =>
  toast.error(ApiError.from(error).message);

export function useEmployees(params: ListParams) {
  return useQuery({
    queryKey: employeesKeys.list(params),
    queryFn: () => employeesApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useEmployee(id: number | undefined) {
  return useQuery({
    queryKey: employeesKeys.detail(id ?? 0),
    queryFn: () => employeesApi.get(id as number),
    enabled: id !== undefined,
  });
}

export function useSaveEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: EmployeePayload }) =>
      id ? employeesApi.update(id, payload) : employeesApi.create(payload),
    onSuccess: (_employee, { id }) => {
      toast.success(id ? "Empleado actualizado" : "Empleado registrado");
      return queryClient.invalidateQueries({ queryKey: employeesKeys.all });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: employeesApi.remove,
    onSuccess: () => {
      toast.success("Empleado eliminado");
      return queryClient.invalidateQueries({ queryKey: employeesKeys.all });
    },
    onError: notifyError,
  });
}

export function useToggleEmployeeStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      employeesApi.setStatus(id, isActive),
    onSuccess: (employee) => {
      toast.success(
        employee.is_active ? "Empleado activado" : "Empleado desactivado",
      );
      return queryClient.invalidateQueries({ queryKey: employeesKeys.all });
    },
    onError: notifyError,
  });
}

export function useExportEmployees() {
  return useMutation({
    mutationFn: ({
      format,
      params,
    }: {
      format: ExportFormat;
      params: ListParams;
    }) => employeesApi.export(format, params),
    onError: notifyError,
  });
}
