import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import type { PaginationMeta } from '@/shared/api/types'
import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface Props {
  meta: PaginationMeta | undefined
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
  perPageOptions?: number[]
}

export function DataTablePagination({ meta, onPageChange, onPerPageChange, perPageOptions = [10, 15, 25, 50, 100] }: Props) {
  if (!meta) return null
  const { current_page: page, last_page: last, total, from, to, per_page: perPage } = meta

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 py-3 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        {total === 0 ? 'Sin resultados' : `Mostrando ${from}–${to} de ${total}`}
      </p>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Filas</span>
          <Select value={String(perPage)} onValueChange={(v) => onPerPageChange(Number(v))}>
            <SelectTrigger size="sm" className="w-18" aria-label="Filas por página">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {perPageOptions.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="text-sm">
          Página {page} de {Math.max(last, 1)}
        </span>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="size-8" disabled={page <= 1} onClick={() => onPageChange(1)} aria-label="Primera página">
            <ChevronsLeft />
          </Button>
          <Button variant="outline" size="icon" className="size-8" disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Página anterior">
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon" className="size-8" disabled={page >= last} onClick={() => onPageChange(page + 1)} aria-label="Página siguiente">
            <ChevronRight />
          </Button>
          <Button variant="outline" size="icon" className="size-8" disabled={page >= last} onClick={() => onPageChange(last)} aria-label="Última página">
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
