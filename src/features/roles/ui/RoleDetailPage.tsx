import { KeyRound, Lock, Pencil, Power, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DetailList } from '@/shared/components/DetailList'
import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { StatusBadge, ToneBadge } from '@/shared/components/StatusBadge'
import { PERMISSION_ACTION_LABELS } from '@/shared/domain/permissions'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { formatDateTime } from '@/shared/lib/format'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { useRoleDetail } from '../application/use-role-detail'
import { rolePaths } from '../domain/role.types'

export function RoleDetailPage() {
  const id = useEntityId()
  const detail = useRoleDetail(id)
  const can = useCan()

  return (
    <EntityStatus query={detail.query} backTo={rolePaths.list}>
      {(role) => (
        <>
          <PageHeader
            backTo={rolePaths.list}
            title={role.display_name}
            description={<span className="font-mono">{role.name}</span>}
            actions={
              !role.is_protected && (
                <>
                  {can('roles.deactivate') && (
                    <Button variant="outline" onClick={detail.toggleStatus} disabled={detail.isToggling}>
                      <Power /> {role.is_active ? 'Desactivar' : 'Activar'}
                    </Button>
                  )}
                  <Button variant="outline" asChild>
                    <Link to={rolePaths.permissions(role.id)}>
                      <KeyRound /> Permisos
                    </Link>
                  </Button>
                  {can('roles.update') && (
                    <Button asChild>
                      <Link to={rolePaths.edit(role.id)}>
                        <Pencil /> Editar
                      </Link>
                    </Button>
                  )}
                </>
              )
            }
          />

          {role.is_protected && (
            <Alert className="border-warning/30 bg-warning/10 text-warning">
              <Lock />
              <AlertTitle>Perfil del sistema</AlertTitle>
              <AlertDescription className="text-warning/90">Tiene acceso total y no se puede modificar ni eliminar.</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Información general</CardTitle>
              </CardHeader>
              <CardContent>
                <DetailList
                  items={[
                    { label: 'Nombre', value: role.display_name, wide: true },
                    { label: 'Clave', value: <code>{role.name}</code> },
                    { label: 'Estado', value: <StatusBadge active={role.is_active} /> },
                    { label: 'Usuarios', value: <ToneBadge tone="info">{role.users_count ?? 0}</ToneBadge> },
                    { label: 'Alta', value: formatDateTime(role.created_at) },
                    { label: 'Descripción', value: role.description ?? '—', wide: true },
                  ]}
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Permisos otorgados</CardTitle>
                <CardDescription>Lo que reciben los usuarios con este perfil.</CardDescription>
              </CardHeader>
              <CardContent>
                {role.is_protected ? (
                  <p className="text-sm text-muted-foreground">Todos los permisos de todos los módulos.</p>
                ) : detail.isLoadingGrants ? (
                  <Skeleton className="h-40 w-full" />
                ) : detail.grants.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Este perfil todavía no tiene permisos.</p>
                ) : (
                  <ul className="divide-y">
                    {detail.grants.map((grant) => (
                      <li key={grant.moduleId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className="font-medium" style={{ paddingLeft: grant.depth * 16 }}>
                          {grant.name}
                        </span>
                        <span className="flex flex-wrap gap-1">
                          {grant.actions.map((action) => (
                            <ToneBadge key={action} tone={action === 'delete' ? 'destructive' : action === 'list' || action === 'view' ? 'info' : 'primary'}>
                              {PERMISSION_ACTION_LABELS[action]}
                            </ToneBadge>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          {can('roles.delete') && !role.is_protected && (
            <Card className="border-destructive/30">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-destructive">Eliminar perfil</CardTitle>
                  <CardDescription>Solo es posible si ningún usuario lo tiene asignado.</CardDescription>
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
            title="Eliminar perfil"
            description={`¿Eliminar el perfil "${role.display_name}"?`}
            confirmLabel="Eliminar"
            destructive
            isPending={detail.isDeleting}
            onConfirm={detail.remove}
          />
        </>
      )}
    </EntityStatus>
  )
}
