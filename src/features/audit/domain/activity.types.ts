export interface Activity {
  id: number;
  log_name: string | null;
  event: string | null;
  description: string;
  subject_type: string | null;
  subject_id: number | null;
  causer?: { id: number; name: string } | null;
  properties: Record<string, unknown> | unknown[];
  created_at: string | null;
}

export const ACTIVITY_FILTERS = [
  "log_name",
  "event",
  "subject_type",
  "subject_id",
  "causer_id",
] as const;

export const LOG_NAMES: Record<string, string> = {
  auth: "Sesiones",
  users: "Usuarios",
  roles: "Perfiles",
  modules: "Módulos",
  permissions: "Permisos",
  employees: "Empleados",
};

export const EVENT_LABELS: Record<string, string> = {
  created: "Creación",
  updated: "Actualización",
  deleted: "Eliminación",
  login: "Inicio de sesión",
  logout: "Cierre de sesión",
  logout_all: "Cierre de todas las sesiones",
  user_permissions_synced: "Permisos de usuario",
  user_permissions_reset: "Permisos restablecidos",
  role_permissions_synced: "Permisos de perfil",
};

export const auditPaths = {
  list: "/auditoria",
  detail: (id: number) => `/auditoria/${id}`,
};

/** Color por tipo de evento: verde = alta, azul = cambio, rojo = baja, morado = sesión. */
export function eventTone(
  event: string | null,
): "success" | "info" | "destructive" | "primary" | "warning" | "muted" {
  if (!event) return "muted";
  if (event === "created") return "success";
  if (event === "updated") return "info";
  if (event === "deleted") return "destructive";
  if (event.startsWith("login") || event.startsWith("logout")) return "primary";
  if (event.includes("permissions")) return "warning";
  return "muted";
}

export interface AttributeChange {
  field: string;
  before: unknown;
  after: unknown;
  changed: boolean;
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

/**
 * Separa las propiedades de activitylog en:
 *  - `changes`: comparación campo a campo de `old` vs `attributes`
 *  - `extra`: cualquier otro dato registrado (ip, permisos, etc.)
 */
export function splitProperties(properties: Activity["properties"]): {
  changes: AttributeChange[];
  extra: Record<string, unknown>;
} {
  const { old, attributes, ...extra } = asRecord(properties);
  const before = asRecord(old);
  const after = asRecord(attributes);
  const fields = [...new Set([...Object.keys(after), ...Object.keys(before)])];

  const changes = fields.map((field) => ({
    field,
    before: before[field],
    after: after[field],
    changed: JSON.stringify(before[field]) !== JSON.stringify(after[field]),
  }));

  return { changes, extra };
}

export function formatValue(value: unknown): string {
  if (value === undefined) return "—";
  if (value === null) return "vacío";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

const SUBJECTS: Record<string, string> = {
  user: "usuario",
  role: "perfil",
  module: "módulo",
  employee: "empleado",
};

/** activitylog guarda "created/updated/deleted" como descripción de los eventos de modelo: se traduce. */
export function activityTitle(
  activity: Pick<Activity, "description" | "event" | "subject_type">,
): string {
  if (activity.description !== activity.event) return activity.description;
  const label = EVENT_LABELS[activity.event ?? ""] ?? activity.description;
  const subject = SUBJECTS[activity.subject_type ?? ""];
  return subject ? `${label} de ${subject}` : label;
}
