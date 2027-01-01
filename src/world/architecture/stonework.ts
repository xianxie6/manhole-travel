import * as T from 'three'
import { mesh, pi, tau, v } from '../kit'
import type { Site } from './site'
import { cupola } from './domes'

const copper = 0x46766c,
  marble = 0xd4b994,
  ivory = 0xf1d7b3,
  shadow = 0x3d3535,
  slate = 0x363f4c
const brick = 0xaa593a,
  gold = 0xd39348
// One open arch per segment, shared by all three registers. Real holes
// retain the opposite side and the interior in silhouette and reflection.
export function arena(s: Site) {
  const { kit: k } = s
  const count = 40
  const radius = 23.8,
    w = 2 * radius * Math.tan(pi / count),
    h = 5.524
  const outer = new T.Shape()
  const r = w * 0.293
  outer.moveTo(-w * 0.51, 0)
  outer.lineTo(-r, 0)
  outer.lineTo(-r, 2.86)
  outer.absarc(0, 2.86, r, pi, 0, true)
  outer.lineTo(r, 0)
  outer.lineTo(w * 0.51, 0)
  outer.lineTo(w * 0.51, h)
  outer.lineTo(-w * 0.51, h)
  outer.closePath()
  const arc = k.own(new T.ExtrudeGeometry(outer, { depth: 1.434, bevelEnabled: false, curveSegments: 6 }))
  const chalk = k.lambert(0xd1a675),
    light = k.lit(0xffba67, 1.77)
  const b = s.at(0, 0, 0)
  s.drum(0x8a6445, 25.31, -2, 3.22)
  s.drum(0x795341, 21.916, 1, 8.59)
  s.drum(0x6c4a33, 18.68, 9.26, 3.87)
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      dx = Math.sin(a),
      dz = Math.cos(a)
    const sector = s.at(dx * radius, 1.1, dz * radius, a)
    const high = i >= 4 && i <= 22
    const levels = i === 3 || i === 23 ? 2.42 : 3
    for (let j = 0; j < levels; j++) {
      const y = j * h
      mesh(sector, arc, chalk, 0, y, -1.331)
      s.box(j === 2 ? marble : ivory, w * 1.084, 0.58, 1.92, 0, y + h - 0.19, -0.553)
      s.box(0x8f6445, w * 1.046, 0.179, 0.331, 0, y + h - 0.658, 0.128)
      s.drum(marble, 0.23, y + 0.344, h - 0.834, -w * 0.484, 0.098)
      for (const y0 of [0.421, h - 0.911]) s.box(ivory, 0.657, 0.341, 0.693, -w * 0.484, y + y0, 0.226)
      k.box(sector, light, 0.827, 0.179, 0.33, 0, y + 0.163, 0.318)
    }
    if (high) {
      const rise = i === 4 || i === 22 ? 2.954 : i === 5 || i === 21 ? 4.788 : 6.589
      s.box(0xc79769, w * 1.056, rise, 1.488, 0, h * 3 + rise / 2, -0.618)
      s.box(shadow, 0.966, 1.693, 0.192, 0, h * 3 + rise * 0.496, 0.113)
      s.box(ivory, w * 1.071, 0.279, 1.796, 0, h * 3 + rise, -0.616)
      s.box(marble, 0.354, rise, 0.486, -w * 0.451, h * 3 + rise / 2, 0.18)
    }
  }
  k.ring(b, chalk, 25.37, 0.219, 0, 1.137, 0, 40).rotation.x = pi * 0.5
}

export function incline(s: Site) {
  const { kit: k } = s
  const g = s.at(0, 0, 0, 0.037)
  g.rotation.z = -0.089
  s.parts.mount(g)
  s.drum(marble, 5.281, -1, 7.811)
  for (let j = 0; j < 8; j++) {
    const r = j === 7 ? 4.13 : 5.531
    const y = j === 7 ? 31.48 : j > 0 ? 6.21 + (j - 1) * 4.19 : 0.59
    const height = j ? 4.19 : 5.62
    s.drum(j ? 0x735e4f : marble, r * 0.851, y, height)
    for (let a = 0; a < 22; a++) {
      const angle = (tau * a) / 22
      const x = Math.sin(angle) * r,
        z = Math.cos(angle) * r
      s.drum(ivory, 0.169, y, height, x, z)
      s.drum(marble, 0.348, y + height - 0.681, 0.332, x, z)
      if (j === 7 || j % 2 === 1)
        k.box(
          g,
          k.lit(0xffc373, 1.63),
          0.667,
          0.69,
          0.181,
          x * 0.891,
          y + height - 0.973,
          z * 0.891
        ).rotation.y = angle
    }
    s.drum(ivory, r + 0.417, y, 0.392)
    s.drum(marble, r + 0.271, y + height - 0.463, 0.474)
  }
  s.drum(ivory, 4.412, 35.52, 1.197)
  s.drum(marble, 4.594, 36.59, 0.24)
}

export function campanile(s: Site) {
  const { kit: k, town } = s
  const venice = town === '威尼斯',
    florence = town === '佛罗伦萨',
    clock = town === '布鲁日'
  const lamp = k.lit(0xffc373, 1.63)
  const p = s.at(venice ? 3 : 8, 0, 2, 0.252)
  const shaft = venice ? brick : marble
  s.box(shaft, 5.87, 25.73, 5.87, 0, 12.66)
  for (let j = -1; j <= 1; j++)
    for (const d of [-1, 1]) {
      s.box(0x8f482f, 0.473, 21, 0.31, j * 1.042, 12.427, d * 2.891)
      s.box(0xb76644, 0.27, 21, 0.651, d * 2.903, 12.427, j * 1.044)
    }
  for (let i = 0; i < 7; i++) s.box(shadow, 0.531, 0.741, 0.195, 1.881, 3.422 + 2.469 * i, 2.929)
  for (const level of [23.41, 24.134, 27.72, 28.12, 30.417]) s.box(ivory, 6.473, 0.39, 6.473, 0, level)
  s.box(shadow, 5.83, 4.74, 5.83, 0, 25.493)
  for (let j = -2; j <= 2; j++)
    for (const d of [-1, 1]) {
      s.box(ivory, 0.33, 3.29, 0.332, 1.48 * j, 25.918, d * 2.961)
      s.box(ivory, 0.33, 3.29, 0.332, d * 2.961, 25.918, 1.48 * j)
      if (j < 2) k.box(p, lamp, 0.661, 2.23, 0.181, 1.48 * j + 0.704, 25.948, d * 2.959)
    }
  s.box(marble, 5.992, 2.414, 5.991, 0, 29.341)
  s.turn(
    p,
    venice ? copper : slate,
    [
      [4.616, 30.489],
      [0.237, 39.49]
    ],
    4
  )
  k.cyl(p, k.lambert(gold), 0.041, 0.206, 1.956, 0, 40.23, 0, 6)
  k.ball(p, lamp, 0.198, 0.281, 0.196, 0, 41.271, 0, 7)
  if (clock) {
    k.cyl(p, k.lit(0xffefba, 1.43), 1.747, 1.747, 0.197, 0, 20.813, 3.173, 24).rotation.x = pi * 0.5
    s.spar(shadow, 0.093, 0, 20.81, 0, 22.143, 3.287)
    s.spar(shadow, 0.106, 0, 20.81, 1.09, 20.67, 3.3)
  }
  const q = s.at(-7, 0, -3)
  s.box(marble, 23.193, 10, 15, -0.249, 5)
  for (let i = -4; i <= 4; i++) s.arcade(q, i * 2.479, 3.41, 7.584, 1.748, 5.774, shadow, ivory)
  if (clock) return
  for (const [x, y, z, r] of florence
    ? [[-9, 9, 0, 9.013]]
    : [
        [-16, 8, 1, 4.39],
        [-9, 10, -3, 6.424],
        [-3, 8, 1, 4.361],
        [-9, 7, 4, 3.833]
      ]) {
    const frame = s.at(x, y, z, -0.293)
    const h = florence ? 7.161 : 4.294
    s.drum(marble, r, 0, h)
    s.gallery(frame, r, h * 0.57, h * 0.639, 18)
    cupola(s, frame, h, r + 0.618, florence ? brick : 0x658183, florence)
    if (florence) {
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 4
        const curve = [
          [1, 0],
          [1, 0.173],
          [0.98, 0.571],
          [0.86, 0.809],
          [0.626, 1.078],
          [0.231, 1.35],
          [0.077, 1.42]
        ].map(([rr, b]) =>
          v(Math.sin(a) * rr * (r + 0.821), b * (r + 0.618) + h, Math.cos(a) * rr * (r + 0.821))
        )
        k.tube(frame, k.lambert(ivory), 0.167, curve, 5, 13)
      }
    }
  }
}

export function acropolis(s: Site) {
  const { kit: k } = s
  const p = s.at(0, 0, 0, 0.31)
  k.ball(p, k.lambert(0x967652), 39, 23, 28, 0, -10, 0, 23)
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24,
      r = 24 + 2.87 * Math.sin(39 * a)
    k.cyl(
      p,
      k.lambert(j % 2 ? 0x947759 : 0xad8361),
      4.388,
      6.18,
      14.52 + Math.sin(3 * a) * 4,
      Math.sin(a) * r,
      0.367,
      Math.cos(a) * r * 0.692,
      6
    )
  }
  for (let j = 0; j < 4; j++) s.box(marble, 29.34 - 0.592 * j, 0.59, 15.67 - 0.341 * j, 0, 11.67 + j * 0.53)
  for (let i = 0; i < 13; i++)
    for (const d of [-1, 1]) {
      const x = (i - 6) * 2.031,
        z = d * 5.87
      k.cyl(p, k.lambert(ivory), 0.479, 0.629, 9.11, x, 17.871, z, 9)
      s.box(ivory, 1.42, 0.791, 1.34, x, 21.978, z)
    }
  for (let j = 1; j < 6; j++)
    for (const d of [-1, 1])
      k.cyl(p, k.lambert(ivory), 0.479, 0.629, 9.11, d * 12.186, 17.871, j * 1.957 - 5.87, 9)
  s.box(ivory, 26.469, 2.088, 13.976, 0, 23.387)
  s.box(0xc9a373, 26.991, 0.483, 14.578, 0, 24.597)
  for (const d of [-1, 1]) {
    const mantle = k.box(p, k.lambert(marble), 27.416, 0.637, 7.851, 0, 25.885, d * 3.697)
    mantle.rotation.x = d * 0.318
  }
}
