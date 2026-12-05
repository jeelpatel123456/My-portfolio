import { useEffect, useState } from 'react'
import { useUI } from '../store/useUI'
import { bootState } from '../three/boot'

/**
 * Thin boot layer over the canvas. It never blocks scrolling for more than a
 * moment, and everything is skippable.
 */
export default function BootOverlay() {
  const bootDone = useUI((state) => state.bootDone)
  const finishBoot = useUI((state) => state.finishBoot)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!bootDone) return
    const timeout = window.setTimeout(() => setVisible(false), 700)
    return () => window.clearTimeout(timeout)
  }, [bootDone])

  if (!visible) return null

  const skip = () => {
    bootState.progress = 1
    bootState.done = true
    bootState.skipped = true
    finishBoot()
  }

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-[45] flex flex-col justify-between p-5 transition-opacity duration-700 sm:p-8 ${
        bootDone ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex items-end justify-between gap-6">
        <div className="w-full max-w-[280px]">
          <div className="h-px w-full bg-paper/15">
            <div
              className="h-px bg-lime"
              style={{
                width: bootDone ? '100%' : undefined,
                animation: bootDone ? undefined : 'boot-line 2.1s cubic-bezier(0.4,0,0.2,1) forwards',
              }}
            />
          </div>
          <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-paper/30">
            Signal / 001 — assembling the field
          </p>
        </div>

        <button
          type="button"
          onClick={skip}
          className="pointer-events-auto font-mono text-[10px] uppercase tracking-[0.18em] text-paper/50 underline decoration-paper/20 underline-offset-4 transition-colors hover:text-lime"
        >
          Skip
        </button>
      </div>
    </div>
  )
}
