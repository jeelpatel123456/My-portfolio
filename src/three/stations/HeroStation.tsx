import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, Group, MathUtils, Vector3 } from 'three'
import { useUI } from '../../store/useUI'
import { makeNameBlock, NAME_TARGET_WIDTH } from '../shapes'
import { glowTexture } from '../textures'
import { cameraOffset, stationPositions } from '../scene'
import { useStageLayout } from '../useStage'

const BOBBLE = 0.05

/**
 * Station 1 — the extruded metallic name with an AI core floating behind it.
 * Letters assemble from the particle cloud, tilt toward the cursor, and settle
 * into a slow idle.
 */
export default function HeroStation() {
  const { scale: stageScale } = useStageLayout()
  const bootDone = useUI((state) => state.bootDone)

  const root = useRef<Group>(null)
  const tilt = useRef<Group>(null)
  const core = useRef<Group>(null)
  const rings = useRef<Group>(null)
  const glow = useMemo(() => glowTexture(), [])

  const block = useMemo(() => makeNameBlock(), [])
  const blockScale = NAME_TARGET_WIDTH / block.width
  const base = useMemo(() => new Vector3(...stationPositions.hero), [])
  const reveal = useRef(0)

  const pointerWorld = useMemo(() => new Vector3(), [])

  useEffect(() => {
    return () => {
      block.lines.forEach((line) => line.geometry.dispose())
    }
  }, [block])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const time = state.clock.elapsedTime

    // Entrance: letters scale up out of the particle cloud, never popping in.
    reveal.current = MathUtils.damp(reveal.current, bootDone ? 1 : 0, 3.4, dt)

    if (root.current) {
      root.current.position.set(
        base.x + cameraOffset.x,
        base.y + cameraOffset.y + Math.sin(time * 0.6) * BOBBLE,
        base.z + cameraOffset.z,
      )
      root.current.scale.setScalar(stageScale * reveal.current)
    }

    if (tilt.current) {
      const targetY = state.pointer.x * 0.2
      const targetX = -state.pointer.y * 0.14
      tilt.current.rotation.y = MathUtils.damp(tilt.current.rotation.y, targetY, 2.6, dt)
      tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, targetX, 2.6, dt)
    }

    if (rings.current) {
      rings.current.rotation.z = time * 0.12
      rings.current.rotation.x = Math.sin(time * 0.25) * 0.28
    }

    if (core.current) {
      const pulse = 1 + Math.sin(time * 1.6) * 0.03
      core.current.scale.setScalar(pulse)
      core.current.rotation.y = time * 0.18
    }

    // Nudge the whole name slightly with the cursor for parallax.
    pointerWorld.set(state.pointer.x, state.pointer.y, 0)
    if (root.current) {
      root.current.position.x += pointerWorld.x * 0.04
      root.current.position.y += pointerWorld.y * 0.03
    }
  })

  return (
    <group ref={root} name="hero-root">
      <group ref={tilt} name="letters">
        {block.lines.map((line, index) => (
          <mesh
            key={index}
            geometry={line.geometry}
            position={line.position}
            scale={blockScale}
            castShadow
          >
            {/* Brushed metal. Metalness stays under 1 so the key and rim
                lights read on the letters even without an env map. */}
            <meshStandardMaterial
              color="#EDE8DD"
              metalness={0.55}
              roughness={0.3}
              envMapIntensity={1.2}
            />
          </mesh>
        ))}
      </group>

      <group ref={core} name="core" position={[0, 0, -1.85]}>
        <mesh>
          <icosahedronGeometry args={[0.34, 1]} />
          <meshStandardMaterial
            color="#0A0B0D"
            emissive="#C6FF3D"
            emissiveIntensity={2.6}
            metalness={0.4}
            roughness={0.35}
          />
        </mesh>

        <group ref={rings}>
          <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[1.32, 0.016, 8, 128]} />
            <meshStandardMaterial color="#F2EFE8" metalness={1} roughness={0.18} />
          </mesh>
          <mesh rotation={[0, Math.PI / 3, Math.PI / 2.6]}>
            <torusGeometry args={[1.52, 0.01, 8, 128]} />
            <meshStandardMaterial
              color="#C6FF3D"
              emissive="#C6FF3D"
              emissiveIntensity={1.8}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, Math.PI / 5, 0]}>
            <torusGeometry args={[1.08, 0.022, 8, 96]} />
            <meshStandardMaterial color="#F2EFE8" metalness={1} roughness={0.24} />
          </mesh>
        </group>

        <sprite name="halo" scale={[3.4, 3.4, 1]}>
          <spriteMaterial
            map={glow}
            color={new Color('#C6FF3D')}
            transparent
            opacity={0.12}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </sprite>

        <pointLight color="#C6FF3D" intensity={6} distance={9} decay={2} />
      </group>
    </group>
  )
}
