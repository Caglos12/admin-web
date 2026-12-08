import { downloadFile } from "@/shared/api/download";
import { http } from "@/shared/api/http";
import { toQueryParams } from "@/shared/api/query-params";
import type {
  ApiResponse,
  ExportFormat,
  ListParams,
  Paginated,
} from "@/shared/api/types";
import type { Employee, EmployeePayload } from "../domain/employee.types";

export const employeesApi = {
  async list(params: ListParams): Promise<Paginated<Employee>> {
    const { data } = await http.get<Paginated<Employee>>("/employees", {
      params: toQueryParams(params),
    });
    return data;
  },

  async get(id: number): Promise<Employee> {
    const { data } = await http.get<ApiResponse<Employee>>(`/employees/${id}`);
    return data.data;
  },

  async create(payload: EmployeePayload): Promise<Employee> {
    const { data } = await http.post<ApiResponse<Employee>>(
      "/employees",
      payload,
    );
    return data.data;
  },

  async update(id: number, payload: EmployeePayload): Promise<Employee> {
    const { data } = await http.put<ApiResponse<Employee>>(
      `/employees/${id}`,
      payload,
    );
    return data.data;
  },

  async remove(id: number): Promise<void> {
    await http.delete(`/employees/${id}`);
  },

  async setStatus(id: number, isActive: boolean): Promise<Employee> {
    const { data } = await http.patch<ApiResponse<Employee>>(
      `/employees/${id}/status`,
      { is_active: isActive },
    );
    return data.data;
  },

  export(format: ExportFormat, params: ListParams): Promise<void> {
    return downloadFile(
      "/employees/export",
      {
        ...toQueryParams({ ...params, page: undefined, perPage: undefined }),
        format,
      },
      `empleados.${format}`,
    );
  },
};
