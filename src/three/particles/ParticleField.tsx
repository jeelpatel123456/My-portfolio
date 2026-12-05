import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  FloatType,
  MathUtils,
  NearestFilter,
  Points,
  RGBAFormat,
  Vector2,
  Vector3,
} from 'three'
import { useUI } from '../../store/useUI'
import { cameraFocus, cameraOffset } from '../scene'
import { MOBILE_MAX, particleCount } from '../quality'
import { makeNoiseShape, makeNameBlock, sampleName } from '../shapes'
import { bootState } from '../boot'
import { shapeBus } from '../shapeBus'
import { particleFragmentShader, particleVertexShader } from './shaders'

const TEXTURE_WIDTH = 512

function makePositionTexture(points: Float32Array, count: number): DataTexture {
  const height = Math.ceil(count / TEXTURE_WIDTH)
  const data = new Float32Array(TEXTURE_WIDTH * height * 4)
  for (let i = 0; i < count; i++) {
    data[i * 4] = points[i * 3]
    data[i * 4 + 1] = points[i * 3 + 1]
    data[i * 4 + 2] = points[i * 3 + 2]
    data[i * 4 + 3] = 1
  }
  const texture = new DataTexture(data, TEXTURE_WIDTH, height, RGBAFormat, FloatType)
  texture.minFilter = NearestFilter
  texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
}

/**
 * One particle system for the whole site. It lives at the camera's focus point
 * and morphs between station silhouettes, so a single cloud carries the
 * visitor through every station.
 */
export default function ParticleField() {
  const tier = useUI((state) => state.quality)
  const width = useThree((state) => state.size.width)
  const mobile = width < MOBILE_MAX
  const stageScale = mobile ? 0.55 : 1
  const count = particleCount(tier)

  const group = useRef<Points>(null)
  const morph = useRef(1)
  const appliedVersion = useRef(0)
  const localPointer = useMemo(() => new Vector3(0, 0, 40), [])
  const unprojected = useMemo(() => new Vector3(), [])
  const ray = useMemo(() => new Vector3(), [])

  const { geometry, uniforms, textures } = useMemo(() => {
    const block = makeNameBlock()
    const noise = makeNoiseShape(count)
    const name = sampleName(count, block)

    const shapeA = makePositionTexture(noise, count)
    const shapeB = makePositionTexture(name, count)

    const geo = new BufferGeometry()
    const seeds = new Float32Array(count * 4)
    const indices = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      seeds[i * 4] = Math.random()
      seeds[i * 4 + 1] = Math.random()
      seeds[i * 4 + 2] = Math.random()
      seeds[i * 4 + 3] = Math.random()
      indices[i] = i
    }
    geo.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
    geo.setAttribute('aRandom', new BufferAttribute(seeds, 4))
    geo.setAttribute('aIndex', new BufferAttribute(indices, 1))

    const materialUniforms = {
      uShapeA: { value: shapeA },
      uShapeB: { value: shapeB },
      uTexSize: { value: new Vector2(TEXTURE_WIDTH, Math.ceil(count / TEXTURE_WIDTH)) },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: tier === 'high' ? 34 : 42 },
      uPixelRatio: { value: 1 },
      uScatter: { value: 0 },
      uPointerStrength: { value: 0 },
      uPointer: { value: new Vector3(0, 0, 40) },
      uColorA: { value: new Color('#C6FF3D') },
      uColorB: { value: new Color('#F2EFE8') },
      uColorC: { value: new Color('#FF6B4A') },
    }

    return { geometry: geo, uniforms: materialUniforms, textures: [shapeA, shapeB] as const }
  }, [count, tier])

  useEffect(() => {
    return () => {
      geometry.dispose()
      textures.forEach((texture) => texture.dispose())
    }
  }, [geometry, textures])

  useFrame((state, delta) => {
    const group3d = group.current
    if (!group3d) return
    const dt = Math.min(delta, 0.05)

    group3d.position.copy(cameraFocus).add(cameraOffset)
    group3d.scale.setScalar(stageScale)

    // A station published a new silhouette: the current shape becomes the
    // "from" side and the new one becomes the "to" side, then progress
    // rewinds to zero and dissolves forward again.
    const pending = shapeBus.pending
    if (pending && pending.version !== appliedVersion.current) {
      appliedVersion.current = pending.version
      const previousFrom = uniforms.uShapeA.value as DataTexture
      uniforms.uShapeA.value = uniforms.uShapeB.value
      uniforms.uShapeB.value = makePositionTexture(pending.points, count)
      previousFrom.dispose()
      morph.current = 0
    }

    morph.current = MathUtils.damp(morph.current, 1, 2.6, dt)

    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2)
    uniforms.uProgress.value = bootState.done ? morph.current : bootState.progress
    // Once the solid station takes over, the cloud opens up into a halo so it
    // frames the model instead of sitting on top of it.
    uniforms.uScatter.value = MathUtils.damp(
      uniforms.uScatter.value,
      bootState.done ? 0.5 : 0,
      2.2,
      dt,
    )

    // Pointer, unprojected onto the station plane and converted to local space.
    unprojected.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
    ray.copy(unprojected).sub(state.camera.position).normalize()
    const planeZ = cameraFocus.z + cameraOffset.z
    const distance = (planeZ - state.camera.position.z) / (ray.z || -1)

    if (distance > 0.1 && distance < 200) {
      localPointer
        .copy(state.camera.position)
        .addScaledVector(ray, distance)
        .sub(group3d.position)
        .divideScalar(stageScale)
      uniforms.uPointer.value.lerp(localPointer, 1 - Math.exp(-7 * dt))
    }

    uniforms.uPointerStrength.value = MathUtils.damp(
      uniforms.uPointerStrength.value,
      bootState.done ? 1 : 0,
      3,
      dt,
    )
  })

  return (
    <points ref={group} name="particles" geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}
