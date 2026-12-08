import { Controller } from 'react-hook-form'
import { FormActions } from '@/shared/components/FormActions'
import { FormAlert } from '@/shared/components/FormAlert'
import { FormInput } from '@/shared/components/FormInput'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'
import { REQUIRED_MARK } from '@/shared/lib/tones'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useUserForm } from '../application/use-user-form'
import { USER_FORM_FIELDS, userPaths, type User } from '../domain/user.types'

export function UserForm({ user }: { user?: User }) {
  const { form, mode, serverError, roles, onSubmit, isPending } = useUserForm(user)

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{mode === 'create' ? 'Datos del usuario' : 'Editar datos'}</CardTitle>
        <CardDescription>
          {mode === 'create'
            ? 'El usuario recibe los permisos de su perfil; después puedes personalizarlos.'
            : 'Si cambias el perfil se descartan sus permisos personalizados.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="user-form" onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <FormAlert error={serverError} fields={USER_FORM_FIELDS} />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormInput control={form.control} name="name" label="Nombre" autoComplete="off" required />
              <FormInput control={form.control} name="email" label="Correo electrónico" type="email" autoComplete="off" required />
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <FormInput
                control={form.control}
                name="password"
                label="Contraseña"
                type="password"
                autoComplete="new-password"
                required={mode === 'create'}
                description={mode === 'edit' ? 'Déjala vacía para no cambiarla.' : 'Mínimo 8 caracteres, con letras y números.'}
              />
              <Controller
                control={form.control}
                name="role_id"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="role_id" className={REQUIRED_MARK}>
                      Perfil
                    </FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="role_id" aria-invalid={fieldState.invalid} onBlur={field.onBlur} className="w-full">
                        <SelectValue placeholder="Selecciona un perfil" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role.id} value={String(role.id)}>
                            {role.display_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldDescription>Define los permisos base del usuario.</FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="border-t">
        <div className="w-full">
          <FormActions
            form="user-form"
            cancelTo={user ? userPaths.detail(user.id) : userPaths.list}
            submitLabel={mode === 'create' ? 'Crear usuario' : 'Guardar cambios'}
            isPending={isPending}
          />
        </div>
      </CardFooter>
    </Card>
  )
}
