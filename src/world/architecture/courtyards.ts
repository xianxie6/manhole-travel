import type { Site } from './site'
import { v, pi, tau, type Obj } from '../kit'

const timber = 0x723527,
  tile = 0x305453,
  lime = 0xead8ba,
  stone = 0xb99e78,
  ebony = 0x392b2a
const ochre = 0xc49348
function eaves(s: Site, g: Obj, w: number, y: number, h: number, c: number, hip = 0.48) {
  const { kit: k } = s
  const mat = k.lambert(c)
  // A soft sweep made from stepped purlins. The eave curls up at the tips,
  // and hip tiles follow the changing pitch all the way to the ridge.
  for (let j = 0; j < 6; j++) {
    const a = j / 6,
      b = (j + 1) / 6
    const lower = y + h * a ** 1.5,
      upper = y + h * b ** 1.5
    s.box(c, w * (1 - a * hip), upper - lower + 0.058, w * (1 - a * hip) * 0.778, 0, (lower + upper) * 0.5)
  }
  s.box(ochre, w - 0.217, 0.113, w * 0.749, 0, y - 0.113)
  const warm = k.lit(0xffab4f, 1.79)
  k.box(g, warm, w * 0.916, 0.082, 0.091, 0, y - 0.157, w * 0.377)
  for (const d of [-1, 1]) {
    k.box(g, warm, 0.081, 0.124, w * 0.71, w * 0.487 * d, y - 0.114, 0)
    k.box(g, warm, 0.238, 0.192, 0.221, w * 0.505 * d, y + 0.156, w * 0.396)
  }
  for (const side of [-1, 1])
    for (const d of [-1, 1]) {
      const root = v(side * w * 0.497, y + 0.077, d * w * 0.382)
      k.bar(g, mat, 0.168, root, v(side * w * 0.551, y + 0.588, d * w * 0.438), 7, 0.076)
      k.bar(g, mat, 0.179, root, v(side * w * 0.26, y + h, d * w * 0.199), 8, 0.102)
    }
}

export function citadel(s: Site) {
  const { town, kit: k } = s
  const osaka = town === '大阪',
    dark = town === '熊本'
  const roofs = osaka ? 0x24665d : 0x314349,
    wall = dark ? 0x43372f : lime
  const lamp = k.lit(0xffc373, 1.63)
  s.pier(46, 26)
  s.garden(46, 26)
  const g = s.at(0, 0, 0, 0.272)
  s.turn(
    g,
    0x787569,
    [
      [16, 0.4],
      [13, 5.61],
      [12.13, 7.5]
    ],
    4
  ).scale.z = 0.837
  for (let i = 0; i < 5; i++) {
    const w = 15.61 - i * 2.16,
      y = 7.43 + i * 4.29
    const h = i === 4 ? 3.71 : 3.12
    s.box(i === 4 ? timber : wall, w, h, w * 0.751, 0, y + h * 0.5)
    s.box(ebony, w + 0.141, 0.267, w * 0.751 + 0.142, 0, y + 0.203)
    const windows = i === 4 ? 5 : 9 - i
    for (let j = 0; j < windows; j++) {
      const x = ((j - (windows - 1) * 0.5) * w * 0.852) / windows
      s.box(ebony, 0.67, h * 0.372, 0.154, x, y + h * 0.603, w * 0.378)
      if ((j + i) % 3 === 0 || i === 4)
        k.box(g, lamp, 0.35, h * 0.253, 0.123, x, y + h * 0.595, w * 0.378 + 0.07)
      if (i === 4) s.box(ochre, 0.144, h, 0.162, x + 0.539, y + h * 0.5, w * 0.38)
    }
    for (const d of [-1, 1])
      for (let a = -1; a <= 1; a++)
        s.box(ebony, 0.137, 0.871, 0.71, d * w * 0.504, y + h * 0.654, w * 0.133 * a)
    eaves(s, g, w + 3.16, y + h, i === 4 ? 3.33 : 1.72, roofs, i === 4 ? 0.87 : 0.265)
    if (i % 2 === 0) {
      const width = w * (i === 4 ? 0.42 : 0.283)
      for (const sign of [-1, 1]) {
        s.spar(roofs, 0.315, 0, y + h + 2.28, width * sign, y + h + 0.26, (w + 3.16) * 0.391)
        s.spar(ochre, 0.105, 0, y + h + 2.162, width * sign, y + h + 0.111, (w + 3.16) * 0.407)
      }
    }
  }
  for (const side of [-1, 1]) {
    k.bar(g, k.lambert(ochre), 0.207, v(side * 0.854, 31.44, 0.064), v(side * 1.43, 32.641, 0.11), 6, 0.071)
    const cottage = s.at(12.4 * side, 0, 5.4, -0.079 * side, 0.646)
    s.box(stone, 10, 4.51, 9, 0, 2.91)
    for (let j = 0; j < 2; j++) {
      s.box(wall, 9 - 2 * j, 3, 8 - 2 * j, 0, 6.517 + j * 4.077)
      eaves(s, cottage, 12 - 2 * j, 8 + j * 4.09, j ? 2.61 : 1.61, roofs)
    }
  }
}

export function brickPagoda(s: Site) {
  const { kit: k, town } = s
  const grey = town === '大理',
    west = town === '西安'
  const body = west ? 0xb38c56 : grey ? 0xd2c9b1 : 0xb6a285
  const lamp = k.lit(0xffc373, 1.63)
  for (const sign of grey ? [0, -1, 1] : [0]) {
    const g = s.at(sign * 12, -1, sign ? 3 : 0, -0.271, sign ? 0.64 : 1)
    s.box(0x826b50, 14, 2.36, 14, 0, 0.94)
    const n = west ? 7 : grey ? 13 : 9,
      height = west ? 31 : 29
    let y = 2
    for (let i = 0; i < n; i++) {
      const w = (west ? 10.7 : 7.92) * (1 - (0.61 * i) / n)
      const h = (height / n) * (1.37 - (0.74 * i) / (n - 1))
      s.turn(
        g,
        body,
        [
          [w * 0.71, y],
          [w * 0.65, y + h - 0.293]
        ],
        4
      )
      s.box(stone, w + 0.371, 0.34, w + 0.371, 0, y + h - 0.364)
      s.box(0x72543a, w + 0.439, 0.193, w + 0.439, 0, y + h - 0.208)
      s.box(body, w, 0.193, w, 0, y + h - 0.088)
      for (let j = 0; j < 4; j++) {
        const a = j * pi * 0.5,
          r = w * 0.492
        const x = Math.sin(a) * r,
          z = Math.cos(a) * r
        k.box(g, k.lambert(ebony), w * 0.192, h * 0.493, w * 0.096, x, y + h * 0.441, z).rotation.y = a
        k.box(g, lamp, w * 0.109, h * 0.314, w * 0.099, x * 1.027, y + h * 0.458, z * 1.027).rotation.y = a
      }
      y += h
    }
    s.turn(
      g,
      0x8a6843,
      [
        [1.32, y],
        [0.923, y + 1.31],
        [0.715, y + 1.48],
        [0.587, y + 2.094],
        [0.216, y + 3.51],
        [0.084, y + 3.671]
      ],
      12
    )
  }
}

// Long white terraces, a recessed red core and small gilded roof pavilions.
export function palace(s: Site) {
  const { kit: k, town } = s
  const trim = 0x8b4132,
    alabaster = 0xe9dabe,
    chapel = 0xaa492e
  const lamp = k.lit(0xffbd56, 1.782)
  const lh = town === '拉萨'
  for (let step = 0; step < 4; step++) {
    const width = 48 - 7.2 * step
    const y = -3.07 + step * 4.82
    for (let j = -2; j <= 2; j++) {
      const h = 5.36 + ((j + step) % 3) * 0.697
      const x = width * j * 0.1998
      const d = 14 + Math.cos(5 * step + j * 2.917) * 3.91
      const front = d / 2
      const core = step > 1 && Math.abs(j) < (step === 3 ? 2 : 1)
      const block = s.at(x, y, -step * 1.52 - 0.14 * x, 0.124)
      s.box(core ? chapel : alabaster, width * 0.208, h, d, 0, h * 0.5)
      s.box(trim, width * 0.21, 0.487, d + 0.14, 0, h)
      s.box(ochre, width * 0.21, 0.093, d + 0.166, 0, h + 0.307)
      for (let i = -2; i <= 2; i++) {
        for (let row = 0; row < 2; row++) {
          const v = 1.26 + row * 1.82
          const dx = i * width * 0.035
          s.box(ebony, 0.531, 0.997, 0.107, dx, v, front)
          s.box(core ? alabaster : trim, 0.761, 0.169, 0.178, dx, v + 0.5, front)
          if ((row + i + j + step + 11) % 4 === 1) k.box(block, lamp, 0.32, 0.68, 0.151, dx, v, front + 0.007)
        }
        s.box(trim, 0.101, 0.514, 0.11, i * width * 0.037, h - 0.477, front)
      }
      if ((step === 3 && Math.abs(j) < 2) || (step === 2 && Math.abs(j) === 2)) {
        s.box(trim, 3.81, 2.243, 3.34, 0, h + 0.874)
        const roof = k.cyl(block, k.lambert(0xd79843), 1.214, 3.67, 1.783, 0, h + 2.849, 0, 4)
        roof.rotation.y = pi * 0.25
        k.cyl(block, k.lambert(ochre), 0.027, 0.39, 2.31, 0, h + 4.55, 0, 8)
      }
    }
  }
  if (lh) {
    const p = s.at(0, 18.17, -6)
    s.box(chapel, 9, 3.13, 5, 0, 1)
    eaves(s, p, 10.12, 2.54, 2.78, ochre, 0.694)
    s.turn(
      p,
      ochre,
      [
        [0.787, 4.7],
        [0.19, 6.066],
        [0.044, 7.983]
      ],
      8
    )
  }
}
export function prang(s: Site) {
  const { town, kit: k } = s
  const gold = town === '仰光' || town === '清迈' || town === '万象'
  const cap = gold ? 0xd7a041 : 0xf0d8b8
  const lamp = k.lit(0xffc373, 1.63)
  s.pier(45, 25)
  s.garden(45, 25)
  for (const [dx, dz, scale] of [
    [0, -2, 1],
    [-12, -2, 0.51],
    [12, -2, 0.51],
    [-8, 6, 0.36],
    [7, 6, 0.36]
  ]) {
    const g = s.at(dx, 0, dz, -0.05, scale)
    const sides = gold ? 30 : 12
    for (let j = 0; j < 5; j++) {
      const r = 9.244 - 1.127 * j
      const y = 0.621 + j * 2.261
      s.turn(
        g,
        j % 2 === 1 ? cap : stone,
        [
          [r, y],
          [r - 0.257, y + 0.788],
          [r - 0.306, y + 1.041],
          [r - 0.173, y + 1.159],
          [r - 0.262, y + 1.52],
          [r - 0.713, y + 2.55]
        ],
        sides
      )
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12,
          x = (r - 0.07) * Math.sin(a),
          z = (r - 0.07) * Math.cos(a)
        s.box(i % 2 === 1 ? 0x785a46 : cap, 0.388, 1.729, 0.434, x, y + 1.33, z, 0, a)
        k.ball(g, lamp, 0.092, 0.23, 0.093, x, y + 2.34, z, 6)
      }
    }
    if (gold) {
      s.turn(
        g,
        cap,
        [
          [5.33, 11.72],
          [4.66, 12.66],
          [4.13, 13.25],
          [4.361, 14.02],
          [3.52, 14.31],
          [2.357, 18],
          [1.24, 21.9],
          [0.378, 29.24],
          [0.061, 33]
        ],
        28
      )
    } else {
      s.turn(
        g,
        cap,
        [
          [4.21, 11.72],
          [4.374, 13.4],
          [3.49, 14.19],
          [3.37, 18],
          [2.915, 22.42],
          [2.189, 26.42],
          [1.17, 29.186],
          [0.63, 30.633],
          [0.32, 32.18]
        ],
        12
      )
      for (let j = 0; j < 13; j++) s.drum(j % 2 ? stone : cap, 3.681 - j * j * 0.019, 16 + j * 1.141, 0.294)
      s.gallery(g, 3.516, 17.3, 3.146, 12)
    }
    for (let i = 0; i < 5; i++) s.drum(ochre, 0.765 - 0.112 * i, 30 + i * 0.635, 0.35)
    k.cyl(g, k.lambert(ochre), 0.041, 0.189, 3.851, 0, 33, 0, 6)
    k.ball(g, lamp, 0.21, 0.248, 0.21, 0, 34.944, 0, 6)
  }
}

// A sweeping wall crowned by paired watchtowers on a desert trade route.
export function fort(s: Site) {
  for (let i = -2; i <= 2; i++) {
    const g = s.at(9.13 * i, -2, -2.218 * Math.abs(i), i * 0.079)
    const h = i === 0 ? 12.22 : 8.51
    s.box(0xb48456, 9.618, h, 8.87, 0, h * 0.5)
    for (let j = -3; j <= 3; j++) {
      s.box(0xbe8956, 0.91, 1.038, 1.43, j * 1.331, h + 0.203, 4.024)
      s.kit.box(g, s.kit.lit(0xffc373, 1.63), 0.293, 0.313, 0.187, j * 1.331, h - 0.089, 4.769)
    }
    s.kit.box(g, s.kit.lit(0xffa757, 0.91), 8.9, 0.181, 0.141, 0, h - 0.77, 4.462)
    if (i % 2 === 0) {
      if (!i) s.arcade(g, 0, 0, 4.441, 5.11, 8.16, ebony, stone)
      for (let a = 0; a < (i ? 1 : 3); a++) {
        const w = 10.42 - a * 1.653,
          y = h + a * 3.84
        s.box(timber, w, 2.31, w * 0.723, 0, y + 1.247)
        for (let j = -2; j <= 2; j++) s.box(ochre, 0.317, 2.093, 0.283, j * w * 0.211, y + 1.189, w * 0.36)
        eaves(s, g, w + 4, y + 2.412, 1.949, tile)
      }
    }
  }
}
