import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { useMenu, type MenuItem } from '@/features/auth'
import { useSessionStore } from '@/shared/auth/session.store'
import { PERMISSION_ACTION_LABELS } from '@/shared/domain/permissions'
import { resolveIcon } from '@/shared/lib/icons'
import { accentClass } from '@/shared/lib/tones'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

function leaves(items: MenuItem[]): MenuItem[] {
  return items.flatMap((item) => (item.children.length ? leaves(item.children) : item.route ? [item] : []))
}

export function HomePage() {
  const user = useSessionStore((s) => s.user)
  const { data: menu, isLoading } = useMenu()
  const modules = leaves(menu ?? [])

  return (
    <>
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary via-primary to-chart-6 p-6 text-primary-foreground shadow-sm">
        <div className="absolute -top-10 -right-10 size-40 rounded-full bg-white/10" aria-hidden />
        <div className="absolute -right-4 -bottom-16 size-32 rounded-full bg-white/10" aria-hidden />
        <h1 className="relative text-2xl font-semibold tracking-tight">Hola, {user?.name.split(' ')[0]} 👋</h1>
        <p className="relative text-sm text-primary-foreground/80">
          Perfil: <span className="font-medium text-primary-foreground">{user?.roleName ?? 'sin perfil'}</span>. Estos son los módulos a los que tienes acceso.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-32" />)}
        {modules.map((module, index) => {
          const Icon = resolveIcon(module.icon)
          return (
            <motion.div key={module.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
              <Link to={module.route ?? '/'} className="group block h-full">
                <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md">
                  <CardHeader>
                    <div className={cn('mb-2 flex size-10 items-center justify-center rounded-lg', accentClass(index))}>
                      <Icon className="size-5" />
                    </div>
                    <CardTitle className="flex items-center justify-between">
                      {module.name}
                      <ArrowRight className="size-4 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
                    </CardTitle>
                    <CardDescription className="flex flex-wrap gap-1 pt-1">
                      {module.permissions.map((action) => (
                        <Badge key={action} variant="outline" className="border-primary/20 bg-primary/5 font-normal text-primary">
                          {PERMISSION_ACTION_LABELS[action]}
                        </Badge>
                      ))}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </>
  )
}
