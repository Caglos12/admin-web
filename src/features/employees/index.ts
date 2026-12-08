import type { RouteObject } from "react-router";

// API pública de la feature: sus rutas. El path coincide con el "route" del módulo
// "employees" en la API, y cada permiso con employees.{acción}.
export const employeesRoutes: RouteObject[] = [
  {
    path: "/empleados",
    handle: { permission: "employees.list", title: "Empleados" },
    lazy: async () => ({
      Component: (await import("./ui/EmployeesPage")).EmployeesPage,
    }),
  },
  {
    path: "/empleados/nuevo",
    handle: { permission: "employees.create", title: "Empleados / Nuevo" },
    lazy: async () => ({
      Component: (await import("./ui/EmployeeFormPage")).EmployeeFormPage,
    }),
  },
  {
    path: "/empleados/:id",
    handle: { permission: "employees.view", title: "Empleados / Detalle" },
    lazy: async () => ({
      Component: (await import("./ui/EmployeeDetailPage")).EmployeeDetailPage,
    }),
  },
  {
    path: "/empleados/:id/editar",
    handle: { permission: "employees.update", title: "Empleados / Editar" },
    lazy: async () => ({
      Component: (await import("./ui/EmployeeFormPage")).EmployeeFormPage,
    }),
  },
];
