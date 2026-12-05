/**
 * Device tiering. Particle count, pixel ratio and post effects scale with this
 * so a normal laptop holds 60fps and a phone still renders.
 */
export type Tier = 'high' | 'low'

export const MOBILE_MAX = 820

export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'low'
  const mobile = window.matchMedia(`(max-width: ${MOBILE_MAX}px)`).matches
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency ?? 4
  if (mobile || coarse || cores <= 4) return 'low'
  return 'high'
}

export function particleCount(tier: Tier): number {
  return tier === 'high' ? 50000 : 20000
}

export function dprRange(tier: Tier): [number, number] {
  return tier === 'high' ? [1, 1.75] : [1, 1.3]
}
