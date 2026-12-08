import type { RouteObject } from 'react-router'

export const auditRoutes: RouteObject[] = [
  {
    path: '/auditoria',
    handle: { permission: 'audit.list', title: 'Auditoría' },
    lazy: async () => ({ Component: (await import('./ui/AuditPage')).AuditPage }),
  },
  {
    path: '/auditoria/:id',
    handle: { permission: 'audit.view', title: 'Auditoría / Detalle' },
    lazy: async () => ({ Component: (await import('./ui/AuditDetailPage')).AuditDetailPage }),
  },
]
