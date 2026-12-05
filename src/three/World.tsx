import { Suspense, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Bloom, DepthOfField, EffectComposer, Vignette } from '@react-three/postprocessing'
import { useUI } from '../store/useUI'
import { detectTier, dprRange } from './quality'
import CameraRig from './CameraRig'
import ParticleField from './particles/ParticleField'
import HeroStation from './stations/HeroStation'
import AboutStation from './stations/AboutStation'
import BootController from './BootController'

/** Dev-only handle so the scene can be stepped and read back on demand. */
function SceneBridge() {
  const state = useThree()
  useFrame(() => {
    if (!import.meta.env.DEV) return
    const target = window as unknown as { __signal?: unknown; __frames?: number }
    target.__signal = state
    target.__frames = (target.__frames ?? 0) + 1
  })
  useEffect(() => {
    if (import.meta.env.DEV) {
      ;(window as unknown as { __signal?: unknown }).__signal = state
    }
  }, [state])
  return null
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

/**
 * The single canvas for the whole site. Fixed behind the HTML, which stays
 * real text on top and is never replaced by the 3D layer.
 */
export default function World() {
  const quality = useUI((state) => state.quality)
  const setQuality = useUI((state) => state.setQuality)
  const setRecruiter = useUI((state) => state.setRecruiter)
  const [available, setAvailable] = useState(true)

  useEffect(() => {
    setQuality(detectTier())
    if (!supportsWebGL()) {
      setAvailable(false)
      setRecruiter(true)
    }
  }, [setQuality, setRecruiter])

  if (!available) return null

  return (
    <div className="fixed inset-0 z-0" aria-hidden>
      <Canvas
        dpr={dprRange(quality)}
        camera={{ fov: 38, near: 0.1, far: 260, position: [0, 0.4, 8.8] }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
        }}
      >
        <color attach="background" args={['#07080A']} />
        <fogExp2 attach="fog" args={['#07080A', 0.028]} />

        <ambientLight intensity={0.5} color="#F2EFE8" />
        <directionalLight position={[4, 6, 6]} intensity={2.4} color="#FFF4E2" />
        <directionalLight position={[-5, 2, -4]} intensity={1.1} color="#C6FF3D" />
        <directionalLight position={[0, -3, 3]} intensity={0.35} color="#FF6B4A" />

        {/* Only the environment suspends; the stations must mount regardless. */}
        <Suspense fallback={null}>
          <Environment resolution={256} frames={1}>
            <Lightformer intensity={2.4} position={[0, 3, 2]} scale={[8, 4, 1]} />
            <Lightformer intensity={1.1} position={[-4, 1, -2]} scale={[4, 6, 1]} color="#C6FF3D" />
            <Lightformer intensity={0.7} position={[4, -1, 1]} scale={[4, 4, 1]} color="#FF6B4A" />
          </Environment>
        </Suspense>

        <SceneBridge />
        <CameraRig />
        <ParticleField />
        <HeroStation />
        <AboutStation />
        <BootController />

        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom
            intensity={quality === 'high' ? 0.55 : 0.4}
            luminanceThreshold={0.72}
            luminanceSmoothing={0.25}
            mipmapBlur
            radius={0.6}
          />
          {quality === 'high' ? (
            // focusDistance is normalised over near..far, so ~9 units of a 260
            // unit range: the station plane, not the camera.
            <DepthOfField focusDistance={0.034} focalLength={0.022} bokehScale={2.2} height={480} />
          ) : (
            // Depth of field is the most expensive pass; low tier skips it.
            <></>
          )}
          <Vignette offset={0.25} darkness={0.82} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
