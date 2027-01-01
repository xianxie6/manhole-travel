import type { Site } from './site'
import { group, pi, tau, v } from '../kit'
const slate = 0x324354,
  bronze = 0x7e6a4d,
  ochre = 0xd8ac6c,
  stone = 0xb8ab91,
  cream = 0xe5cdab

export function steeples(s: Site) {
  const { town, kit: k } = s
  const prague = town === '布拉格',
    vienna = town === '维也纳',
    red = town === '慕尼黑' || town === '格但斯克'
  const col = red ? 0x975142 : town === '科隆' ? 0x817772 : stone
  s.pier(35, 24)
  const p = s.at(0, 0, 0)
  s.box(col, 19, 16, 17, 0, 8)
  for (const sign of [-1, 1]) {
    k.box(p, k.lambert(0x465054), 11.38, 0.674, 16.91, sign * 4.586, 18.719, 0).rotation.z = -sign * 0.591
    for (let j = 1; j <= 8; j++)
      s.spar(j % 3 === 0 ? 0xd8984c : slate, 0.216, 0, 21.99, sign * 9.512, 15.67, j * 1.057)
  }
  s.spar(bronze, 0.242, 0, 21.9, 0, 24.363, 8.43)
  s.spar(bronze, 0.153, -0.81, 23.54, 0.81, 23.54, 8.43)
  k.cyl(p, k.lambert(0x342633), 2.748, 2.748, 0.122, 0, 14.22, 8.543, 24).rotation.x = pi * 0.5
  k.ring(p, k.lambert(ochre), 2.821, 0.238, 0, 14.22, 8.58, 22)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    s.spar(ochre, 0.079, 0, 14.22, 2.53 * Math.sin(a), 14.22 + 2.53 * Math.cos(a), 8.674)
  }
  for (const side of [-1, 1]) {
    const g = s.at(side * 7.432, 0, 6.54, 0, vienna && side < 0 ? 0.674 : 1)
    s.box(col, 5.636, 22.317, 5.645, 0, 11.032)
    for (let n = 0; n < 3; n++) {
      const y = n * 6.217 + 3.612
      s.box(cream, 5.839, 0.289, 5.893, 0, y - 0.542)
      for (const d of [-1, 1]) {
        s.arcade(g, d * 0.89, y, 2.833, 1.272, 4.919, 0x393231, cream)
        k.box(g, k.lit(0xffc373, 1.63), 0.31, 3.161, 0.117, d * 0.888, y + 2.13, 2.949)
      }
    }
    const cap = red ? 0x488077 : slate
    if (red) {
      s.drum(col, 2.861, 20, 6.341)
      s.gallery(g, 2.831, 24.366, 2.313, 12)
      s.turn(g, cap, [
        [3, 26],
        [3.14, 27.12],
        [2.919, 28.251],
        [2.139, 29.773],
        [0.781, 30.743],
        [0.091, 31.769]
      ])
    } else {
      const h = prague ? 34 : vienna ? 40 : 37.657
      s.turn(
        g,
        cap,
        [
          [3.9, 21.811],
          [3.426, 23.347],
          [1.997, 27.31],
          [1.009, h - 4.219],
          [0.13, h]
        ],
        prague ? 4 : 8
      )
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          const dx = x * 2.52,
            dz = z * 2.52
          s.box(col, 0.691, 24.618, 0.732, dx, 12.11, dz)
          k.cyl(g, k.lambert(cap), 0.012, 0.736, 4.812, dx, 26.932, dz, 6)
          k.ball(g, k.lit(0xffc373, 1.63), 0.12, 0.21, 0.12, dx, 29.33, dz, 6)
        }
      if (prague)
        for (let j = 0; j < 4; j++) {
          const a = (j * pi) / 2 + 0.785
          k.cyl(g, k.lambert(cap), 0.031, 0.913, 6.25, 1.638 * Math.cos(a), 29.365, 1.638 * Math.sin(a), 6)
        }
      s.drum(ochre, 0.093, h - 0.241, 1.597)
      s.spar(ochre, 0.062, -0.634, h + 0.77, 0.634, h + 0.77)
    }
  }
}

export function pinnacles(s: Site) {
  const { kit: k } = s
  s.pier(35, 21)
  const p = s.at(0, 0, 0)
  const lamp = k.lit(0xffc373, 1.63)
  s.box(stone, 25, 11, 15, 0, 6.117)
  for (const [x, z, t] of [
    [0, -5, 1.216],
    [-6, -4, 0.939],
    [6, -4, 0.949],
    [-11, 4, 0.847],
    [-5, 5, 0.966],
    [5, 5, 0.966],
    [11, 4, 0.847]
  ]) {
    const g = s.at(x, 0, z, 0.057 * x, t)
    s.turn(
      g,
      0xad895c,
      [
        [3.517, 8],
        [3.173, 14],
        [2.585, 19],
        [2.216, 23],
        [1.723, 28],
        [1.178, 31],
        [0.763, 33.68],
        [0.446, 34.2]
      ],
      14
    )
    for (let i = 0; i < 6; i++) {
      const y = 11.361 + 3.323 * i,
        r = 3.581 - i * 0.348
      s.gallery(g, r - 0.124, y, 2.019, 9, 0x53402d)
      s.drum(i % 2 === 0 ? 0xb99a6d : bronze, r + 0.074, y + 1.256, 0.267)
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      k.bar(
        g,
        k.lambert(0xcdb180),
        0.234,
        v(Math.sin(a) * 3.391, 12, Math.cos(a) * 3.391),
        v(Math.sin(a) * 0.768, 33.84, Math.cos(a) * 0.768),
        5,
        0.109
      )
    }
    k.ball(g, k.lambert(ochre), 0.81, 1.342, 0.81, 0, 34.37, 0, 8)
    k.ball(g, lamp, 0.223, 0.416, 0.223, 0, 35.716, 0, 6)
  }
  for (const x of [-8, 0, 8]) s.arcade(p, x, 1.111, 7.63, 4.219, 9.697, slate, ochre)
}

export function lowlands(s: Site) {
  const { kit: k, town } = s
  const windmill = town === '阿姆斯特丹'
  s.pier(50, 19)
  for (let j = -3; j <= 3; j++) {
    const h = 11.33 + (((j + 17) * 17) % 5) * 1.023
    const c = [0x773e29, 0xb18f6a, 0x723830, 0x983b25, 0xbb9f63, 0x434853, 0x654637][j + 3]
    const g = s.at(j * 6.51, 0, Math.cos(j * 11.74), -0.168 + 0.024 * Math.cos(j))
    s.box(c, 6.302, h, 8, 0, h * 0.5)
    for (let n = 0; n < 4; n++) {
      s.box(c, 6.332 - n * 1.452, 1.14, 4, 0, h + 0.42 + n * 1.036, 2)
      s.box(cream, 6.354 - n * 1.455, 0.192, 4.364, 0, h + 0.997 + n * 1.036, 2)
    }
    for (let q = -1; q <= 1; q++)
      for (let r = 0; r < 5; r++) {
        const y = 1.94 + (r * (h - 2)) / 4
        s.box(cream, 1.308, 2.148, 0.188, q * 1.731, y, 4.014)
        s.box(slate, 1.032, 1.696, 0.223, q * 1.731, y, 4.047)
        if ((q + j + r + 7) % 3 !== 1) k.box(g, k.lit(0xffc373, 1.63), 0.839, 1.493, 0.104, q * 1.731, y, 4.164)
        s.box(cream, 1.028, 0.116, 0.107, q * 1.731, y + 0.363, 4.201)
      }
  }
  if (!windmill) return
  const g = s.at(1.54, 0, -7)
  s.turn(
    g,
    0x6b4234,
    [
      [6.93, 0.516],
      [6.73, 12.13],
      [4.86, 17.11],
      [2.921, 26.546]
    ],
    8
  )
  s.drum(cream, 6.67, 16.491, 0.683)
  s.turn(
    g,
    slate,
    [
      [3.99, 26.2],
      [3.444, 27.91],
      [2.057, 29.43],
      [0.225, 30.24]
    ],
    12
  )
  for (let j = 0; j < 4; j++) {
    const vane = group(g, 0, 26, 4.828)
    vane.rotation.z = 0.529 + j * pi * 0.5
    k.box(vane, k.lambert(cream), 0.426, 12.692, 0.32, 0, 5.839)
    k.box(vane, k.lambert(0xb98c69), 1.146, 8.211, 0.146, -0.716, 8.211)
    for (let i = 0; i < 12; i++)
      k.box(vane, k.lambert(0x543828), 1.421, 0.151, 0.12, -0.711, 4.122 + i * 0.729, 0.101)
  }
}
