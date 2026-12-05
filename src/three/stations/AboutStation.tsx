import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, RoundedBox } from '@react-three/drei'
import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  Group,
  MathUtils,
  Sprite,
  SpriteMaterial,
  Vector3,
} from 'three'
import type { MutableRefObject } from 'react'
import { useUI } from '../../store/useUI'
import { cameraFocus, stationPositions, stationOffset } from '../scene'
import { useStageLayout } from '../useStage'
import { sampleObject } from '../shapes'
import { publishShape } from '../shapeBus'
import { particleCount } from '../quality'
import { glowTexture } from '../textures'

/* ------------------------------------------------------------------ screen */

const SCREEN_LINES = [
  '// station 02 — the thing that runs',
  'const desk = assemble({ parts: 9 })',
  '',
  'export function About() {',
  '  const [lamp, setLamp] = useState(true)',
  '  const signal = useSignal("about")',
  '',
  '  return signal.particles',
  '    .sample(desk.geometry)',
  '    .map(mount)',
  '}',
]

/** A canvas texture that types itself out. */
function useTypedScreen() {
  return useMemo(() => {
    const width = 512
    const height = 300
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    const texture = new CanvasTexture(canvas)
    const cursor = { typed: 0 }
    const total = SCREEN_LINES.reduce((sum, line) => sum + line.length + 1, 0)

    const draw = () => {
      if (!ctx) return
      ctx.fillStyle = '#07080A'
      ctx.fillRect(0, 0, width, height)

      ctx.fillStyle = 'rgba(198, 255, 61, 0.12)'
      ctx.fillRect(0, 0, width, 26)
      ctx.fillStyle = '#C6FF3D'
      ctx.font = '11px ui-monospace, monospace'
      ctx.fillText('about.ts', 14, 17)
      ctx.fillStyle = 'rgba(242, 239, 232, 0.35)'
      ctx.fillText('signal / station 02', width - 132, 17)

      ctx.font = '12px ui-monospace, monospace'
      let remaining = cursor.typed
      let y = 54
      let index = 0

      for (const line of SCREEN_LINES) {
        if (remaining <= 0) break
        const visible = line.slice(0, Math.max(0, remaining))
        const isComment = line.trim().startsWith('//')

        ctx.fillStyle = 'rgba(242, 239, 232, 0.2)'
        ctx.fillText(String(index + 1).padStart(2, '0'), 12, y)

        ctx.fillStyle = isComment ? 'rgba(122, 132, 148, 0.9)' : 'rgba(237, 232, 221, 0.92)'
        ctx.fillText(visible, 42, y)

        const quoted = visible.indexOf('"')
        if (!isComment && quoted > 0) {
          const after = visible.slice(quoted)
          const end = after.indexOf('"', 1)
          if (end > 0) {
            const offset = ctx.measureText(visible.slice(0, quoted)).width
            ctx.fillStyle = '#C6FF3D'
            ctx.fillText(after.slice(0, end + 1), 42 + offset, y)
          }
        }

        remaining -= line.length + 1
        y += 21
        index += 1
      }

      ctx.fillStyle = '#C6FF3D'
      ctx.fillRect(42, 54 + Math.min(index, SCREEN_LINES.length - 1) * 21 - 10, 7, 13)

      texture.needsUpdate = true
    }

    const tick = () => {
      cursor.typed = cursor.typed >= total ? 0 : Math.min(total, cursor.typed + 2 + Math.floor(Math.random() * 3))
      draw()
    }

    draw()
    return { texture, tick }
  }, [])
}

function MonitorScreen() {
  const { texture, tick } = useTypedScreen()
  const active = useUI((state) => state.activeSection === 'about')

  useEffect(() => {
    if (!active) return
    const id = window.setInterval(tick, 110)
    return () => window.clearInterval(id)
  }, [active, tick])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, 0, 0.025]} userData={{ noParticles: true }}>
      <planeGeometry args={[1.16, 0.65]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

/* -------------------------------------------------------------------- parts */

function Desk() {
  const legs: [number, number][] = [
    [-1.32, -0.62],
    [1.32, -0.62],
    [-1.32, 0.62],
    [1.32, 0.62],
  ]

  return (
    <group>
      <RoundedBox args={[2.9, 0.085, 1.45]} radius={0.018} smoothness={3} castShadow>
        <meshStandardMaterial color="#2B3036" roughness={0.42} metalness={0.45} />
      </RoundedBox>

      {legs.map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, -0.4, z]} castShadow>
          <cylinderGeometry args={[0.028, 0.032, 0.72, 14]} />
          <meshStandardMaterial color="#1A1D21" roughness={0.35} metalness={0.7} />
        </mesh>
      ))}

      <mesh position={[0, -0.62, -0.62]} castShadow>
        <boxGeometry args={[2.6, 0.03, 0.03]} />
        <meshStandardMaterial color="#1A1D21" metalness={0.6} roughness={0.4} />
      </mesh>

      <RoundedBox
        args={[0.34, 0.02, 0.24]}
        radius={0.006}
        position={[-0.95, 0.052, 0.32]}
        rotation={[0, 0.22, 0]}
        castShadow
      >
        <meshStandardMaterial color="#E7E1D4" roughness={0.85} />
      </RoundedBox>
      <mesh position={[-0.9, 0.068, 0.3]} rotation={[Math.PI / 2, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.005, 0.005, 0.2, 8]} />
        <meshStandardMaterial color="#C6FF3D" metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  )
}

function Monitor() {
  return (
    <group position={[-0.12, 0.043, -0.4]}>
      <RoundedBox args={[0.44, 0.018, 0.24]} radius={0.008} position={[0, 0.008, 0]} castShadow>
        <meshStandardMaterial color="#1C2025" metalness={0.7} roughness={0.32} />
      </RoundedBox>
      <mesh position={[0, 0.15, 0.02]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.28, 18]} />
        <meshStandardMaterial color="#1C2025" metalness={0.7} roughness={0.32} />
      </mesh>

      <group position={[0, 0.62, 0.03]} rotation={[0.04, 0, 0]}>
        <RoundedBox args={[1.26, 0.74, 0.045]} radius={0.012} smoothness={3} castShadow>
          <meshStandardMaterial color="#14171B" metalness={0.5} roughness={0.45} />
        </RoundedBox>
        <MonitorScreen />
      </group>
    </group>
  )
}

function Laptop() {
  const keys = useMemo(() => {
    const out: [number, number][] = []
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 13; col++) {
        out.push([-0.36 + col * 0.058, -0.16 + row * 0.055])
      }
    }
    return out
  }, [])

  return (
    <group position={[0.72, 0.043, 0.24]} rotation={[0, -0.4, 0]}>
      <RoundedBox args={[0.88, 0.028, 0.6]} radius={0.008} castShadow>
        <meshStandardMaterial color="#2E3339" metalness={0.65} roughness={0.3} />
      </RoundedBox>

      {keys.map(([x, z], index) => (
        <mesh key={index} position={[x, 0.019, z]} userData={{ noParticles: true }}>
          <boxGeometry args={[0.044, 0.006, 0.032]} />
          <meshStandardMaterial color="#0E1013" roughness={0.6} />
        </mesh>
      ))}

      <group position={[0, 0.02, -0.3]} rotation={[-1.92, 0, 0]}>
        <RoundedBox args={[0.88, 0.54, 0.024]} radius={0.008} position={[0, 0.27, 0]} castShadow>
          <meshStandardMaterial color="#2E3339" metalness={0.65} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.27, 0.014]} userData={{ noParticles: true }}>
          <planeGeometry args={[0.79, 0.45]} />
          <meshBasicMaterial color="#0B1510" toneMapped={false} />
        </mesh>
        {[0, 1, 2, 3].map((line) => (
          <mesh
            key={line}
            position={[-0.14 + line * 0.01, 0.4 - line * 0.07, 0.016]}
            userData={{ noParticles: true }}
          >
            <planeGeometry args={[0.44 - line * 0.06, 0.012]} />
            <meshBasicMaterial
              color={line === 0 ? '#C6FF3D' : '#6F7A6A'}
              toneMapped={false}
              transparent
              opacity={0.75}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Mug() {
  const steam = useRef<(Sprite | null)[]>([])
  const glow = useMemo(() => glowTexture(), [])

  useFrame((state) => {
    steam.current.forEach((sprite, index) => {
      if (!sprite) return
      const phase = (state.clock.elapsedTime * 0.3 + index * 0.24) % 1
      sprite.position.set(
        Math.sin(phase * 5 + index) * 0.025,
        0.1 + phase * 0.38,
        Math.cos(phase * 4) * 0.02,
      )
      sprite.scale.setScalar(0.09 + phase * 0.16)
      const material = sprite.material as SpriteMaterial
      material.opacity = Math.sin(phase * Math.PI) * 0.16
    })
  })

  return (
    <group position={[0.34, 0.043, 0.52]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.085, 0.075, 0.17, 26]} />
        <meshStandardMaterial color="#E9E3D6" roughness={0.4} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.052, 0.011, 10, 24]} />
        <meshStandardMaterial color="#E9E3D6" roughness={0.4} />
      </mesh>

      {[0, 1, 2, 3].map((index) => (
        <sprite
          key={index}
          ref={(node) => {
            steam.current[index] = node
          }}
          scale={[0.14, 0.14, 1]}
          userData={{ noParticles: true }}
        >
          <spriteMaterial
            map={glow}
            color="#F2EFE8"
            transparent
            opacity={0.12}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  )
}

function Chair() {
  const legs = [0, 1, 2, 3, 4].map((index) => (index / 5) * Math.PI * 2)

  return (
    <group position={[0.08, -0.02, 1.15]} rotation={[0, Math.PI, 0]} name="chair">
      <RoundedBox args={[0.54, 0.07, 0.52]} radius={0.02} position={[0, 0.46, 0]} castShadow>
        <meshStandardMaterial color="#22262B" roughness={0.7} metalness={0.2} />
      </RoundedBox>

      <RoundedBox
        args={[0.5, 0.58, 0.07]}
        radius={0.025}
        position={[0, 0.78, 0.24]}
        rotation={[-0.14, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#22262B" roughness={0.7} metalness={0.2} />
      </RoundedBox>

      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.032, 0.042, 0.36, 16]} />
        <meshStandardMaterial color="#8C939B" metalness={0.85} roughness={0.3} />
      </mesh>

      {legs.map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.06, 0.19]} rotation={[Math.PI / 2.4, 0, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.32, 10]} />
            <meshStandardMaterial color="#8C939B" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.02, 0.34]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#14161A" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Lamp({ on, activatedAt }: { on: boolean; activatedAt: MutableRefObject<number> }) {
  const light = useRef<{ intensity: number } | null>(null)

  useFrame((state, delta) => {
    if (!light.current) return
    const since = activatedAt.current >= 0 ? state.clock.elapsedTime - activatedAt.current : -1
    const flickering = since >= 0 && since < 1.1
    const flicker = flickering ? (Math.sin(since * 62) > 0.1 ? 1 : 0.12) : 1
    const target = (on ? 2.6 : 0) * flicker
    light.current.intensity = MathUtils.damp(
      light.current.intensity,
      target,
      22,
      Math.min(delta, 0.05),
    )
  })

  return (
    <group position={[-1.12, 0.043, -0.34]} name="lamp">
      <mesh castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.028, 24]} />
        <meshStandardMaterial color="#1A1D21" metalness={0.75} roughness={0.3} />
      </mesh>

      <mesh position={[0.02, 0.3, 0]} rotation={[0, 0, 0.16]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.58, 12]} />
        <meshStandardMaterial color="#8C939B" metalness={0.8} roughness={0.35} />
      </mesh>

      <mesh position={[0.2, 0.56, 0]} rotation={[0, 0, -0.95]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.44, 12]} />
        <meshStandardMaterial color="#8C939B" metalness={0.8} roughness={0.35} />
      </mesh>

      <group position={[0.4, 0.62, 0]} rotation={[0, 0, 0.42]}>
        <mesh castShadow>
          <coneGeometry args={[0.11, 0.17, 26, 1, true]} />
          <meshStandardMaterial
            color="#C9D2DB"
            metalness={0.5}
            roughness={0.35}
            side={DoubleSide}
          />
        </mesh>
        <mesh position={[0, -0.07, 0]} userData={{ noParticles: true }}>
          <sphereGeometry args={[0.036, 16, 16]} />
          <meshStandardMaterial
            color="#FFF6E2"
            emissive="#FFD9A0"
            emissiveIntensity={on ? 3.2 : 0}
            toneMapped={false}
          />
        </mesh>
        <pointLight
          ref={(node) => {
            light.current = node as unknown as { intensity: number } | null
          }}
          position={[0, -0.08, 0]}
          color="#FFD9A8"
          intensity={on ? 2.6 : 0}
          distance={3.4}
          decay={2}
        />
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ station */

export default function AboutStation() {
  const { scale: stageScale, mobile } = useStageLayout()
  const quality = useUI((state) => state.quality)
  const active = useUI((state) => state.activeSection === 'about')

  const root = useRef<Group>(null)
  const hovered = useRef(false)
  const published = useRef(false)
  const activatedAt = useRef(-1)
  const reveal = useRef(0)
  const scale = useRef(1)
  const [lampOn, setLampOn] = useState(true)

  const base = useMemo(() => new Vector3(...stationPositions.about), [])
  const offset = useMemo(() => stationOffset('about', mobile), [mobile])

  useEffect(() => {
    if (!active || published.current || !root.current) return
    published.current = true
    publishShape('about', sampleObject(root.current, particleCount(quality)))
  }, [active, quality])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const group = root.current
    if (!group) return

    const distance = cameraFocus.distanceTo(base)
    const nearby = MathUtils.clamp(1 - (distance - 5) / 9, 0, 1)
    reveal.current = MathUtils.damp(reveal.current, nearby, 3, dt)

    const targetScale = stageScale * (0.92 + 0.08 * reveal.current) * (hovered.current ? 1.025 : 1)
    scale.current = MathUtils.damp(scale.current, targetScale, 6, dt)

    group.visible = reveal.current > 0.02
    group.scale.setScalar(scale.current)
    group.position.set(base.x + offset.x, -0.3 - (1 - reveal.current) * 0.28, base.z)
    group.rotation.y = MathUtils.damp(group.rotation.y, hovered.current ? 0.03 : 0, 4, dt)

    if (nearby > 0.55 && activatedAt.current < 0) activatedAt.current = state.clock.elapsedTime
  })

  return (
    <group
      ref={root}
      name="about-desk"
      position={[base.x + offset.x, -0.3, base.z]}
      onPointerOver={(event) => {
        event.stopPropagation()
        hovered.current = true
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        hovered.current = false
        document.body.style.cursor = ''
      }}
      onClick={(event) => {
        event.stopPropagation()
        setLampOn((value) => !value)
      }}
    >
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.72, 0]}
        userData={{ noParticles: true }}
      >
        <circleGeometry args={[4.4, 56]} />
        <meshStandardMaterial color="#0A0B0E" roughness={0.92} metalness={0.08} />
      </mesh>

      <Desk />
      <Monitor />
      <Laptop />
      <Mug />
      <Chair />
      <Lamp on={lampOn} activatedAt={activatedAt} />

      <ContactShadows
        position={[0, -0.715, 0]}
        scale={7.5}
        blur={2.6}
        opacity={0.55}
        far={2.4}
        resolution={256}
        color="#000000"
      />
    </group>
  )
}
