import type { ReactNode } from 'react'
import { useCan } from './permissions'

interface CanProps {
  permission: string
  children: ReactNode
  fallback?: ReactNode
}

/** Renderiza `children` solo si el usuario tiene el permiso. */
export function Can({ permission, children, fallback = null }: CanProps) {
  const can = useCan()
  return <>{can(permission) ? children : fallback}</>
}
