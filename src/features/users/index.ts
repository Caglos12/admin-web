import type { RouteObject } from 'react-router'

// API pública de la feature: sus rutas (carga diferida = bundle por feature).
export const usersRoutes: RouteObject[] = [
  {
    path: '/seguridad/usuarios',
    handle: { permission: 'users.list', title: 'Usuarios' },
    lazy: async () => ({ Component: (await import('./ui/UsersPage')).UsersPage }),
  },
  {
    path: '/seguridad/usuarios/nuevo',
    handle: { permission: 'users.create', title: 'Usuarios / Nuevo' },
    lazy: async () => ({ Component: (await import('./ui/UserFormPage')).UserFormPage }),
  },
  {
    path: '/seguridad/usuarios/:id',
    handle: { permission: 'users.view', title: 'Usuarios / Detalle' },
    lazy: async () => ({ Component: (await import('./ui/UserDetailPage')).UserDetailPage }),
  },
  {
    path: '/seguridad/usuarios/:id/editar',
    handle: { permission: 'users.update', title: 'Usuarios / Editar' },
    lazy: async () => ({ Component: (await import('./ui/UserFormPage')).UserFormPage }),
  },
  {
    path: '/seguridad/usuarios/:id/permisos',
    handle: { permission: 'users.view', title: 'Usuarios / Permisos' },
    lazy: async () => ({ Component: (await import('./ui/UserPermissionsPage')).UserPermissionsPage }),
  },
]
