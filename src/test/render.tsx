import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, type RouteObject } from "react-router";
import { RouterProvider } from "react-router/dom";
import { useSessionStore, type SessionUser } from "@/shared/auth/session.store";
import { Toaster } from "@/shared/ui/sonner";
import { TooltipProvider } from "@/shared/ui/tooltip";

export const superAdmin: SessionUser = {
  id: 1,
  name: "Super Administrador",
  email: "admin@admin.com",
  roleName: "Super Administrador",
  isSuperAdmin: true,
  permissions: [],
};

/** Inicia sesión en el store con tokens vigentes (no dispara refresh). */
export function signIn(user: Partial<SessionUser> = {}): SessionUser {
  const session = { ...superAdmin, ...user };
  const inMinutes = (m: number) =>
    new Date(Date.now() + m * 60_000).toISOString();
  useSessionStore.setState({
    user: session,
    tokens: {
      accessToken: "access-1",
      accessTokenExpiresAt: inMinutes(15),
      refreshToken: "refresh-1",
      refreshTokenExpiresAt: inMinutes(10_000),
    },
  });
  return session;
}

interface Options {
  route?: string;
  path?: string;
  /** Rutas extra (ej. destino de una redirección) */
  routes?: RouteObject[];
  /** null = sin sesión */
  user?: Partial<SessionUser> | null;
}

/** Renderiza con React Query, router en memoria, tooltips y toasts (como la app real). */
export function renderWithProviders(
  ui: ReactElement,
  { route = "/", path = "*", routes = [], user = {} }: Options = {},
) {
  if (user !== null) signIn(user);

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const router = createMemoryRouter([{ path, element: ui }, ...routes], {
    initialEntries: [route],
  });

  const result = render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RouterProvider router={router} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>,
  );

  return { ...result, user: userEvent.setup(), router, queryClient };
}

/**
 * Renderiza las rutas reales de una feature (lazy incluidas) para probar la
 * navegación entre listado, detalle y formularios.
 */
export function renderRoutes(
  routes: RouteObject[],
  { route = "/", user = {} }: Pick<Options, "route" | "user"> = {},
) {
  // Ruta padre sin path: solo aporta el "cargando" mientras resuelven las rutas lazy (como en la app).
  const withFallback: RouteObject[] = [
    { hydrateFallbackElement: <p>Cargando…</p>, children: routes },
  ];
  return renderWithProviders(<p>Fuera de la feature</p>, {
    route,
    path: "/__outside",
    routes: withFallback,
    user,
  });
}
