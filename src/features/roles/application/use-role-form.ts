import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router'
import { ApiError } from '@/shared/api/api-error'
import { applyServerErrors } from '@/shared/api/form-errors'
import { slugify } from '@/shared/lib/format'
import { ROLE_FORM_FIELDS, roleFormSchema, rolePaths, type Role, type RoleFormValues } from '../domain/role.types'
import { useSaveRole } from './roles.queries'

const toValues = (role: Role | undefined): RoleFormValues => ({
  display_name: role?.display_name ?? '',
  name: role?.name ?? '',
  description: role?.description ?? '',
})

export function useRoleForm(role: Role | undefined) {
  const mode = role ? 'edit' : 'create'
  const navigate = useNavigate()
  const save = useSaveRole()
  const [serverError, setServerError] = useState<ApiError | null>(null)
  const form = useForm<RoleFormValues>({ resolver: zodResolver(roleFormSchema), mode: 'onTouched', defaultValues: toValues(role) })

  useEffect(() => form.reset(toValues(role)), [role, form])

  // En alta, la clave se sugiere a partir del nombre mientras el usuario no la edite
  const onDisplayNameChange = (value: string) => {
    if (mode === 'create' && !form.getFieldState('name').isDirty) {
      form.setValue('name', slugify(value), { shouldValidate: form.formState.isSubmitted })
    }
  }

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null)
    save.mutate(
      { id: role?.id, payload: { ...values, description: values.description || null } },
      {
        onSuccess: (saved) => navigate(rolePaths.detail(saved.id), { replace: true }),
        onError: (error) => {
          const apiError = ApiError.from(error)
          applyServerErrors(apiError, form.setError, ROLE_FORM_FIELDS)
          setServerError(apiError)
        },
      },
    )
  })

  return { form, mode, serverError, onSubmit, onDisplayNameChange, isPending: save.isPending }
}
