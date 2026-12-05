import { useThree } from '@react-three/fiber'
import { MOBILE_MAX } from './quality'

/** Layout shared by the station models and the particle field. */
export function useStageLayout() {
  const width = useThree((state) => state.size.width)
  const mobile = width < MOBILE_MAX
  return { mobile, scale: mobile ? 0.55 : 1 }
}
