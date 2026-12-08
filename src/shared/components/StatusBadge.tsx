import { Badge } from '@/shared/ui/badge'
import { cn } from '@/shared/lib/utils'
import { toneClass, type Tone } from '@/shared/lib/tones'

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge variant="outline" className={toneClass(active ? 'success' : 'muted', 'gap-1.5')}>
      <span className={cn('size-1.5 rounded-full', active ? 'bg-success' : 'bg-muted-foreground')} />
      {active ? 'Activo' : 'Inactivo'}
    </Badge>
  )
}

/** Badge de color libre (perfil, evento de auditoría, etc.). */
export function ToneBadge({ tone = 'primary', children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <Badge variant="outline" className={toneClass(tone)}>
      {children}
    </Badge>
  )
}
