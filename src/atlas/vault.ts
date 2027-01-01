import * as T from 'three'
import { Foundry, rim, turn, V } from './steel'
import { routes, onShell, seed } from './geo'
import { fault } from './fault'
import type { Float, Light } from './shell'

const dark = 0x25303a,
  cast = 0x46505e,
  zinc = 0x74808c,
  warm = 0x1bc682a
const up = V(0, 1, 0)
const ring = (f: Foundry, curve: T.CatmullRomCurve3, radius: number, count: number, detail = false) => {
  for (let j = 0; j < count; j++) {
    const at = j / count,
      p = curve.getPointAt(at),
      n = curve.getTangentAt(at)
    f.cyl(dark, p, n, radius * 1.076, radius * 0.133, detail ? 24 : 12)
    if (detail) f.ring(zinc, p, n, radius * 1.048, radius * 0.032, 23)
  }
}

/** An interior section follows the rotation of the planet. No labels are painted
 * on this assembly. Pressure locks are separately indexed in the detailed picker. */
export function vault(light: Light, clock: Float, open: Float) {
  const b = new Foundry(light, clock, open)
  fault(b, 1)
  fault(b, -1)
  const rand = seed(8521)
  // The interior shell stops the stars leaking through apertures between the tracks.
  b.skin(-3, new T.SphereGeometry(664, 86, 43))
  // Three different ring levels. A long service track alongside the near main.
  const high = (a: number) => Math.sin(6 * a + 0.7) * 26 + Math.cos(3 * a - 0.92) * 32
  const depth = (a: number) => 838 + Math.cos(a * 5 + 2.63) * 78
  for (const [i, r, amount] of [
    [0, 53, 72],
    [1, 35, 68],
    [2, 21, 46]
  ]) {
    const points = Array.from({ length: 79 }, (_, j) => {
      const a = (j / 79) * Math.PI * 2
      if (!i) return rim(a * 1000, high(a) - 14, depth(a))
      return rim(
        a * 1000,
        i === 1 ? 113 + 32 * Math.cos(5 * a) : -124 + 60 * Math.cos(4 * a),
        i === 1 ? 750 + 45 * Math.sin(6 * a) : 785 + 62 * Math.cos(6 * a)
      )
    })
    const curve = b.tube(!i ? zinc : cast, points, r, 240, !i ? 22 : 14, true)
    ring(b, curve, r, amount, !i)
  }
  for (let i = 0; i < 11; i++) {
    const s = (i * turn) / 11 + 69
    const sign = (i % 2) * 2 - 1
    const meet = rim(s, high(s * 0.001) - 14, depth(s * 0.001))
    const branch = b.tube(
      cast,
      [
        meet,
        rim(s + 112, 14 * sign, 795),
        rim(s + 206, 47 * sign, 734),
        rim(s + 350, 96 * sign, 824),
        rim(s + 380, 143 * sign, 857),
        rim(s + 402, 299 * sign, 842)
      ],
      25,
      31,
      12
    )
    ring(b, branch, 25, 7)
    b.cyl(dark, meet, up, 63, 137, 24)
    for (const dy of [-63, -39, 39, 61]) {
      b.cyl(dy === 39 ? warm : cast, meet.clone().add(V(0, dy, 0)), up, 69, dy === 39 ? 3 : 11, 24)
    }
    b.lamp(
      meet
        .clone()
        .addScaledVector(meet.clone().normalize(), 68)
        .add(V(0, 39, 0)),
      36,
      true,
      2
    )
  }
  // Mechanical service chambers seen through the upper and lower layers.
  for (let j = 0; j < 82; j++) {
    const s = (j * turn) / 82
    const x = 780 + rand() * 90,
      y = 94 + rand() * 106
    b.slab(dark, s, y, x, 64, 55, 44)
    b.slab(cast, s, y + 28, x, 67, 7, 75)
    if (j % 2)
      for (let m = 0; m < 7; m++)
        b.slab(rand() < 0.66 ? warm : dark, s + 7.5 * (m - 3), y - 2, x + 23, 4.4, 9, 2)
    for (const i of [-1, 1]) {
      b.slab(cast, s + i * 30, 0, x, 5, 387, 11)
      b.slab(zinc, s + i * 30, y - 42, x, 8, 54, 14)
    }
    b.slab(cast, s, 0, x, 5, 162, 7, 0.39)
    if (j % 3 === 1) b.lamp(rim(s, y + 3, x + 27), 43, true, j)
  }
  // Local valves and rows of service lights give the carrier a readable scale.
  for (let j = 0; j < 39; j++) {
    const s = (turn * (j + 0.317)) / 39
    const a = s * 0.001
    const from = rim(s, high(a) - 14, depth(a))
    const r = from.clone().add(V(0, 52, 0)),
      top = r.clone().add(V(0, 95, 0))
    b.rod(cast, r, top, 5)
    b.rod(0xb27633, top, top.clone().add(V(4, 0, 14)), 4)
    b.lamp(top.clone().add(V(4, 0, 14)), 46, true, j)
    for (let m = -2; m <= 2; m++) {
      const foot = rim(s + m * 18, -112, 955)
      b.cyl(0xc5813b, foot.clone().add(V(0, 8, 0)), up, 1.59, 23, 5)
      b.rod(0x836643, foot.clone().add(V(0, 19, 0)), rim(s + 18 * (m + 1), -93, 955), 1.23, 5)
    }
  }
  const wet = new Foundry(light, clock, open, true)
  subsea(wet)
  for (const [y, x, w, col] of [
    [-116, 936, 10, dark],
    [-104, 942, 2, zinc],
    [-129, 950, 2, cast],
    [-87, 954, 1.5, 0xbc8237]
  ]) {
    b.skin(col, new T.TorusGeometry(x, w, 6, 220).rotateX(Math.PI / 2).translate(0, y, 0))
  }
  for (let j = 0; j < 118; j++) {
    const s = (turn * j) / 118
    b.slab(cast, s, -165, 895, 8, 158, 11)
    b.slab(cast, s, -119, 879, 9, 9, 172)
    b.slab(zinc, s, -106, 943, 4, 35, 4)
    b.rod(cast, rim(s, -189, 894), rim(s, -116, 949), 4)
    if (j % 3 === 0) {
      b.slab(dark, s, -82, 953, 4, 48, 4)
      b.slab(warm, s, -57, 954, 8, 4, 5)
      b.lamp(rim(s, -57, 958), 42, true, j)
    }
  }
  const train = new Foundry(light, clock, open)
  for (let i = 0; i < 4; i++) {
    const s = -35 * i,
      y = -92,
      r = 942
    train.slab(i ? cast : 0xe29735, s, y, r, 34, 17, 13)
    train.slab(dark, s, y - 9, r, 35, 3, 13)
    train.slab(zinc, s, y + 8, r, 33, 4, 13)
    for (let q = -2; q <= 2; q++) train.slab(warm, s + 5.9 * q, y + 2, r + 7, 4, 4.3, 2)
  }
  train.lamp(rim(19, -90, 949), 74, true)
  const interior = b.finish(),
    motor = train.finish()
  return { interior, motor, wet: wet.finish() }
}

// Service trunks are laid below the great-circle express routes. Their
// pressure locks and supports stay on the rotating planet, even near a pole.
function subsea(b: Foundry) {
  const tau = Math.PI * 2
  const point = (a: number, e: number, r: number) =>
    V(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r)
  const rng = seed(1743)
  const chamber = (c: T.Vector3, r: number) => {
    const axis = c.clone().normalize()
    const x = V(0, 1, 0).cross(axis).normalize(),
      y = axis.clone().cross(x)
    const at = (z: number) => c.clone().addScaledVector(axis, z * r)
    b.cyl(dark, c, axis, r, 1.116 * r, 20)
    b.cyl(0x7c552d, at(0.123), axis, r * 1.027, r * 0.456, 20)
    for (const z of [-0.491, -0.116, 0.35, 0.52])
      b.cyl(z === 0.52 ? cast : dark, at(z), axis, r * 1.14, r * 0.116, 22)
    b.cyl(cast, at(0.563), axis, r * 0.78, r * 0.139, 20)
    b.cyl(dark, at(0.64), axis, r * 0.61, r * 0.06, 20)
    b.ring(bandSteel, at(0.674), axis, r * 0.521, r * 0.037, 18)
    b.ring(0x1cb7032, at(0.68), axis, r * 0.37, r * 0.025, 18)
    for (let j = 0; j < 10; j++) {
      const a = (tau * j) / 10
      const window = at(0.117)
        .addScaledVector(x, Math.cos(a) * r * 1.035)
        .addScaledVector(y, Math.sin(a) * r * 1.035)
      b.cyl(j % 3 ? warm : 0x664b33, window, axis, r * 0.081, r * 0.314, 5)
    }
    b.lamp(at(0.741), r * 1.5, true, 3)
    b.rod(0x3a454f, axis.clone().multiplyScalar(671), c, r * 0.371)
  }
  const bandSteel = 0xb2a388
  const hubs = new Set<string>()
  for (const r of routes) {
    if (!r.trunk) continue
    const path = r.path.map((q) => V(...onShell(q.lng, q.lat, 1, 902 + 13 * Math.sin(q.t * Math.PI))))
    const dist = r.path.length
    const radius = dist > 45 ? 17.71 : 11.65
    const curve = b.tube(0x667785, path, radius, Math.max(12, dist), 12)
    ring(b, curve, radius, Math.min(25, Math.floor(curve.getLength() / 62)))
    for (const [c, p] of [
      [r.a, path[0]],
      [r.b, path.at(-1)!]
    ] as const) {
      if (!hubs.has(c.id)) {
        chamber(p, 34)
        hubs.add(c.id)
      }
    }
    // Low, parallel inspection line and its warm conductor strip.
    const walk = path.map((u) => u.clone().addScaledVector(u.clone().normalize(), radius + 0.827))
    b.tube(dist > 50 ? 0x9c7b47 : 0x39414c, walk, 2.263, dist + 3, 5)
    if (dist > 38) {
      for (let j = 1; j < dist - 3; j += 8) {
        const p = walk[j],
          axis = p.clone().normalize()
        b.lamp(p.clone().addScaledVector(axis, 4), 11.8, true, j)
        b.rod(dark, axis.multiplyScalar(661), p, 5, 6)
      }
    }
  }
  // An amber inspection feed picks the Shanghai trunk out of the crossing mains.
  const approach = [
    V(...onShell(121.4737, 31.2304, 1, 963)),
    V(...onShell(125, 22, 1, 947)),
    V(...onShell(121, 15, 1, 941)),
    V(...onShell(114, 8, 1, 949)),
    V(...onShell(117, 2.4, 1, 941)),
    rim(2.05 * 1000, 196, 903),
    rim(2.024 * 1000, 100, 925),
    rim(1960, 58, 937),
    rim(1921, 24, 924),
    rim(1878, -3, 922)
  ]
  const feed = b.tube(0x796145, approach, 12.74, 54, 11)
  ring(b, feed, 12.74, 13)
  b.tube(
    0x1d67324,
    approach.map((p) => p.clone().addScaledVector(p.clone().normalize(), 13.6)),
    2.745,
    56,
    6
  )
  chamber(approach[5], 38)
  // A lower, sinuous collector connects the transfer locks beyond the
  // continental shelves. It stays substantially darker than the focal route.
  for (const s of [-1, 1]) {
    const nodes = Array.from({ length: 112 }, (_, j) => {
      const a = tau * (j / 112 + 0.031 * s)
      const lat = s * (0.471 + 0.138 * Math.sin(5 * a + 0.9) + 0.063 * Math.cos(8 * a + 0.6))
      return point(a, lat, 719 + 14 * Math.sin(a * 6))
    })
    const line = b.tube(0x61676b, nodes, 16, 198, 11, true)
    ring(b, line, 16, 76)
    const wire = nodes.map((p) => p.clone().addScaledVector(p.clone().normalize(), 17.1))
    b.tube(0x9e714d, wire, 1.96, 176, 5, true)
    for (let j = 0; j < nodes.length; j += 4) {
      const p = nodes[j],
        base = p.clone().normalize().multiplyScalar(666)
      b.rod(cast, base, p, 5, 6)
      b.lamp(wire[j], 19, true, j % 3 ? 0 : 1)
      if (j % 16 === 0) chamber(p, 24)
    }
  }
  // Radial piers separate the depth layers under the polar and ocean basins.
  // Staggered connections avoid duplicate parallel bands at the equator.
  for (const s of [-1, 1]) {
    const band = (i: number, a: number) => {
      const depth = 792 + 23 * i + 31 * Math.sin(a * 4 + 1.31 * i)
      return point(
        a,
        s * (0.349 + i * 0.329 + 0.119 * Math.cos(3 * a + 2 * i) + 0.049 * Math.sin(7 * a)),
        depth
      )
    }
    for (let i = 0; i < 3; i++) {
      const samples = Array.from({ length: 80 }, (_, j) => band(i, (j * tau) / 80))
      const rad = [18, 14, 8][i]
      const curve = b.tube(i === 1 ? 0x606e7c : 0x4a535d, samples, rad, 148, rad > 16 ? 12 : 9, true)
      ring(b, curve, rad, [62, 51, 32][i])
      const span = [11, 9, 7][i]
      for (let j = 0; j < span; j++) {
        const a = (tau * (j + 0.4 * i)) / span + 0.192
        const site = band(i, a)
        if (i === 0 || j % 2) chamber(site, i === 0 ? 41 : 27)
        const turn = (rng() * 0.217 + 0.183) * (j % 2 ? 1 : -1)
        const join = band(i + 1, a + turn)
        const p = site
          .clone()
          .lerp(join, 0.5)
          .normalize()
          .multiplyScalar(748 + 44 * rng())
        const pipe = b.tube(
          i ? 0x485260 : 0x66707c,
          [site, site.clone().lerp(p, 0.43), p, join.clone().lerp(p, 0.53), join],
          i ? 8 : 12,
          23,
          8
        )
        ring(b, pipe, i ? 8 : 12, 6)
        if (i === 0) {
          const foot = rim((a - 0.211) * 1000, s * 107, 779)
          const q = b.tube(
            cast,
            [foot, point(a - 0.159, s * 0.221, 818), point(a - 0.066, s * 0.265, 847), site],
            19,
            19,
            10
          )
          ring(b, q, 19, 4)
        }
        for (let m = 0; m < 3; m++) {
          const tower = band(i, a + m * 0.119),
            base = tower.clone().normalize().multiplyScalar(666)
          b.rod(0x35404d, base, tower, 5.19)
          const off = base.clone().add(V(-24, 0, 19))
          b.rod(0x424a58, off, tower, 2.8, 5)
          if (m % 2 === 0) b.lamp(base.lerp(tower, 0.736), 18.7, false, j)
        }
      }
    }
  }
}
