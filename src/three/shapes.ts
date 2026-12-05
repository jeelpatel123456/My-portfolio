import { BufferAttribute, BufferGeometry, Matrix4, Mesh, Object3D, Vector3 } from 'three'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { getNameFont } from './font'

export type NameLine = {
  geometry: TextGeometry
  position: [number, number, number]
}

export type NameBlock = {
  lines: NameLine[]
  width: number
  height: number
}

const LETTER_DEPTH = 0.24

const LETTER_OPTIONS = {
  size: 1,
  depth: LETTER_DEPTH,
  curveSegments: 4,
  bevelEnabled: true,
  bevelThickness: 0.018,
  bevelSize: 0.01,
  bevelSegments: 2,
}

/** The exact width the name occupies in world units. */
export const NAME_TARGET_WIDTH = 3.7

/**
 * Builds "JEEL" over "PATEL" once, so the solid letters and the particle
 * silhouette are generated from the same geometry and line up exactly.
 */
export function makeNameBlock(): NameBlock {
  const font = getNameFont()
  const words = ['JEEL', 'PATEL']
  const geometries = words.map((word) => new TextGeometry(word, { ...LETTER_OPTIONS, font }))

  const boxes = geometries.map((geometry) => {
    geometry.computeBoundingBox()
    return geometry.boundingBox!
  })

  const widths = boxes.map((box) => box.max.x - box.min.x)
  const heights = boxes.map((box) => box.max.y - box.min.y)
  const gap = 0.16
  const height = heights[0] + gap + heights[1]
  const width = Math.max(...widths)

  const lines = geometries.map((geometry, index) => {
    const box = boxes[index]
    const cx = (box.min.x + box.max.x) / 2
    const cy = (box.min.y + box.max.y) / 2
    geometry.translate(-cx, -cy, -LETTER_DEPTH / 2)
    const y = index === 0 ? height / 2 - heights[index] / 2 : -height / 2 + heights[index] / 2
    return { geometry, position: [0, y, 0] as [number, number, number] }
  })

  return { lines, width, height }
}

type Sampler = {
  triangles: Float32Array
  cumulative: Float32Array
  total: number
}

function buildSampler(geometry: BufferGeometry, matrix?: Matrix4): Sampler {
  const position = geometry.getAttribute('position') as BufferAttribute
  const index = geometry.getIndex()
  const triangleCount = Math.floor((index ? index.count : position.count) / 3)
  const triangles = new Float32Array(triangleCount * 9)
  const cumulative = new Float32Array(triangleCount)
  let total = 0
  const point = new Vector3()

  for (let t = 0; t < triangleCount; t++) {
    const ia = index ? index.getX(t * 3) : t * 3
    const ib = index ? index.getX(t * 3 + 1) : t * 3 + 1
    const ic = index ? index.getX(t * 3 + 2) : t * 3 + 2
    const offset = t * 9

    const write = (vertex: number, slot: number) => {
      point.set(position.getX(vertex), position.getY(vertex), position.getZ(vertex))
      if (matrix) point.applyMatrix4(matrix)
      triangles[offset + slot] = point.x
      triangles[offset + slot + 1] = point.y
      triangles[offset + slot + 2] = point.z
    }

    write(ia, 0)
    write(ib, 3)
    write(ic, 6)

    const abx = triangles[offset + 3] - triangles[offset]
    const aby = triangles[offset + 4] - triangles[offset + 1]
    const abz = triangles[offset + 5] - triangles[offset + 2]
    const acx = triangles[offset + 6] - triangles[offset]
    const acy = triangles[offset + 7] - triangles[offset + 1]
    const acz = triangles[offset + 8] - triangles[offset + 2]
    const cx = aby * acz - abz * acy
    const cy = abz * acx - abx * acz
    const cz = abx * acy - aby * acx
    const area = Math.sqrt(cx * cx + cy * cy + cz * cz) * 0.5

    total += area
    cumulative[t] = total
  }

  return { triangles, cumulative, total }
}

function pickTriangle(sampler: Sampler, value: number): number {
  const { cumulative } = sampler
  let low = 0
  let high = cumulative.length - 1
  while (low < high) {
    const mid = (low + high) >> 1
    if (cumulative[mid] < value) low = mid + 1
    else high = mid
  }
  return low
}

/** Area-weighted surface sampling: particles land on the letter surfaces. */
export function sampleName(count: number, block: NameBlock): Float32Array {
  const out = new Float32Array(count * 3)
  const samplers = block.lines.map((line) => buildSampler(line.geometry))
  const totals = samplers.map((sampler) => sampler.total)
  const grandTotal = totals.reduce((sum, value) => sum + value, 0)
  const scale = NAME_TARGET_WIDTH / block.width

  for (let i = 0; i < count; i++) {
    // Pick a line in proportion to its surface area.
    const pick = Math.random() * grandTotal
    let lineIndex = 0
    let running = 0
    while (lineIndex < totals.length - 1 && running + totals[lineIndex] < pick) {
      running += totals[lineIndex]
      lineIndex += 1
    }

    const sampler = samplers[lineIndex]
    const line = block.lines[lineIndex]
    const triangle = pickTriangle(sampler, Math.random() * sampler.total)
    const offset = triangle * 9

    const r1 = Math.sqrt(Math.random())
    const r2 = Math.random()
    const wa = 1 - r1
    const wb = r1 * (1 - r2)
    const wc = r1 * r2

    const x =
      wa * sampler.triangles[offset] +
      wb * sampler.triangles[offset + 3] +
      wc * sampler.triangles[offset + 6]
    const y =
      wa * sampler.triangles[offset + 1] +
      wb * sampler.triangles[offset + 4] +
      wc * sampler.triangles[offset + 7]
    const z =
      wa * sampler.triangles[offset + 2] +
      wb * sampler.triangles[offset + 5] +
      wc * sampler.triangles[offset + 8]

    out[i * 3] = x * scale
    out[i * 3 + 1] = (y + line.position[1]) * scale
    out[i * 3 + 2] = z * scale
  }

  return out
}

export function makeNoiseShape(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    // Cube-root radial distribution keeps the cloud even, not centre-heavy.
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const radius = 3.2 + Math.cbrt(Math.random()) * 4.4
    out[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    out[i * 3 + 1] = radius * Math.cos(phi) * 0.7
    out[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
  }
  return out
}

export const UP = new Vector3(0, 1, 0)

/**
 * Samples the surfaces of a live model. This is how the particle cloud
 * assembles into the real geometry of each station instead of an approximation.
 * Meshes flagged `userData.noParticles` (floors, glows, sprites) are skipped.
 */
export function sampleObject(root: Object3D, count: number): Float32Array {
  const out = new Float32Array(count * 3)
  root.updateMatrixWorld(true)

  const inverseRoot = new Matrix4().copy(root.matrixWorld).invert()
  const local = new Matrix4()
  const entries: { sampler: Sampler; total: number }[] = []

  root.traverse((child) => {
    const mesh = child as Mesh
    if (!mesh.isMesh || !mesh.geometry || mesh.userData.noParticles) return
    if (!mesh.geometry.getAttribute('position')) return
    local.multiplyMatrices(inverseRoot, mesh.matrixWorld)
    const sampler = buildSampler(mesh.geometry, local)
    if (sampler.total > 0) entries.push({ sampler, total: sampler.total })
  })

  if (!entries.length) return out

  const totals = entries.map((entry) => entry.total)
  const grandTotal = totals.reduce((sum, value) => sum + value, 0)

  for (let i = 0; i < count; i++) {
    let pick = Math.random() * grandTotal
    let entryIndex = 0
    let running = 0
    while (entryIndex < entries.length - 1 && running + totals[entryIndex] < pick) {
      running += totals[entryIndex]
      entryIndex += 1
    }

    const { sampler } = entries[entryIndex]
    const triangle = pickTriangle(sampler, Math.random() * sampler.total)
    const offset = triangle * 9

    const r1 = Math.sqrt(Math.random())
    const r2 = Math.random()
    const wa = 1 - r1
    const wb = r1 * (1 - r2)
    const wc = r1 * r2

    out[i * 3] =
      wa * sampler.triangles[offset] +
      wb * sampler.triangles[offset + 3] +
      wc * sampler.triangles[offset + 6]
    out[i * 3 + 1] =
      wa * sampler.triangles[offset + 1] +
      wb * sampler.triangles[offset + 4] +
      wc * sampler.triangles[offset + 7]
    out[i * 3 + 2] =
      wa * sampler.triangles[offset + 2] +
      wb * sampler.triangles[offset + 5] +
      wc * sampler.triangles[offset + 8]
  }

  return out
}
