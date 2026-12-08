import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { useUser } from '../application/users.queries'
import { userPaths } from '../domain/user.types'
import { UserForm } from './UserForm'

/** /seguridad/usuarios/nuevo y /seguridad/usuarios/:id/editar */
export function UserFormPage() {
  const id = useEntityId()
  const query = useUser(id)

  if (id === undefined) {
    return (
      <>
        <PageHeader backTo={userPaths.list} title="Nuevo usuario" description="Crea una cuenta y asígnale un perfil." />
        <UserForm />
      </>
    )
  }

  return (
    <EntityStatus query={query} backTo={userPaths.list}>
      {(user) => (
        <>
          <PageHeader backTo={userPaths.detail(user.id)} title={`Editar: ${user.name}`} description={user.email} />
          <UserForm user={user} />
        </>
      )}
    </EntityStatus>
  )
}
