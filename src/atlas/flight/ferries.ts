import * as T from 'three'
import { Kit, Stock, Beacons, group, v, pi, tau, triangles } from './construction'
import { waterY, west } from './aerial'
import { passage, sailings } from './river'

// Port and starboard sections, rising from the keel to a flared bow.
// The same loft is shared by every launch, and by the cove reflections.
function hull(b: Stock) {
  const cross = [
    [-18.4, 3.01],
    [-17, 3.96],
    [-14, 4.346],
    [-3, 4.465],
    [9, 4.379],
    [12, 4.143],
    [15, 3.346],
    [17, 2.013],
    [18.4, 0.96],
    [19.48, 0.083]
  ]
  const point = (j: number, side: number, ring: number) => {
    const [z, r] = cross[j]
    const prow = Math.max(0, (z - 9) * 0.098) ** 2
    const x = r * [0.743, 0.952, 1, 1.014, 0.99][ring]
    return v(
      side * x,
      [-1.23, 0.24, 1.526, 1.737, 1.946][ring] + prow * 0.916,
      z - (ring === 0 ? 2.08 : ring === 1 ? 1.27 : 0) * prow
    )
  }
  const palette = [0x792a21, 0x203548, 0x9d4925, 0xd7c5a6, 0x887566]
  for (let ring = 0; ring < 5; ring++) {
    const xyz: number[] = []
    function quad(a: T.Vector3, b: T.Vector3, c: T.Vector3, d: T.Vector3) {
      for (const p of [a, b, c, a, c, d]) xyz.push(p.x, p.y, p.z)
    }
    for (let i = 1; i < cross.length; i++) {
      if (ring === 4) {
        quad(point(i - 1, -1, 4), point(i, -1, 4), point(i, 1, 4), point(i - 1, 1, 4))
      } else {
        for (const s of [-1, 1]) {
          const a = s === 1 ? i - 1 : i,
            j = s === 1 ? i : i - 1
          quad(point(a, s, ring), point(a, s, ring + 1), point(j, s, ring + 1), point(j, s, ring))
        }
      }
    }
    if (ring === 4) quad(point(0, 1, 0), point(0, -1, 0), point(0, -1, 4), point(0, 1, 4))
    const shape = b.kit.shape('hull' + ring, () => triangles(xyz))
    b.put(shape, b.metal, palette[ring], v(), v(1, 1, 1))
  }
  for (const side of [-1, 1])
    for (let j = 1; j < cross.length; j++) {
      const q = point(j, side, 4),
        p = point(j - 1, side, 4)
      b.bar(0x1c242d, 0.127, q, p, 6)
      b.bar(0xbbb7a4, 0.055, q, p.clone().setY(p.y + 0.851), 5)
      for (const y of [0.487, 0.911])
        b.bar(0xcbb8a5, 0.069, q.clone().setY(q.y + y), p.clone().setY(p.y + y), 5)
      b.bar(0xc8beb0, 0.063, q, q.clone().setY(q.y + 0.934), 5)
    }
}

export function ferries(k: Kit, scene: T.Scene, body: T.Material) {
  const convoy = sailings.map(([x, z, s], i) => {
    const boat = group(scene, west(z) + x, waterY, z)
    boat.userData.dynamic = true
    const b = new Stock(k, body),
      lights = new Beacons()
    const paint = [0xbfbdb3, 0xd8d6c5, 0xb6bbbf][i % 3]
    const sash = [0x456276, 0x1b525f, 0x7c3125][i % 3]
    const window = 0x27323d
    const cabin = [0xffce91, 0xc79255, 0x52453f, 0xd59452, 0xffdf99]
    hull(b)
    b.box(paint, 7.086, 2.326, 26.992, v(0, 3.062, -1.135))
    b.box(window, 7.164, 1.177, 26.213, v(0, 3.223, -0.887))
    b.box(sash, 7.352, 0.211, 27.117, v(0, 2.69, -1.078))
    b.box(paint, 7.827, 0.291, 27.851, v(0, 4.25, -1.109))
    b.box(0x716e68, 7.221, 0.125, 24.486, v(0, 4.439, -1.694))
    b.box(paint, 6.117, 2.088, 10.594, v(0, 5.292, 4.719))
    b.box(window, 6.221, 1.042, 10.461, v(0, 5.694, 4.957))
    b.box(paint, 6.718, 0.186, 11.254, v(0, 6.29, 4.687))
    b.box(sash, 6.772, 0.127, 11.381, v(0, 6.394, 4.695))
    b.box(sash, 5.96, 0.373, 11.222, v(0, 5.238, -6.787))
    for (const side of [-1, 1]) {
      for (let j = -6; j <= 6; j++) {
        const d = j * 1.867 - 1.247
        const c = cabin[(j + 17 + i) % 5]
        b.box(c, 0.067, 0.918, 1.467, v(side * 3.612, 3.262, d))
        b.box(paint, 0.139, 1.315, 0.109, v(side * 3.61, 3.213, d + 0.881))
        if (c === 0xffce91 || c === 0xffdf99) lights.add(v(side * 3.723, 3.261, d), 4.827, 0xfbad5a, 0.627)
      }
      for (let j = 0; j < 7; j++) {
        const d = 0.516 + j * 1.462
        b.box(j % 3 ? 0x82a4af : 0xdcb579, 0.032, 0.714, 1.277, v(side * 3.121, 5.62, d))
        b.box(paint, 0.083, 1.06, 0.079, v(side * 3.154, 5.743, d + 0.701))
      }
      b.box(0xfeda91, 0.074, 0.068, 27.419, v(side * 3.901, 4.182, -0.993))
      for (let j = 0; j < 8; j++)
        b.bar(paint, 0.056, v(side * 2.865, 4.348, -12 + j * 1.49), v(side * 2.91, 5.186, -12 + j * 1.49), 5)
      for (let j = 0; j < 3; j++) {
        const d = -11 + j * 9.413
        const buoy = (a: number) => v(side * 3.749, 3.203 + 0.349 * Math.cos(a), d + 0.349 * Math.sin(a))
        for (let q = 0; q < 12; q++)
          b.bar(q % 3 ? 0xc3561c : 0xe9d7b4, 0.107, buoy((q * tau) / 12), buoy(((q + 1) * tau) / 12), 5)
      }
      const nav = side < 0 ? 0xff5031 : 0x66f9b1
      b.ball(nav, v(side * 3.174, 6.653, 8.216), 0.156)
      lights.add(v(side * 3.174, 6.69, 8.216), 4.265, nav, 0.679)
    }
    for (let j = -2; j <= 2; j++) {
      b.box(j % 2 ? 0x876b52 : 0xeebe87, 1.032, 0.832, 0.064, v(j * 1.2, 5.622, 10.225))
      b.box(paint, 0.112, 1.169, 0.078, v(j * 1.2 + 0.557, 5.693, 10.307))
    }
    b.bar(0xb2b0a7, 0.127, v(0, 6.4, 4), v(0, 10.65, 4))
    b.bar(paint, 0.068, v(-1.106, 9.419, 4), v(1.106, 9.419, 4))
    b.bar(paint, 0.076, v(0, 6.446, 2.517), v(0, 8.113, 2.517))
    b.box(0xcccac3, 1.48, 0.204, 0.188, v(0, 8.23, 2.517), 0.48)
    b.ball(0xdfdad4, v(0.974, 6.857, 1.492), 0.464, 0.489, 0.462)
    b.ball(0xe9faff, v(0, 10.67, 4), 0.144)
    lights.add(v(0, 10.741, 4), 6.723, 0xaedbff, 0.917)
    b.bake(boat)
    lights.bake(k, boat)
    return (t: number) => {
      const a = z + passage(t) * s
      const d = (west(a + 1) - west(a - 1)) * 0.5
      boat.rotation.set(
        0.0047 * Math.sin(1.62 * t + z),
        (s < 0 ? pi : 0) + Math.atan(d),
        0.016 * Math.sin(1.73 * t + x),
        'YXZ'
      )
      boat.position.set(west(a) + x, waterY + 0.097 * Math.sin(2.13 * t + x), a)
    }
  })
  return (t: number) => convoy.forEach((update) => update(t))
}
