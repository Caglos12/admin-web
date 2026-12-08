import { cn } from './utils'

/** Tonos de color semánticos para badges, iconos y avisos (definidos en index.css). */
export type Tone = 'primary' | 'success' | 'warning' | 'info' | 'destructive' | 'muted'

const TONES: Record<Tone, string> = {
  primary: 'border-primary/20 bg-primary/10 text-primary',
  success: 'border-success/25 bg-success/10 text-success',
  warning: 'border-warning/25 bg-warning/10 text-warning',
  info: 'border-info/25 bg-info/10 text-info',
  destructive: 'border-destructive/25 bg-destructive/10 text-destructive',
  muted: 'border-border bg-muted text-muted-foreground',
}

export function toneClass(tone: Tone, className?: string): string {
  return cn(TONES[tone], className)
}

/** Colores de acento rotativos (tarjetas de módulos, avatares…). */
const ACCENTS = [
  'bg-chart-1/15 text-chart-1',
  'bg-chart-2/15 text-chart-2',
  'bg-chart-3/15 text-chart-3',
  'bg-chart-4/15 text-chart-4',
  'bg-chart-5/15 text-chart-5',
  'bg-chart-6/15 text-chart-6',
]

export function accentClass(index: number): string {
  return ACCENTS[Math.abs(index) % ACCENTS.length] as string
}

/** Asterisco rojo de campo obligatorio vía CSS: se ve, pero no ensucia el nombre accesible del campo. */
export const REQUIRED_MARK = "after:-ml-1 after:text-destructive after:content-['*']"
