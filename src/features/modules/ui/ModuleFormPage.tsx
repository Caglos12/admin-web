import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { useModule } from '../application/modules.queries'
import { modulePaths } from '../domain/module.types'
import { ModuleForm } from './ModuleForm'

export function ModuleFormPage() {
  const id = useEntityId()
  const query = useModule(id)

  if (id === undefined) {
    return (
      <>
        <PageHeader backTo={modulePaths.list} title="Nuevo módulo" description="Agrega una opción al menú del sistema." />
        <ModuleForm />
      </>
    )
  }

  return (
    <EntityStatus query={query} backTo={modulePaths.list}>
      {(module) => (
        <>
          <PageHeader backTo={modulePaths.detail(module.id)} title={`Editar: ${module.name}`} description={<span className="font-mono">{module.key}</span>} />
          <ModuleForm module={module} />
        </>
      )}
    </EntityStatus>
  )
}
