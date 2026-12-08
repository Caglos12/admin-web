import { screen, within } from '@testing-library/react'
import { renderRoutes } from '@/test/render'
import { auditRoutes } from '../index'

const renderAt = (route: string) => renderRoutes(auditRoutes, { route })

describe('Auditoría', () => {
  it('lista la bitácora y abre el detalle en su propia pantalla', async () => {
    const { user, router } = renderAt('/auditoria')

    expect(await screen.findAllByText('Inicio de sesión', { selector: 'td' })).toHaveLength(1)

    await user.click(screen.getAllByRole('link', { name: 'Ver detalle' })[0] as HTMLElement)

    expect(await screen.findByText(/127\.0\.0\.1/)).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/auditoria/1')
  })

  it('compara valores anteriores y nuevos', async () => {
    renderAt('/auditoria/2')

    const table = await screen.findByRole('table')
    expect(within(table).getByText('Lectura')).toBeInTheDocument()
    expect(within(table).getByText('Consulta')).toBeInTheDocument()
  })

  it('filtra por área desde la URL', async () => {
    renderAt('/auditoria?log_name=roles')

    expect(await screen.findByText('Perfil actualizado')).toBeInTheDocument()
    expect(screen.queryAllByText('Inicio de sesión', { selector: 'td' })).toHaveLength(0)
  })
})
