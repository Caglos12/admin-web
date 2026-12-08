import { z } from 'zod'

export interface Module {
  id: number
  parent_id: number | null
  key: string
  name: string
  description: string | null
  icon: string | null
  route: string | null
  order: number
  is_active: boolean
  parent?: { id: number; key: string; name: string } | null
  permissions?: { id: number; name: string; action: string }[]
  created_at: string | null
  updated_at: string | null
}

export interface ModuleTreeNode {
  id: number
  parent_id: number | null
  key: string
  name: string
  icon: string | null
  route: string | null
  order: number
  is_active: boolean
  children: ModuleTreeNode[]
}

export interface ParentOption {
  id: number
  name: string
  depth: number
}

export const MODULE_FILTERS = ['search', 'is_active', 'parent_id'] as const
export const NO_PARENT = 'none'

/** Árbol → lista plana con profundidad, omitiendo la rama `excludeId` (evita ciclos). */
export function toParentOptions(nodes: ModuleTreeNode[], excludeId?: number, depth = 0): ParentOption[] {
  return nodes.flatMap((node) =>
    node.id === excludeId ? [] : [{ id: node.id, name: node.name, depth }, ...toParentOptions(node.children, excludeId, depth + 1)],
  )
}

export function moduleFormSchema(mode: 'create' | 'edit') {
  return z.object({
    key:
      mode === 'create'
        ? z
            .string()
            .trim()
            .min(1, 'Ingresa la clave')
            .max(60, 'Máximo 60 caracteres')
            .regex(/^[a-z][a-z0-9]*(?:[-_][a-z0-9]+)*$/, 'Minúsculas, números, "-" o "_" (ej. inventario)')
        : z.string(),
    name: z.string().trim().min(1, 'Ingresa el nombre').max(120, 'Máximo 120 caracteres'),
    parent_id: z.string(),
    icon: z.string().max(80, 'Máximo 80 caracteres'),
    route: z.string().max(180, 'Máximo 180 caracteres'),
    order: z.string().regex(/^\d{1,5}$/, 'Ingresa un número entero (0 o mayor)'),
    description: z.string().max(255, 'Máximo 255 caracteres'),
  })
}

export type ModuleFormValues = z.infer<ReturnType<typeof moduleFormSchema>>

export const MODULE_FORM_FIELDS = ['key', 'name', 'parent_id', 'icon', 'route', 'order', 'description'] as const

export const modulePaths = {
  list: '/seguridad/modulos',
  create: '/seguridad/modulos/nuevo',
  detail: (id: number) => `/seguridad/modulos/${id}`,
  edit: (id: number) => `/seguridad/modulos/${id}/editar`,
}
