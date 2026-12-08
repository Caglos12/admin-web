import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/api-error'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // No reintentar errores del cliente (401, 403, 404, 422…), sí los de red/servidor
        retry: (failureCount, error) => {
          const status = ApiError.from(error).status
          if (status >= 400 && status < 500) return false
          return failureCount < 2
        },
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  })
}
