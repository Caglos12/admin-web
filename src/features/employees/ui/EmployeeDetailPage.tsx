import {
  BriefcaseBusiness,
  HeartHandshake,
  Mail,
  Pencil,
  Phone,
  Power,
  Trash2,
  UserRound,
} from "lucide-react";
import { Link } from "react-router";
import { useCan } from "@/shared/auth/permissions";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { DetailList } from "@/shared/components/DetailList";
import { EntityStatus } from "@/shared/components/EntityStatus";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatusBadge, ToneBadge } from "@/shared/components/StatusBadge";
import { useEntityId } from "@/shared/hooks/use-entity-id";
import { formatDateTime, initials } from "@/shared/lib/format";
import { accentClass } from "@/shared/lib/tones";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { useEmployeeDetail } from "../application/use-employee-detail";
import { employeePaths, formatPhone } from "../domain/employee.types";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));

export function EmployeeDetailPage() {
  const id = useEntityId();
  const detail = useEmployeeDetail(id);
  const can = useCan();

  return (
    <EntityStatus query={detail.query} backTo={employeePaths.list}>
      {(employee) => (
        <>
          <PageHeader
            backTo={employeePaths.list}
            title={employee.full_name}
            description={employee.position}
            actions={
              <>
                {can("employees.deactivate") && (
                  <Button
                    variant="outline"
                    onClick={detail.toggleStatus}
                    disabled={detail.isToggling}
                  >
                    <Power /> {employee.is_active ? "Desactivar" : "Activar"}
                  </Button>
                )}
                {can("employees.update") && (
                  <Button asChild>
                    <Link to={employeePaths.edit(employee.id)}>
                      <Pencil /> Editar
                    </Link>
                  </Button>
                )}
              </>
            }
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <CardContent className="flex flex-col items-center gap-2 pt-2 text-center">
                <span
                  className={cn(
                    "grid size-20 place-items-center rounded-full text-2xl font-semibold",
                    accentClass(employee.id),
                  )}
                >
                  {initials(employee.full_name)}
                </span>
                <p className="text-lg font-semibold">{employee.full_name}</p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Mail className="size-3.5" /> {employee.institutional_email}
                </p>
                <div className="flex flex-wrap justify-center gap-1">
                  <StatusBadge active={employee.is_active} />
                  <ToneBadge tone="info">{employee.position}</ToneBadge>
                  <ToneBadge tone="muted">{employee.age} años</ToneBadge>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserRound className="size-4 text-primary" /> Datos personales
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DetailList
                  items={[
                    { label: "Nombre(s)", value: employee.first_name },
                    { label: "Apellidos", value: employee.last_name },
                    { label: "CURP", value: <code>{employee.curp}</code> },
                    { label: "RFC", value: <code>{employee.rfc}</code> },
                    {
                      label: "Fecha de nacimiento",
                      value: formatDate(employee.birth_date),
                    },
                    { label: "Edad", value: `${employee.age} años` },
                    { label: "Dirección", value: employee.address, wide: true },
                  ]}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BriefcaseBusiness className="size-4 text-primary" /> Laboral
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DetailList
                  items={[
                    { label: "Puesto", value: employee.position, wide: true },
                    {
                      label: "Correo institucional",
                      value: employee.institutional_email,
                      wide: true,
                    },
                    {
                      label: "Alta en el sistema",
                      value: formatDateTime(employee.created_at),
                      wide: true,
                    },
                  ]}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="size-4 text-primary" /> Contacto
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DetailList
                  items={[
                    {
                      label: "Teléfono",
                      value: (
                        <a
                          href={`tel:${employee.phone}`}
                          className="text-primary hover:underline"
                        >
                          {formatPhone(employee.phone)}
                        </a>
                      ),
                      wide: true,
                    },
                    {
                      label: "Correo personal",
                      value: employee.personal_email ?? "—",
                      wide: true,
                    },
                  ]}
                />
              </CardContent>
            </Card>

            <Card className="border-warning/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HeartHandshake className="size-4 text-warning" /> Contacto de
                  emergencia
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DetailList
                  items={[
                    {
                      label: "Nombre",
                      value: employee.emergency_contact_name,
                      wide: true,
                    },
                    {
                      label: "Teléfono",
                      value: (
                        <a
                          href={`tel:${employee.emergency_contact_phone}`}
                          className="text-primary hover:underline"
                        >
                          {formatPhone(employee.emergency_contact_phone)}
                        </a>
                      ),
                      wide: true,
                    },
                  ]}
                />
              </CardContent>
            </Card>
          </div>

          {can("employees.delete") && (
            <Card className="border-destructive/30">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-destructive">
                    Eliminar empleado
                  </CardTitle>
                  <CardDescription>
                    Baja definitiva. La bitácora conserva los datos que tenía.
                  </CardDescription>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => detail.setConfirmDelete(true)}
                >
                  <Trash2 /> Eliminar
                </Button>
              </CardHeader>
            </Card>
          )}

          <ConfirmDialog
            open={detail.confirmDelete}
            onOpenChange={detail.setConfirmDelete}
            title="Eliminar empleado"
            description={`¿Eliminar a "${employee.full_name}"? Esta acción no se puede deshacer.`}
            confirmLabel="Eliminar"
            destructive
            isPending={detail.isDeleting}
            onConfirm={detail.remove}
          />
        </>
      )}
    </EntityStatus>
  );
}
