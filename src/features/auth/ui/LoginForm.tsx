import { LogIn } from 'lucide-react'
import { FormAlert } from '@/shared/components/FormAlert'
import { FormInput } from '@/shared/components/FormInput'
import { Button } from '@/shared/ui/button'
import { FieldGroup } from '@/shared/ui/field'
import { Spinner } from '@/shared/ui/spinner'
import { LOGIN_FIELDS, useLoginForm } from '../application/use-login-form'

export function LoginForm() {
  const { form, serverError, onSubmit, isPending } = useLoginForm()

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <FormAlert error={serverError} fields={LOGIN_FIELDS} />
        <FormInput control={form.control} name="email" label="Correo electrónico" type="email" autoComplete="email" autoFocus required />
        <FormInput control={form.control} name="password" label="Contraseña" type="password" autoComplete="current-password" required />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? <Spinner /> : <LogIn />}
          Iniciar sesión
        </Button>
      </FieldGroup>
    </form>
  )
}
