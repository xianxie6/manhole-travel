import { Matrix4, Quaternion, Euler, Vector3 } from 'three'

// All of the brim, the compressed crown, and the hand gripping the lip use
// the same local space. X points toward the lamp, Z toward the right hand.
export const capPosition = new Vector3(-0.021, 0.134, 0)
export const capScale = new Vector3(1.025, 1, 1.038)
export const brimRatio = 0.966
export const crownRise = 0.083
export const crownBase = -0.023
export const peakDepth = 0.041
export const peakDrop = 0.003
export const capRotation = (lift) =>
  lift === undefined
    ? new Euler(0.069, -0.03, 0.036, 'ZXY')
    : new Euler(0.114, -0.161, 0.097 - 0.058 * lift, 'ZXY')

export function brimPoint(angle, radius = 0.379, height = -0.042, extension = 1) {
  const c = Math.cos(angle)
  const f = Math.max(0, c) ** 3 * extension
  return new Vector3(
    (radius + peakDepth * f) * c,
    height + crownRise * c + crownBase - peakDrop * f,
    brimRatio * radius * Math.sin(angle)
  )
}

// Reserve space for both extreme positions of the tipping cap. The liner
// presses the fleece flat at the temples and lets it fluff out below the lip.
const seats = [undefined, 0, 0.5, 1].map(
  (lift) =>
    new Matrix4().compose(capPosition, new Quaternion().setFromEuler(capRotation(lift)), capScale).invert()
      .elements
)
export function headroom(x, y, z) {
  if (y < -0.202 || x * x + z * z < 0.0625) return 1
  let space = 1
  for (let i = 0; i < seats.length; i++) {
    const e = seats[i]
    const a = e[0] * x + e[4] * y + e[8] * z + e[12]
    const b = e[1] * x + e[5] * y + e[9] * z + e[13]
    const c = (e[2] * x + e[6] * y + e[10] * z + e[14]) / brimRatio
    const r = Math.sqrt(a * a + c * c)
    const h = b - crownBase - (crownRise * a) / r
    const below = Math.max(0, -h - 0.009)
    space = Math.min(space, 0.32 + 4.8 * below * below - r)
  }
  return space
}
