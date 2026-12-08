import { RotateCcw, Save } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { PermissionMatrix } from '@/shared/components/PermissionMatrix'
import { QueryError } from '@/shared/components/QueryError'
import { ToneBadge } from '@/shared/components/StatusBadge'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import { useUserPermissionsEditor } from '../application/use-user-permissions-editor'
import { useUser } from '../application/users.queries'
import { userPaths } from '../domain/user.types'

export function UserPermissionsPage() {
  const id = useEntityId()
  const userQuery = useUser(id)
  const editor = useUserPermissionsEditor(id)
  const navigate = useNavigate()
  const can = useCan()
  const canEdit = can('users.update')

  return (
    <EntityStatus query={userQuery} backTo={userPaths.list}>
      {(user) => (
        <>
          <PageHeader
            backTo={userPaths.detail(user.id)}
            title={`Permisos de ${user.name}`}
            description={
              <span className="flex flex-wrap items-center gap-2">
                Perfil: {user.role ? <ToneBadge>{user.role.display_name}</ToneBadge> : 'sin perfil'}
              </span>
            }
            actions={
              canEdit && (
                <>
                  <Button variant="outline" onClick={editor.reset} disabled={editor.isResetting}>
                    {editor.isResetting ? <Spinner /> : <RotateCcw />}
                    Restablecer al perfil
                  </Button>
                  <Button onClick={() => editor.save(() => navigate(userPaths.detail(user.id)))} disabled={!editor.isDirty || editor.isSaving}>
                    {editor.isSaving ? <Spinner /> : <Save />}
                    Guardar permisos
                  </Button>
                </>
              )
            }
          />
          <Card>
            <CardHeader>
              <CardTitle>Matriz de permisos</CardTitle>
              <CardDescription>
                Los cambios se guardan como excepciones respecto al perfil: si el perfil cambia, el usuario recibe esos cambios y
                conserva sus excepciones.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {editor.query.isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : editor.query.isError ? (
                <QueryError error={editor.query.error} onRetry={() => editor.query.refetch()} />
              ) : (
                <PermissionMatrix rows={editor.rows} value={editor.selection} onChange={editor.setSelection} readOnly={!canEdit} showInheritance />
              )}
            </CardContent>
          </Card>
        </>
      )}
    </EntityStatus>
  )
}
