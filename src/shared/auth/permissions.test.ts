import { can, canAny } from './permissions'
import type { SessionUser } from './session.store'

const user: SessionUser = { id: 2, name: 'Ana', email: 'a@a.com', roleName: 'Admin', isSuperAdmin: false, permissions: ['users.list', 'users.view'] }

describe('can', () => {
  it('valida el permiso "{modulo}.{accion}"', () => {
    expect(can(user, 'users.list')).toBe(true)
    expect(can(user, 'users.delete')).toBe(false)
  })

  it('el super admin tiene todos los permisos', () => {
    expect(can({ ...user, isSuperAdmin: true, permissions: [] }, 'modules.delete')).toBe(true)
  })

  it('sin sesión no hay permisos', () => {
    expect(can(null, 'users.list')).toBe(false)
  })

  it('canAny acepta si tiene al menos uno', () => {
    expect(canAny(user, ['roles.list', 'users.view'])).toBe(true)
    expect(canAny(user, ['roles.list'])).toBe(false)
  })
})
