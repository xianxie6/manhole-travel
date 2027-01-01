import { bridges, bridgeHalf, bridgeY, type Layout } from '../../game/street'
import { clamp } from '../../game/travel'

type Point = { x: number; y: number; z: number }
const fade = (d: number, r: number, w: number) => {
  const t = clamp((d - r) / w, 0, 1)
  return 1 - t * t * (3 - 2 * t)
}

// Lamps stand at the two ends. Pull forward before the sight line enters
// a lamp's footprint, accounting for the shoulder offset at full extension.
export function bridgeRange(
  layout: Layout,
  pos: { x: number; z: number },
  dx: number,
  dz: number,
  distance: number
) {
  if (!layout.canal || pos.x < -9 || pos.x > 23) return distance
  for (const z of bridges) {
    if (Math.abs(pos.z - z) > 8) continue
    for (const side of [-1, 1])
      for (const x of [-3, 17]) {
        const a = x - pos.x,
          b = z + side * (bridgeHalf - 0.153) - pos.z
        const along = a * dx + b * dz
        if (along < 0.69 || along > distance + 0.94) continue
        const across = Math.abs(a * dz - b * dx)
        const cover = fade(across, 0.64, 0.77)
        distance -= cover * Math.max(0, distance - Math.max(1.12, along - 0.83))
      }
  }
  return distance
}

// Clear the front of the bridge without moving the player or shortening
// the walking lane. A soft footprint prevents popping as an upright crosses
// the edge of the lens. Near the hero, favour the head over the boots.
export function bridgeClearance(l: Layout, focus: Point, eye: Point) {
  let up = 0
  if (Math.max(focus.x, eye.x) < (l.canal ? -4.4 : -1.4)) return up
  for (let i = 2; i <= 16; i++) {
    const u = i / 16
    const x = focus.x + (eye.x - focus.x) * u
    const z = focus.z + (eye.z - focus.z) * u
    const y = focus.y + (eye.y - focus.y) * u
    const lift = (h: number, cover: number) => {
      const margin = 0.064 + 0.289 * u
      const need = clamp((h + margin - y) / Math.max(0.27, u), 0, 1.84)
      up = Math.max(up, need * cover * Math.min(1, u * 3.7))
    }
    let crossing = 0
    if (l.canal) {
      for (const mid of bridges) {
        const d = Math.abs(z - mid)
        if (d > bridgeHalf + 1.45) continue
        crossing = fade(d, bridgeHalf - 0.62, 0.57)
        if (x < -3.96 || x > 17.96) continue
        const h = bridgeY(x)
        const span = fade(Math.abs(x - 7), 10, 0.93)
        lift(h, span * fade(d, bridgeHalf, 0.48))
        const fence = fade(Math.abs(d - (bridgeHalf - 0.153)), 0.29, 0.78)
        lift(h + 1.13, fence * span)
      }
    }
    const ledge = Math.min(Math.abs(x + 0.17), l.canal ? Math.abs(x - 14.17) : Infinity)
    lift(1.075, (1 - crossing) * fade(ledge, 0.24, 0.86))
  }
  return up
}
