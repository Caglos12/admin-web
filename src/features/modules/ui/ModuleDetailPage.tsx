import { Pencil, Power, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DetailList } from '@/shared/components/DetailList'
import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { StatusBadge, ToneBadge } from '@/shared/components/StatusBadge'
import { PERMISSION_ACTION_LABELS, PERMISSION_ACTIONS, type PermissionAction } from '@/shared/domain/permissions'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { formatDateTime } from '@/shared/lib/format'
import { resolveIcon } from '@/shared/lib/icons'
import { accentClass } from '@/shared/lib/tones'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { useModuleDetail } from '../application/use-module-detail'
import { modulePaths } from '../domain/module.types'

const isAction = (value: string): value is PermissionAction => (PERMISSION_ACTIONS as readonly string[]).includes(value)

export function ModuleDetailPage() {
  const id = useEntityId()
  const detail = useModuleDetail(id)
  const can = useCan()

  return (
    <EntityStatus query={detail.query} backTo={modulePaths.list}>
      {(module) => {
        const Icon = resolveIcon(module.icon)
        return (
          <>
            <PageHeader
              backTo={modulePaths.list}
              title={
                <span className="flex items-center gap-3">
                  <span className={cn('grid size-10 place-items-center rounded-lg', accentClass(module.id))}>
                    <Icon className="size-5" />
                  </span>
                  {module.name}
                </span>
              }
              description={<span className="font-mono">{module.key}</span>}
              actions={
                <>
                  {can('modules.deactivate') && (
                    <Button variant="outline" onClick={detail.toggleStatus} disabled={detail.isToggling}>
                      <Power /> {module.is_active ? 'Desactivar' : 'Activar'}
                    </Button>
                  )}
                  {can('modules.update') && (
                    <Button asChild>
                      <Link to={modulePaths.edit(module.id)}>
                        <Pencil /> Editar
                      </Link>
                    </Button>
                  )}
                </>
              }
            />

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Información general</CardTitle>
                </CardHeader>
                <CardContent>
                  <DetailList
                    items={[
                      { label: 'Nombre', value: module.name },
                      { label: 'Clave', value: <code>{module.key}</code> },
                      {
                        label: 'Módulo padre',
                        value: module.parent ? (
                          <Link to={modulePaths.detail(module.parent.id)} className="text-primary hover:underline">
                            {module.parent.name}
                          </Link>
                        ) : (
                          'Raíz del menú'
                        ),
                      },
                      { label: 'Ruta', value: module.route ? <code>{module.route}</code> : '—' },
                      { label: 'Icono', value: module.icon ?? '—' },
                      { label: 'Orden', value: module.order },
                      { label: 'Estado', value: <StatusBadge active={module.is_active} /> },
                      { label: 'Alta', value: formatDateTime(module.created_at) },
                      { label: 'Descripción', value: module.description ?? '—', wide: true },
                    ]}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Permisos generados</CardTitle>
                  <CardDescription>Se asignan desde Perfiles o desde cada usuario.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {(module.permissions ?? []).map((permission) => (
                      <li key={permission.id} className="flex items-center justify-between gap-2">
                        <ToneBadge tone={permission.action === 'delete' ? 'destructive' : permission.action === 'list' || permission.action === 'view' ? 'info' : 'primary'}>
                          {isAction(permission.action) ? PERMISSION_ACTION_LABELS[permission.action] : permission.action}
                        </ToneBadge>
                        <code className="truncate text-xs text-muted-foreground">{permission.name}</code>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {can('modules.delete') && (
              <Card className="border-destructive/30">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-destructive">Eliminar módulo</CardTitle>
                    <CardDescription>Se eliminan también sus permisos y asignaciones. No se puede si tiene submódulos.</CardDescription>
                  </div>
                  <Button variant="destructive" onClick={() => detail.setConfirmDelete(true)}>
                    <Trash2 /> Eliminar
                  </Button>
                </CardHeader>
              </Card>
            )}

            <ConfirmDialog
              open={detail.confirmDelete}
              onOpenChange={detail.setConfirmDelete}
              title="Eliminar módulo"
              description={`¿Eliminar "${module.name}"? También se eliminan sus permisos y las asignaciones a perfiles y usuarios.`}
              confirmLabel="Eliminar"
              destructive
              isPending={detail.isDeleting}
              onConfirm={detail.remove}
            />
          </>
        )
      }}
    </EntityStatus>
  )
}
