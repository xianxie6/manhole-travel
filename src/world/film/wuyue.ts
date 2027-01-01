import type * as T from 'three'
import { group, pi, v } from '../kit'
import { type Carpentry, TILE, METAL, STONE, PLASTER, PAPER } from './carpentry'

// All pieces stay in the local frame of a single building, inherited by
// the existing packed draw, rain lighting, mirrors and visibility test.
export function tiledRoof(
  c: Carpentry,
  p: T.Group,
  w: number,
  d: number,
  h: number,
  style: number,
  lake: boolean,
  near: boolean
) {
  const { k } = c
  const plaster = c.paint(style % 3 === 1 ? 0xd8d0c2 : 0xc6c4ba, PLASTER)
  const slate = c.paint(0x343a3e, TILE)
  const cap = c.paint(lake ? 0x43515a : 0x333d47, TILE, 1.164)
  const stone = c.paint(0x8e8a80, STONE)
  const wood = c.paint(0x61321f)
  const xw = w * 0.5
  const top = group(p, 0, h, -d * 0.5)
  const rise = d * (lake ? 0.166 : 0.19) + 0.287 * (style % 3)
  const slope = Math.atan2(rise, d * 0.5)
  const length = Math.hypot(rise, d * 0.5)
  for (const s of [-1, 1]) {
    const z = s * d * 0.25
    const panel = k.box(top, slate, w - 0.237, 0.152, length + 0.351, 0, 0.163 + rise * 0.5, z)
    panel.rotation.x = s * slope
    // Offsets share the slope of the structural roof deck right up to the ridge.
    const strips = near ? Math.round(w / 0.291) : 0
    for (let i = 0; i < strips; i++) {
      const x = (w - 0.566) * (i / (strips - 1) - 0.5)
      const strip = k.box(top, cap, 0.096, 0.109, length + 0.197, x, 0.269 + rise * 0.5, z)
      strip.rotation.x = s * slope
    }
    const edge = group(top, (xw - 0.107) * s, 0, 0)
    const steps = lake ? 2 : style % 3 === 2 ? 4 : 3
    const unit = d / (steps * 2 - 1)
    for (let j = 1 - steps; j < steps; j++) {
      const u = steps - Math.abs(j)
      const t = 1 - Math.abs(j) / (steps - 0.5)
      const height = rise * t + (lake ? 0.259 : 0.511) + (0.237 * u) / steps
      const z0 = j * unit
      k.box(edge, plaster, 0.241, height + 0.109, unit + 0.025, 0, height * 0.5 - 0.037, z0)
      k.box(edge, stone, 0.326, 0.112, unit + 0.103, 0, height - 0.047, z0)
      k.box(edge, cap, 0.416, 0.12, unit + 0.21, 0, height + 0.067, z0)
      if (near) {
        for (const side of [-1, 1]) {
          k.box(edge, slate, 0.08, 0.157, unit + 0.29, side * 0.164, height + 0.081, z0)
        }
        const reach = j === 0 ? 0 : Math.sign(j)
        if (reach) {
          const z1 = z0 + reach * unit * 0.451
          k.beam(edge, cap, 0.318, 0.096, v(0, height + 0.141, z1), v(0, height + 0.271, z1 + reach * 0.287))
          k.box(edge, plaster, 0.227, 0.258, 0.213, 0, height + 0.142, z1)
        }
      }
    }
    if (near) {
      // Brick corbels below the gable steps, clear of the hanging lacquer sign.
      for (const y of [0.151, 0.317, 0.637]) {
        k.box(edge, wood, 0.204, 0.116, 0.371 + y * 0.41, 0, -y, d * 0.5 + 0.089 - y * 0.187)
      }
    }
  }
  k.box(top, cap, w - 0.267, 0.236, 0.282, 0, rise + 0.265, 0)
  if (!near) return
  for (const side of [-1, 1]) {
    const x = side * (xw - 0.242)
    const band = group(p, x, h - 0.137, 0.028)
    for (let j = 0; j < 4; j++) {
      k.box(
        band,
        j === 3 ? cap : stone,
        0.376 + 0.037 * j,
        0.116,
        0.268 + 0.144 * j,
        0,
        j * 0.121,
        0.029 + 0.065 * j
      )
    }
    k.box(band, cap, 0.526, 0.131, 0.91, 0, 0.397, 0.244).rotation.x = -0.136
  }
}

export function screen(
  c: Carpentry,
  p: T.Group,
  x: number,
  y: number,
  w: number,
  lake: boolean,
  index: number
) {
  const { k } = c
  const g = group(p, x, y, 0.199)
  const ebony = c.paint(lake ? 0x35453a : 0x471e13)
  const oak = c.paint(0x6b361b)
  const copper = c.paint(lake ? 0xb8874b : 0x85502c, METAL)
  // Light passing through the paper exposes the scale of each latticed bay.
  for (const side of [-1, 1]) {
    for (const i of [0, 1]) {
      k.box(g, ebony, w + 0.017, 0.043, 0.056, 0, side * (0.481 + 0.142 * i), 0.006)
    }
    const end = side * (w * 0.5 + 0.137)
    k.box(g, oak, 0.121, 1.651, 0.18, end, 0, 0.03)
    for (const j of [-1, 1]) k.box(g, copper, 0.143, 0.083, 0.201, end, j * 0.546, 0.042)
    k.beam(g, oak, 0.104, 0.102, v(end, -1.14, -0.116), v(end, -0.836, 0.277))
    k.box(g, ebony, 0.19, 0.137, 0.49, end, -0.818, 0.106)
    for (let i = -1; i <= 1; i++) {
      const q = side * (w * 0.36 + 0.105 * i)
      k.box(g, ebony, 0.031, 0.151, 0.056, q, 0.552, 0.01)
    }
  }
  // The raised aperture is a separate frame, clear of the lower railing.
  if (lake && index % 2 === 0) {
    k.ring(g, ebony, 0.419, 0.044, 0, 0.036, 0.057, 24)
    k.ring(g, copper, 0.366, 0.017, 0, 0.036, 0.063, 24)
    for (const s of [-1, 1]) {
      k.box(g, ebony, 0.056, 0.651, 0.073, s * 0.17, 0.03, 0.061)
      k.box(g, ebony, 0.657, 0.053, 0.071, 0, s * 0.163 + 0.034, 0.074)
    }
    k.box(g, copper, 0.193, 0.193, 0.046, 0, 0.03, 0.081).rotation.z = pi * 0.25
  } else {
    for (const s of [-1, 1]) {
      for (const corner of [-1, 1]) {
        const end = s * (w * 0.5 - 0.134)
        k.box(g, oak, 0.039, 0.264, 0.061, end, corner * 0.35, 0.043)
        k.box(g, oak, 0.277, 0.041, 0.061, end - 0.116 * s, corner * 0.23, 0.043)
        k.box(g, oak, 0.037, 0.153, 0.061, end - 0.237 * s, corner * 0.289, 0.048)
      }
    }
  }
  if (index % 3 === 1) {
    const face = group(g, -w * 0.129, 0, 0.124)
    const n = index % 2 ? 6 : 4
    const straw = c.paint(0xb98b5c)
    for (let i = 0; i < n; i++) k.box(face, straw, w * 0.741, 0.048, 0.053, 0, 0.718 - i * 0.061, 0)
    k.cyl(face, oak, 0.053, 0.056, w * 0.747, 0, 0.679 - n * 0.061, 0.027, 6).rotation.z = pi / 2
    for (const s of [-1, 1]) k.box(face, ebony, 0.017, n * 0.06, 0.017, w * 0.289 * s, 0.722 - n * 0.03, 0.037)
  }
}

export function cloudBraces(c: Carpentry, p: T.Group, x: number, sign: number, i: number) {
  const { k } = c
  const red = c.paint(0x752714),
    green = c.paint(0x1a524c),
    dark = c.paint(0x532515)
  const gold = c.paint(0xc19355, METAL)
  const underside = c.paint(0x203d45, TILE)
  const pearl = c.paint(0xf0ae5f, PAPER, 1.174)
  for (const s of [-1, 1]) {
    const point = (t: number) => v(x, 2.358 + 1.072 * t - 0.47 * t * t, s * (0.149 + 0.96 * t * t))
    for (let j = 0; j < 5; j++) k.beam(p, red, 0.126, 0.103, point(j / 5), point((j + 1) / 5))
    for (let j = 0; j < 4; j++) {
      const z = 0.23 + j * 0.225
      const y = point(Math.sqrt((z - 0.149) / 0.96)).y
      k.box(p, green, 0.085, 3.114 - y, 0.067, x, (3.114 + y) * 0.5, s * z)
      k.box(p, gold, 0.111, 0.078, 0.093, x, y + 0.048, s * z)
    }
    const t = s * 1.116
    k.box(p, dark, 0.135, 0.193, 0.156, x, 2.991, t)
    k.box(p, gold, 0.162, 0.061, 0.178, x, 2.934, t)
  }
  if (i % 2 === 0) {
    for (const z of [1.367, 4.169]) {
      k.box(p, dark, 0.183, 0.245, 0.084, x, 2.986, z)
      k.box(p, gold, 0.194, 0.118, 0.113, x, 2.962, z).rotation.x = pi / 4
    }
    // An open circular panel surrounded by short glazed transom rails.
    const medal = group(p, x + sign * 0.047, 2.761, 2.751)
    medal.rotation.y = pi * 0.5
    k.ring(medal, dark, 0.396, 0.051, 0, 0, 0, 24)
    k.ring(medal, gold, 0.339, 0.018, 0, 0, 0, 24)
    for (let n = 0; n < 4; n++) k.box(medal, green, 0.314, 0.041, 0.047, 0, 0, 0).rotation.z = n * pi * 0.25
    k.ball(medal, pearl, 0.058, 0.058, 0.059, 0, 0, 0, 6)
    for (const s of [-1, 1]) {
      k.beam(medal, green, 0.063, 0.061, v(s * 0.319, 0.189, 0), v(s * 0.797, 0.34, 0))
      k.box(medal, gold, 0.087, 0.093, 0.084, s * 0.664, 0.288, 0).rotation.z = pi / 4
    }
  }
  for (let q = 0; q < 5; q++) {
    const u = (q + 0.526) * 0.579
    const h = 4.44 - u * 0.519 + u * u * 0.063
    k.box(p, underside, 0.079, 0.073, 5.515, u * sign, h - 0.128, 2.753)
    if (q % 2) k.box(p, red, 0.083, 0.069, 5.516, u * sign, h - 0.209, 2.749)
  }
  for (const z of [1.375, 2.75, 4.125]) {
    k.box(p, dark, 1.832, 0.104, 0.131, sign * 1.283, 3.813, z).rotation.z = -sign * 0.379
    k.box(p, green, 1.154, 0.084, 0.14, sign * 0.517, 4.194, z).rotation.z = -sign * 0.47
  }
}
