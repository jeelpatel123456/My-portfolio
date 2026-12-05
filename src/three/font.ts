import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import type { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import typeface from '../assets/helvetiker_bold.typeface.json'

let cached: Font | null = null

/**
 * The bundled bold grotesk face used for the extruded hero name.
 * It ships with three.js (no network request); see CREDITS.md.
 */
export function getNameFont(): Font {
  if (!cached) {
    cached = new FontLoader().parse(typeface as unknown as Parameters<FontLoader['parse']>[0])
  }
  return cached
}
