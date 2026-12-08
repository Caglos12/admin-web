import { motion } from 'motion/react'
import { Clock, KeyRound, LayoutGrid, ShieldCheck, UserX } from 'lucide-react'
import { useSessionStore } from '@/shared/auth/session.store'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { LoginForm } from './LoginForm'

const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'API Core'

const FEATURES = [
  { icon: LayoutGrid, text: 'Menú construido según tu perfil' },
  { icon: KeyRound, text: 'Permisos por módulo y por usuario' },
  { icon: ShieldCheck, text: 'Sesiones seguras con renovación automática' },
]

function SessionNotice() {
  const reason = useSessionStore((s) => s.endReason)
  if (!reason) return null

  return reason === 'expired' ? (
    <Alert className="border-warning/30 bg-warning/10 text-warning">
      <Clock />
      <AlertTitle>Tu sesión expiró</AlertTitle>
      <AlertDescription className="text-warning/90">Inicia sesión de nuevo para continuar donde te quedaste.</AlertDescription>
    </Alert>
  ) : (
    <Alert variant="destructive" className="border-destructive/30 bg-destructive/10">
      <UserX />
      <AlertTitle>Tu usuario fue desactivado</AlertTitle>
      <AlertDescription>Contacta al administrador del sistema.</AlertDescription>
    </Alert>
  )
}

export function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Panel de marca */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-10 text-white lg:flex lg:flex-col">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-violet-400/20 blur-3xl" />
        <div className="relative flex items-center gap-2 text-lg font-semibold">
          <div className="flex size-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
            <ShieldCheck className="size-5" />
          </div>
          {APP_NAME}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="relative mt-auto max-w-md"
        >
          <h2 className="text-3xl leading-tight font-semibold">Administra usuarios, perfiles y permisos en un solo lugar.</h2>
          <ul className="mt-8 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-indigo-100">
                <span className="flex size-8 items-center justify-center rounded-md bg-white/10">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center bg-background p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="w-full max-w-sm space-y-6"
        >
          <div className="space-y-1">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30 lg:hidden">
              <ShieldCheck />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Bienvenido</h1>
            <p className="text-sm text-muted-foreground">Ingresa con tu cuenta para continuar</p>
          </div>
          <SessionNotice />
          <LoginForm />
        </motion.div>
      </div>
    </div>
  )
}
