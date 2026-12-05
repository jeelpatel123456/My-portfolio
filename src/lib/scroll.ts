import type Lenis from 'lenis'

let lenis: Lenis | null = null

export function setLenis(next: Lenis | null) {
  lenis = next
}

export function getLenis(): Lenis | null {
  return lenis
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) {
    lenis.scrollTo(el, { offset: -72, duration: 1.1 })
    return
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
