import { DetailList } from '@/shared/components/DetailList'
import { EntityStatus } from '@/shared/components/EntityStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { ToneBadge } from '@/shared/components/StatusBadge'
import { useEntityId } from '@/shared/hooks/use-entity-id'
import { formatDateTime } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { useActivityDetail } from '../application/use-activity-detail'
import { EVENT_LABELS, LOG_NAMES, activityTitle, auditPaths, eventTone, formatValue } from '../domain/activity.types'

export function AuditDetailPage() {
  const id = useEntityId()
  const { query, changes, extra } = useActivityDetail(id)
  const hasExtra = Object.keys(extra).length > 0

  return (
    <EntityStatus query={query} backTo={auditPaths.list}>
      {(activity) => (
        <>
          <PageHeader backTo={auditPaths.list} title={activityTitle(activity)} description={`Registro #${activity.id} · ${formatDateTime(activity.created_at)}`} />

          <Card>
            <CardHeader>
              <CardTitle>Resumen</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList
                items={[
                  {
                    label: 'Evento',
                    value: <ToneBadge tone={eventTone(activity.event)}>{EVENT_LABELS[activity.event ?? ''] ?? activity.event ?? '—'}</ToneBadge>,
                  },
                  { label: 'Área', value: <Badge variant="outline">{LOG_NAMES[activity.log_name ?? ''] ?? activity.log_name ?? '—'}</Badge> },
                  { label: 'Realizado por', value: activity.causer?.name ?? 'Sistema' },
                  { label: 'Registro afectado', value: activity.subject_type ? <code>{`${activity.subject_type} #${activity.subject_id}`}</code> : '—' },
                  { label: 'Fecha', value: formatDateTime(activity.created_at) },
                ]}
              />
            </CardContent>
          </Card>

          {changes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Cambios</CardTitle>
                <CardDescription>Los campos modificados aparecen resaltados.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Campo</TableHead>
                      <TableHead>Antes</TableHead>
                      <TableHead>Después</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {changes.map((change) => (
                      <TableRow key={change.field} className={cn(change.changed && 'bg-info/5')}>
                        <TableCell className="font-mono text-xs">{change.field}</TableCell>
                        <TableCell className={cn('text-sm', change.changed && change.before !== undefined && 'text-destructive line-through decoration-destructive/40')}>
                          {formatValue(change.before)}
                        </TableCell>
                        <TableCell className={cn('text-sm', change.changed && 'font-medium text-success')}>{formatValue(change.after)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {hasExtra && (
            <Card>
              <CardHeader>
                <CardTitle>Datos adicionales</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="max-h-96 overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(extra, null, 2)}</pre>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </EntityStatus>
  )
}
