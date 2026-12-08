import { FormActions } from '@/shared/components/FormActions'
import { FormAlert } from '@/shared/components/FormAlert'
import { FormInput } from '@/shared/components/FormInput'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'
import { FieldGroup } from '@/shared/ui/field'
import { useRoleForm } from '../application/use-role-form'
import { ROLE_FORM_FIELDS, rolePaths, type Role } from '../domain/role.types'

export function RoleForm({ role }: { role?: Role }) {
  const { form, mode, serverError, onSubmit, onDisplayNameChange, isPending } = useRoleForm(role)

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Datos del perfil</CardTitle>
        <CardDescription>Los permisos se configuran después, desde la pantalla "Permisos".</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="role-form" onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <FormAlert error={serverError} fields={ROLE_FORM_FIELDS} />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormInput
                control={form.control}
                name="display_name"
                label="Nombre"
                autoComplete="off"
                required
                onChange={(e) => onDisplayNameChange(e.target.value)}
              />
              <FormInput control={form.control} name="name" label="Clave" autoComplete="off" required description="Identificador único, ej. supervisor-ventas." />
            </div>
            <FormInput control={form.control} name="description" label="Descripción" autoComplete="off" />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="border-t">
        <div className="w-full">
          <FormActions
            form="role-form"
            cancelTo={role ? rolePaths.detail(role.id) : rolePaths.list}
            submitLabel={mode === 'create' ? 'Crear perfil' : 'Guardar cambios'}
            isPending={isPending}
          />
        </div>
      </CardFooter>
    </Card>
  )
}
