import { act, render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { signIn } from '@/test/render'
import { GuestOnly, RequireAuth, RequirePermission } from './guards'

function renderRoutes(initial: string) {
  const router = createMemoryRouter(
    [
      { element: <GuestOnly />, children: [{ path: '/login', element: <p>Login</p> }] },
      {
        element: <RequireAuth />,
        children: [
          { path: '/', element: <p>Inicio</p> },
          { path: '/403', element: <p>Sin permiso</p> },
          {
            element: <RequirePermission />,
            children: [{ path: '/seguridad/usuarios', element: <p>Usuarios</p>, handle: { permission: 'users.list' } }],
          },
        ],
      },
    ],
    { initialEntries: [initial] },
  )
  render(<RouterProvider router={router} />)
  return router
}

describe('guards', () => {
  it('sin sesión redirige al login recordando la ruta', () => {
    const router = renderRoutes('/seguridad/usuarios')

    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(router.state.location.state).toEqual({ from: '/seguridad/usuarios' })
  })

  it('con sesión no deja volver al login', () => {
    signIn()
    renderRoutes('/login')

    expect(screen.getByText('Inicio')).toBeInTheDocument()
  })

  it('al iniciar sesión regresa a la ruta que pidió originalmente', async () => {
    const router = renderRoutes('/seguridad/usuarios')
    expect(screen.getByText('Login')).toBeInTheDocument()

    act(() => {
      signIn({ isSuperAdmin: false, permissions: ['users.list'] })
    })

    expect(await screen.findByText('Usuarios')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/seguridad/usuarios')
  })

  it('sin el permiso de la ruta manda a 403', () => {
    signIn({ isSuperAdmin: false, permissions: ['roles.list'] })
    renderRoutes('/seguridad/usuarios')

    expect(screen.getByText('Sin permiso')).toBeInTheDocument()
  })

  it('con el permiso muestra la página', () => {
    signIn({ isSuperAdmin: false, permissions: ['users.list'] })
    renderRoutes('/seguridad/usuarios')

    expect(screen.getByText('Usuarios')).toBeInTheDocument()
  })
})
