import { screen } from '@testing-library/react'
import { SidebarProvider } from '@/shared/ui/sidebar'
import { renderWithProviders } from '@/test/render'
import { SidebarNav } from './SidebarNav'

describe('SidebarNav', () => {
  it('construye el menú con GET /auth/menu y abre la rama activa', async () => {
    renderWithProviders(
      <SidebarProvider>
        <SidebarNav />
      </SidebarProvider>,
      { route: '/seguridad/usuarios' },
    )

    expect(await screen.findByText('Seguridad')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Usuarios' })).toHaveAttribute('href', '/seguridad/usuarios')
    expect(screen.getByRole('link', { name: 'Auditoría' })).toHaveAttribute('href', '/auditoria')
  })
})
