import { type Material } from 'three'
import { type Kit, type Obj, group, v, pi } from '../kit'
import { type Shop } from '../../game/street'
import { paintedWood } from './style'
import { type StreetWindows } from './windows'

/** Recess the glass inside a reveal. Door handles, transoms, metal casements
 * and shutters stay in front of the glass when walking past at a grazing angle. */
export function bay(
  k: Kit,
  root: Obj,
  a: Shop,
  windows: StreetWindows,
  wood: Material,
  iron: Material,
  floor: number,
  index: number,
  count: number,
  x: number,
  unit: number,
  module: number,
  near: boolean
) {
  const t = windows.type
  const timber = paintedWood(t)
  const upper = floor > 0
  const tall = t === 'bund' || t === 'mansard' || t === 'terrace'
  const arabesque = t === 'medina' || t === 'portico'
  const door = !upper && index === (count === 3 ? 1 : a.index % count)
  const h = unit * (upper ? (tall ? 0.616 : 0.558) : door ? 0.79 : 0.61)
  const z = upper ? 0.104 : 0.15
  const y = floor * unit + h * 0.5 + (upper ? 0.634 : door ? 0.081 : 0.49)
  const w = door
    ? Math.min(module - 0.45, 1.66)
    : upper && !timber
      ? Math.min(module * (t === 'loft' ? 0.805 : 0.585), 1.887)
      : module - 0.484
  const p = group(root, x, y, 0)
  const frame = timber || t === 'colonial' || t === 'portico' ? wood : iron
  const stone = k.lambert(timber ? 0x795136 : 0xd1c6ae)
  const accent = k.mat(0xb1814c, 0.32, 0.344)
  k.box(p, frame, w + 0.163, h + 0.158, z - 0.009, 0, 0, (z - 0.009) * 0.5)
  windows.opening(p, a, floor, index, w, h, 0, 0, z, 0, !upper)
  if (!near) return
  const e = upper ? 0.182 : 0.218
  const base = -h * 0.5
  for (const s of [-1, 1]) {
    k.box(p, frame, 0.082, h + 0.105, 0.096, s * (w * 0.5 - 0.027), 0, e)
    k.box(p, frame, w + 0.074, 0.079, 0.073, 0, s * (h * 0.5 - 0.039), e)
    if (upper && tall) {
      k.box(p, stone, 0.137, h + 0.22, 0.236, s * (w * 0.5 + 0.139), 0, 0.137)
      k.box(p, stone, 0.211, 0.188, 0.312, s * (w * 0.5 + 0.139), h * 0.5 + 0.077, 0.144)
    }
    if (upper && (t === 'colonial' || t === 'portico' || t === 'veranda' || t === 'chalet')) {
      const shutter = k.lambert(t === 'colonial' ? 0x4f7663 : t === 'veranda' ? 0x436e65 : 0x4d5148)
      const sw = Math.max(0.18, (module - w) * 0.382)
      const sx = s * (w * 0.5 + 0.116 + sw * 0.5)
      k.box(p, shutter, sw, h, 0.098, sx, 0, 0.118)
      for (let j = -3; j <= 3; j++)
        k.box(p, shutter, sw - 0.049, h * 0.067, 0.067, sx, j * h * 0.12, 0.181).rotation.x = 0.462
    }
  }
  k.box(p, stone, w + 0.42, 0.121, 0.397, 0, base - 0.095, 0.186)
  if (upper) {
    if (!timber && !arabesque) {
      k.box(p, stone, w + 0.489, 0.133, 0.347, 0, h * 0.5 + 0.162, 0.164)
      k.box(p, stone, w + 0.56, 0.056, 0.429, 0, h * 0.5 + 0.247, 0.154)
      if (tall || t === 'deco') k.box(p, stone, 0.268, 0.29, 0.38, 0, h * 0.5 + 0.201, 0.217)
    }
    k.box(p, frame, 0.051, h, 0.061, 0, 0, e)
    if (timber || arabesque) {
      for (let n = -3; n <= 3; n++) k.box(p, wood, 0.041, h, 0.067, (w * n) / 8, 0, e + 0.02)
      k.box(p, wood, w, 0.072, 0.118, 0, h * 0.249, e)
      k.box(p, wood, w, 0.072, 0.118, 0, -h * 0.263, e)
    }
  } else {
    const railY = h * 0.307
    k.box(p, frame, w, 0.107, 0.124, 0, railY, e + 0.015)
    k.box(p, accent, w, 0.024, 0.123, 0, railY - 0.045, e + 0.029)
    for (let j = 1; j < 5; j++) k.box(p, frame, 0.034, h * 0.16, 0.053, w * (j / 5 - 0.5), h * 0.397, e)
    if (door) {
      k.box(p, frame, 0.091, h, 0.136, 0, 0, e)
      k.box(p, wood, w, 0.332, 0.171, 0, base + 0.167, e)
      k.box(p, stone, w + 0.37, 0.121, 0.353, 0, base - 0.041, 0.273)
      for (const side of [-1, 1]) {
        k.box(p, accent, 0.039, 0.339, 0.077, side * 0.121, base + 1.061, e + 0.104)
        k.box(p, accent, 0.049, 0.077, 0.083, side * 0.121, base + 0.926, e + 0.078)
        k.box(p, accent, 0.049, 0.077, 0.083, side * 0.121, base + 1.177, e + 0.078)
      }
    } else {
      k.box(p, frame, w + 0.124, 0.331, 0.181, 0, base - 0.276, 0.119)
      k.box(p, accent, w + 0.231, 0.032, 0.102, 0, base - 0.152, 0.317)
      if (timber || t === 'loft')
        for (let j = 1; j <= 3; j++)
          k.box(p, frame, 0.031, h * 0.84, 0.066, w * (j / 4 - 0.5), base + h * 0.423, e + 0.021)
    }
  }
  if (arabesque || (tall && upper && (floor + a.index) % 3 === 0)) {
    const high = arabesque ? 0.376 : 0.243
    const at = (s: number) =>
      v((w * 0.5 + 0.083) * Math.cos(pi * s), h * 0.5 + 0.028 + high * Math.sin(pi * s), 0.219)
    for (let i = 0; i < 12; i++) k.beam(p, stone, 0.135, 0.21, at(i / 12), at((i + 1) / 12))
  }
}

export function returns(
  k: Kit,
  g: Obj,
  a: Shop,
  windows: StreetWindows,
  iron: Material,
  wood: Material,
  unit: number,
  levels: number
) {
  const t = windows.type
  const timber = paintedWood(t)
  const d = a.w,
    w = a.d
  const frame = timber ? wood : iron
  const cap = k.lambert(timber ? 0x794c34 : 0xc9baa0)
  const cream = k.lambert(0xe2d3b6)
  const metal = k.mat(0x855433, 0.34, 0.42)
  const lit = k.lit(0xffb964, 1.51)
  for (const s of [-1, 1]) {
    const wall = group(g, s * (w * 0.5 + 0.003), 0, -d * 0.5)
    wall.rotation.y = pi * 0.5 * s
    for (let f = 0; f < levels; f++) {
      const y = unit * (f + 0.48)
      k.box(wall, cap, d + 0.017, 0.14, 0.173, 0, unit * (f + 1) - 0.076, 0.089)
      k.box(wall, frame, d + 0.02, 0.059, 0.115, 0, unit * (f + 1) - 0.18, 0.081)
      for (const p of [-1, 1]) {
        const x = p * d * 0.192,
          h = unit * 0.513
        const width = timber ? 2.04 : 1.513
        k.box(wall, frame, width + 0.179, h + 0.211, 0.091, x, y, 0.049)
        windows.opening(wall, a, f, (s + 3) * 5 + p, width, h, x, y, 0.105)
        k.box(wall, frame, 0.047, h, 0.097, x, y, 0.137)
        k.box(wall, frame, width, 0.048, 0.077, x, y + 0.169, 0.137)
        for (const sign of [-1, 1]) {
          k.box(wall, cap, width + 0.315, 0.142, 0.243, x, y + sign * (h * 0.5 + 0.109), 0.134)
          k.box(wall, cap, 0.117, h + 0.186, 0.135, x + sign * (width * 0.5 + 0.083), y, 0.093)
        }
      }
    }
    const dx = -s * (d * 0.5 - 0.543)
    k.cyl(wall, frame, 0.047, 0.047, a.h, dx, 0.5 * a.h, 0.155, 8)
    for (let j = 1; j <= levels * 2; j++) k.cyl(wall, metal, 0.069, 0.069, 0.091, dx, 0.47 * j * unit, 0.155, 8)
    if (!timber) {
      for (let j = 0; j < Math.floor(a.h / 0.411); j++)
        k.box(wall, cap, 0.43, 0.362, 0.104, -s * (d * 0.5 - 0.211), j * 0.411 + 0.184, 0.062)
    }
    // A glazed wall sconce gives each entrance its own pool of light.
    const hub = group(g, s * (w * 0.5 - 0.566), 2.168, 0.281)
    k.box(hub, frame, 0.147, 0.523, 0.193)
    k.box(hub, frame, 0.065, 0.097, 0.42, 0, 0.219, 0.172)
    k.box(hub, lit, 0.218, 0.432, 0.217, 0, -0.079, 0.344)
    for (const top of [-1, 1]) {
      k.box(hub, frame, 0.33, 0.062, 0.319, 0, -0.079 + top * 0.231, 0.349)
      k.box(hub, metal, 0.032, 0.48, 0.034, top * 0.124, -0.079, 0.462)
    }
    if (t === 'bund' || t === 'deco' || t === 'mansard') {
      const post = s * (w * 0.5 - 0.237)
      for (let j = 0; j < 3; j++)
        k.box(g, cream, 0.076, a.h - 0.33, 0.147, post + j * 0.086 * s, a.h * 0.5, 0.224)
      for (const y of [0.433, unit - 0.561, unit + 0.127, a.h - 0.421]) {
        k.box(g, cap, 0.566, 0.374, 0.412, post, y, 0.176)
        k.box(g, cream, 0.659, 0.074, 0.464, post, y + 0.171, 0.192)
      }
    }
  }
}
