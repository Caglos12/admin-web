import { useEffect, useMemo } from 'react'
import { Joyride, STATUS, type EventData } from 'react-joyride'
import { useSessionStore } from '@/shared/auth/session.store'
import { useOnboardingStore } from '../application/onboarding.store'
import { availableSteps } from '../application/tour-steps'

const LOCALE = { back: 'Atrás', close: 'Cerrar', last: 'Terminar', next: 'Siguiente', nextWithProgress: 'Siguiente ({current}/{total})', skip: 'Saltar' }

/** Recorrido guiado: se muestra la primera vez de cada usuario y se puede repetir desde su menú. */
export function OnboardingTour() {
  const userId = useSessionStore((s) => s.user?.id)
  const { running, start, finish, hasCompleted } = useOnboardingStore()

  // Primera visita: arranca solo (tras pintar el layout para que existan los targets)
  useEffect(() => {
    if (userId === undefined || hasCompleted(userId)) return
    const timer = setTimeout(start, 800)
    return () => clearTimeout(timer)
  }, [userId, hasCompleted, start])

  // Se calculan al arrancar: solo los pasos cuyo elemento existe en la pantalla actual
  const steps = useMemo(() => (running ? availableSteps() : []), [running])

  const onEvent = (data: EventData) => {
    if ((data.status === STATUS.FINISHED || data.status === STATUS.SKIPPED) && userId !== undefined) finish(userId)
  }

  if (!running || steps.length === 0) return null

  return (
    <Joyride
      run
      continuous
      steps={steps}
      onEvent={onEvent}
      locale={LOCALE}
      options={{ primaryColor: 'oklch(0.511 0.262 276.966)', showProgress: true, buttons: ['back', 'skip', 'primary'], zIndex: 60 }}
    />
  )
}
