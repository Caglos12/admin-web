import type { RouteObject } from "react-router";

// API pública de la feature: solo sus rutas. No requiere permisos de módulo
// (cualquier usuario autenticado puede editar su propia cuenta).
export const profileRoutes: RouteObject[] = [
  {
    path: "/perfil",
    handle: { title: "Mi perfil" },
    lazy: async () => ({
      Component: (await import("./ui/ProfilePage")).ProfilePage,
    }),
  },
];
