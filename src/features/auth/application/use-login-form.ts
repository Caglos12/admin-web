import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { ApiError } from '@/shared/api/api-error'
import { applyServerErrors } from '@/shared/api/form-errors'
import { toSessionTokens, useSessionStore } from '@/shared/auth/session.store'
import { authApi } from '../data/auth.api'
import { toSessionUser } from '../domain/auth.mappers'
import { loginSchema, type LoginInput } from '../domain/auth.types'

export const LOGIN_FIELDS = ['email', 'password'] as const

/** Lógica del formulario de login (la UI solo pinta). */
export function useLoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const setSession = useSessionStore((s) => s.setSession)
  const [serverError, setServerError] = useState<ApiError | null>(null)

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  })

  const mutation = useMutation({
    mutationFn: authApi.login,
    onMutate: () => setServerError(null),
    onSuccess: (data) => {
      queryClient.clear()
      setSession(toSessionTokens(data), toSessionUser(data.user))
      const from = (location.state as { from?: string } | null)?.from ?? '/'
      navigate(from, { replace: true })
    },
    onError: (error) => {
      const apiError = ApiError.from(error)
      applyServerErrors(apiError, form.setError, LOGIN_FIELDS)
      setServerError(apiError)
    },
  })

  return {
    form,
    serverError,
    onSubmit: form.handleSubmit((values) => mutation.mutate(values)),
    isPending: mutation.isPending,
  }
}
