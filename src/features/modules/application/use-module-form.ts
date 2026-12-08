import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router'
import { ApiError } from '@/shared/api/api-error'
import { applyServerErrors } from '@/shared/api/form-errors'
import {
  MODULE_FORM_FIELDS,
  NO_PARENT,
  moduleFormSchema,
  modulePaths,
  toParentOptions,
  type Module,
  type ModuleFormValues,
} from '../domain/module.types'
import { useModuleTree, useSaveModule } from './modules.queries'

const toValues = (module: Module | undefined): ModuleFormValues => ({
  key: module?.key ?? '',
  name: module?.name ?? '',
  parent_id: module?.parent_id ? String(module.parent_id) : NO_PARENT,
  icon: module?.icon ?? '',
  route: module?.route ?? '',
  order: String(module?.order ?? 0),
  description: module?.description ?? '',
})

export function useModuleForm(module: Module | undefined) {
  const mode = module ? 'edit' : 'create'
  const navigate = useNavigate()
  const tree = useModuleTree()
  const save = useSaveModule()
  const [serverError, setServerError] = useState<ApiError | null>(null)

  const form = useForm<ModuleFormValues>({
    resolver: zodResolver(moduleFormSchema(mode)),
    mode: 'onTouched',
    defaultValues: toValues(module),
  })

  useEffect(() => form.reset(toValues(module)), [module, form])

  const parentOptions = useMemo(() => toParentOptions(tree.data ?? [], module?.id), [tree.data, module?.id])

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null)
    save.mutate(
      {
        id: module?.id,
        payload: {
          key: mode === 'create' ? values.key : undefined,
          name: values.name,
          parent_id: values.parent_id === NO_PARENT ? null : Number(values.parent_id),
          icon: values.icon || null,
          route: values.route || null,
          order: Number(values.order),
          description: values.description || null,
        },
      },
      {
        onSuccess: (saved) => navigate(modulePaths.detail(saved.id), { replace: true }),
        onError: (error) => {
          const apiError = ApiError.from(error)
          applyServerErrors(apiError, form.setError, MODULE_FORM_FIELDS)
          setServerError(apiError)
        },
      },
    )
  })

  return { form, mode, serverError, parentOptions, onSubmit, isPending: save.isPending }
}
