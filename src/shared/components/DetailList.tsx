import type { ReactNode } from 'react'

export interface DetailItem {
  label: string
  value: ReactNode
  /** Ocupa las dos columnas */
  wide?: boolean
}

/** Lista "etiqueta: valor" para pantallas de detalle. */
export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className={item.wide ? 'sm:col-span-2' : undefined}>
          <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.label}</dt>
          <dd className="mt-1 text-sm">{item.value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
