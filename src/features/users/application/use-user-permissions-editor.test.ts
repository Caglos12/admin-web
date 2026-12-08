import { toMatrix } from './use-user-permissions-editor'

describe('toMatrix (usuario)', () => {
  it('separa disponibles, heredadas y efectivas', () => {
    const { rows, selection } = toMatrix([
      {
        module_id: 7,
        parent_id: null,
        depth: 0,
        key: 'users',
        name: 'Usuarios',
        is_active: true,
        actions: {
          list: { allowed: true, inherited: true, override: null },
          view: { allowed: false, inherited: true, override: 'revoke' },
          create: { allowed: true, inherited: false, override: 'grant' },
          export: null,
        },
      },
    ])

    expect(rows[0]?.available).toEqual(['list', 'view', 'create'])
    expect(rows[0]?.inherited).toEqual(['list', 'view'])
    expect(selection[7]).toEqual(['list', 'create'])
  })
})
