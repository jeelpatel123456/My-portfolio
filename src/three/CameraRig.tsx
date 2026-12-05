import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'
import { useUI } from '../store/useUI'
import {
  cameraDistance,
  cameraFocus,
  cameraOffset,
  stationOffset,
  stationPositions,
} from './scene'
import type { StationId } from './scene'
import { MOBILE_MAX } from './quality'

type Stop = { top: number; height: number }

type Rig = {
  curve: CatmullRomCurve3 | null
  cameras: Vector3[]
  foci: Vector3[]
  offsets: Vector3[]
}

const smoothstep = (t: number) => t * t * (3 - 2 * t)

/**
 * Scroll flies the camera along a Catmull-Rom path through the stations that
 * exist in the DOM. Everything is damped, so nothing snaps between stops.
 */
export default function CameraRig() {
  const { camera } = useThree()
  const mobile = useThree((state) => state.size.width) < MOBILE_MAX
  const setActiveSection = useUI((state) => state.setActiveSection)

  const stops = useRef<Stop[]>([])
  const rig = useRef<Rig>({ curve: null, cameras: [], foci: [], offsets: [] })
  const lastStation = useRef(-1)

  const temperedFocus = useRef(new Vector3())

  useEffect(() => {
    const measure = () => {
      const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-station]'))
      stops.current = elements.map((element) => ({
        top: element.getBoundingClientRect().top + window.scrollY,
        height: element.offsetHeight,
      }))

      const ids = elements
        .map((element) => element.dataset.station)
        .filter((id): id is StationId => Boolean(id))

      const distance = cameraDistance(mobile)
      const cameras = ids.map((id) => {
        const base = new Vector3(...stationPositions[id])
        return base.clone().add(new Vector3(0, 0.4, distance))
      })
      const foci = ids.map((id) => new Vector3(...stationPositions[id]))
      const offsets = ids.map((id) => stationOffset(id, mobile))

      rig.current = {
        curve:
          cameras.length > 1 ? new CatmullRomCurve3(cameras, false, 'catmullrom', 0.35) : null,
        cameras,
        foci,
        offsets,
      }

      if (foci.length) {
        cameraFocus.copy(foci[0])
        cameraOffset.copy(offsets[0])
        camera.position.copy(cameras[0])
        camera.lookAt(foci[0])
      }
    }

    measure()
    window.addEventListener('resize', measure)
    // Sections mount before this runs, but a late image or font can shift them.
    const settle = window.setTimeout(measure, 600)

    return () => {
      window.removeEventListener('resize', measure)
      window.clearTimeout(settle)
    }
  }, [mobile, camera])

  useFrame((_, delta) => {
    const { curve, cameras, foci, offsets } = rig.current
    if (!cameras.length) return

    const dt = Math.min(delta, 0.05)
    const scrollY = window.scrollY
    const sections = stops.current
    const count = cameras.length

    let t = 0
    if (sections.length > 1) {
      if (scrollY <= sections[0].top) t = 0
      else if (scrollY >= sections[sections.length - 1].top) t = 1
      else {
        for (let i = 0; i < sections.length - 1; i++) {
          const a = sections[i]
          const b = sections[i + 1]
          if (scrollY < b.top) {
            const local = (scrollY - a.top) / Math.max(1, b.top - a.top)
            // Hold the station while the section is being read, then fly to the
            // next one over the last third: the model stays framed, not drifting.
            const travel = Math.min(1, Math.max(0, (local - 0.68) / 0.32))
            t = (i + smoothstep(travel)) / (count - 1)
            break
          }
        }
      }
    }

    const target = curve && count > 1 ? curve.getPoint(t) : cameras[0]
    const lambda = 4.2
    camera.position.x = MathUtils.damp(camera.position.x, target.x, lambda, dt)
    camera.position.y = MathUtils.damp(camera.position.y, target.y, lambda, dt)
    camera.position.z = MathUtils.damp(camera.position.z, target.z, lambda, dt)

    const segment = count > 1 ? t * (count - 1) : 0
    const index = Math.min(Math.floor(segment), Math.max(0, count - 2))
    const local = count > 1 ? smoothstep(segment - index) : 0
    const next = Math.min(index + 1, count - 1)

    temperedFocus.current
      .copy(foci[index])
      .lerp(foci[next], local)
    cameraFocus.copy(temperedFocus.current)
    cameraOffset.copy(offsets[index]).lerp(offsets[next], local)

    camera.lookAt(cameraFocus)

    // Keep the nav in sync without re-rendering every frame.
    const activeIndex = Math.round(index + local)
    if (activeIndex !== lastStation.current && sections[activeIndex]) {
      lastStation.current = activeIndex
      const element = document.querySelectorAll<HTMLElement>('[data-station]')[activeIndex]
      if (element?.dataset.station) setActiveSection(element.dataset.station)
    }
  })

  return null
}
