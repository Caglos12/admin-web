import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { Skeleton } from '@/shared/ui/skeleton'
import { QueryError } from './QueryError'

interface EntityStatusProps<T> {
  query: UseQueryResult<T>
  backTo: string
  children: (data: T) => ReactNode
}

/** Carga / error (404, 403…) / contenido para pantallas de detalle y edición. */
export function EntityStatus<T>({ query, backTo, children }: EntityStatusProps<T>) {
  if (query.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }
  if (query.isError) return <QueryError error={query.error} onRetry={() => query.refetch()} backTo={backTo} />
  if (query.data === undefined) return null
  return <>{children(query.data)}</>
}
