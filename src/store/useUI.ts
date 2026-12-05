import { create } from 'zustand'

export type Quality = 'high' | 'low'

type UIState = {
  recruiter: boolean
  setRecruiter: (value: boolean) => void
  paletteOpen: boolean
  setPaletteOpen: (value: boolean) => void
  soundOn: boolean
  toggleSound: () => void
  quality: Quality
  setQuality: (quality: Quality) => void
  /** Section id the particle field is currently morphing toward. */
  activeSection: string
  setActiveSection: (id: string) => void
  bootDone: boolean
  finishBoot: () => void
}

export const useUI = create<UIState>((set) => ({
  recruiter: false,
  setRecruiter: (value) => set({ recruiter: value }),
  paletteOpen: false,
  setPaletteOpen: (value) => set({ paletteOpen: value }),
  soundOn: false,
  toggleSound: () => set((state) => ({ soundOn: !state.soundOn })),
  quality: 'high',
  setQuality: (quality) => set({ quality }),
  activeSection: 'hero',
  setActiveSection: (activeSection) => set({ activeSection }),
  bootDone: false,
  finishBoot: () => set({ bootDone: true }),
}))

if (import.meta.env.DEV) {
  ;(window as unknown as { __ui?: typeof useUI }).__ui = useUI
}
