import { toQueryParams } from './query-params'

describe('toQueryParams', () => {
  it('convierte filtros, orden y paginación al formato de spatie/query-builder', () => {
    expect(toQueryParams({ page: 2, perPage: 25, sort: '-created_at', filters: { search: 'ana', is_active: '1' } })).toEqual({
      page: 2,
      per_page: 25,
      sort: '-created_at',
      'filter[search]': 'ana',
      'filter[is_active]': '1',
    })
  })

  it('omite filtros vacíos o indefinidos', () => {
    expect(toQueryParams({ filters: { search: '', role_id: undefined, is_active: '0' } })).toEqual({ 'filter[is_active]': '0' })
  })
})
