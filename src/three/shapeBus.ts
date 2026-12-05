/**
 * A station samples its own mounted geometry and publishes the point cloud
 * here. The particle field picks it up on the next frame, dissolves the
 * previous shape into this one and travels with the camera while it happens.
 */
export type ShapePayload = {
  id: string
  points: Float32Array
  version: number
}

let version = 0

export const shapeBus: { pending: ShapePayload | null } = { pending: null }

export function publishShape(id: string, points: Float32Array) {
  if (!points.length) return
  version += 1
  shapeBus.pending = { id, points, version }
}
