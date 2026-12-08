import { KeyRound, Mail, Pencil, Power, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { useSessionStore } from '@/shared/auth/session.store'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DetailList } from '@/shared/components/DetailList'
import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { StatusBadge, ToneBadge } from '@/shared/components/StatusBadge'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { formatDateTime, initials } from '@/shared/lib/format'
import { accentClass } from '@/shared/lib/tones'
import { cn } from '@/shared/lib/utils'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { useUserDetail } from '../application/use-user-detail'
import { userPaths } from '../domain/user.types'

export function UserDetailPage() {
  const id = useEntityId()
  const detail = useUserDetail(id)
  const can = useCan()
  const currentUserId = useSessionStore((s) => s.user?.id)

  return (
    <EntityStatus query={detail.query} backTo={userPaths.list}>
      {(user) => {
        const isSelf = user.id === currentUserId
        return (
          <>
            <PageHeader
              backTo={userPaths.list}
              title={user.name}
              description="Detalle del usuario"
              actions={
                <>
                  {can('users.deactivate') && !isSelf && (
                    <Button variant="outline" onClick={detail.toggleStatus} disabled={detail.isToggling}>
                      <Power /> {user.is_active ? 'Desactivar' : 'Activar'}
                    </Button>
                  )}
                  <Button variant="outline" asChild>
                    <Link to={userPaths.permissions(user.id)}>
                      <KeyRound /> Permisos
                    </Link>
                  </Button>
                  {can('users.update') && (
                    <Button asChild>
                      <Link to={userPaths.edit(user.id)}>
                        <Pencil /> Editar
                      </Link>
                    </Button>
                  )}
                </>
              }
            />

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-1">
                <CardContent className="flex flex-col items-center gap-3 pt-2 text-center">
                  <Avatar className="size-20">
                    <AvatarFallback className={cn('text-2xl font-semibold', accentClass(user.id))}>{initials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-semibold">{user.name}</p>
                    <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <Mail className="size-3.5" /> {user.email}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <StatusBadge active={user.is_active} />
                    {user.role && <ToneBadge>{user.role.display_name}</ToneBadge>}
                    {user.is_super_admin && <ToneBadge tone="warning">Super admin</ToneBadge>}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Información general</CardTitle>
                  <CardDescription>Datos de la cuenta y actividad.</CardDescription>
                </CardHeader>
                <CardContent>
                  <DetailList
                    items={[
                      { label: 'Nombre', value: user.name },
                      { label: 'Correo electrónico', value: user.email },
                      { label: 'Perfil', value: user.role?.display_name ?? 'Sin perfil' },
                      { label: 'Estado', value: <StatusBadge active={user.is_active} /> },
                      { label: 'Último acceso', value: formatDateTime(user.last_login_at) },
                      { label: 'Fecha de alta', value: formatDateTime(user.created_at) },
                      { label: 'Última actualización', value: formatDateTime(user.updated_at) },
                      { label: 'Permisos efectivos', value: user.is_super_admin ? 'Todos (super admin)' : `${user.permissions?.length ?? 0} permisos` },
                    ]}
                  />
                </CardContent>
              </Card>
            </div>

            {can('users.delete') && !isSelf && (
              <Card className="border-destructive/30">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-destructive">Eliminar usuario</CardTitle>
                    <CardDescription>Se cierran todas sus sesiones. El registro queda en la bitácora.</CardDescription>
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
              title="Eliminar usuario"
              description={
                <>
                  ¿Eliminar a <strong>{user.name}</strong>?
                </>
              }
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
