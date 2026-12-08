import { fromSortingState, toSortingState } from './data-table'

describe('orden de tablas', () => {
  it('convierte el sort de la API al estado de TanStack Table y de regreso', () => {
    expect(toSortingState('-created_at')).toEqual([{ id: 'created_at', desc: true }])
    expect(toSortingState('name')).toEqual([{ id: 'name', desc: false }])
    expect(toSortingState(undefined)).toEqual([])
    expect(fromSortingState([{ id: 'email', desc: true }])).toBe('-email')
    expect(fromSortingState([])).toBeUndefined()
  })
})
