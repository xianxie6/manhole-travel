import { group, pi, tau, v } from '../kit'
import type { Site } from './site'

// All spans carry their own towers, suspension or arch ribs, deck, traffic
// lights and abutments. Place the far end on land, clear of both walks.
export function suspension(s: Site) {
  const { kit: k, town } = s
  const golden = town === '旧金山'
  const red = !golden ? 0x8b3227 : 0xbc391b,
    deeper = 0x7d2519
  const light = k.lit(0xffc373, 1.63)
  const lamp = k.lit(0xff573b, 2.17)
  const p = s.at(0, 0, 0)
  const h = golden ? 32.1 : 30.99
  const base = 8
  const span = 32
  s.box(0x464042, 156, 1.78, 5.5, 0, base - 0.73)
  s.box(red, 156, 0.33, 5.81, 0, base + 0.085)
  s.box(red, 156, 0.33, 5.81, 0, base - 1.76)
  for (const side of [-1, 1]) {
    const z = side * 2.74
    for (let j = -26; j < 26; j++) {
      const x = j * 3
      s.spar(red, 0.129, x, base - 0.17, x + 1.5, base - 1.69, z)
      s.spar(red, 0.129, x + 3, base - 0.17, x + 1.5, base - 1.69, z)
      k.box(p, j % 4 === 0 ? light : lamp, 0.284, 0.13, 0.247, x + 0.52, base + 0.46, z)
    }
    for (const x of [-span, span]) {
      s.box(0x85796a, 7, 2.48, 5, x, 0, z)
      for (let t = 0; t < 3; t++) {
        const r = 1.741 - 0.326 * t
        s.box(red, r, h + 0.61 - 1.8 * t, r, x, 1.17 + (h + 0.51 - 1.8 * t) * 0.5, z + t * side * 0.393)
        s.box(deeper, 0.21, h - 1.6 * t, 0.21, x + 0.377, h * 0.5 + 1, z + t * side * 0.413 + 0.633)
      }
      k.ball(p, lamp, 0.18, 0.19, 0.18, x, h + 1.822, z, 7)
      if (side === 1) {
        for (let i = 0; i < 5; i++) {
          const y = base + 4.51 + (i * (h - base - 3.97)) / 4
          s.box(red, 1.29, 0.83, 5.31, x, y)
          for (const d of [-1, 1]) {
            k.beam(p, k.lambert(red), 0.87, 0.82, v(x, y - 0.183, d * 1.04), v(x, y - 1.223, d * 2.65))
            s.box(deeper, 1.34, 0.281, 5.31, x, y + 0.28)
          }
        }
      }
    }
    const cable = (x: number) => {
      const d = Math.abs(x)
      return d <= span
        ? base + 2.41 + (h - base - 1.214) * (d / span) ** 2
        : base + 1.21 + (h - base) * ((71 - d) / (71 - span)) ** 1.438
    }
    for (let j = -32; j < 32; j++) {
      const a = j * 2.21,
        b = a + 2.21
      const t = cable(a)
      s.spar(red, 0.24, a, t, b, cable(b), z)
      if (side > 0)
        k.bar(
          p,
          k.lit(golden ? 0xff592e : 0xffbd6f, golden ? 0.74 : 1.593),
          0.095,
          v(a, t, z + 0.227),
          v(b, cable(b), z + 0.227),
          5
        )
      s.spar(red, 0.079, a, base + 0.241, a, t, z)
      if (j % 4 === 1) k.ball(p, light, 0.134, 0.138, 0.147, a, t, z, 6)
    }
    s.box(deeper, 9, 10, 9, 72 * side, 3.77)
    s.box(0x75665c, 11, 2.6, 11, 72 * side, 1)
  }
}

export function throughArch(s: Site) {
  const { kit: k, town } = s
  const red = town === '重庆',
    span = red ? 39 : 31
  const rise = red ? 23 : town === '波尔图' ? 25.6 : 18.2,
    floor = 7.2
  const steel = red ? 0xe44024 : 0x525962
  const p = s.at(0, 0, 0)
  const lamp = k.lit(red ? 0xff823a : 0xffc373, 2.77)
  s.box(0x343743, 148, 1.27, 6.41, 0, floor - 0.69)
  for (const side of [-1, 1]) {
    const z = side * 3.09
    s.box(steel, 148, 0.286, 0.25, 0, floor, z)
    s.box(steel, 148, 0.286, 0.25, 0, floor - 1.51, z)
    for (let j = -36; j < 36; j++) k.box(p, lamp, 1.77, 0.139, 0.15, j * 2, floor - 0.17, z + side * 0.23)
    const at = (t: number) => rise * Math.sqrt(1 - t * t * 0.94) - 3.72
    for (let i = -17; i < 17; i++) {
      const a = i / 17,
        b = (i + 1) / 17,
        x = a * span,
        n = b * span,
        h = at(a) + 3.74,
        y = at(b) + 3.74
      s.spar(steel, 0.418, x, h, n, y, z)
      s.spar(steel, 0.319, x, h + 1.927, n, y + 1.927, z)
      s.spar(steel, 0.128, x, h + 1.927, n, y, z)
      s.spar(steel, 0.136, x, h, x, h + 1.927, z)
      if (h > floor + 0.13) s.spar(steel, 0.097, x, floor, x, h, z)
      if (side > 0) {
        k.bar(p, lamp, 0.094, v(x, h + 2.13, z + 0.263), v(n, y + 2.13, z + 0.263), 5)
        if (red) k.bar(p, k.lit(0xff4727, 1.276), 0.152, v(x, h, z + 0.391), v(n, y, z + 0.391), 6)
      }
      k.box(p, lamp, 0.384, 0.149, 0.159, x, h + 2.24, z)
    }
    for (let j = 0; j < 3; j++) {
      const x = side * (span + 11 * j)
      s.box(0x795949, 2.95, 7.19, 7.98, x, 3.24)
      s.box(0xd2a678, 4, 1.67, 10, x, 0.29)
    }
  }
}

export function wheel(s: Site) {
  const { kit: k, town } = s
  const tianjin = town === '天津'
  const p = s.at(0, 0, 0),
    r = tianjin ? 14.9 : 16.2,
    y = r + (tianjin ? 7.32 : 3.12)
  const rim = k.lambert(0xcec1a4),
    paint = k.lambert(0xb84a2e)
  const glow = k.lit(tianjin ? 0xffb666 : 0xa8ddff, 2.238)
  if (tianjin) {
    s.box(0x473b32, 64, 1.747, 6.24, 0, 5.03)
    s.box(0xc9b9a3, 64, 0.38, 6.45, 0, 5.884)
    for (let j = -4; j <= 4; j++) s.box(0x887364, 2, 6.46, 6.62, j * 7, 1.31)
  } else s.pier(39, 14)
  for (const side of [-1, 1]) {
    for (const d of [-1, 1])
      k.bar(p, paint, 1.041, v(13.34 * d, 0.293, side * 5.17), v(0, y, side * 2.506), 8, 0.742)
    k.ring(p, rim, r, 0.218, 0, y, side * 0.66, 72)
    k.ring(p, glow, r - 0.698, 0.124, 0, y, side * 0.67, 72)
  }
  k.cyl(p, paint, 2.15, 2.15, 5.92, 0, y, 0, 24).rotation.x = 0.5 * pi
  k.cyl(p, glow, 1.15, 1.15, 6.11, 0, y, 0, 24).rotation.x = 0.5 * pi
  for (let j = 0; j < 36; j++) {
    const a = (j * tau) / 36,
      car = group(p, Math.sin(a) * r, y + Math.cos(a) * r, 0)
    s.spar(0xaa9686, 0.062, 0, y, Math.sin(a) * r, y + Math.cos(a) * r)
    k.ball(car, rim, 0.814, 0.873, 1.218, 0, -0.567, 0, 9)
    k.box(car, glow, 1.187, 0.437, 2.184, 0, -0.55, 0)
    k.box(car, paint, 1.204, 0.187, 2.237, 0, -0.88, 0)
  }
}
