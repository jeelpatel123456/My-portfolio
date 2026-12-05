/**
 * Boot state lives outside React so the shader can read it every frame
 * without re-rendering. The timeline that drives it is in World.tsx.
 */
export const bootState = {
  progress: 0,
  done: false,
  skipped: false,
}

if (import.meta.env.DEV) {
  ;(window as unknown as { __boot?: typeof bootState }).__boot = bootState
}
