import { useEffect } from 'react'
import Lenis from 'lenis'
import { setLenis } from '../lib/scroll'
import { gsap, ScrollTrigger } from '../lib/gsap'

/**
 * Lenis drives the scroll, GSAP's ticker drives Lenis, and ScrollTrigger reads
 * the same clock — the standard pairing, so scrub timelines never lag behind.
 * Recruiter Mode scrolls natively.
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const instance = new Lenis({ duration: 1.05, smoothWheel: true })
    setLenis(instance)

    const onScroll = () => ScrollTrigger.update()
    instance.on('scroll', onScroll)

    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 300)

    return () => {
      window.clearTimeout(refresh)
      instance.off('scroll', onScroll)
      gsap.ticker.remove(tick)
      setLenis(null)
      instance.destroy()
    }
  }, [enabled])
}
