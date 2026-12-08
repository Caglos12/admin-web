import { screen } from '@testing-library/react'
import { db } from '@/test/db'
import { renderRoutes } from '@/test/render'
import { modulesRoutes } from '../index'

const renderAt = (route: string) => renderRoutes(modulesRoutes, { route })

describe('Módulos', () => {
  it('muestra el árbol del menú', async () => {
    renderAt('/seguridad/modulos')

    expect(await screen.findByText('Seguridad')).toBeInTheDocument()
    expect(screen.getByText('Perfiles')).toBeInTheDocument()
    // No se puede eliminar un módulo con hijos
    expect(screen.getByRole('button', { name: 'Eliminar Seguridad' })).toBeDisabled()
  })

  it('crea un módulo hijo y abre su detalle con los 7 permisos', async () => {
    const { user } = renderAt('/seguridad/modulos/nuevo')

    await user.type(await screen.findByLabelText('Nombre'), 'Inventario')
    await user.type(screen.getByLabelText('Clave'), 'inventory')
    await user.click(screen.getByRole('combobox', { name: 'Módulo padre' }))
    await user.click(await screen.findByRole('option', { name: 'Seguridad' }))
    await user.type(screen.getByLabelText('Ruta'), '/inventario')
    await user.click(screen.getByRole('button', { name: 'Crear módulo' }))

    expect(await screen.findByText('Módulo creado con sus 7 permisos')).toBeInTheDocument()
    expect(db.modules.find((m) => m.key === 'inventory')).toMatchObject({ parent_id: 1, route: '/inventario', order: 0 })
    expect(await screen.findByText('inventory.export')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Seguridad' })).toBeInTheDocument()
  })

  it('valida el formato de la clave', async () => {
    const { user } = renderAt('/seguridad/modulos/nuevo')

    await user.type(await screen.findByLabelText('Nombre'), 'X')
    await user.type(screen.getByLabelText('Clave'), 'Con.Punto')
    await user.click(screen.getByRole('button', { name: 'Crear módulo' }))

    expect(await screen.findByText(/Minúsculas, números/)).toBeInTheDocument()
  })

  it('al editar no permite cambiar la clave', async () => {
    renderAt('/seguridad/modulos/2/editar')

    expect(await screen.findByLabelText('Nombre')).toHaveValue('Usuarios')
    expect(screen.getByLabelText('Clave')).toBeDisabled()
  })
})
