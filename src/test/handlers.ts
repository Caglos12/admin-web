import { http, HttpResponse } from "msw/http";
import {
  db,
  nextId,
  type DbEmployee,
  type DbModule,
  type DbRole,
  type DbUser,
} from "./db";

const API = "*/api/v1";
const ACTIONS = [
  "list",
  "view",
  "create",
  "update",
  "delete",
  "deactivate",
  "export",
] as const;

// ----------------------------------------------------------------- helpers
export const ok = <T>(data: T, message = "OK", status = 200) =>
  HttpResponse.json({ success: true, message, data }, { status });

export const fail = (
  status: number,
  code: string,
  message: string,
  errors: Record<string, string[]> | null = null,
) => HttpResponse.json({ success: false, message, code, errors }, { status });

function paginate<T>(rows: T[], url: URL) {
  const page = Number(url.searchParams.get("page") ?? 1);
  const perPage = Number(url.searchParams.get("per_page") ?? 15);
  const total = rows.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const data = rows.slice((page - 1) * perPage, page * perPage);
  return HttpResponse.json({
    success: true,
    message: "OK",
    data,
    meta: {
      current_page: page,
      last_page: lastPage,
      per_page: perPage,
      total,
      from: total ? (page - 1) * perPage + 1 : null,
      to: total ? (page - 1) * perPage + data.length : null,
    },
  });
}

function sortRows<T extends Record<string, unknown>>(
  rows: T[],
  sort: string | null,
): T[] {
  if (!sort) return rows;
  const desc = sort.startsWith("-");
  const key = desc ? sort.slice(1) : sort;
  return [...rows].sort(
    (a, b) =>
      String(a[key] ?? "").localeCompare(String(b[key] ?? "")) *
      (desc ? -1 : 1),
  );
}

export function tokens(suffix = "1") {
  const inMinutes = (m: number) =>
    new Date(Date.now() + m * 60_000).toISOString();
  return {
    token_type: "Bearer",
    access_token: `access-${suffix}`,
    access_token_expires_at: inMinutes(15),
    refresh_token: `refresh-${suffix}`,
    refresh_token_expires_at: inMinutes(60 * 24 * 7),
  };
}

const userResource = (u: DbUser) => ({
  ...u,
  permissions: [] as string[],
  is_super_admin: u.role?.name === "super-admin",
});

function treeOf(
  modules: DbModule[],
  parentId: number | null = null,
): unknown[] {
  return modules
    .filter((m) => m.parent_id === parentId)
    .sort((a, b) => a.order - b.order)
    .map((m) => ({
      ...m,
      permissions: [...ACTIONS],
      children: treeOf(modules, m.id),
    }));
}

function depthOf(module: DbModule): number {
  const parent = db.modules.find((m) => m.id === module.parent_id);
  return parent ? depthOf(parent) + 1 : 0;
}

const ACTIVITIES = [
  {
    id: 1,
    log_name: "auth",
    event: "login",
    description: "Inicio de sesión",
    subject_type: "user",
    subject_id: 1,
    causer: { id: 1, name: "Super Administrador" },
    properties: { ip: "127.0.0.1" },
    created_at: "2026-11-30T10:00:00Z",
  },
  {
    id: 2,
    log_name: "roles",
    event: "updated",
    description: "Perfil actualizado",
    subject_type: "role",
    subject_id: 3,
    causer: { id: 1, name: "Super Administrador" },
    properties: {
      attributes: { display_name: "Consulta", is_active: true },
      old: { display_name: "Lectura", is_active: true },
    },
    created_at: "2026-11-30T11:00:00Z",
  },
];

// ----------------------------------------------------------------- handlers
export const handlers = [
  // ---------- auth
  http.post(`${API}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    if (!body.email)
      return fail(422, "VALIDATION_ERROR", "Datos inválidos", {
        email: ["El campo correo electrónico es obligatorio."],
      });
    if (body.email !== "admin@admin.com" || body.password !== "Admin123*") {
      return fail(
        401,
        "INVALID_CREDENTIALS",
        "Las credenciales proporcionadas son incorrectas.",
      );
    }
    return ok(
      { ...tokens(), user: userResource(db.users[0] as DbUser) },
      "Sesión iniciada correctamente.",
    );
  }),
  http.post(`${API}/auth/refresh`, () =>
    ok({ ...tokens("2"), user: userResource(db.users[0] as DbUser) }),
  ),
  http.post(`${API}/auth/logout`, () => ok(null, "Sesión cerrada.")),
  http.post(`${API}/auth/logout-all`, () =>
    ok(null, "Todas las sesiones fueron cerradas."),
  ),
  http.get(`${API}/auth/me`, () => ok(userResource(db.users[0] as DbUser))),
  http.get(`${API}/auth/menu`, () =>
    ok(treeOf(db.modules.filter((m) => m.is_active))),
  ),

  // ---------- users
  http.get(
    `${API}/users/export`,
    () =>
      new HttpResponse(new Blob(["xlsx"]), {
        headers: {
          "Content-Disposition":
            'attachment; filename="usuarios_20261130.xlsx"',
        },
      }),
  ),
  http.get(`${API}/users`, ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("filter[search]")?.toLowerCase();
    const active = url.searchParams.get("filter[is_active]");
    let rows = db.users.filter(
      (u) => !search || `${u.name} ${u.email}`.toLowerCase().includes(search),
    );
    if (active !== null)
      rows = rows.filter((u) => u.is_active === (active === "1"));
    return paginate(
      sortRows(
        rows as unknown as Record<string, unknown>[],
        url.searchParams.get("sort"),
      ),
      url,
    );
  }),
  http.get(`${API}/users/:id`, ({ params }) => {
    const user = db.users.find((u) => u.id === Number(params.id));
    return user
      ? ok(userResource(user))
      : fail(404, "NOT_FOUND", "Recurso no encontrado.");
  }),
  http.post(`${API}/users`, async ({ request }) => {
    const body = (await request.json()) as {
      name: string;
      email: string;
      role_id: number;
    };
    if (db.users.some((u) => u.email === body.email)) {
      return fail(422, "VALIDATION_ERROR", "Datos inválidos", {
        email: ["El valor del campo correo electrónico ya está en uso."],
      });
    }
    const role = db.roles.find((r) => r.id === body.role_id) as DbRole;
    const user: DbUser = {
      id: nextId(),
      name: body.name,
      email: body.email,
      is_active: true,
      last_login_at: null,
      role: { id: role.id, name: role.name, display_name: role.display_name },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.users.push(user);
    return ok(userResource(user), "Usuario creado correctamente.", 201);
  }),
  http.put(`${API}/users/:id`, async ({ params, request }) => {
    const user = db.users.find((u) => u.id === Number(params.id));
    if (!user) return fail(404, "NOT_FOUND", "Recurso no encontrado.");
    Object.assign(user, (await request.json()) as Partial<DbUser>);
    return ok(userResource(user), "Usuario actualizado correctamente.");
  }),
  http.delete(`${API}/users/:id`, ({ params }) => {
    db.users = db.users.filter((u) => u.id !== Number(params.id));
    return ok(null, "Usuario eliminado correctamente.");
  }),
  http.patch(`${API}/users/:id/status`, async ({ params, request }) => {
    const user = db.users.find((u) => u.id === Number(params.id)) as DbUser;
    user.is_active = (
      (await request.json()) as { is_active: boolean }
    ).is_active;
    return ok(userResource(user));
  }),
  http.get(`${API}/users/:id/permissions`, () =>
    ok(
      db.modules.map((m) => ({
        module_id: m.id,
        parent_id: m.parent_id,
        depth: depthOf(m),
        key: m.key,
        name: m.name,
        is_active: m.is_active,
        actions: Object.fromEntries(
          ACTIONS.map((a) => {
            const inherited = (db.rolePermissions[2]?.[m.id] ?? []).includes(a);
            return [a, { allowed: inherited, inherited, override: null }];
          }),
        ),
      })),
    ),
  ),
  http.put(`${API}/users/:id/permissions`, () =>
    ok({ grants: 1, revokes: 0 }, "Permisos del usuario actualizados."),
  ),
  http.delete(`${API}/users/:id/permissions`, () =>
    ok(null, "Permisos restablecidos a los del perfil."),
  ),

  // ---------- roles
  http.get(
    `${API}/roles/export`,
    () =>
      new HttpResponse(new Blob(["pdf"]), {
        headers: {
          "Content-Disposition": 'attachment; filename="perfiles.pdf"',
        },
      }),
  ),
  http.get(`${API}/roles`, ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("filter[search]")?.toLowerCase();
    const rows = db.roles.filter(
      (r) =>
        !search || `${r.name} ${r.display_name}`.toLowerCase().includes(search),
    );
    return paginate(rows, url);
  }),
  http.get(`${API}/roles/:id`, ({ params }) => {
    const role = db.roles.find((r) => r.id === Number(params.id));
    return role ? ok(role) : fail(404, "NOT_FOUND", "Recurso no encontrado.");
  }),
  http.post(`${API}/roles`, async ({ request }) => {
    const body = (await request.json()) as {
      name: string;
      display_name: string;
      description: string | null;
    };
    if (db.roles.some((r) => r.name === body.name)) {
      return fail(422, "VALIDATION_ERROR", "Datos inválidos", {
        name: ["El valor del campo clave ya está en uso."],
      });
    }
    const role: DbRole = {
      id: nextId(),
      ...body,
      is_active: true,
      is_protected: false,
      users_count: 0,
      created_at: "",
      updated_at: "",
    };
    db.roles.push(role);
    return ok(role, "Perfil creado correctamente.", 201);
  }),
  http.put(`${API}/roles/:id`, async ({ params, request }) => {
    const role = db.roles.find((r) => r.id === Number(params.id)) as DbRole;
    Object.assign(role, await request.json());
    return ok(role);
  }),
  http.delete(`${API}/roles/:id`, ({ params }) => {
    const role = db.roles.find((r) => r.id === Number(params.id)) as DbRole;
    if (role.is_protected)
      return fail(
        403,
        "PROTECTED_ROLE",
        "El perfil Super Administrador es del sistema y no puede modificarse ni eliminarse.",
      );
    if (role.users_count > 0) {
      return fail(
        409,
        "ROLE_IN_USE",
        `No se puede eliminar el perfil porque tiene ${role.users_count} usuario(s) asignado(s).`,
      );
    }
    db.roles = db.roles.filter((r) => r.id !== role.id);
    return ok(null, "Perfil eliminado correctamente.");
  }),
  http.patch(`${API}/roles/:id/status`, async ({ params, request }) => {
    const role = db.roles.find((r) => r.id === Number(params.id)) as DbRole;
    role.is_active = (
      (await request.json()) as { is_active: boolean }
    ).is_active;
    return ok(role);
  }),
  http.get(`${API}/roles/:id/permissions`, ({ params }) =>
    ok(
      db.modules.map((m) => ({
        module_id: m.id,
        parent_id: m.parent_id,
        depth: depthOf(m),
        key: m.key,
        name: m.name,
        is_active: m.is_active,
        actions: Object.fromEntries(
          ACTIONS.map((a) => [
            a,
            (db.rolePermissions[Number(params.id)]?.[m.id] ?? []).includes(a),
          ]),
        ),
      })),
    ),
  ),
  http.put(`${API}/roles/:id/permissions`, async ({ params, request }) => {
    const body = (await request.json()) as {
      permissions: { module_id: number; actions: string[] }[];
    };
    db.rolePermissions[Number(params.id)] = Object.fromEntries(
      body.permissions.map((p) => [p.module_id, p.actions]),
    );
    const role = db.roles.find((r) => r.id === Number(params.id)) as DbRole;
    return ok({ users_affected: role.users_count });
  }),

  // ---------- modules
  http.get(`${API}/modules/tree`, () => ok(treeOf(db.modules))),
  http.get(
    `${API}/modules/export`,
    () =>
      new HttpResponse(new Blob(["x"]), {
        headers: {
          "Content-Disposition": 'attachment; filename="modulos.xlsx"',
        },
      }),
  ),
  http.get(`${API}/modules`, ({ request }) => {
    const url = new URL(request.url);
    const rows = db.modules.map((m) => ({
      ...m,
      parent: db.modules.find((p) => p.id === m.parent_id) ?? null,
    }));
    return paginate(rows, url);
  }),
  http.get(`${API}/modules/:id`, ({ params }) => {
    const module = db.modules.find((m) => m.id === Number(params.id));
    if (!module) return fail(404, "NOT_FOUND", "Recurso no encontrado.");
    const parent = db.modules.find((m) => m.id === module.parent_id);
    return ok({
      ...module,
      parent: parent
        ? { id: parent.id, key: parent.key, name: parent.name }
        : null,
      permissions: ACTIONS.map((a, i) => ({
        id: module.id * 10 + i,
        name: `${module.key}.${a}`,
        action: a,
      })),
    });
  }),
  http.post(`${API}/modules`, async ({ request }) => {
    const body = (await request.json()) as Omit<
      DbModule,
      "id" | "is_active" | "created_at" | "updated_at"
    >;
    const module: DbModule = {
      id: nextId(),
      ...body,
      is_active: true,
      created_at: "",
      updated_at: "",
    };
    db.modules.push(module);
    return ok(
      {
        ...module,
        parent: null,
        permissions: ACTIONS.map((a, i) => ({
          id: i,
          name: `${module.key}.${a}`,
          action: a,
        })),
      },
      "Módulo creado.",
      201,
    );
  }),
  http.put(`${API}/modules/:id`, async ({ params, request }) => {
    const module = db.modules.find(
      (m) => m.id === Number(params.id),
    ) as DbModule;
    Object.assign(module, await request.json());
    return ok(module);
  }),
  http.delete(`${API}/modules/:id`, ({ params }) => {
    const id = Number(params.id);
    if (db.modules.some((m) => m.parent_id === id)) {
      return fail(
        409,
        "MODULE_HAS_CHILDREN",
        "No se puede eliminar un módulo que tiene submódulos.",
      );
    }
    db.modules = db.modules.filter((m) => m.id !== id);
    return ok(null, "Módulo eliminado correctamente.");
  }),
  http.patch(`${API}/modules/:id/status`, async ({ params, request }) => {
    const module = db.modules.find(
      (m) => m.id === Number(params.id),
    ) as DbModule;
    module.is_active = (
      (await request.json()) as { is_active: boolean }
    ).is_active;
    return ok(module);
  }),

  // ---------- profile
  http.get(`${API}/profile`, () => ok(userResource(db.users[0] as DbUser))),
  http.put(`${API}/profile`, async ({ request }) => {
    const body = (await request.json()) as { name: string; email: string };
    if (db.users.some((u) => u.email === body.email && u.id !== 1)) {
      return fail(
        422,
        "VALIDATION_ERROR",
        "Los datos proporcionados no son válidos.",
        { email: ["El valor del campo correo electrónico ya está en uso."] },
      );
    }
    const user = db.users[0] as DbUser;
    Object.assign(user, { name: body.name, email: body.email });
    return ok(userResource(user), "Perfil actualizado correctamente.");
  }),
  http.put(`${API}/profile/password`, async ({ request }) => {
    const body = (await request.json()) as { current_password: string };
    if (body.current_password !== "password") {
      return fail(
        422,
        "VALIDATION_ERROR",
        "Los datos proporcionados no son válidos.",
        { current_password: ["La contraseña actual es incorrecta."] },
      );
    }
    return ok(null, "Contraseña actualizada. Se cerraron tus otras sesiones.");
  }),

  // ---------- employees
  http.get(`${API}/employees`, ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("filter[search]")?.toLowerCase();
    const active = url.searchParams.get("filter[is_active]");
    return paginate(
      db.employees.filter(
        (e) =>
          (!search ||
            `${e.full_name} ${e.curp} ${e.rfc} ${e.institutional_email}`
              .toLowerCase()
              .includes(search)) &&
          (active === null || e.is_active === (active === "1")),
      ),
      url,
    );
  }),
  http.get(`${API}/employees/:id`, ({ params }) => {
    const employee = db.employees.find((e) => e.id === Number(params.id));
    return employee
      ? ok(employee)
      : fail(404, "NOT_FOUND", "Recurso no encontrado.");
  }),
  http.post(`${API}/employees`, async ({ request }) => {
    const body = (await request.json()) as Omit<
      DbEmployee,
      "id" | "full_name" | "age" | "is_active" | "created_at" | "updated_at"
    >;
    if (db.employees.some((e) => e.curp === body.curp)) {
      return fail(
        422,
        "VALIDATION_ERROR",
        "Los datos proporcionados no son válidos.",
        { curp: ["El valor del campo CURP ya está en uso."] },
      );
    }
    const employee: DbEmployee = {
      ...body,
      id: nextId(),
      full_name: `${body.first_name} ${body.last_name}`,
      age: 30,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.employees.push(employee);
    return ok(employee, "Empleado registrado correctamente.", 201);
  }),
  http.put(`${API}/employees/:id`, async ({ params, request }) => {
    const employee = db.employees.find((e) => e.id === Number(params.id));
    if (!employee) return fail(404, "NOT_FOUND", "Recurso no encontrado.");
    Object.assign(employee, await request.json());
    employee.full_name = `${employee.first_name} ${employee.last_name}`;
    return ok(employee, "Empleado actualizado correctamente.");
  }),
  http.patch(`${API}/employees/:id/status`, async ({ params, request }) => {
    const employee = db.employees.find((e) => e.id === Number(params.id));
    if (!employee) return fail(404, "NOT_FOUND", "Recurso no encontrado.");
    employee.is_active = (
      (await request.json()) as { is_active: boolean }
    ).is_active;
    return ok(employee);
  }),
  http.delete(`${API}/employees/:id`, ({ params }) => {
    db.employees = db.employees.filter((e) => e.id !== Number(params.id));
    return ok(null, "Empleado eliminado correctamente.");
  }),

  // ---------- audit
  http.get(`${API}/activity-logs/:id`, ({ params }) => {
    const activity = ACTIVITIES.find((a) => a.id === Number(params.id));
    return activity
      ? ok(activity)
      : fail(404, "NOT_FOUND", "Recurso no encontrado.");
  }),
  http.get(`${API}/activity-logs`, ({ request }) => {
    const url = new URL(request.url);
    const logName = url.searchParams.get("filter[log_name]");
    return paginate(
      ACTIVITIES.filter((a) => !logName || a.log_name === logName),
      url,
    );
  }),
];
