import { formatDateTime, initials, slugify } from './format'

describe('format', () => {
  it('slugify genera claves válidas', () => {
    expect(slugify('Supervisor de Ventas')).toBe('supervisor-de-ventas')
    expect(slugify('  Almacén Central ', '_')).toBe('almacen_central')
  })

  it('initials toma las dos primeras palabras', () => {
    expect(initials('Carlos Juárez Campos')).toBe('CJ')
  })

  it('formatDateTime tolera valores vacíos', () => {
    expect(formatDateTime(null)).toBe('—')
    expect(formatDateTime('no-es-fecha')).toBe('—')
  })
})
