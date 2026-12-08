import { selectionToInput, toggleAction, toggleColumn, toggleRow, type PermissionAction } from './permissions'

const ALL: PermissionAction[] = ['list', 'view', 'create', 'update', 'delete', 'deactivate', 'export']

describe('matriz de permisos', () => {
  it('toggleAction marca y desmarca manteniendo el orden canónico', () => {
    let selection = toggleAction({}, 1, 'export')
    selection = toggleAction(selection, 1, 'list')
    expect(selection[1]).toEqual(['list', 'export'])
    expect(toggleAction(selection, 1, 'list')[1]).toEqual(['export'])
  })

  it('toggleRow marca todo y, si ya estaba todo, lo limpia', () => {
    const all = toggleRow({}, 5, ALL)
    expect(all[5]).toEqual(ALL)
    expect(toggleRow(all, 5, ALL)[5]).toEqual([])
  })

  it('toggleColumn aplica la acción solo a los módulos que la tienen', () => {
    const rows = [
      { module_id: 1, available: ALL },
      { module_id: 2, available: ['list'] as PermissionAction[] },
    ]
    const withExport = toggleColumn({}, rows, 'export')
    expect(withExport).toEqual({ 1: ['export'] })
    expect(toggleColumn(withExport, rows, 'export')[1]).toEqual([])
  })

  it('selectionToInput genera el body de la API sin módulos vacíos', () => {
    expect(selectionToInput({ 1: ['list'], 2: [] })).toEqual([{ module_id: 1, actions: ['list'] }])
  })
})
