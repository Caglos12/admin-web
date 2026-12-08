import { motion } from 'motion/react'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { useCan } from '@/shared/auth/permissions'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { useBackState } from '@/shared/hooks/use-back-state'
import { resolveIcon } from '@/shared/lib/icons'
import { accentClass } from '@/shared/lib/tones'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import type { ModuleRef } from '../application/use-modules-page'
import { modulePaths, type ModuleTreeNode } from '../domain/module.types'

interface ModuleTreeProps {
  nodes: ModuleTreeNode[]
  onDelete: (module: ModuleRef) => void
}

/** Vista jerárquica del menú tal como lo verá el usuario. */
export function ModuleTree({ nodes, onDelete }: ModuleTreeProps) {
  return (
    <ul className="divide-y rounded-lg border bg-card">
      <TreeLevel nodes={nodes} depth={0} branch={0} onDelete={onDelete} />
    </ul>
  )
}

function TreeLevel({ nodes, depth, branch, onDelete }: ModuleTreeProps & { depth: number; branch: number }) {
  const can = useCan()
  const state = useBackState()

  return nodes.map((node, index) => {
    const Icon = resolveIcon(node.icon)
    // Cada rama raíz toma un color y sus hijos lo heredan.
    const color = depth === 0 ? index : branch
    return (
      <motion.li key={node.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.03 }}>
        <div className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted/50" style={{ paddingLeft: 12 + depth * 24 }}>
          <span className={cn('grid size-8 shrink-0 place-items-center rounded-md', accentClass(color))}>
            <Icon className="size-4" />
          </span>
          <Link to={modulePaths.detail(node.id)} state={state} className="group min-w-0 flex-1">
            <p className="truncate font-medium group-hover:text-primary group-hover:underline">{node.name}</p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {node.key} {node.route && `· ${node.route}`}
            </p>
          </Link>
          <StatusBadge active={node.is_active} />
          {can('modules.update') && (
            <Button variant="ghost" size="icon" className="size-8" asChild>
              <Link to={modulePaths.edit(node.id)} state={state} aria-label={`Editar ${node.name}`}>
                <Pencil />
              </Link>
            </Button>
          )}
          {can('modules.delete') && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={node.children.length > 0}
              title={node.children.length > 0 ? 'Tiene submódulos' : undefined}
              onClick={() => onDelete(node)}
              aria-label={`Eliminar ${node.name}`}
            >
              <Trash2 />
            </Button>
          )}
        </div>
        {node.children.length > 0 && (
          <ul className="divide-y border-t">
            <TreeLevel nodes={node.children} depth={depth + 1} branch={color} onDelete={onDelete} />
          </ul>
        )}
      </motion.li>
    )
  })
}
