import { screen, waitFor, within } from '@testing-library/react'
import { db } from '@/test/db'
import { renderRoutes } from '@/test/render'
import { rolesRoutes } from '../index'

const renderAt = (route: string) => renderRoutes(rolesRoutes, { route })

describe('Perfiles', () => {
  it('lista perfiles y no ofrece acciones sobre el protegido', async () => {
    renderAt('/seguridad/perfiles')

    expect(await screen.findByText('Consulta')).toBeInTheDocument()
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
    expect(screen.getByRole('switch', { name: /Super Administrador/ })).toBeDisabled()
  })

  it('crea un perfil sugiriendo la clave a partir del nombre', async () => {
    const { user, router } = renderAt('/seguridad/perfiles/nuevo')

    await user.type(await screen.findByLabelText('Nombre'), 'Supervisor de Ventas')
    expect(screen.getByLabelText('Clave')).toHaveValue('supervisor-de-ventas')

    await user.click(screen.getByRole('button', { name: 'Crear perfil' }))

    expect(await screen.findByRole('heading', { name: 'Supervisor de Ventas' })).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/seguridad\/perfiles\/\d+$/)
  })

  it('pinta en el campo la clave duplicada que rechaza el backend', async () => {
    const { user } = renderAt('/seguridad/perfiles/nuevo')

    await user.type(await screen.findByLabelText('Nombre'), 'Viewer')
    await user.click(screen.getByRole('button', { name: 'Crear perfil' }))

    expect(await screen.findByText('El valor del campo clave ya está en uso.')).toBeInTheDocument()
    expect(screen.getByLabelText('Clave')).toHaveAttribute('aria-invalid', 'true')
  })

  it('informa por qué no se puede eliminar un perfil en uso (409)', async () => {
    const { user } = renderAt('/seguridad/perfiles')
    await screen.findByText('Consulta')

    await user.click(screen.getByRole('button', { name: 'Acciones de Administrador' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Eliminar' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText(/tiene 1 usuario\(s\) asignado\(s\)/)).toBeInTheDocument()
    expect(db.roles).toHaveLength(3)
  })

  it('muestra el detalle con sus permisos otorgados', async () => {
    renderAt('/seguridad/perfiles/2')

    expect(await screen.findByRole('heading', { name: 'Administrador' })).toBeInTheDocument()
    // Módulos otorgados (Usuarios y Auditoría) con sus acciones
    expect(await screen.findByText('Auditoría')).toBeInTheDocument()
    expect(screen.getAllByText('Listar')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Volver al listado' })).toHaveAttribute('href', '/seguridad/perfiles')
  })

  it('el perfil protegido es de solo lectura', async () => {
    renderAt('/seguridad/perfiles/1')

    expect(await screen.findByText('Perfil del sistema')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /editar/i })).not.toBeInTheDocument()
  })

  it('guarda la matriz de permisos del perfil', async () => {
    const { user, router } = renderAt('/seguridad/perfiles/2/permisos')

    const save = await screen.findByRole('button', { name: 'Guardar permisos' })
    expect(save).toBeDisabled()

    await user.click(await screen.findByRole('checkbox', { name: 'Perfiles: todos los permisos' }))
    await user.click(save)

    expect(await screen.findByText(/Se están aplicando a 1 usuario/)).toBeInTheDocument()
    await waitFor(() => expect(db.rolePermissions[2]?.[3]).toEqual(['list', 'view', 'create', 'update', 'delete', 'deactivate', 'export']))
    await waitFor(() => expect(router.state.location.pathname).toBe('/seguridad/perfiles/2'))
  })
})
