import { Vector3 } from 'three'

/**
 * One continuous world: nine stations strung along a curved path on -Z.
 * Only stations that exist in the DOM (`[data-station]`) take part in the
 * camera flight, so the path grows as stations are built.
 */
export const stationIds = [
  'hero',
  'about',
  'skills',
  'emotion',
  'factoryiq',
  'krishi',
  'grocery',
  'journey',
  'contact',
] as const

export type StationId = (typeof stationIds)[number]

export const stationPositions: Record<StationId, [number, number, number]> = {
  hero: [0, 0, 0],
  about: [2.6, 0.1, -19],
  skills: [-2.2, 0.3, -38],
  emotion: [2.2, 0.05, -57],
  factoryiq: [-2.6, 0.15, -76],
  krishi: [2.0, 0.2, -95],
  grocery: [-2.0, 0.0, -114],
  journey: [1.8, 0.25, -133],
  contact: [0, 0.3, -152],
}

/**
 * Where a station's model sits inside the camera frame. On desktop the model
 * takes the right half so HTML text never sits on top of it; on mobile it
 * lifts above the text column.
 */
export function stationOffset(id: StationId, mobile: boolean): Vector3 {
  if (mobile) {
    const lift: Partial<Record<StationId, number>> = {
      hero: 1.15,
      about: 1.05,
      skills: 1.0,
      emotion: 1.05,
      factoryiq: 1.05,
      krishi: 1.05,
      grocery: 1.05,
      journey: 1.0,
      contact: 1.05,
    }
    return new Vector3(0, lift[id] ?? 1.05, 0)
  }

  const side: Partial<Record<StationId, [number, number, number]>> = {
    hero: [2.3, 0.02, 0],
    about: [2.3, 0, 0],
    skills: [-2.3, 0.1, 0],
    emotion: [2.3, 0, 0],
    factoryiq: [-2.4, 0, 0],
    krishi: [2.2, 0.1, 0],
    grocery: [-2.2, 0, 0],
    journey: [2.2, 0, 0],
    contact: [0, 0, 0],
  }
  const value = side[id] ?? [0, 0, 0]
  return new Vector3(value[0], value[1], value[2])
}

/** Camera stand-off distance per breakpoint. */
export function cameraDistance(mobile: boolean): number {
  return mobile ? 11.5 : 8.8
}

/** Shared mutable vectors so the rig and the particles stay in lockstep. */
export const cameraFocus = new Vector3()
export const cameraOffset = new Vector3()
