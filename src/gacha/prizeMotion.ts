import { MathUtils, Vector3 } from 'three'
import { gachaTiming as cue } from './timeline'
import { CAPSULE_RADIUS } from './capsuleMotion'

const outlet = new Vector3(0, 0.073, 0.113)
const lip = new Vector3(0.004, 0.052, 0.171)
const landing = new Vector3(0.013, CAPSULE_RADIUS, 0.262)
const rest = new Vector3(0.021, CAPSULE_RADIUS, 0.329)
export const exitAngle = (rest.z - outlet.z) / CAPSULE_RADIUS

// Only the capsule moves. Its final target lies on the fixed viewing axis.
export function prizeCenter(out: Vector3, t: number, target: Vector3) {
  if (t < cue.lip) {
    return out.lerpVectors(outlet, lip, MathUtils.smoothstep(t, cue.release, cue.lip))
  }
  if (t < cue.landing) {
    const fall = (t - cue.lip) / (cue.landing - cue.lip)
    out.lerpVectors(lip, landing, fall)
    out.y = MathUtils.lerp(lip.y, landing.y, fall ** 2)
    return out
  }
  if (t < cue.lift) {
    const roll = MathUtils.smoothstep(t, cue.landing, cue.rest)
    out.lerpVectors(landing, rest, roll)
    out.y += Math.sin(roll * Math.PI) * 0.012
    return out
  }
  const lift = MathUtils.smoothstep(t, cue.lift, cue.closeUp)
  out.lerpVectors(rest, target, lift)
  out.x += 0.035 * Math.sin(lift * Math.PI)
  return out
}
