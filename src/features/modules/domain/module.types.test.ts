import { toParentOptions, type ModuleTreeNode } from './module.types'

const node = (id: number, name: string, children: ModuleTreeNode[] = []): ModuleTreeNode => ({
  id, parent_id: null, key: name, name, icon: null, route: null, order: 0, is_active: true, children,
})

describe('toParentOptions', () => {
  const tree = [node(1, 'Seguridad', [node(2, 'Usuarios', [node(5, 'Sub')]), node(3, 'Perfiles')]), node(4, 'Auditoría')]

  it('aplana el árbol con su profundidad', () => {
    expect(toParentOptions(tree)).toEqual([
      { id: 1, name: 'Seguridad', depth: 0 },
      { id: 2, name: 'Usuarios', depth: 1 },
      { id: 5, name: 'Sub', depth: 2 },
      { id: 3, name: 'Perfiles', depth: 1 },
      { id: 4, name: 'Auditoría', depth: 0 },
    ])
  })

  it('excluye el módulo editado y sus descendientes (evita ciclos)', () => {
    expect(toParentOptions(tree, 2).map((o) => o.id)).toEqual([1, 3, 4])
  })
})
