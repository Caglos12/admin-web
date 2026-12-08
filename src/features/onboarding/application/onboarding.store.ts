import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface OnboardingState {
  /** Ids de usuario que ya completaron (o saltaron) el recorrido en este navegador */
  completedFor: number[]
  running: boolean
  start: () => void
  finish: (userId: number) => void
  hasCompleted: (userId: number) => boolean
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      completedFor: [],
      running: false,
      start: () => set({ running: true }),
      finish: (userId) =>
        set((s) => ({ running: false, completedFor: s.completedFor.includes(userId) ? s.completedFor : [...s.completedFor, userId] })),
      hasCompleted: (userId) => get().completedFor.includes(userId),
    }),
    { name: 'app-onboarding', partialize: (s) => ({ completedFor: s.completedFor }) },
  ),
)
