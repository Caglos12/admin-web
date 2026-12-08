import { activityTitle, splitProperties } from './activity.types'

describe('activityTitle', () => {
  it('traduce los eventos de modelo', () => {
    expect(activityTitle({ description: 'created', event: 'created', subject_type: 'role' })).toBe('Creación de perfil')
  })

  it('respeta las descripciones propias', () => {
    expect(activityTitle({ description: 'Inicio de sesión', event: 'login', subject_type: 'user' })).toBe('Inicio de sesión')
  })
})

describe('splitProperties', () => {
  it('compara old vs attributes y separa los datos extra', () => {
    const { changes, extra } = splitProperties({ old: { name: 'a', active: true }, attributes: { name: 'b', active: true }, ip: '1.1.1.1' })

    expect(changes).toEqual([
      { field: 'name', before: 'a', after: 'b', changed: true },
      { field: 'active', before: true, after: true, changed: false },
    ])
    expect(extra).toEqual({ ip: '1.1.1.1' })
  })
})
