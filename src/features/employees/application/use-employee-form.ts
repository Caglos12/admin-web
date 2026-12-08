import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { ApiError } from "@/shared/api/api-error";
import { applyServerErrors } from "@/shared/api/form-errors";
import { curpBirthDate } from "../domain/mexican-ids";
import {
  EMPLOYEE_FORM_FIELDS,
  employeePaths,
  employeeSchema,
  toFormValues,
  type Employee,
  type EmployeeFormInput,
  type EmployeePayload,
} from "../domain/employee.types";
import { useSaveEmployee } from "./employees.queries";

/**
 * Alta/edición. Valida en el cliente (zod, incluida la CURP) y, si el backend
 * responde 422, coloca cada mensaje en su campo; otros errores se muestran tal cual.
 */
export function useEmployeeForm(employee: Employee | undefined) {
  const mode = employee ? "edit" : "create";
  const navigate = useNavigate();
  const save = useSaveEmployee();
  const [serverError, setServerError] = useState<ApiError | null>(null);

  // <entrada del formulario, contexto, salida ya transformada (mayúsculas, solo dígitos…)>
  const form = useForm<EmployeeFormInput, unknown, EmployeePayload>({
    resolver: zodResolver(employeeSchema),
    mode: "onTouched",
    defaultValues: toFormValues(employee),
  });

  useEffect(() => form.reset(toFormValues(employee)), [employee, form]);

  /** Al capturar una CURP válida se propone su fecha de nacimiento (si aún está vacía). */
  const onCurpChange = (value: string) => {
    const date = curpBirthDate(value);
    if (date && !form.getValues("birth_date")) {
      form.setValue("birth_date", date, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const onSubmit = form.handleSubmit((payload) => {
    setServerError(null);
    save.mutate(
      { id: employee?.id, payload },
      {
        onSuccess: (saved) =>
          navigate(employeePaths.detail(saved.id), { replace: true }),
        onError: (error) => {
          const apiError = ApiError.from(error);
          applyServerErrors(apiError, form.setError, EMPLOYEE_FORM_FIELDS);
          setServerError(apiError);
        },
      },
    );
  });

  return {
    form,
    mode,
    serverError,
    onSubmit,
    onCurpChange,
    isPending: save.isPending,
  };
}
