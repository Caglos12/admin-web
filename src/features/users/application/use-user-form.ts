import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router'
import { ApiError } from '@/shared/api/api-error'
import { applyServerErrors } from '@/shared/api/form-errors'
import { USER_FORM_FIELDS, userFormSchema, userPaths, type User, type UserFormValues } from '../domain/user.types'
import { useRoleOptions, useSaveUser } from './users.queries'

const toValues = (user: User | undefined): UserFormValues => ({
  name: user?.name ?? '',
  email: user?.email ?? '',
  password: '',
  role_id: user?.role ? String(user.role.id) : '',
})

/**
 * Formulario de alta/edición. Valida en el cliente (zod) y, si el backend responde
 * 422, coloca cada mensaje en su campo; cualquier otro error se muestra tal cual.
 */
export function useUserForm(user: User | undefined) {
  const mode = user ? 'edit' : 'create'
  const navigate = useNavigate()
  const roles = useRoleOptions()
  const save = useSaveUser()
  const [serverError, setServerError] = useState<ApiError | null>(null)

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema(mode)),
    mode: 'onTouched',
    defaultValues: toValues(user),
  })

  useEffect(() => form.reset(toValues(user)), [user, form])

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null)
    const payload = {
      name: values.name,
      email: values.email,
      role_id: Number(values.role_id),
      ...(values.password ? { password: values.password } : {}),
    }

    save.mutate(
      { id: user?.id, payload },
      {
        onSuccess: (saved) => navigate(userPaths.detail(saved.id), { replace: true }),
        onError: (error) => {
          const apiError = ApiError.from(error)
          applyServerErrors(apiError, form.setError, USER_FORM_FIELDS)
          setServerError(apiError)
        },
      },
    )
  })

  return { form, mode, serverError, roles: roles.data ?? [], onSubmit, isPending: save.isPending }
}
