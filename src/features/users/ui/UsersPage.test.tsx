import { screen, waitFor, within } from '@testing-library/react'
import { http as mswHttp } from 'msw/http'
import { db } from '@/test/db'
import { fail } from '@/test/handlers'
import { renderRoutes } from '@/test/render'
import { server } from '@/test/server'
import { usersRoutes } from '../index'

const renderAt = (route: string, user = {}) => renderRoutes(usersRoutes, { route, user })

describe('Usuarios', () => {
  describe('listado', () => {
    it('lista los usuarios con paginación', async () => {
      renderAt('/seguridad/usuarios')

      expect(await screen.findByText('ana@example.com')).toBeInTheDocument()
      expect(screen.getByText('Mostrando 1–2 de 2')).toBeInTheDocument()
    })

    it('filtra por búsqueda (con debounce) y lo guarda en la URL', async () => {
      const { user, router } = renderAt('/seguridad/usuarios')
      await screen.findByText('ana@example.com')

      await user.type(screen.getByLabelText('Buscar por nombre o correo'), 'ana')

      await waitFor(() => expect(screen.queryByText('admin@admin.com')).not.toBeInTheDocument())
      expect(router.state.location.search).toContain('search=ana')
    })

    it('oculta las acciones sin permiso', async () => {
      renderAt('/seguridad/usuarios', { isSuperAdmin: false, permissions: ['users.list'] })
      await screen.findByText('ana@example.com')

      expect(screen.queryByRole('link', { name: /nuevo usuario/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /exportar/i })).not.toBeInTheDocument()
    })

    it('elimina con confirmación', async () => {
      const { user } = renderAt('/seguridad/usuarios')
      await screen.findByText('ana@example.com')

      await user.click(screen.getByRole('button', { name: 'Acciones de Ana López' }))
      await user.click(await screen.findByRole('menuitem', { name: 'Eliminar' }))
      await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Eliminar' }))

      await waitFor(() => expect(screen.queryByText('ana@example.com')).not.toBeInTheDocument())
      expect(db.users).toHaveLength(1)
    })

    it('muestra el error del servidor y permite reintentar', async () => {
      server.use(mswHttp.get('*/api/v1/users', () => fail(500, 'SERVER_ERROR', 'Error interno del servidor.')))
      renderAt('/seguridad/usuarios')

      expect(await screen.findByText('Error interno del servidor.')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument()
    })

    it('abre el detalle en su propia pantalla y regresa al listado con el icono de volver', async () => {
      const { user, router } = renderAt('/seguridad/usuarios?search=ana')

      await user.click(await screen.findByRole('link', { name: /Ana López/ }))

      expect(await screen.findByRole('heading', { name: 'Ana López' })).toBeInTheDocument()
      expect(router.state.location.pathname).toBe('/seguridad/usuarios/2')

      await user.click(screen.getByRole('link', { name: 'Volver al listado' }))
      await waitFor(() => expect(router.state.location.pathname).toBe('/seguridad/usuarios'))
      // Conserva los filtros con los que se salió del listado
      expect(router.state.location.search).toBe('?search=ana')
    })
  })

  describe('formulario', () => {
    it('crea un usuario y abre su detalle', async () => {
      const { user, router } = renderAt('/seguridad/usuarios/nuevo')

      await user.type(await screen.findByLabelText('Nombre'), 'Pedro Ruiz')
      await user.type(screen.getByLabelText('Correo electrónico'), 'pedro@example.com')
      await user.type(screen.getByLabelText('Contraseña'), 'Secreto123')
      await user.click(screen.getByRole('combobox', { name: 'Perfil' }))
      await user.click(await screen.findByRole('option', { name: 'Consulta' }))
      await user.click(screen.getByRole('button', { name: 'Crear usuario' }))

      expect(await screen.findByText('Usuario creado')).toBeInTheDocument()
      expect(await screen.findByRole('heading', { name: 'Pedro Ruiz' })).toBeInTheDocument()
      expect(router.state.location.pathname).toMatch(/^\/seguridad\/usuarios\/\d+$/)
      expect(db.users.find((u) => u.email === 'pedro@example.com')?.role?.name).toBe('viewer')
    })

    it('valida en el cliente antes de llamar a la API', async () => {
      const { user } = renderAt('/seguridad/usuarios/nuevo')

      await user.click(await screen.findByRole('button', { name: 'Crear usuario' }))

      expect(await screen.findByText('Ingresa el nombre')).toBeInTheDocument()
      expect(screen.getByLabelText('Nombre')).toHaveAttribute('aria-invalid', 'true')
    })

    it('muestra en el campo y en el aviso los errores 422 de Laravel', async () => {
      const { user } = renderAt('/seguridad/usuarios/nuevo')

      await user.type(await screen.findByLabelText('Nombre'), 'Otra Ana')
      await user.type(screen.getByLabelText('Correo electrónico'), 'ana@example.com')
      await user.type(screen.getByLabelText('Contraseña'), 'Secreto123')
      await user.click(screen.getByRole('combobox', { name: 'Perfil' }))
      await user.click(await screen.findByRole('option', { name: 'Consulta' }))
      await user.click(screen.getByRole('button', { name: 'Crear usuario' }))

      expect(await screen.findByText('El valor del campo correo electrónico ya está en uso.')).toBeInTheDocument()
      expect(screen.getByText('Datos inválidos')).toBeInTheDocument()
    })

    it('muestra tal cual cualquier otro error del backend', async () => {
      server.use(mswHttp.post('*/api/v1/users', () => fail(409, 'CONFLICT', 'No se puede crear el usuario en este momento.')))
      const { user } = renderAt('/seguridad/usuarios/nuevo')

      await user.type(await screen.findByLabelText('Nombre'), 'Luis')
      await user.type(screen.getByLabelText('Correo electrónico'), 'luis@example.com')
      await user.type(screen.getByLabelText('Contraseña'), 'Secreto123')
      await user.click(screen.getByRole('combobox', { name: 'Perfil' }))
      await user.click(await screen.findByRole('option', { name: 'Consulta' }))
      await user.click(screen.getByRole('button', { name: 'Crear usuario' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('No se puede crear el usuario en este momento.')
    })

    it('carga los datos al editar y permite ver la contraseña', async () => {
      const { user } = renderAt('/seguridad/usuarios/2/editar')

      expect(await screen.findByLabelText('Nombre')).toHaveValue('Ana López')
      const password = screen.getByLabelText('Contraseña')
      expect(password).toHaveAttribute('type', 'password')

      await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
      expect(password).toHaveAttribute('type', 'text')
    })

    it('muestra "No encontrado" si el usuario no existe', async () => {
      renderAt('/seguridad/usuarios/999/editar')

      expect(await screen.findByText('No encontrado')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /reintentar/i })).not.toBeInTheDocument()
    })
  })

  it('edita los permisos del usuario en su propia pantalla', async () => {
    let body: unknown
    server.use(
      mswHttp.put('*/api/v1/users/:id/permissions', async ({ request }) => {
        body = await request.json()
        return Response.json({ success: true, message: 'OK', data: { grants: 1, revokes: 0 } })
      }),
    )
    const { user, router } = renderAt('/seguridad/usuarios/2/permisos')

    await user.click(await screen.findByRole('checkbox', { name: 'Auditoría: Exportar' }))
    await user.click(screen.getByRole('button', { name: 'Guardar permisos' }))

    await waitFor(() => expect(body).toBeDefined())
    expect(body).toEqual({
      permissions: [
        { module_id: 2, actions: ['list', 'view', 'create', 'update'] },
        { module_id: 4, actions: ['list', 'export'] },
      ],
    })
    await waitFor(() => expect(router.state.location.pathname).toBe('/seguridad/usuarios/2'))
  })
})
