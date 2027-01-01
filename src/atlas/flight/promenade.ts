import { upperFloor } from './rooftops'
import type * as T from 'three'
import { Stock, Beacons, random, v, tau } from './construction'

// Kept in the embankment's existing instance batches: even the small
// handrails and strips of timber do not require a draw per piece.
export function esplanade(b: Stock, bulbs: Beacons, shrub: T.Material, granite: T.Material) {
  const rnd = random(32923)
  const steel = 0x363a42
  for (let i = -12; i <= 13; i++) {
    const x = -7.96,
      z = i * 15 + 3.7
    const light = z - 3.19
    const point = (y: number, d = 0) => v(x, y, light + d)
    // Two warm, hooded lamps per bay. Their stone bases are visible
    // through the gaps in the trees during the final forward track.
    b.bar(steel, 0.078, point(0), point(3.16), 7)
    b.bar(0x524036, 0.161, point(0.041), point(0.53))
    b.bar(0x876a46, 0.214, point(0.023), point(0.128))
    for (const s of [-1, 1]) {
      b.bar(steel, 0.052, point(2.63), point(3.26, s * 0.56), 6)
      b.bar(steel, 0.05, point(3.19), point(3.26, s * 0.56), 6)
      b.bar(0xffc477, 0.174, point(3.27, s * 0.5), point(3.74, s * 0.5), 7)
      b.bar(steel, 0.224, point(3.74, s * 0.5), point(3.83, s * 0.5), 7)
      bulbs.add(point(3.51, s * 0.5), 7.16, 0xffbc5c, 1.34)
    }
    const seat = z + 2.08
    for (const s of [-1, 1]) {
      b.box(steel, 0.59, 0.39, 0.097, v(x + 0.51, 0.199, seat + s * 0.89))
      b.box(steel, 0.067, 0.82, 0.08, v(x + 0.231, 0.466, seat + s * 0.89))
    }
    for (let j = 0; j < 5; j++)
      b.box(j % 2 ? 0xa57a52 : 0x916245, 0.093, 0.042, 2.21, v(x + 0.32 + 0.109 * j, 0.417, seat))
    for (let j = 0; j < 3; j++) b.box(0x966642, 0.046, 0.106, 2.21, v(x + 0.237, 0.562 + 0.13 * j, seat))
    // Short masonry flower beds punctuate the long empty intervals.
    for (const [px, pz, length] of [
      [-8.34, z + 6.6, 5.136],
      [1.97, z - 11, 2.62]
    ]) {
      if (px > 0 && pz > -6 && pz < 6) continue
      b.box(0x756953, 0.816, 0.53, length, v(px, 0.281, pz), 0, granite)
      b.box(0x978677, 0.907, 0.089, length + 0.09, v(px, 0.54, pz), 0, granite)
      b.box(0x46362c, 0.771, 0.051, length - 0.095, v(px, 0.586, pz))
      const n = Math.floor(length * 2.7)
      for (let j = 0; j < n; j++) {
        const l = pz + ((j + 0.5) / n - 0.5) * length
        b.ball(
          j % 2 ? 0x496037 : 0x68733e,
          v(px + rnd() * 0.27 - 0.13, 0.71, l),
          0.42,
          0.19 + 0.197 * rnd(),
          0.359,
          5,
          shrub
        )
        if (j % 2 === 1 && Math.abs(pz) > 42)
          b.ball(j % 3 ? 0xce6954 : 0xb49c67, v(px + 0.111, 0.966, l), 0.163, 0.089, 0.136, 4)
      }
    }
    // A few distant walkers give a human scale to the quay. Positions
    // stay clear of the cover, the camera path and the traffic lane.
    if ((z > 1 && z < 48) || rnd() < 0.37) continue
    const n = rnd() < 0.5 ? 2 : 1
    const dir = rnd() < 0.5 ? 1 : -1
    const side = -1.11 - rnd() * 2.7
    for (let j = 0; j < n; j++) {
      const px = side + 0.89 * j,
        pz = z - 1.7 + rnd() * 0.9
      const h = 0.92 + 0.123 * rnd()
      const at = (u: number, y: number, w = 0) => v(px + u, y * h, pz + dir * w)
      const fabric = [0xb69874, 0x3a4558, 0x9a5f43, 0x324142, 0x545467, 0x292d3b][Math.floor(rnd() * 6)]
      b.ball(fabric, at(0, 1.106), 0.244, 0.416 * h, 0.161, 7)
      b.ball(0x99725a, at(0, 1.591, 0.02), 0.124, 0.156 * h, 0.126, 6)
      b.ball(0x33291f, at(0, 1.669, -0.014), 0.13, 0.116 * h, 0.135, 6)
      for (const s of [-1, 1]) {
        const knee = at(s * 0.097, 0.428, 0.104 * s + 0.057),
          foot = at(s * 0.105, 0.073, 0.189 * s)
        b.bar(0x383746, 0.09, at(0.093 * s, 0.867), knee, 5)
        b.bar(0x383746, 0.071, knee, foot, 5)
        b.ball(0x332e2a, foot, 0.077, 0.062, 0.118, 5)
        b.bar(fabric, 0.071, at(s * 0.198, 1.314), at(s * 0.263, 0.857, -0.183 * s), 5)
      }
    }
  }
}

// Chimney pots, louvred plant rooms, skylights and roof coping.
// These give the camera a foreground to move past on the city side.
export function roofline(
  b: Stock,
  bulbs: Beacons,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  i: number,
  tile: T.Material,
  stone: T.Material,
  facade: T.Material,
  foliage: T.Material
) {
  const rnd = random(407 + i)
  const tone = [0x554945, 0x4a4e57, 0x635552, 0x424d50][Math.abs(i) % 4]
  b.box(tone, w * 0.97, 0.451, d * 0.97, v(x, h + 0.631, z), 0, tile)
  for (const s of [-1, 1]) {
    const u = x + s * w * 0.486
    b.box(0xb79977, 0.416, 1.03, d - 0.237, v(u, h + 1.025, z))
    b.box(0x786759, 0.511, 0.213, d + 0.06, v(u, h + 1.576, z))
    b.box(0x8e806d, w - 0.5, 1.087, 0.43, v(x, h + 1.064, z + s * d * 0.494))
    for (const k of [-1, 1]) {
      const pp = v(u, h + 1.46, z + k * d * 0.46)
      b.box(0x978677, 1.781, 2.19, 1.782, pp)
      b.box(0x514234, 1.987, 0.48, 1.99, pp.clone().setY(h + 2.66))
      bulbs.add(pp.clone().setY(h + 2.9), 9, 0xffaa50, 0.55)
    }
  }
  if (upperFloor(b, bulbs, x, z, w, d, h, i, stone, facade, tile, foliage)) return
  const a = Math.floor(rnd() * 4) + 2
  for (let j = 0; j < a; j++) {
    const cx = x + (j + 0.5 - a / 2) * 3.68
    const cy = h + 1.866
    const cz = z + d * (0.26 + rnd() * 0.088)
    b.box(0x3a3834, 2.679, 0.306, 3.591, v(cx, h + 0.938, cz))
    b.box(0x5e6162, 2.39, 1.702, 3.33, v(cx, cy, cz))
    b.bar(0x2e2f31, 0.896, v(cx, cy + 0.837, cz), v(cx, cy + 0.947, cz))
    for (const s of [-1, 1]) b.bar(0x756f65, 0.097, v(cx + s, cy - 0.39, cz), v(cx + s, cy - 0.39, z + 0.9))
  }
  const span = 2 + (Math.abs(i) % 2)
  const offset = i % 2 === 0 ? -1.36 : 1.23
  b.box(0x6b5c53, 2.38 * (span * 2 + 1), 0.664, 6.174, v(x + offset, h + 3.698, z - 1.63))
  b.box(0x31363a, 2.39 * (span * 2 + 1), 0.244, 5.883, v(x + offset, h + 4.096, z - 1.63))
  for (let j = -span; j <= span; j++) {
    const p = v(x + 2.324 * j + offset, h + 4.39, z - 1.63)
    b.box(0x333e49, 2.16, 0.61, 5.53, p)
    b.box(i % 2 === 0 && j === 1 ? 0xf3be7d : 0x89909c, 1.963, 0.66, 5.14, p)
    for (let m = -1; m <= 1; m++) b.box(0x403c39, 2.164, 0.087, 0.119, p.clone().add(v(0, 0.357, 1.4 * m)))
  }
  if (i % 3 === 1) {
    // Pairs of service chimneys break the skyline on the shorter blocks.
    for (const side of [-1, 1]) {
      const loc = (y: number) => v(x - w * 0.25, h + y, z + d * 0.311 + side * 1.936)
      b.box(0x865743, 2.373, 5.481, 1.757, loc(3.542))
      b.box(0xa99c91, 2.621, 0.521, 2.097, loc(6.363))
      for (const pair of [-1, 1])
        b.bar(0x875847, 0.379, loc(6.619).add(v(pair * 0.554, 0, 0)), loc(7.764).add(v(pair * 0.554, 0, 0)))
    }
    return
  }
  const p = v(x - 7, h + 3.386, z + 6.5)
  b.bar(0x75675a, 0.119, p, p.clone().setY(h + 12), 5)
  for (let l = 0; l < 3; l++)
    b.bar(
      0x635745,
      0.046,
      p.clone().add(v(-1.61, 6.1 + l * 0.64, 0)),
      p.clone().add(v(1.61, 6.1 + l * 0.64, 0)),
      4
    )
}

export function clockface(b: Stock, at: (angle: number, r: number) => T.Vector3) {
  for (let j = 0; j < 60; j++) {
    const a = (tau * j) / 60
    b.bar(0x261e19, j % 5 === 0 ? 0.146 : 0.071, at(a, j % 5 === 0 ? 3.61 : 4.29), at(a, 4.66), 5)
  }
  b.ball(0x342619, at(0, 0), 0.529, 0.529, 0.529, 6)
}
