import { EntityStatus } from "@/shared/components/EntityStatus";
import { PageHeader } from "@/shared/components/PageHeader";
import { useEntityId } from "@/shared/hooks/use-entity-id";
import { useEmployee } from "../application/employees.queries";
import { employeePaths } from "../domain/employee.types";
import { EmployeeForm } from "./EmployeeForm";

export function EmployeeFormPage() {
  const id = useEntityId();
  const query = useEmployee(id);

  if (id === undefined) {
    return (
      <>
        <PageHeader
          backTo={employeePaths.list}
          title="Nuevo empleado"
          description="Los campos con * son obligatorios."
        />
        <EmployeeForm />
      </>
    );
  }

  return (
    <EntityStatus query={query} backTo={employeePaths.list}>
      {(employee) => (
        <>
          <PageHeader
            backTo={employeePaths.detail(employee.id)}
            title={`Editar: ${employee.full_name}`}
            description={employee.position}
          />
          <EmployeeForm employee={employee} />
        </>
      )}
    </EntityStatus>
  );
}
