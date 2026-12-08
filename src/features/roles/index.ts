import type { RouteObject } from 'react-router'

export const rolesRoutes: RouteObject[] = [
  {
    path: '/seguridad/perfiles',
    handle: { permission: 'roles.list', title: 'Perfiles' },
    lazy: async () => ({ Component: (await import('./ui/RolesPage')).RolesPage }),
  },
  {
    path: '/seguridad/perfiles/nuevo',
    handle: { permission: 'roles.create', title: 'Perfiles / Nuevo' },
    lazy: async () => ({ Component: (await import('./ui/RoleFormPage')).RoleFormPage }),
  },
  {
    path: '/seguridad/perfiles/:id',
    handle: { permission: 'roles.view', title: 'Perfiles / Detalle' },
    lazy: async () => ({ Component: (await import('./ui/RoleDetailPage')).RoleDetailPage }),
  },
  {
    path: '/seguridad/perfiles/:id/editar',
    handle: { permission: 'roles.update', title: 'Perfiles / Editar' },
    lazy: async () => ({ Component: (await import('./ui/RoleFormPage')).RoleFormPage }),
  },
  {
    path: '/seguridad/perfiles/:id/permisos',
    handle: { permission: 'roles.view', title: 'Perfiles / Permisos' },
    lazy: async () => ({ Component: (await import('./ui/RolePermissionsPage')).RolePermissionsPage }),
  },
]
