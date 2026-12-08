/** Respuesta estándar de la API: { success, message, data } */
export interface ApiResponse<T> {
  success: true
  message: string
  data: T
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

/** Listado paginado de Laravel (+ success/message). */
export interface Paginated<T> {
  success: true
  message: string
  data: T[]
  meta: PaginationMeta
}

export interface ApiErrorBody {
  success: false
  message: string
  code: string
  errors: Record<string, string[]> | null
  context?: Record<string, unknown>
}

export type SortDirection = 'asc' | 'desc'

/** Estado de un listado: paginación, orden y filtros (spatie/laravel-query-builder). */
export interface ListParams {
  page: number
  perPage: number
  sort?: string
  filters: Record<string, string | undefined>
}

export type ExportFormat = 'xlsx' | 'pdf'
