import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { ListParams } from '@/shared/api/types'

interface Options {
  filters: readonly string[]
  defaultSort?: string
  defaultPerPage?: number
}

/**
 * Estado de un listado (página, orden, filtros) guardado en la URL:
 * se puede recargar, compartir el enlace y usar atrás/adelante.
 */
export function useListParams({ filters, defaultSort, defaultPerPage = 15 }: Options) {
  const [searchParams, setSearchParams] = useSearchParams()

  const params = useMemo<ListParams>(() => {
    const values: Record<string, string | undefined> = {}
    for (const key of filters) values[key] = searchParams.get(key) ?? undefined

    return {
      page: Number(searchParams.get('page') ?? 1) || 1,
      perPage: Number(searchParams.get('per_page') ?? defaultPerPage) || defaultPerPage,
      sort: searchParams.get('sort') ?? defaultSort,
      filters: values,
    }
  }, [searchParams, filters, defaultSort, defaultPerPage])

  const update = useCallback(
    (changes: Record<string, string | number | undefined>, resetPage = false) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(changes)) {
            if (value === undefined || value === '') next.delete(key)
            else next.set(key, String(value))
          }
          if (resetPage) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  return {
    params,
    setPage: (page: number) => update({ page }),
    setPerPage: (perPage: number) => update({ per_page: perPage }, true),
    setSort: (sort: string | undefined) => update({ sort }, true),
    setFilter: (key: string, value: string | undefined) => update({ [key]: value }, true),
  }
}
