import type { RouteObject } from 'react-router'

export const modulesRoutes: RouteObject[] = [
  {
    path: '/seguridad/modulos',
    handle: { permission: 'modules.list', title: 'Módulos' },
    lazy: async () => ({ Component: (await import('./ui/ModulesPage')).ModulesPage }),
  },
  {
    path: '/seguridad/modulos/nuevo',
    handle: { permission: 'modules.create', title: 'Módulos / Nuevo' },
    lazy: async () => ({ Component: (await import('./ui/ModuleFormPage')).ModuleFormPage }),
  },
  {
    path: '/seguridad/modulos/:id',
    handle: { permission: 'modules.view', title: 'Módulos / Detalle' },
    lazy: async () => ({ Component: (await import('./ui/ModuleDetailPage')).ModuleDetailPage }),
  },
  {
    path: '/seguridad/modulos/:id/editar',
    handle: { permission: 'modules.update', title: 'Módulos / Editar' },
    lazy: async () => ({ Component: (await import('./ui/ModuleFormPage')).ModuleFormPage }),
  },
]
