import { type Kit, type Obj, group, pi, tau, random } from '../kit'
import type { Layout } from '../../game/street'
import { business, buildingType } from './style'
import { Fixtures } from './fixtures'

const shoots = [0x203f2a, 0x567743, 0x406434, 0x799151, 0x274627, 0x8b9746]
const gardens = [
  [0xe09d65, 0xeee3bd, 0xc44427, 0xebc773],
  [0xfaeee0, 0xd2b4c4, 0x6973ac, 0xcf8799],
  [0xda3838, 0xfc9a82, 0xd45067, 0xffecde],
  [0xe0bf49, 0xe7854a, 0xe7db91, 0xf5eecc]
]
const spines = [0x724a2d, 0x3b6763, 0x834a39, 0x1b3035, 0xb78244, 0x2e4f68, 0x672937]

function flowers(
  f: Fixtures,
  id: number,
  seed: () => number,
  x: number,
  y: number,
  z: number,
  r: number,
  count: number
) {
  const shade = gardens[id % gardens.length]
  for (let j = 0; j < count * 3; j++) {
    const a = 2.39996 * j
    const dist = r * (0.13 + 0.578 * seed())
    const h = r * (0.642 + seed() * 0.817)
    f.put(
      'leaf',
      shoots[j % 6],
      0.148 * r + seed() * r * 0.341,
      h,
      r * 0.681,
      x + Math.sin(a) * dist,
      y,
      z + Math.cos(a) * dist,
      seed() * 0.9 + 0.23,
      a
    )
  }
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + 0.251
    const dist = r * (0.141 + 0.824 * Math.sqrt(seed()))
    const h = r * (0.915 + 0.861 * seed() - (0.22 * dist) / r)
    const cx = x + dist * Math.sin(a),
      cz = z + dist * Math.cos(a),
      cy = y + h
    f.put('stem', 0x608636, 0.018, h, 0.018, cx, y + h * 0.5, cz)
    const petals = shade[i % 4]
    const w = r * (0.106 + 0.093 * seed())
    const tilt = 0.198 + 0.514 * seed()
    for (let j = 0; j < 6; j++) {
      const az = a + (j * tau) / 6
      f.put(
        'leaf',
        petals,
        w * 1.02,
        w * 1.216,
        w * 0.723,
        cx,
        cy,
        cz,
        0.735 + Math.cos(a - az) * tilt,
        az,
        0.13
      )
    }
    f.put('bud', i % 2 ? 0xf0c354 : 0x964727, w * 0.75, w * 0.842, w * 0.723, cx, cy + w * 0.43, cz)
  }
}

function books(f: Fixtures, rnd: () => number) {
  for (let j = 0; j < 4; j++) {
    const x = -0.816 + j * 0.535
    let at = 0
    const count = 3 + Math.floor(rnd() * 4)
    for (let i = 0; i < count; i++) {
      const h = 0.045 + rnd() * 0.033
      const w = 0.38 + rnd() * 0.051
      const a = (rnd() - 0.5) * 0.218
      const c = spines[(i + j) % 7]
      for (const offset of [0, h - 0.009])
        f.put('panel', c, w, 0.009, 0.314, x, at + offset + 0.004, 0.351, 0, a)
      f.put('panel', 0xd9c598, w - 0.032, h - 0.016, 0.284, x, at + h * 0.5, 0.351, 0, a)
      f.put('panel', c, w, h, 0.025, x + 0.149 * Math.sin(a), at + h * 0.5, 0.351 + 0.149 * Math.cos(a), 0, a)
      f.put(
        'panel',
        0xd7af71,
        w * 0.237,
        0.009,
        0.017,
        x + 0.166 * Math.sin(a),
        at + h * 0.5,
        0.351 + 0.166 * Math.cos(a),
        0,
        a
      )
      at += h
    }
  }
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.753
    f.put('panel', 0x98633a, 0.715, 0.091, 0.532, x, 0.05, -0.21)
    for (let i = -4; i <= 4; i++) {
      const c = spines[Math.floor(rnd() * 7)]
      const h = 0.321 + rnd() * 0.111
      const q = x + i * 0.073
      f.put('panel', c, 0.068, h, 0.226, q, h * 0.5 + 0.069, -0.219)
      f.put('panel', 0xcc985f, 0.048, 0.017, 0.017, q, h + 0.012, -0.103)
      f.put('panel', 0xe0cf9a, 0.052, 0.011, 0.218, q, h + 0.074, -0.214)
    }
  }
}

function bread(f: Fixtures, eastern: boolean) {
  if (eastern) {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.772
      for (let j = 0; j < 2 + (i % 2); j++) {
        f.put('stem', 0xba7535, 0.699, 0.118, 0.699, x, j * 0.13 + 0.058, 0)
        f.put('stem', 0xe7b466, 0.703, 0.021, 0.703, x, j * 0.13 + 0.117, 0)
      }
      for (let j = 0; j < 7; j++) {
        const a = (j * tau) / 6,
          r = j < 6 ? 0.204 : 0
        f.put(
          'loaf',
          0xffe9c8,
          0.187,
          0.14,
          0.188,
          x + r * Math.sin(a),
          (2 + (i % 2)) * 0.13 + 0.05,
          r * Math.cos(a)
        )
      }
    }
    return
  }
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.836
    f.put('panel', 0x9a552d, 0.764, 0.066, 1.166, x, 0.041, 0)
    for (const s of [-1, 1]) {
      f.put('panel', 0xba7843, 0.774, 0.129, 0.04, x, 0.101, s * 0.581)
      f.put('panel', 0xc88a52, 0.042, 0.127, 1.15, x + s * 0.364, 0.1, 0)
    }
    for (let i = 0; i < 4; i++) {
      if (j === 0) {
        f.put('loaf', 0xd48a36, 0.174, 0.166, 1.041, x + (i - 1.5) * 0.163, 0.144, 0)
        for (let n = -2; n <= 2; n++)
          f.put(
            'panel',
            0xeeb76e,
            0.109,
            0.012,
            0.046,
            x + (i - 1.5) * 0.163,
            0.229 - 0.007 * n * n,
            n * 0.17,
            0,
            0.53
          )
      } else
        for (let m = -1; m <= 1; m++) {
          f.put(
            'loaf',
            j < 0 ? 0xb96323 : 0xde9b4a,
            0.217,
            0.188,
            0.263,
            x + m * 0.224,
            0.153,
            (i - 1.5) * 0.266
          )
          f.put('loaf', 0xe7b267, 0.112, 0.029, 0.064, x + m * 0.224, 0.236, (i - 1.5) * 0.266, 0, 0.437)
        }
    }
  }
}

function clocks(f: Fixtures) {
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.467,
      z = j % 2 ? 0.12 : -0.154
    const c = j % 2 ? 0x694131 : 0x29443e
    f.put('panel', c, 0.418, 0.064, 0.29, x, 0.033, z)
    f.put('panel', c, 0.33, 0.224, 0.214, x, 0.177, z)
    f.put('clock', 0xbb8755, 0.357, 0.221, 0.357, x, 0.277, z, pi * 0.5)
    f.put('clock', 0xf2daae, 0.296, 0.02, 0.296, x, 0.277, z + 0.117, pi * 0.5)
    f.put('panel', 0x422a26, 0.013, 0.114, 0.016, x + 0.02, 0.329, z + 0.131, 0, 0, -0.36)
    f.put('panel', 0x422a26, 0.013, 0.089, 0.016, x - 0.036, 0.291, z + 0.131, 0, 0, 1.2)
    f.put('bud', 0xb89557, 0.079, 0.094, 0.079, x, 0.474, z)
  }
}

// Keep the original collision footprints and heights of the planters and
// counters. The same shop ID selects its sign, interior, and goods.
export function stalls(k: Kit, root: Obj, layout: Layout, eastern: boolean) {
  const f = new Fixtures(k, root)
  const type = buildingType(layout.city)
  const rnd = random(651832 + layout.city.i * 383)
  for (const b of layout.markets) {
    const id = business(layout.city, b.index)
    const pot = group(root, b.front + 0.75 * b.side, 0, b.z + 3)
    f.mount(pot)
    const clay = type === 'mansard' ? 0x455449 : eastern ? 0x525e66 : id % 2 ? 0xa35f3a : 0x85573b
    f.put('cup', clay, 0.91, 0.547, 0.91, 0, 0.302, 0)
    f.put('stem', clay, 0.734, 0.081, 0.734, 0, 0.041, 0)
    f.put('stem', clay, 0.955, 0.112, 0.955, 0, 0.529, 0)
    f.put('stem', 0x2f231b, 0.87, 0.025, 0.87, 0, 0.58, 0)
    for (const y of [0.103, 0.47, 0.568])
      f.put('stem', 0x927149, y < 0.4 ? 0.773 : 0.973, 0.019, y < 0.4 ? 0.773 : 0.973, 0, y, 0)
    flowers(f, id, rnd, 0, 0.57, 0, 0.414, 19)
    if (layout.lake || b.index % 2 !== 0) continue
    const cart = group(root, b.front + 1.05 * b.side, 1.111, b.z - 1.81)
    cart.rotation.y = (b.side * pi) / 2
    f.mount(cart)
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) {
        f.put('panel', 0x4c3023, 0.113, 1.06, 0.113, s * 1.172, -0.581, d * 0.636)
        f.put('panel', 0xb98048, 0.126, 0.129, 0.127, s * 1.172, -1.046, d * 0.636)
      }
      f.put('panel', 0x613d2c, 0.1, 0.456, 1.297, 1.152 * s, -0.33, 0)
      f.put('panel', 0x4e2f24, 2.411, 0.104, 0.091, 0, -0.746, 0.629 * s)
      f.put('panel', 0x503123, 2.499, 0.371, 0.129, 0, -0.323, 0.645 * s)
      f.put('panel', 0xc58d52, 2.473, 0.028, 0.13, 0, -0.473, 0.659 * s)
    }
    for (let j = -5; j <= 5; j++) f.put('panel', 0x946440, 0.215, 0.26, 0.049, j * 0.219, -0.297, 0.718)
    for (let j = -3; j <= 3; j++)
      f.put('panel', j % 2 ? 0x905331 : 0x714121, 2.708, 0.141, 0.221, 0, -0.071, 0.224 * j)
    if (id === 0) bread(f, eastern)
    else if (id === 1) books(f, rnd)
    else if (id === 2) {
      for (let i = 0; i < 9; i++) {
        const x = ((i % 5) - 2) * 0.483,
          z = i > 4 ? 0.227 : -0.268
        f.put('cup', i % 2 ? 0x567078 : 0x6a5542, 0.356, 0.238, 0.356, x, 0.122, z)
        flowers(f, i % 4, rnd, x, 0.221, z, 0.17, 9)
      }
    } else clocks(f)
  }
  f.finish()
}
