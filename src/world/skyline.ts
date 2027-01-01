import { siteFrame } from './architecture/sites'
import { roundHall, fiveStoreys, westminster } from './architecture/belltowers'
import { ranges } from './architecture/ranges'
import * as T from 'three'
import { Kit, v, group, mesh, pi, tau, random, type Obj, type Paint } from './kit'
import type { Layout } from '../game/street'
import type { Stage } from './stage'
import { horizon } from './architecture/horizon'
import { localLandmark } from './landmarks'

function pagoda(k: Kit, parent: Obj, x: number, y: number, z: number, scale = 1, round = false) {
  const tower = group(parent, x, y, z)
  tower.scale.setScalar(scale)
  const red = k.mat(0x9d3d27),
    tile = k.mat(round ? 0x1c5174 : 0x313745),
    gold = k.lit(0xffb04b, 1.41),
    sides = round ? 32 : 8
  for (let i = 0; i < (round ? 3 : 5); i++) {
    const r = round ? 6.8 - i * 1.13 : 5.2 - i * 0.49,
      h = round ? 4.7 : 3.7,
      a = i * h
    k.cyl(tower, red, r - 0.34, r, h, 0, a + 0.5 * h, 0, sides)
    k.cyl(tower, gold, r + 0.06, r + 0.06, 1.2, 0, a + h * 0.47, 0, sides)
    k.cyl(tower, tile, r + 1.66, r + 0.83, 0.5, 0, a + h - 1.47, 0, sides)
    k.cyl(tower, tile, r - 1.43, r + 1.74, 1.49, 0, a + h - 0.55, 0, sides)
    k.cyl(tower, gold, r + 1.69, r + 1.66, 0.11, 0, a + h - 1.17, 0, sides)
    for (let j = 0; j < 16; j++) {
      k.cyl(
        tower,
        red,
        0.137,
        0.149,
        h - 1,
        Math.sin((tau * j) / 16) * r,
        a + (h - 1) * 0.5,
        Math.cos((tau * j) / 16) * r,
        6
      )
    }
  }
  const peak = round ? 14 : 18.56
  k.cyl(tower, tile, 0.089, round ? 4.4 : 2.96, 3.25, 0, peak + 1.62, 0, sides)
  k.cyl(tower, gold, 0.048, 0.31, 4.32, 0, peak + 4.24, 0, 12)
  k.ball(tower, gold, 0.75, 0.75, 0.75, 0, peak + 3.21, 0)
}
function eiffel(k: Kit, parent: Obj, x: number, z: number, tokyo = false) {
  const tower = group(parent, x, 0, z),
    steel = k.lambert(tokyo ? 0xbe3e32 : 0x49382d),
    lit = k.lit(0xffb24e, 1.63)
  const cols = [
    [0, 8.17],
    [4, 6.45],
    [10, 4.13],
    [16, 2.21],
    [23, 1.27],
    [31, 0.78],
    [38, 0.48],
    [42, 0.36]
  ]
  for (let i = 0; i < cols.length - 1; i++) {
    const [y, a] = cols[i],
      [top, b] = cols[i + 1]
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const mat = tokyo && i % 2 === 1 ? k.lambert(0xebe9d7) : steel
        k.bar(tower, mat, a * 0.098 + 0.12, v(a * sx, y, a * sz), v(b * sx, top, b * sz), 7, b * 0.093 + 0.1)
        for (let j = 0; j < 4; j++) {
          const r = a + ((b - a) * j) / 4,
            n = a + ((b - a) * (j + 1)) / 4,
            h = y + ((top - y) * j) / 4,
            t = y + ((top - y) * (j + 1)) / 4
          k.bar(tower, mat, 0.09, v(sx * r, h, sz * r), v(-sx * n, t, sz * n), 5)
          k.bar(tower, mat, 0.09, v(sx * r, h, sz * r), v(sx * n, t, -sz * n), 5)
        }
        k.box(tower, lit, 0.135, 0.135, 0.135, sx * a, y, sz * a)
      }
    if ([1, 2, 4, 6].includes(i)) {
      k.box(tower, steel, b * 2 + 1.23, 0.66, b * 2 + 1.23, 0, top, 0)
      k.box(tower, lit, b * 2 + 1.36, 0.101, b * 2 + 1.36, 0, top + 0.33, 0)
    }
  }
  if (!tokyo) {
    const rim = k.lit(0xf5ac5a, 1.39)
    for (let s = 0; s < 4; s++) {
      const face = group(tower)
      face.rotation.y = (s * pi) / 2
      const arc = (t: number) => v(6.34 * Math.cos(t), 1.941 + 4.348 * Math.sin(t), 6.545 - 1.712 * Math.sin(t))
      for (let j = 0; j < 20; j++) k.bar(face, steel, 0.223, arc((pi * j) / 20), arc((pi * (j + 1)) / 20), 6)
      for (let j = 0; j < 5; j++) {
        const [y, a] = cols[j],
          [h, b] = cols[j + 1]
        k.bar(face, rim, 0.059, v(a, y, a), v(b, h, b), 5)
      }
      for (let j = -5; j <= 5; j++) k.box(face, rim, 0.327, 0.253, 0.162, j * 0.711, 9.983, 4.759)
    }
  } else {
    const ivory = k.lambert(0xe2d6c5)
    for (const y of [16.444, 31.49]) {
      const width = y > 20 ? 2.871 : 5.716
      k.box(tower, ivory, width, 1.911, width, 0, y, 0)
      k.box(tower, lit, width + 0.176, 0.726, width + 0.176, 0, y + 0.17, 0)
      k.box(tower, steel, width + 0.286, 0.211, width + 0.286, 0, y + 0.947, 0)
    }
  }
  k.cyl(tower, steel, 0.052, 0.34, 4.5, 0, 44, 0)
  k.ball(tower, lit, 0.22, 0.22, 0.22, 0, 46.4, 0)
}
function shanghai(k: Kit, parent: Obj) {
  const p = group(parent, 54, 0, -68),
    gray = k.lambert(0xc7bfc5),
    pink = k.own(
      new T.MeshStandardMaterial({
        color: 0xae3d59,
        emissive: 0x671c24,
        emissiveIntensity: 0.48,
        roughness: 0.316,
        metalness: 0.438
      })
    )
  p.scale.setScalar(0.871)
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3
    k.bar(p, gray, 0.51, v(Math.cos(a), 0, Math.sin(a)), v(Math.cos(a), 27, Math.sin(a)), 10)
    k.bar(p, gray, 0.68, v(Math.cos(a) * 6, 0, Math.sin(a) * 6), v(0, 9, 0), 9)
  }
  k.cyl(p, gray, 0.078, 0.67, 21, 0, 32, 0)
  for (const [y, r] of [
    [9, 3.84],
    [24, 2.876],
    [32, 1.062]
  ]) {
    k.ball(p, pink, r, r, r, 0, y, 0, 22)
    for (const o of [-0.522, -0.322, 0.39]) {
      const q = r * Math.sqrt(1 - o * o) * 1.034
      k.cyl(p, k.mat(0x563648), q, q, 0.317, 0, y + o * r, 0, 32)
      k.cyl(p, k.lit(0xffbd86, 1.032), q + 0.017, q + 0.017, 0.083, 0, y + o * r - 0.065, 0, 32)
    }
    for (let j = 0; j < 12; j++) {
      const a = (tau * j) / 12
      k.box(
        p,
        k.lit(0xff945e, 0.971),
        0.24,
        0.114,
        0.052,
        Math.sin(a) * r * 0.984,
        y - r * 0.26,
        Math.cos(a) * r * 0.984
      ).rotation.y = a
    }
  }
  for (let i = 0; i < 6; i++) k.cyl(p, pink, 0.135, 0.135, 0.61, 0, 36 + i, 0)
  for (let j = 0; j < 5; j++) {
    k.ball(p, pink, 1.14, 0.74, 1.14, 0, 12.944 + j * 1.93, 0, 10)
  }
  k.ball(p, k.lit(0xff5d31, 2.441), 0.14, 0.14, 0.14, 0, 42, 0, 7)
  // The river bend in the approach has the same pair of raked pylons.
  const bridge = group(parent, 23.48, 0, -74.31)
  bridge.rotation.y = -0.299
  const ochre = k.mat(0xa4836d, 0.622, 0.372),
    deck = k.lambert(0x495363)
  const taper = k.lit(0xffbd7c, 1.314)
  k.box(bridge, deck, 65.007, 0.659, 2.411, 0, 4.319, 0)
  for (const side of [-1, 1]) {
    const x = side * 12.543
    k.box(bridge, deck, 2.311, 1.725, 5.263, x, 0.283, 0)
    k.box(bridge, deck, 1.213, 4.116, 2.457, side * 26.129, 1.967, 0)
    k.box(bridge, ochre, 65.107, 0.167, 0.099, 0, 4.745, side * 1.141)
    for (const end of [-1, 1]) {
      k.beam(bridge, ochre, 0.491, 0.571, v(x, 0.426, end * 1.956), v(x, 5.64, end * 1.324))
      k.beam(bridge, ochre, 0.463, 0.416, v(x, 5.6, end * 1.324), v(x, 14.497, end * 0.174))
      for (let i = 0; i < 13; i++) {
        const h = 8.14 + i * 0.443
        for (const sign of [-1, 1])
          k.bar(
            bridge,
            gray,
            0.035,
            v(x, h, end * (1.341 - (h - 5.571) * 0.131)),
            v(x + sign * (1.55 + i * 0.872), 4.68, end * 1.176),
            4
          )
      }
    }
    k.box(bridge, ochre, 0.447, 0.411, 2.611, x, 5.58, 0)
    k.ball(bridge, k.lit(0xff5331, 2.005), 0.102, 0.104, 0.109, x, 14.51, 0, 7)
  }
  for (let j = -19; j <= 19; j++) {
    k.box(bridge, deck, 0.057, 0.572, 0.057, j * 1.616, 4.912, 1.174)
    k.box(bridge, taper, 0.174, 0.105, 0.11, j * 1.616, 5.193, 1.174)
  }
  const bank = group(parent, 47, 0, -15)
  const shore = k.lambert(0x212f4d),
    amber = k.lit(0xffac5a, 2.4)
  k.box(bank, shore, 93, 1.9, 220, 46.5, -0.56)
  k.box(bank, amber, 0.12, 0.088, 222, -0.03, 0.36)
  for (let i = -23; i <= 23; i++) {
    k.box(bank, shore, 0.144, 2.3, 0.144, 1, 1.32, i * 4.58)
    k.box(bank, amber, 0.23, 0.294, 0.47, 1, 2.48, i * 4.58)
    k.ball(bank, k.lambert(0x183c46), 1.8, 1.03, 2.7, 3.1, 1.45, 2 + i * 4.58, 7)
    if (i % 3 === 1) k.box(bank, k.lit(0x62cfff, 1.6), 0.18, 0.16, 4, -0.05, 0.536, 2 + i * 4.58)
  }
}
export function skyline(k: Kit, scene: T.Scene, l: Layout, stage: Stage) {
  horizon(k, scene, l, stage)
  const city = l.city,
    g = group(scene),
    seed = random(194 + city.i * 53)
  const mountains = l.lake || l.canal || ['alpine', 'sun', 'port'].includes(city.style)
  const hill = k.shape('hill', () => new T.IcosahedronGeometry(1, 2))
  if (mountains) ranges(k, stage, scene, l)
  if (city.name === '上海') shanghai(k, g)
  const site = siteFrame(l)
  if (l.lake && !site?.suspended) {
    mesh(g, hill, k.lambert(0x275341), 61, -1, -39).scale.set(30, 8, 31)
    for (let i = 0; i < 270; i++) {
      const a = seed() * tau,
        r = Math.sqrt(seed()),
        x = 61 + 31 * Math.cos(a) * r,
        z = -39 + 32 * Math.sin(a) * r
      const y = Math.sqrt(1 - r * r) * 8 - 1.41
      const bush = mesh(
        g,
        k.shape('hill-tree', () => new T.IcosahedronGeometry(1, 0)),
        k.lambert([0x305937, 0x465e3b, 0x243d35, 0x657a42][i % 4]),
        x,
        y,
        z
      )
      bush.scale.setScalar(1 + seed() * 1.87)
    }
    if (!site) {
      pagoda(k, g, 61, 6.6, -39, 0.85)
      pagoda(k, g, 44, 0, 47, 0.58)
    }
  }
  if (city.name === '北京') roundHall(k, g)
  if (city.name === '京都' || city.name === '奈良') fiveStoreys(k, g)
  if (city.name === '东京') {
    const tokyo = group(g, 63, 0, -46)
    tokyo.scale.setScalar(0.672)
    k.box(tokyo, k.lambert(0x232e4b), 39, 1.6, 24, 0, 0.1)
    eiffel(k, tokyo, 0, 0, true)
    for (let y = 0; y < 5; y++) {
      const r = [7.44, 4.1, 1.76, 1.1, 0.59][y]
      for (let i = 0; i < 4; i++)
        k.glow(
          tokyo,
          '#ff3d06',
          r * Math.sign(Math.cos((i * pi) / 2 + 0.1)),
          4 + 8 * y,
          r * Math.sign(Math.sin((i * pi) / 2 + 0.1)),
          4.92,
          5.44,
          0.78
        )
    }
  }
  if (city.name === '巴黎') {
    const paris = group(g)
    paris.scale.y = 0.878
    eiffel(k, paris, 35, -77)
  }
  if (city.name === '伦敦') {
    const uk = group(g, 23, 0, -75)
    uk.scale.setScalar(0.832)
    uk.rotation.y = -0.089
    westminster(k, uk)
    for (let i = 0; i < 9; i++) {
      const wall = group(uk, i * 4 + 5.33, 0, -1.6)
      k.box(wall, 0x916b52, 4.1, 15, 6, 0, 7.3)
      k.box(wall, 0x544142, 4.1, 2.1, 6, 0, 15)
      k.cyl(wall, 0xb7986a, 0.11, 0.57, 5, 0, 17.1, 3, 5)
      for (const sign of [-1, 1]) k.box(wall, k.lit(0xffbb72, 1.64), 0.79, 4.67, 0.37, sign * 1, 11.4, 3)
    }
  }
  if (city.name === '里约热内卢') {
    const rock = group(g, 66, 0, -44)
    rock.rotation.y = -0.735
    mesh(rock, hill, k.lambert(0x395648), 0, -9, 0).scale.set(27, 26, 26)
    for (let j = -25; j < 25; j++) {
      const x = j * 1.07,
        y = Math.sqrt(1 - (j / 26) ** 2)
      k.cyl(rock, k.lambert(j % 2 ? 0x405645 : 0x355c47), 1.12, 5.3, y * 15.55, x, 7 * y, seed() * 4 + 8 * y, 7)
      for (let i = 0; i < 3; i++) {
        const h = 1.53 + seed() * 2.66
        k.box(
          rock,
          k.lambert([0xdcbd9e, 0xa86543, 0xe2c9bb][i]),
          1.62,
          h,
          2.35,
          x,
          0.46 + h / 2 + i * 1.8,
          22 - i * 2.31 + seed()
        )
      }
    }
    const figure = group(rock, 0, 17.03, 0),
      stone = k.mat(0xede2ce)
    k.cyl(figure, 0x80786d, 2.61, 3.82, 1.58, 0, 0.39)
    k.cyl(figure, stone, 1.37, 2.2, 7.88, 0, 5.08, 0, 20)
    k.ball(figure, stone, 1.86, 1.64, 1.02, 0, 8.86)
    for (const x of [-1, 1]) {
      k.bar(figure, stone, 1.16, v(x * 0.96, 8.81, 0), v(x * 6.71, 9.34, 0.21), 10, 0.39)
      k.ball(figure, stone, 0.73, 0.37, 0.29, 6.81 * x, 9.33, 0.21)
    }
    k.ball(figure, stone, 0.88, 1.17, 0.89, 0, 11.03)
  }
  if (city.name === '布宜诺斯艾利斯') {
    const landmark = group(g, 9, 0, -70)
    k.cyl(landmark, 0xe2ceac, 1.93, 2.49, 27, 0, 13.4, 0, 4).rotation.y = pi / 4
    k.cyl(landmark, 0xd5c19f, 0.02, 1.91, 4.2, 0, 28.97, 0, 4).rotation.y = pi / 4
    k.box(landmark, k.lit(0xffdb93, 1.88), 0.49, 0.79, 2.89, 0, 25.53)
  }
  localLandmark(k, g, city.name)
  k.batch(g)
}
