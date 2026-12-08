import { useOnboardingStore } from './onboarding.store'
import { availableSteps } from './tour-steps'

describe('onboarding', () => {
  beforeEach(() => useOnboardingStore.setState({ completedFor: [], running: false }))

  it('recuerda por usuario que ya vio el recorrido', () => {
    const store = useOnboardingStore.getState()
    store.start()
    expect(useOnboardingStore.getState().running).toBe(true)

    store.finish(7)
    expect(useOnboardingStore.getState().running).toBe(false)
    expect(useOnboardingStore.getState().hasCompleted(7)).toBe(true)
    expect(useOnboardingStore.getState().hasCompleted(8)).toBe(false)
  })

  it('omite los pasos cuyo elemento no existe en la pantalla', () => {
    document.body.innerHTML = '<nav data-tour="sidebar"></nav>'

    const targets = availableSteps().map((s) => s.target)

    expect(targets).toEqual(['body', '[data-tour="sidebar"]'])
  })
})
