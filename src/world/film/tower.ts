import * as T from 'three'
import { group, mesh, v, pi, tau, triangles, random } from '../kit'
import { Carpentry, TILE, PAVER, STONE, METAL, PAPER, MOSS, PLASTER } from './carpentry'
import { lantern } from './shops'

const { sin, cos, abs, sqrt } = Math
export const towerPoint = { x: 43.7, z: -37.6 }
const point = (a: number, r: number, y: number) => v(r * sin(a), y, r * cos(a))

/** Swept tiled faces with raised corners. Each ridge follows the tiled surface
 * from the hip to its finial, so the eaves have a silhouette even at water level. */
export function roof(
  c: Carpentry,
  parent: T.Group,
  height: number,
  radius: number,
  rise: number,
  count = 8,
  apex = false,
  close = false
) {
  const { k } = c
  const fascia = c.paint(0x5e2414),
    tin = c.paint(0xc47d31, METAL),
    lip = c.paint(0x383339, TILE)
  const grey = c.paint(0x202d3a, TILE)
  const lamps = c.paint(0xffae47, PAPER, 1.52)
  const cap = group(parent, 0, height, 0)
  const width = close ? 18 : 9,
    length = 7
  const pos: number[] = [],
    idx: number[] = []
  for (let i = 0; i < count; i++) {
    const left = (i * tau) / count,
      right = ((i + 1) * tau) / count
    const at = (u: number, f: number) => {
      const bend = abs(2 * u - 1) ** 3
      const r = radius * ((apex ? 0.037 : 0.528) + (apex ? 0.963 : 0.472) * f)
      const lift = rise * (1 - f) ** 1.8 + radius * (0.032 * f + 0.114 * f * f * f) * bend
      return point(left, r, lift).lerp(point(right, r, lift), u)
    }
    for (let j = 0; j <= width; j++) {
      const u = j / width
      for (let y = 0; y <= length; y++) {
        const line = at(u, y / length)
        const a = pos.length / 3
        pos.push(line.x, line.y, line.z)
        if (j > 0 && y > 0) idx.push(a, a - length - 1, a - 1, a - 1, a - length - 1, a - length - 2)
      }
      if (j < width) {
        k.bar(cap, fascia, 0.096, at(u, 1).add(v(0, -0.074, 0)), at((j + 1) / width, 1).add(v(0, -0.074, 0)), 5)
        k.bar(
          cap,
          lamps,
          0.022,
          at(u, 0.995).add(v(0, -0.069, 0)),
          at((j + 1) / width, 0.995).add(v(0, -0.069, 0)),
          4
        )
        k.bar(cap, lip, 0.052, at(u, 1), at((j + 1) / width, 1), 7)
        if (close) {
          for (let n = 0; n < length; n++) k.bar(cap, lip, 0.029, at(u, n / length), at(u, (n + 1) / length), 5)
          const tile = at(u, 1)
          k.ball(cap, tin, 0.031, 0.032, 0.031, tile.x, tile.y, tile.z, 7)
        }
      }
    }
    for (let h = 0; h < length; h++) {
      const a = at(0, h / length),
        b = at(0, (h + 1) / length)
      k.bar(cap, tin, 0.048, a, b, 6)
      k.bar(cap, fascia, 0.081, a.add(v(0, -0.09, 0)), b.add(v(0, -0.09, 0)), 5)
    }
    const fin = at(0, 1)
    k.bar(
      cap,
      lip,
      0.078,
      fin,
      fin
        .clone()
        .multiplyScalar(1.032)
        .add(v(0, 0.132, 0)),
      7,
      0.027
    )
    k.ball(cap, tin, 0.068, 0.098, 0.068, fin.x, fin.y + 0.098, fin.z, 8)
    k.bar(cap, tin, 0.014, fin, fin.clone().add(v(0, -0.26, 0)), 5)
    k.cyl(cap, lamps, 0.043, 0.084, 0.106, fin.x, fin.y - 0.287, fin.z, 8)
  }
  mesh(cap, k.own(triangles(pos, undefined, idx)), grey)
  k.cyl(cap, fascia, radius * 0.66, radius * 0.65, 0.097, 0, -0.045, 0, count)
  if (apex) {
    k.cyl(cap, tin, 0.071, 0.314, 0.86, 0, rise + 0.259, 0, 12)
    k.ball(cap, tin, 0.178, 0.184, 0.178, 0, rise + 0.647, 0, 12)
  }
  return cap
}

function tower(c: Carpentry, parent: T.Group) {
  const { k } = c
  const structure = group(parent, towerPoint.x, 1.12, towerPoint.z)
  const red = c.paint(0x932b16),
    wood = c.paint(0x622516),
    brass = c.paint(0xe6a147, METAL)
  const masonry = c.paint(0x93836d, PAVER),
    gold = c.paint(0xffb34d, PAPER, 1.29)
  const cream = c.paint(0xffd898, PLASTER),
    lit = c.paint(0xe17323, PAPER, 0.73)
  k.cyl(structure, masonry, 5.17, 6.14, 2.46, 0, 0.67, 0, 8)
  k.cyl(structure, cream, 5.5, 5.31, 0.36, 0, 1.75, 0, 8)
  k.cyl(structure, lit, 5.51, 5.54, 0.098, 0, 1.86, 0, 8)
  for (let j = 0; j < 5; j++) {
    const y = 2 + j * 3.058,
      w = 4.03 - j * 0.228
    const tier = group(structure, 0, y, 0)
    k.cyl(tier, wood, w - 0.14, w, 3.2, 0, 1.39, 0, 8)
    k.cyl(tier, red, w + 1.055, w + 0.61, 0.416, 0, -0.041, 0, 8)
    k.cyl(tier, gold, w + 1.057, w + 1.03, 0.074, 0, 0.104, 0, 8)
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      const face = group(tier)
      face.rotation.y = a + pi / 8
      const r = w * cos(pi / 8),
        side = w * sin(pi / 8)
      for (let n = -2; n <= 2; n++) {
        k.box(face, (n + i + j) % 3 ? gold : lit, side * 0.331, 1.49, 0.11, n * side * 0.388, 1.341, r - 0.036)
        k.box(face, red, 0.092, 2.437, 0.142, (n + 0.5) * 0.388 * side, 1.216, r + 0.023)
        k.box(face, wood, 0.061, 1.45, 0.083, n * side * 0.388, 1.341, r + 0.046)
      }
      for (const h of [1.02, 1.77, 2.027]) k.box(face, wood, 2 * side, 0.086, 0.097, 0, h, r + 0.08)
      for (const sy of [0.33, 0.64, 0.876]) k.box(face, brass, 2 * (side + 0.37), 0.074, 0.08, 0, sy, r + 0.796)
      for (let n = -3; n <= 3; n++)
        k.box(face, red, 0.085, 0.918, 0.087, (n * (side + 0.332)) / 3, 0.536, r + 0.793)
      const post = point(a, w + 0.59, 1.3)
      for (let step = 0; step < 3; step++) {
        const r2 = w + 0.62 + step * 0.23
        const corner = point(a, r2, 2.091 + step * 0.101)
        k.box(tier, red, 0.587 - step * 0.064, 0.197, 0.387, corner.x, corner.y, corner.z).rotation.y = a
      }
      k.cyl(tier, red, 0.148, 0.156, 2.34, post.x, post.y, post.z, 9)
      k.cyl(tier, brass, 0.297, 0.118, 0.351, post.x, 2.248, post.z, 8)
    }
    roof(c, tier, 2.29, w + 1.84, j === 4 ? 2.86 : 1.04, 8, j === 4)
  }
  for (let i = 0; i < 7; i++)
    k.cyl(structure, brass, 0.534 - i * 0.049, 0.56 - i * 0.049, 0.082, 0, 20.012 + i * 0.213, 0, 12)
  k.cyl(structure, brass, 0.04, 0.203, 3.69, 0, 20.468, 0, 9)
  k.ball(structure, gold, 0.153, 0.19, 0.153, 0, 21.642, 0, 8)
  c.pack(structure)
}

export function kiosk(
  c: Carpentry,
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  scale: number,
  close = false
) {
  const { k } = c
  const p = group(parent, x, y, z)
  p.scale.setScalar(scale)
  const red = c.paint(0x8f2815),
    gild = c.paint(0xd5a865, METAL),
    sky = c.paint(0x245053)
  const plinth = c.paint(0xaca58e, PAVER)
  k.cyl(p, plinth, 3.127, 3.276, 0.72, 0, -0.376, 0, 8)
  for (let n = 0; n < 8; n++) {
    const a = (n * tau) / 8
    const post = point(a, 2.46, 1.632)
    const g = group(p, post.x, 0, post.z)
    g.rotation.y = a
    k.cyl(g, red, 0.11, 0.144, 3.37, 0, 1.618, 0, 14)
    k.cyl(g, plinth, 0.221, 0.237, 0.241, 0, 0.122, 0, 10)
    k.cyl(g, gild, 0.23, 0.186, 0.047, 0, 0.237, 0, 10)
    k.cyl(g, sky, 0.298, 0.167, 0.315, 0, 3.08, 0, 8)
    k.box(g, red, 0.912, 0.108, 0.21, 0, 3.135, 0)
    k.box(g, sky, 0.67, 0.103, 0.56, 0, 3.264, 0)
    k.box(g, gild, 0.871, 0.035, 0.203, 0, 3.097, 0)
    const fp = group(p)
    fp.rotation.y = a + pi / 8
    k.box(fp, sky, 1.944, 0.278, 0.187, 0, 2.986, 2.276)
    for (const y of [2.877, 3.05]) k.box(fp, gild, 1.947, 0.034, 0.231, 0, y, 2.276)
    if (n % 2 || close) lantern(c, fp, 0, 2.326, 2.72, 0.698, n % 2 === 0)
  }
  roof(c, p, 3.163, 3.968, 2.142, 8, true, close)
  c.pack(p)
  return p
}

function moonSpan(c: Carpentry, p: T.Group, x: number, width: number, y: number, arch: number) {
  const { k } = c
  const material = c.paint(0xaf9d86, PAVER)
  const hand = c.paint(0xc1b6a0, STONE),
    lamps = c.paint(0xffc483, PAPER, 3.1),
    post = c.paint(0x49251c)
  const q = group(p, x, 0, 0)
  const pos: number[] = [],
    idx: number[] = []
  const h = (n: number) => 0.16 + y * (0.5 + 0.5 * cos(n * pi))
  for (let j = 0; j <= 36; j++) {
    const u = j / 18 - 1
    const z = width * 0.5 * u
    const top = h(u)
    const hole = Math.min(top - 0.272, arch * sqrt(Math.max(0, 1 - (u / 0.877) ** 2)) - 0.883)
    for (const [y0, d] of [
      [hole, -1],
      [top, -1],
      [top, 1],
      [hole, 1],
      [hole, -1]
    ])
      pos.push(z, y0, d * 1.33)
    if (j)
      for (let b = 0; b < 4; b++) {
        const a = j * 5 + b
        idx.push(a, a - 5, a + 1, a - 5, a - 4, a + 1)
      }
    if (j === 36) continue
    const x0 = z + width / 36,
      y0 = h(u + 1 / 18)
    for (const side of [-1, 1]) {
      const at = (x: number, y: number) => v(x, y, side * 1.316)
      k.bar(q, hand, 0.078, at(z, top + 0.762), at(x0, y0 + 0.762), 6)
      k.bar(q, hand, 0.121, at(z, top), at(x0, y0), 5)
      if (j % 2 === 0) k.box(q, hand, 0.12, 0.839, 0.12, z, top + 0.4, side * 1.316)
      if (j % 6 === 0) {
        k.box(q, post, 0.18, 0.46, 0.18, z, top + 0.229, side * 1.42)
        k.box(q, lamps, 0.125, 0.337, 0.197, z, top + 0.251, side * 1.439)
      }
    }
  }
  mesh(q, k.own(triangles(pos, undefined, idx)), material)
}
export function* causeway(c: Carpentry, root: T.Group) {
  const { k } = c,
    rng = random(47)
  const embankment = group(root, 0, 0, -35)
  const stone = c.paint(0x766552, PAVER)
  moonSpan(c, embankment, 7.716, 15.462, 1.71, 2.286)
  moonSpan(c, embankment, 23.15, 15.462, 2.64, 3.318)
  moonSpan(c, embankment, 38.57, 15.462, 1.76, 2.257)
  k.box(embankment, stone, 56, 1.18, 4, 73.85, -0.418, 0)
  c.pack(embankment)
  yield
  const island = group(root, towerPoint.x, -0.388, towerPoint.z - 0.58)
  for (let j = 0; j < 41; j++) {
    const s = (j * tau) / 41
    const r = 6.71 + rng() * 4.23
    k.ball(island, c.paint(0x343424, MOSS), 4.81, 0.86 + rng() * 0.88, 4.7, r * sin(s), -0.316, r * cos(s), 9)
    const w = 0.85 + rng() * 0.66
    k.cyl(island, c.paint(0x382117), 0.12, 0.151, w * 2.89, r * sin(s), 1.74, r * cos(s), 5)
    for (let a = 0; a < 12; a++) {
      const x = r * sin(s) + rng() * 3 - 1.5,
        z = r * cos(s) + rng() * 3 - 1.5
      const y = 1.33 + w * 1.84 + rng() * 1.72
      k.ball(
        island,
        c.paint([0x294131, 0x394d30, 0x49552b, 0x253c30][(a + j) % 4], MOSS),
        1.03 + rng(),
        0.83 * w,
        1.07 + rng(),
        x,
        y,
        z,
        6
      )
    }
  }
  c.pack(island)
  yield
  tower(c, root)
  yield
  kiosk(c, root, 11.8, 0.416, -35.77, 0.875)
  kiosk(c, root, 68.77, 0.16, -34.93, 1.25)
}
