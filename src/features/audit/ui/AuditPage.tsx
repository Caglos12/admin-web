import { useMemo } from 'react'
import { Eye } from 'lucide-react'
import { Link } from 'react-router'
import { DataTable } from '@/shared/components/DataTable'
import { DataTablePagination } from '@/shared/components/DataTablePagination'
import { PageHeader } from '@/shared/components/PageHeader'
import { QueryError } from '@/shared/components/QueryError'
import { ToneBadge } from '@/shared/components/StatusBadge'
import { useBackState } from '@/shared/hooks/use-back-state'
import { columnHelper } from '@/shared/lib/data-table'
import { formatDateTime } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useAuditPage } from '../application/use-audit-page'
import { EVENT_LABELS, LOG_NAMES, activityTitle, auditPaths, eventTone, type Activity } from '../domain/activity.types'

const col = columnHelper<Activity>()

export function AuditPage() {
  const page = useAuditPage()
  const state = useBackState()
  const { params } = page.list

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor('created_at', {
          header: 'Fecha',
          cell: ({ row }) => (
            <Link to={auditPaths.detail(row.original.id)} state={state} className="whitespace-nowrap hover:text-primary hover:underline">
              {formatDateTime(row.original.created_at)}
            </Link>
          ),
        }),
        col.accessor('log_name', {
          header: 'Área',
          enableSorting: false,
          cell: (info) => <Badge variant="outline">{LOG_NAMES[info.getValue() ?? ''] ?? info.getValue() ?? '—'}</Badge>,
        }),
        col.accessor('event', {
          header: 'Evento',
          enableSorting: false,
          cell: (info) => <ToneBadge tone={eventTone(info.getValue())}>{EVENT_LABELS[info.getValue() ?? ''] ?? info.getValue() ?? '—'}</ToneBadge>,
        }),
        col.accessor('description', { header: 'Descripción', enableSorting: false, cell: ({ row }) => activityTitle(row.original) }),
        col.display({
          id: 'subject',
          header: 'Registro',
          cell: ({ row }) => (row.original.subject_type ? <code className="text-xs">{`${row.original.subject_type} #${row.original.subject_id}`}</code> : '—'),
        }),
        col.display({ id: 'causer', header: 'Realizado por', cell: ({ row }) => row.original.causer?.name ?? 'Sistema' }),
        col.display({
          id: 'details',
          header: () => <span className="sr-only">Detalle</span>,
          cell: ({ row }) => (
            <Button variant="ghost" size="icon" className="size-8" asChild>
              <Link to={auditPaths.detail(row.original.id)} state={state} aria-label="Ver detalle">
                <Eye />
              </Link>
            </Button>
          ),
        }),
      ]),
    [state],
  )

  return (
    <>
      <PageHeader title="Auditoría" description="Bitácora de cambios y accesos al sistema." />

      <div className="flex flex-col gap-2 sm:flex-row" data-tour="filters">
        <Select value={params.filters.log_name ?? 'all'} onValueChange={(v) => page.list.setFilter('log_name', v === 'all' ? undefined : v)}>
          <SelectTrigger className="w-full sm:w-48" aria-label="Filtrar por área">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las áreas</SelectItem>
            {Object.entries(LOG_NAMES).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={params.filters.event ?? 'all'} onValueChange={(v) => page.list.setFilter('event', v === 'all' ? undefined : v)}>
          <SelectTrigger className="w-full sm:w-56" aria-label="Filtrar por evento">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los eventos</SelectItem>
            {Object.entries(EVENT_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {page.query.isError ? (
        <QueryError error={page.query.error} onRetry={() => page.query.refetch()} />
      ) : (
        <div>
          <DataTable
            columns={columns}
            data={page.query.data?.data ?? []}
            sort={params.sort}
            onSortChange={page.list.setSort}
            isLoading={page.query.isLoading}
            isFetching={page.query.isFetching}
            getRowId={(a) => String(a.id)}
            empty="Sin actividad registrada"
          />
          <DataTablePagination meta={page.query.data?.meta} onPageChange={page.list.setPage} onPerPageChange={page.list.setPerPage} />
        </div>
      )}
    </>
  )
}
