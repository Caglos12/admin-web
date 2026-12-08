import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

/** Transición suave al cambiar de página. Respeta "reducir movimiento" del sistema. */
export function PageTransition({ children, id }: { children: ReactNode; id: string }) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      key={id}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="flex flex-col gap-6"
    >
      {children}
    </motion.div>
  )
}
