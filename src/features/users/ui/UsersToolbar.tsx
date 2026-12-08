import { SearchInput } from '@/shared/components/SearchInput'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import type { RoleOption } from '../domain/user.types'

const ALL = 'all'

interface UsersToolbarProps {
  filters: Record<string, string | undefined>
  onFilterChange: (key: string, value: string | undefined) => void
  roles: RoleOption[]
}

export function UsersToolbar({ filters, onFilterChange, roles }: UsersToolbarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center" data-tour="filters">
      <SearchInput value={filters.search} onChange={(v) => onFilterChange('search', v)} placeholder="Buscar por nombre o correo" />
      <Select value={filters.is_active ?? ALL} onValueChange={(v) => onFilterChange('is_active', v === ALL ? undefined : v)}>
        <SelectTrigger className="w-full sm:w-44" aria-label="Filtrar por estado">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Todos los estados</SelectItem>
          <SelectItem value="1">Activos</SelectItem>
          <SelectItem value="0">Inactivos</SelectItem>
        </SelectContent>
      </Select>
      <Select value={filters.role_id ?? ALL} onValueChange={(v) => onFilterChange('role_id', v === ALL ? undefined : v)}>
        <SelectTrigger className="w-full sm:w-48" aria-label="Filtrar por perfil">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Todos los perfiles</SelectItem>
          {roles.map((role) => (
            <SelectItem key={role.id} value={String(role.id)}>
              {role.display_name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
