import { useEffect } from 'react'
import { useUI } from '../store/useUI'
import { bootState } from './boot'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/scroll'

/**
 * Drives the boot denoise: noise resolves into the name in under three
 * seconds, and any skip jumps straight to the finished state.
 */
export default function BootController() {
  const finishBoot = useUI((state) => state.finishBoot)

  useEffect(() => {
    const finish = () => {
      bootState.progress = 1
      bootState.done = true
      finishBoot()
    }

    if (prefersReducedMotion()) {
      finish()
      return
    }

    const tween = gsap.to(bootState, {
      progress: 1,
      duration: 1.9,
      delay: 0.2,
      ease: 'power2.inOut',
      onComplete: () => {
        bootState.done = true
        finishBoot()
      },
    })

    const skip = () => {
      if (bootState.done) return
      tween.kill()
      finish()
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') skip()
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', skip, { once: true })

    return () => {
      tween.kill()
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', skip)
    }
  }, [finishBoot])

  return null
}
