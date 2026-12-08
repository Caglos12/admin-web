import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { useRole } from '../application/roles.queries'
import { rolePaths } from '../domain/role.types'
import { RoleForm } from './RoleForm'

export function RoleFormPage() {
  const id = useEntityId()
  const query = useRole(id)

  if (id === undefined) {
    return (
      <>
        <PageHeader backTo={rolePaths.list} title="Nuevo perfil" description="Crea un perfil y luego asígnale sus permisos." />
        <RoleForm />
      </>
    )
  }

  return (
    <EntityStatus query={query} backTo={rolePaths.list}>
      {(role) => (
        <>
          <PageHeader backTo={rolePaths.detail(role.id)} title={`Editar: ${role.display_name}`} description={<span className="font-mono">{role.name}</span>} />
          <RoleForm role={role} />
        </>
      )}
    </EntityStatus>
  )
}
