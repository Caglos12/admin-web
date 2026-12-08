import { Save } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { PermissionMatrix } from '@/shared/components/PermissionMatrix'
import { QueryError } from '@/shared/components/QueryError'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import { useRole } from '../application/roles.queries'
import { useRolePermissionsEditor } from '../application/use-role-permissions-editor'
import { rolePaths } from '../domain/role.types'

export function RolePermissionsPage() {
  const id = useEntityId()
  const roleQuery = useRole(id)
  const editor = useRolePermissionsEditor(id)
  const navigate = useNavigate()
  const can = useCan()
  const canEdit = can('roles.update')

  return (
    <EntityStatus query={roleQuery} backTo={rolePaths.list}>
      {(role) => (
        <>
          <PageHeader
            backTo={rolePaths.detail(role.id)}
            title={`Permisos: ${role.display_name}`}
            description={`Al guardar se actualizan los ${role.users_count ?? 0} usuario(s) con este perfil, respetando sus permisos personalizados.`}
            actions={
              canEdit &&
              !role.is_protected && (
                <Button onClick={() => editor.save(() => navigate(rolePaths.detail(role.id)))} disabled={!editor.isDirty || editor.isSaving}>
                  {editor.isSaving ? <Spinner /> : <Save />}
                  Guardar permisos
                </Button>
              )
            }
          />
          <Card>
            <CardHeader>
              <CardTitle>Matriz de permisos</CardTitle>
              <CardDescription>Marca una celda, una fila completa ("Todo") o una columna (clic en el nombre de la acción).</CardDescription>
            </CardHeader>
            <CardContent>
              {editor.query.isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : editor.query.isError ? (
                <QueryError error={editor.query.error} onRetry={() => editor.query.refetch()} />
              ) : (
                <PermissionMatrix rows={editor.rows} value={editor.selection} onChange={editor.setSelection} readOnly={!canEdit || role.is_protected} />
              )}
            </CardContent>
          </Card>
        </>
      )}
    </EntityStatus>
  )
}
