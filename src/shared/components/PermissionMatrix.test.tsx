import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { PermissionSelection } from '@/shared/domain/permissions'
import { PermissionMatrix, type PermissionMatrixRow } from './PermissionMatrix'

const rows: PermissionMatrixRow[] = [
  { module_id: 1, parent_id: null, depth: 0, key: 'users', name: 'Usuarios', is_active: true, available: ['list', 'view', 'create', 'update', 'delete', 'deactivate', 'export'], inherited: ['list', 'view'] },
]

function Harness({ initial, showInheritance = false }: { initial: PermissionSelection; showInheritance?: boolean }) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <PermissionMatrix rows={rows} value={value} onChange={setValue} showInheritance={showInheritance} />
      <output data-testid="value">{JSON.stringify(value)}</output>
    </>
  )
}

describe('PermissionMatrix', () => {
  it('marca una acción individual', async () => {
    render(<Harness initial={{ 1: ['list'] }} />)

    await userEvent.click(screen.getByRole('checkbox', { name: 'Usuarios: Crear' }))

    expect(screen.getByTestId('value')).toHaveTextContent('{"1":["list","create"]}')
  })

  it('"Todo" marca y luego desmarca la fila completa', async () => {
    render(<Harness initial={{}} />)
    const all = screen.getByRole('checkbox', { name: 'Usuarios: todos los permisos' })

    await userEvent.click(all)
    expect(screen.getByRole('checkbox', { name: 'Usuarios: Exportar' })).toBeChecked()

    await userEvent.click(all)
    expect(screen.getByTestId('value')).toHaveTextContent('{"1":[]}')
  })

  it('el encabezado de una acción la aplica a todos los módulos', async () => {
    render(<Harness initial={{}} />)

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))

    expect(screen.getByRole('checkbox', { name: 'Usuarios: Eliminar' })).toBeChecked()
  })

  it('muestra la leyenda de diferencias contra el perfil', () => {
    render(<Harness initial={{ 1: ['list'] }} showInheritance />)

    expect(screen.getByText('Retirado (el perfil sí lo tiene)')).toBeInTheDocument()
  })
})
