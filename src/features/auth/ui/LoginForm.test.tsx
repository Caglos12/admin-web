import { screen, waitFor } from '@testing-library/react'
import { useSessionStore } from '@/shared/auth/session.store'
import { renderWithProviders } from '@/test/render'
import { LoginPage } from './LoginPage'

const renderLogin = () =>
  renderWithProviders(<LoginPage />, { route: '/login', path: '/login', user: null, routes: [{ path: '/', element: <p>Inicio</p> }] })

describe('Login', () => {
  it('valida los campos antes de llamar a la API', async () => {
    const { user } = renderLogin()

    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByText('Ingresa un correo válido')).toBeInTheDocument()
    expect(screen.getByText('Ingresa tu contraseña')).toBeInTheDocument()
  })

  it('muestra el mensaje de la API con credenciales incorrectas', async () => {
    const { user } = renderLogin()

    await user.type(screen.getByLabelText('Correo electrónico'), 'admin@admin.com')
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Las credenciales proporcionadas son incorrectas.')
    expect(useSessionStore.getState().tokens).toBeNull()
  })

  it('permite mostrar y ocultar la contraseña', async () => {
    const { user } = renderLogin()
    const password = screen.getByLabelText('Contraseña')
    expect(password).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(password).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  it('avisa cuando la sesión expiró', () => {
    useSessionStore.getState().clear('expired')
    renderLogin()

    expect(screen.getByText('Tu sesión expiró')).toBeInTheDocument()
  })

  it('guarda la sesión y navega al inicio', async () => {
    const { user } = renderLogin()

    await user.type(screen.getByLabelText('Correo electrónico'), 'admin@admin.com')
    await user.type(screen.getByLabelText('Contraseña'), 'Admin123*')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByText('Inicio')).toBeInTheDocument()
    await waitFor(() => expect(useSessionStore.getState().user?.isSuperAdmin).toBe(true))
    expect(useSessionStore.getState().tokens?.refreshToken).toBe('refresh-1')
  })
})
