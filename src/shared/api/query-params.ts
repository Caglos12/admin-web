import type { ListParams } from './types'

/** ListParams → query string de spatie/laravel-query-builder (filter[x], sort, page, per_page). */
export function toQueryParams(params: Partial<ListParams>): Record<string, string | number> {
  const query: Record<string, string | number> = {}

  if (params.page) query.page = params.page
  if (params.perPage) query.per_page = params.perPage
  if (params.sort) query.sort = params.sort

  for (const [key, value] of Object.entries(params.filters ?? {})) {
    if (value !== undefined && value !== '') query[`filter[${key}]`] = value
  }

  return query
}
