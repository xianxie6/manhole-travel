import * as T from 'three'
import { type Stock, type Beacons, v, random, tau } from './construction'

// The close bank is only seen from above for about a second. Give each roof
// a large, different footprint first. Small ducts and tiles read at the end
// of that second, when the lens is within metres of the brass lantern.
export function upperFloor(
  b: Stock,
  lights: Beacons,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  i: number,
  stone: T.Material,
  facade: T.Material,
  tiles: T.Material,
  foliage: T.Material
) {
  if (i < -4 || i > 6) return false
  const lamp = 0xffbf73,
    lead = 0x4c5458,
    bronze = 0x88704d,
    brass = 0xb19870
  const p = (u: number, y: number, s: number) => v(x + u, h + 0.86 + y, z + s)
  const box = (c: number, u: number, y: number, s: number, l: number, r: number, t: number, m = b.metal) =>
    b.box(c, l, r, t, p(u, y, s), 0, m)
  const garden = (a: number, f: number, l: number, t: number) => {
    box(0x665043, a, 0.17, f, l, 0.56, t)
    box(0x797565, a, 0.511, f, l + 0.09, 0.178, t + 0.056)
    const n = Math.round(l / 1.163)
    for (let j = 0; j < n; j++) {
      const x = a + (j - (n - 1) / 2) * 1.161
      b.ball(
        j % 2 ? 0x37653b : 0x46553a,
        p(x, 0.907, f),
        0.88,
        0.604 + 0.274 * Math.cos(13 * j),
        t * 0.739,
        5,
        foliage
      )
      if (j % 3 === 0) lights.add(p(x, 0.911, f + 0.82), 3.267, 0xf2b660, 0.521)
    }
  }
  const glassHouse = (u: number, s: number, width: number, depth: number, y: number, standing: number) => {
    const high = depth * 0.259
    const cross = Math.hypot(depth * 0.5, high)
    const n = Math.round(width / 1.72)
    box(lead, u, y + 0.143, s, width + 0.79, 0.273, depth + 0.833)
    box(0x576273, u, y + 0.5 * standing, s, width, standing, depth)
    for (const side of [-1, 1]) {
      const pitch = Math.atan2(high, depth * 0.5) * side
      const q = new T.Quaternion().setFromAxisAngle(v(1, 0, 0), pitch)
      const edge = s + depth * 0.501 * side
      const span = width / n
      for (let j = 0; j <= n; j++) {
        const a = u + j * span - width * 0.5
        const bright = (j + i * 5 + 65) % 5 === 1
        if (j < n) {
          const point = p(a + span * 0.5, y + standing + high * 0.5, s + depth * 0.25 * side)
          b.box(bright ? 0xb88f68 : j % 2 === 1 ? 0x566e7c : 0x658597, span, 0.129, cross, point, q, tiles)
          box(
            bright ? 0xffc48d : 0x455161,
            a + span * 0.5,
            y + standing * 0.5,
            edge,
            span * 0.871,
            standing * 0.76,
            0.155
          )
        }
        b.bar(lead, 0.091, p(a, y + standing, edge), p(a, y + standing + high, s), 5)
        box(0x363434, a, y + standing * 0.5, edge, 0.127, standing, 0.13)
      }
      for (let j = 1; j <= 3; j++)
        box(
          lead,
          u,
          y + standing + j * high * 0.25 + 0.094,
          s + (4 - j) * depth * 0.125 * side,
          width + 0.31,
          0.148,
          0.13
        )
    }
    for (const end of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        box(
          lead,
          u + width * 0.5 * end,
          y + standing + (j + 0.5) * high * 0.25,
          s,
          0.23,
          high * 0.268,
          depth * (1 - 0.25 * j)
        )
      }
    }
    box(bronze, u, y + standing + high + 0.16, s, width + 0.39, 0.142, 0.21)
  }
  const stack = (u: number, s: number, t: number) => {
    box(0x954f35, u, t * 0.5, s, 2.149, t, 1.511, facade)
    box(0xb69b7b, u, t, s, 2.49, 0.433, 1.973, stone)
    for (const end of [-1, 1]) {
      const a = u + 0.474 * end
      b.bar(0x714739, 0.318, p(a, t, s), p(a, t + 1.622, s))
      b.bar(0x433833, 0.369, p(a, t + 1.099, s), p(a, t + 1.61, s))
    }
  }
  const plant = (u: number, s: number, count: number) => {
    for (let j = 0; j < count; j++) {
      const a = u + j * 3.273
      box(0x413a34, a, 0.26, s, 3.114, 0.521, 3.895)
      box(j % 2 === 0 ? 0x717271 : 0x787676, a, 1.13, s, 2.817, 1.562, 3.573)
      b.bar(0x292823, 0.962, p(a, 1.907, s), p(a, 2.015, s), 11)
      for (let f = -2; f <= 2; f++) box(lead, a + 0.319 * f, 2.031, s, 0.093, 0.119, 1.792)
      b.bar(lead, 0.238, p(a + 0.582, 0.619, s - 1.728), p(a + 0.582, 0.619, s - 4.885), 6)
    }
    box(0x504948, u + (count - 1) * 1.664, 0.69, s - 4.82, 3.17 * count, 0.692, 1.074)
  }
  if (i === 2) {
    // Narrow lamp gallery and patinated copper drum of the riverside dome.
    for (let j = 0; j < 24; j++) {
      const ab = (tau * j) / 24
      const q = (t: number, y: number, r: number) => p(6 + Math.cos(t) * r, y, Math.sin(t) * r)
      const ac = ab + tau / 24
      b.bar(bronze, 0.082, q(ab, 20.296, 5.702), q(ab, 21.523, 5.702), 5)
      for (const y of [20.801, 21.498]) b.bar(bronze, 0.075, q(ab, y, 5.702), q(ac, y, 5.702), 5)
      b.bar(0x564231, 0.142, q(ab, 23.792, 4.48), q(ab, 25.133, 4.318), 6)
      b.bar(0x86663a, 0.122, q(ab, 24.273, 4.488), q(ac, 24.273, 4.488), 6)
      if (j % 3 === 0)
        b.box(lamp, 0.788, 1.577, 0.094, q(ab + tau / 48, 22.101, 3.863), Math.PI * 0.5 - ab - tau / 48)
    }
    plant(-22, -8, 2)
    stack(-20, 15, 4.28)
    return true
  }
  if (i === -1 || i === -3 || i === 4) {
    // Service wings behind the Customs House and the two copper pyramids.
    const left = -w * 0.5 + 7.84
    const span = d * 0.542
    box(0x947762, left, 1.54, 0, 8.338, 3.136, span, facade)
    box(0x625249, left, 3.208, 0, 8.829, 0.263, span + 0.57)
    for (const far of [-1, 1]) glassHouse(left, far * span * 0.244, 6.81, 7.239, 3.337, 1.472)
    plant(left - 2.924, d * 0.372, 3)
    for (const v of [-1, 1]) {
      stack(left + 4.368, v * d * 0.311, 5.81)
      garden(1.812, v * d * 0.428, 11.671, 1.196)
    }
    return true
  }
  if (i === 1 || i === -4) {
    // A recessed tea terrace between the two corner pavilions.
    const L = w * 0.655
    box(0xb8a583, -3.966, 1.938, -6.933, L, 3.811, 14.691, facade)
    box(0x706050, -3.96, 3.882, -6.93, L + 0.614, 0.624, 15.22, tiles)
    glassHouse(-3.91, -7.16, L * 0.85, 10.336, 4.14, 1.251)
    box(0x895f48, -1.192, 0.163, 9.96, L + 0.918, 0.32, 15.245, tiles)
    garden(1.228, 18.46, L * 0.827, 1.153)
    for (let t = -1; t <= 1; t++) {
      const side = 3.849 + t * 8.443,
        z = 9.045 + Math.abs(t) * 2.318
      b.bar(0xa58361, 0.1, p(side, 0.12, z), p(side, 3.582, z), 6)
      b.bar(0x806440, 0.794, p(side, 0.918, z), p(side, 1.12, z), 12)
      const fabric = b.kit.shape('awning-8', () => new T.CylinderGeometry(0.061, 1, 0.362, 8))
      b.put(
        fabric,
        b.metal,
        t === 0 ? 0xa74632 : 0xc3ad8d,
        p(side, 3.524, z),
        v(3.23, 3.144, 3.23),
        Math.PI / 8
      )
      for (let a = 0; a < 4; a++) {
        const angle = (tau * a) / 4
        box(0x473f35, side + 1.557 * Math.cos(angle), 0.918, z + 1.557 * Math.sin(angle), 0.589, 1.34, 0.619)
      }
      lights.add(p(side, 1.517, z), 5.59, 0xffaf58, 0.816)
    }
    for (const d of [-1, 1]) {
      const pos = (y: number, s: number) => p(11.076 + d * 1.938, y, s)
      b.bar(lead, 0.168, pos(0, 2.26), pos(3.828, 2.26))
      b.bar(lead, 0.168, pos(0, 15.961), pos(3.828, 15.961))
      b.beam(brass, 0.291, 0.266, pos(3.693, 1.946), pos(3.693, 16.368))
    }
    for (let j = 0; j < 11; j++) box(bronze, 11.076, 3.9, 2.212 + j * 1.371, 4.618, 0.216, 0.207)
    stack(-14.567, 12.36, 5.33)
    return true
  }
  if (i === 0 || i === 5) {
    // A row of glazed spans over a darker brick warehouse. Set each skylight on
    // a curb so its foot is sealed across the pitch break.
    box(0x8b634a, -4.29, 0.871, -1.474, w * 0.583, 1.682, 31.461, facade)
    for (let j = 0; j < 3; j++) {
      const s = -11.716 + j * 10.16
      glassHouse(-4.37, s, w * 0.567, 8.911, 1.681, 1.022 + j * 0.383)
      box(0xaa8e79, w * 0.272, 1.11, s, 3.124, 1.931, 8.349)
    }
    plant(3.329, 18.715, 4)
    for (const sign of [-1, 1]) stack(-w * 0.332, sign * 16.986, 6.377)
    return true
  }
  if (i === -2 || i === 3 || i === 6) {
    const rnd = random(10887 + i)
    box(0x99735d, -4.593, 1.174, 0, w * 0.57, 2.327, d * 0.684, facade)
    box(0x695748, -4.593, 2.331, 0, w * 0.58, 0.291, d * 0.689, tiles)
    const pitch = 0.55
    for (const side of [-1, 1]) {
      const radius = w * 0.144
      const delta = radius * Math.tan(pitch)
      b.box(
        0x567565,
        (radius * 2) / Math.cos(pitch),
        0.477,
        d * 0.716,
        p(-4.593 + side * radius, 2.673 + delta, 0),
        new T.Quaternion().setFromAxisAngle(v(0, 0, 1), -side * pitch),
        tiles
      )
      for (let j = -4; j <= 4; j++) {
        const zz = j * d * 0.082
        b.bar(0x445458, 0.118, p(-4.593, 2.86 + 2 * delta, zz), p(-4.593 + side * 2 * radius, 2.954, zz), 5)
        if (Math.abs(j) % 2 === 1) {
          const u = -4.593 + side * 1.73 * radius
          box(0x465151, u, 3.33, zz, 4.341, 3.226, 3.277)
          box(0x4d635d, u, 4.973, zz, 4.579, 0.283, 3.841)
          box(rnd() < 0.61 ? lamp : 0x8a929c, u + side * 2.175, 3.695, zz, 0.109, 1.836, 2.421)
        }
      }
    }
    for (const sign of [-1, 1]) stack(-3.827, sign * d * 0.252, 12.251)
    garden(4.249, d * 0.41, 14.495, 1.08)
    return true
  }
  return false
}
