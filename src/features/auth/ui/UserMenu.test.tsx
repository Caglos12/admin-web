import { screen, waitFor } from '@testing-library/react'
import { useSessionStore } from '@/shared/auth/session.store'
import { renderWithProviders } from '@/test/render'
import { UserMenu } from './UserMenu'

describe('UserMenu', () => {
  it('cierra sesión, limpia el store y manda al login', async () => {
    const { user } = renderWithProviders(<UserMenu />, { routes: [{ path: '/login', element: <p>Pantalla de login</p> }] })

    await user.click(screen.getByRole('button', { name: 'Menú de usuario' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Cerrar sesión' }))

    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument()
    await waitFor(() => expect(useSessionStore.getState().tokens).toBeNull())
  })

  it('ofrece repetir el recorrido guiado si se inyecta la acción', async () => {
    const onStartTour = vi.fn<() => void>()
    const { user } = renderWithProviders(<UserMenu onStartTour={onStartTour} />)

    await user.click(screen.getByRole('button', { name: 'Menú de usuario' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Ver recorrido guiado' }))

    expect(onStartTour).toHaveBeenCalledOnce()
  })
})
