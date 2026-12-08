import { createBrowserRouter } from "react-router";
import { auditRoutes } from "@/features/audit";
import { LoginPage } from "@/features/auth";
import { modulesRoutes } from "@/features/modules";
import { rolesRoutes } from "@/features/roles";
import { usersRoutes } from "@/features/users";
import { profileRoutes } from "@/features/profile";
import { employeesRoutes } from "@/features/employees";
import { GuestOnly, RequireAuth, RequirePermission } from "./guards";
import { AppLayout } from "./layouts/AppLayout";
import { HomePage } from "./pages/HomePage";
import {
  ForbiddenPage,
  NotFoundPage,
  PageLoader,
  RouteErrorPage,
} from "./pages/StatusPage";

/** Las rutas de cada feature coinciden con el campo "route" de sus módulos en la API. */
export const routes = [
  {
    element: <GuestOnly />,
    children: [{ path: "/login", element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage />, handle: { title: "Inicio" } },
          ...profileRoutes,
          {
            element: <RequirePermission />,
            children: [
              ...usersRoutes,
              ...rolesRoutes,
              ...modulesRoutes,
              ...auditRoutes,
              ...employeesRoutes,
            ],
          },
          {
            path: "/403",
            element: <ForbiddenPage />,
            handle: { title: "Sin permiso" },
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
