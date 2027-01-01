import { type Site } from './site'
import { group, v, pi, tau } from '../kit'

const stone = 0xb2ada0,
  steel = 0x5e6871,
  dark = 0x223044,
  inox = 0xd1cec1

// Keep the concave deck silhouette and the separate aerial platforms readable
// through fog. The ribs go all the way round for a returning view from well B.
export function lookout(s: Site) {
  const { kit: k, town } = s
  const needle = town === '西雅图',
    ball = town === '柏林',
    toronto = town === '多伦多',
    seoul = town === '首尔'
  const auckland = town === '奥克兰',
    narrow = town === '斯图加特' || town === '阿拉木图'
  s.pier(22, 15)
  const height = seoul ? 18 : needle ? 21 : narrow ? 27 : 26
  const y = seoul ? 10 : 0
  if (seoul) {
    const hill = s.at(0, 0, 0)
    k.ball(hill, k.lambert(0x405642), 18, 10.5, 13, 0, -0.5, 0, 24)
    for (let j = 0; j < 63; j++) {
      const x = 15 * Math.cos(j * 2.4),
        z = 10 * Math.sin(j * 2.4),
        r = 0.3 + (j % 11) / 16
      k.ball(hill, k.lambert(0x2d493e), 2.79, 2, 2.67, x * r, 9.3 - 5.26 * r * r, z * r, 6)
    }
  }
  const g = s.at(0, y, 0)
  const red = k.lit(0xff442b, 2.71),
    warm = k.lit(0xffc373, 1.63)
  const h = height
  const mast = toronto || ball ? 13.11 : seoul || auckland ? 9.4 : needle ? 7.93 : 10.53
  if (auckland) {
    s.turn(g, stone, [
      [2.77, 0.4],
      [1.23, 11],
      [1.13, 19],
      [2.03, 24]
    ])
    for (let i = 0; i < 8; i++) {
      const p = group(g)
      p.rotation.y = (tau * i) / 8
      k.bar(p, k.lambert(inox), 0.457, v(0, 0.51, 3.493), v(0, 13, 1.404), 6, 0.113)
    }
    s.turn(g, inox, [
      [1.156, 19],
      [2.941, 22],
      [3.593, 22.3],
      [3.534, 23.87],
      [4.739, 25.496],
      [3.166, 25.719],
      [2.814, 26.98],
      [2.997, 27.35],
      [1.859, 28.42],
      [0.544, 29.44]
    ])
    for (const y of [22.8, 23.64, 25.385, 26.421]) s.drum(dark, y === 25.385 ? 4.6 : 3.341, y, 0.329)
    s.gallery(g, 4.29, 25.12, 0.71, 27)
  } else if (needle) {
    s.drum(steel, 0.97, 0.7, h)
    for (let j = 0; j < 3; j++) {
      const p = group(g)
      p.rotation.y = (tau * j) / 3
      for (const x of [-1, 1]) {
        k.beam(p, k.lambert(inox), 0.32, 0.36, v(1.27 * x, 0.7, 3.81), v(0.24 * x, h * 0.6, 1.233))
        k.beam(p, k.lambert(inox), 0.36, 0.36, v(0.24 * x, h * 0.6, 1.233), v(0.887 * x, h, 2.93))
      }
      k.beam(p, k.lambert(steel), 0.23, 0.22, v(-1.24, 0.8, 3.8), v(1.24, 0.8, 3.8))
    }
    s.turn(g, inox, [
      [1.1, h - 2.18],
      [3.442, h - 0.788],
      [4.5, h - 0.25],
      [4.91, h],
      [3.842, h + 0.18],
      [3.14, h + 1.33],
      [5.23, h + 1.61],
      [2.94, h + 2.271],
      [1.47, h + 2.415],
      [0.69, h + 2.918]
    ])
    s.drum(dark, 3.954, h + 0.112, 1.296)
    s.gallery(g, 3.954, h + 0.711, 0.833, 30)
    k.cyl(g, warm, 5.26, 5.26, 0.112, 0, h + 1.62, 0, 36)
  } else {
    const r = narrow ? 0.675 : 1.074
    s.turn(g, stone, [
      [toronto ? 2.43 : 1.77, 0.594],
      [1.22, h * 0.61],
      [r, h],
      [0.69, h + 3.4]
    ])
    if (toronto || auckland)
      for (let j = 0; j < 3; j++) {
        const p = group(g)
        p.rotation.y = (tau * j) / 3
        k.bar(p, k.lambert(inox), 0.92, v(0, 0.6, 2.79), v(0, h * 0.965, 1.037), 4, 0.341)
        k.bar(p, k.lambert(dark), 0.236, v(0, 0.6, 1.97), v(0, h * 0.9, 1.1), 6, 0.211)
      }
    if (ball) {
      k.ball(g, k.mat(0xa4b0ba, 0.446, 0.476), 3.23, 3.23, 3.23, 0, h, 0, 32)
      s.drum(dark, 3.29, h - 0.516, 1.01)
      for (let j = -2; j <= 2; j++)
        s.drum(j ? steel : dark, Math.sqrt(10.71 - j * j * 0.82), h + j * 0.9, 0.119)
      s.gallery(g, 3.28, h, 0.591, 24)
    } else {
      const weight = narrow || seoul ? 0.69 : 1
      const crown = s.at(0, y + h, 0, 0, weight)
      if (seoul || narrow) {
        s.turn(crown, inox, [
          [1.2, -2.6],
          [2.91, -2.11],
          [2.84, 1.61],
          [2.89, 2.54],
          [1.65, 2.88]
        ])
      } else {
        s.turn(crown, inox, [
          [1, -2.66],
          [3.4, -1.045],
          [3.66, -0.589],
          [3.31, 0.7],
          [3.62, 1.14],
          [2.13, 1.893],
          [1.66, 1.894],
          [1.54, 2.59]
        ])
      }
      const width = seoul || narrow ? 2.879 : 3.516
      s.drum(dark, width, -0.66, 1.148)
      s.gallery(crown, width, -0.172, 0.711, 23)
      k.cyl(crown, warm, width + 0.11, width + 0.11, 0.094, 0, 0.529, 0, 24)
      if (toronto || auckland) {
        s.drum(stone, 0.554, 1.6, 4.52)
        s.drum(steel, 1.057, 5.4, 0.73)
        s.drum(inox, 0.948, 6, 0.585)
      }
    }
  }
  s.at(0, y, 0)
  s.turn(
    g,
    steel,
    [
      [0.64, h + 1.18],
      [0.312, h + 4],
      [0.18, h + mast * 0.733],
      [0.093, h + mast]
    ],
    10
  )
  for (let i = 0; i < 6; i++) {
    const y0 = h + mast * (0.43 + 0.092 * i)
    s.drum(i % 2 ? inox : ball || seoul ? 0xb32515 : steel, 0.383 - i * 0.044, y0, mast * 0.092)
  }
  k.ball(g, red, 0.171, 0.174, 0.171, 0, h + mast, 0, 7)
  // Surround the foot with a low service hall and a separate podium.
  if (seoul) {
    s.drum(steel, 3.45, 0.19, 1.34)
    s.gallery(g, 3.494, 1.31, 0.614, 21)
    return
  }
  s.box(steel, 14, 2.39, 7, -0.277, 1.54, 1.36)
  s.box(0xb9aa95, 14.35, 0.293, 7.5, -0.277, 2.74, 1.36)
  for (let j = -6; j <= 6; j++) k.box(g, warm, 0.573, 1.24, 0.122, j, 1.672, 4.859)
}

export function twins(s: Site) {
  const { kit: k } = s
  s.pier(33, 19)
  const lamp = k.lit(0xffe4bc, 2.52)
  for (const d of [-1, 1]) {
    const p = s.at(d * 7.1, 0, 0, 0.17)
    for (let j = 0; j < 5; j++) {
      const y = [0.72, 12.3, 21.26, 27.83, 31.91, 34.66][j]
      const height = [11.58, 8.96, 6.57, 4.08, 2.75][j]
      const w = [6.91, 5.84, 4.92, 3.91, 2.63][j]
      for (const a of [0, pi / 4]) {
        s.glass.add(
          p,
          0x58778d,
          w,
          height,
          w,
          0,
          y + height * 0.5,
          0,
          [Math.round(height / 0.51), 0.83, 0.627, 1],
          a
        )
        s.box(inox, w + 0.223, 0.184, w + 0.223, 0, y + height, 0, 0, a)
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 4,
          r = w * 0.611
        const x = Math.sin(a) * r,
          z = Math.cos(a) * r
        s.drum(steel, 0.49, y, height, x, z)
        k.box(p, lamp, 0.067, height - 0.237, 0.075, x * 1.09, y + height * 0.5, z * 1.09).rotation.y = a
      }
      for (let y0 = y + 0.8; y0 < y + height - 0.1; y0 += 0.83) {
        for (const a of [0, pi / 4]) s.box(0xafbabb, w + 0.177, 0.104, w + 0.177, 0, y0, 0, 0, a)
      }
    }
    s.turn(p, inox, [
      [1.475, 34.61],
      [1.418, 35.125],
      [0.74, 36.5],
      [0.62, 37.34],
      [0.177, 39.5],
      [0.098, 41.31]
    ])
    for (let j = 0; j < 4; j++)
      k.cyl(p, lamp, 1.033 - j * 0.187, 1.033 - j * 0.187, 0.117, 0, 36.2 + j * 0.7, 0, 15)
    k.ball(p, k.lit(0xff4c29, 2.2), 0.139, 0.148, 0.139, 0, 41.35, 0, 6)
  }
  const frame = s.at(0, 0, 0)
  s.box(steel, 12, 1.33, 1.7, 0, 17.45)
  for (const y of [16.78, 17.48, 18.11]) s.box(inox, 12, 0.11, 1.854, 0, y)
  for (let j = -9; j <= 9; j++) k.box(frame, lamp, 0.303, 0.35, 0.13, j * 0.462, 17.782, 0.88)
  for (const d of [-1, 1]) for (const z of [-0.71, 0.71]) s.spar(inox, 0.164, 0, 16.762, d * 5.792, 10.872, z)
  s.glass.add(frame, 0x615948, 27, 4, 6, 0, 2, 4.73, [5, 0.77, 0.338, 1])
  s.box(inox, 27.4, 0.203, 6.43, 0, 4.08, 4.73)
}

export function terraces(s: Site) {
  const { kit: k, town } = s
  s.pier(22)
  const p = s.at(0, 0, 0, -0.225)
  if (town === '台北') {
    s.glass.add(p, 0x31655d, 8.18, 8.36, 8.18, 0, 4.51, 0, [16, 0.812, 0.318, 1])
    for (let j = 0; j < 8; j++) {
      const y = 8.445 + j * 3.441
      const unit = k.cyl(p, k.lambert(0x438780), 5.284, 4.284, 3.41, 0, y + 1.71, 0, 4)
      unit.rotation.y = pi / 4
      for (let f = 0; f < 4; f++) {
        s.box(steel, 6.48 + f * 0.389, 0.15, 6.48 + f * 0.389, 0, y + 0.436 + f * 0.831)
      }
      s.box(0xd4b882, 7.86, 0.23, 7.86, 0, y + 3.37)
      for (const x of [-1, 1])
        for (const z of [-1, 1])
          k.bar(p, k.lambert(0xc4b287), 0.107, v(x * 3.06, y, z * 3.06), v(x * 3.87, y + 3.7, z * 3.87), 5)
      for (let i = -3; i <= 3; i++)
        k.box(p, k.lit(0xffd076, 1.65), 0.326, 0.38, 0.227, i * 0.914, y + 2.91, 3.64)
    }
    s.turn(
      p,
      0x42736c,
      [
        [3.4, 35.844],
        [2, 36.7],
        [1.63, 38.2],
        [0.85, 38.76],
        [0.35, 41.27],
        [0.063, 43.76]
      ],
      4
    )
  } else if (town === '广州') {
    for (let j = 0; j < 24; j++) {
      const a = (tau * j) / 24,
        b = a + 2.16
      k.bar(
        p,
        k.lambert(0x849b9f),
        0.112,
        v(Math.sin(a) * 5.4, 0.74, Math.cos(a) * 4.23),
        v(Math.sin(b) * 3.778, 34, Math.cos(b) * 3.21),
        6
      )
    }
    s.round.add(p, 0x395474, 1.49, 32, 1.5, 0, 16, 0, [41, 0.86, 0.614, 2])
    for (let j = 0; j <= 25; j++) {
      const t = j / 25,
        r = Math.hypot((1 - t) * 4.85 + t * Math.cos(2.16) * 3.38, t * Math.sin(2.16) * 3.38)
      const ring = k.ring(
        p,
        j % 4 ? k.lambert(inox) : k.lit(0xff8f63, 1.4),
        r,
        0.067,
        0,
        0.74 + 33.26 * t,
        0,
        24
      )
      ring.rotation.x = pi * 0.5
    }
    s.turn(p, steel, [
      [1.57, 32],
      [1.28, 35],
      [0.591, 36.2],
      [0.138, 42.4]
    ])
  } else {
    const hk = town === '香港'
    for (let x = 0; x < 3; x++)
      for (let z = 0; z < 3; z++) {
        const h = (hk ? [35, 31, 28, 31, 28, 20, 26, 20, 12] : [36, 36, 19, 28, 30, 29, 22, 28, 14])[x * 3 + z]
        s.glass.add(p, hk ? 0x345472 : 0x273443, 3.76, h, 3.76, (x - 1) * 3.73, h * 0.5, (z - 1) * 3.73, [
          2 * h,
          0.68,
          0.137 * x + 0.184 * z,
          1
        ])
        s.box(steel, 3.84, 0.336, 3.84, (x - 1) * 3.73, h, (z - 1) * 3.73)
        if (hk)
          for (let j = 0; j < h - 4.7; j += 5.071)
            for (const d of [-1, 1]) {
              if (z === 2)
                s.spar(inox, 0.106, (x - 1) * 3.73 - 1.86 * d, j, (x - 1) * 3.73 + 1.86 * d, j + 5.071, 5.67)
            }
      }
    if (hk) {
      const led = k.lit(0xcef6ff, 1.763)
      // The diagonal bracing wraps the setbacks on both exposed faces.
      for (const [x, y, z] of [
        [-3.73, 35, -3.73],
        [-3.73, 28, 3.73],
        [0, 20, 3.73],
        [3.73, 12, 3.73]
      ]) {
        for (const side of [-1, 1]) {
          k.box(p, led, 0.127, y, 0.109, x + side * 1.834, y / 2, z + 1.927)
          for (let floor = 0; floor + 6.785 < y; floor += 6.785) {
            k.beam(
              p,
              led,
              0.108,
              0.134,
              v(x - side * 1.821, floor, z + 1.94),
              v(x + side * 1.821, floor + 6.785, z + 1.94)
            )
          }
        }
      }
    }
    for (const d of [-1, 1]) {
      const x = hk ? -3.72 : -3.751,
        z = hk ? -3.72 : -1.87
      s.drum(stone, 0.139, hk ? 35 : 36, 5.91, x + 1.09 * d, z)
      k.ball(p, k.lit(0xff5e39, 2.49), 0.169, 0.192, 0.169, x + 1.09 * d, hk ? 40.96 : 41.91, z, 6)
    }
  }
}
