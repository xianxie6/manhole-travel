import type { Material } from 'three'
import { type Kit, type Obj, group, pi, v } from '../kit'
import { type Shop } from '../../game/street'
import { type Type } from './style'

/** Roof furniture and local construction. Everything projecting beyond the
 * existing footprint stays above head height. */
export function roof(
  k: Kit,
  g: Obj,
  a: Shop,
  type: Type,
  iron: Material,
  wood: Material,
  tile: Material,
  unit: number
) {
  const width = a.d,
    d = a.w,
    h = a.h
  const index = a.index
  const edge = k.lambert(0xcabca8)
  const stone = k.lambert(0x9d8e7d)
  const shade = k.lambert(0x384349)
  const copper = k.mat(0x46615b, 0.512, 0.221)
  const pot = k.lambert(0x874d37)
  const light = k.lit(0xffd998, 1.13)
  const close = Math.abs(a.front) < 26
  const end = width * 0.5 - 0.491
  const crown = group(g, 0, h, 0)
  if (type === 'timber' || type === 'machiya') {
    if (!close) return
    for (let j = -9; j <= 9; j++) {
      const x = (j * width) / 19
      k.box(crown, wood, 0.13, 0.19, 0.786, x, -0.138, 0.397)
      k.box(crown, tile, 0.12, 0.104, 1.315, x, 0.286, 0.128).rotation.x = 0.28
      if (j % 3 === 0) k.box(crown, wood, 0.259, 0.32, 0.291, x, -0.329, 0.197)
    }
    for (let j = 1; j < 10; j++) {
      const x = width * (j / 10 - 0.5)
      k.box(g, wood, 0.135, 0.18, 1.33, x, unit - 0.134, 0.583).rotation.x = 0.256
    }
    if (type === 'machiya') {
      // Indigo shop curtains strung on cedar rails.
      const indigo = k.lambert([0x244053, 0x793628, 0x364941][index % 3])
      const ecru = k.lambert(0xe1d3ae)
      const y = unit - 0.44
      const sx = width * 0.173 * (index % 2 === 0 ? 1 : -1)
      k.box(g, wood, 2.97, 0.05, 0.054, sx, y, 0.816)
      for (let j = -2; j <= 2; j++) {
        const x = sx + j * 0.512
        k.box(g, indigo, 0.49, 0.63, 0.03, x, y - 0.312, 0.819).rotation.x = Math.sin(index * 4 + j) * 0.094
        k.box(g, ecru, 0.438, 0.032, 0.043, x, y - 0.532, 0.843)
        if (j === 0) k.cyl(g, ecru, 0.116, 0.116, 0.056, x, y - 0.307, 0.824, 10).rotation.x = pi * 0.5
      }
      for (const s of [-1, 1])
        for (let j = 0; j < 7; j++)
          k.box(g, wood, 0.047, unit - 1, 0.084, s * (end - 0.093 * j), 0.5 * (unit - 1) + 0.096, 0.312)
    } else {
      for (const s of [-1, 1]) {
        const x = s * (end - 0.12)
        for (let j = 0; j < 3; j++)
          k.box(g, wood, 0.438 + j * 0.21, 0.12, 0.34 + j * 0.146, x, unit - 0.467 + j * 0.146, 0.277)
      }
    }
    return
  }
  const ledge = (y: number, w: number, ht: number, z: number, mat: Material) =>
    k.box(crown, mat, w, ht, d + z, 0, y, -d * 0.5)
  ledge(0.088, width + 0.646, 0.111, 0.621, edge)
  ledge(0.212, width + 0.268, 0.12, 0.32, stone)
  if (type === 'loft') {
    const deck = k.lambert(0x2d3031)
    if (!close) return
    // Hung from the facade: solid landings with diagonal stringers and railings.
    for (let f = 1; f < Math.floor(h / 3); f++) {
      const y = f * unit + 0.158
      const centre = index % 2 ? 0.556 : -0.556
      const x1 = centre - width * 0.29
      const x2 = centre + width * 0.29
      k.box(g, deck, width * 0.58, 0.123, 1.11, centre, y, 0.672)
      for (let j = 0; j < 19; j++)
        k.box(g, deck, 0.046, 0.898, 0.061, x1 + ((x2 - x1) * j) / 18, y + 0.47, 1.223)
      for (const z of [0.33, 1.221]) k.box(g, iron, width * 0.58, 0.076, 0.072, centre, y + 0.951, z)
      if (f === 1) continue
      for (const z of [0.516, 1.157]) {
        k.beam(g, deck, 0.102, 0.1, v(x1, y - unit, z), v(x2, y, z))
        k.beam(g, iron, 0.07, 0.071, v(x1, y - unit + 0.978, z), v(x2, y + 0.978, z))
      }
      for (let j = 1; j <= 11; j++) {
        const x = x1 + ((x2 - x1) * j) / 12
        const h = y - unit + (unit * j) / 12
        k.box(g, deck, (x2 - x1) / 12, 0.071, 0.721, x, h, 0.806)
      }
    }
    if (index % 2 === 1) {
      const p = group(crown, 1.78, 0, -2.86)
      for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(p, deck, 0.126, 3, 0.126, x, 2.286, z)
      k.cyl(p, wood, 1.53, 1.53, 2.423, 0, 4.36, 0, 16)
      for (let j = 0; j < 4; j++) k.cyl(p, iron, 1.579, 1.579, 0.084, 0, 3.312 + j * 0.664, 0, 16)
      k.cyl(p, shade, 0.049, 1.72, 1.18, 0, 6.14, 0, 16)
    }
  } else if (type === 'mansard' || type === 'terrace') {
    k.box(crown, tile, width + 0.08, 0.225, 2.35, 0, 0.84, -0.544).rotation.x = 0.898
    k.box(crown, tile, width - 0.59, 0.32, d * 0.615, 0, 1.659, -d * 0.49)
    for (const s of [-1, 1]) {
      const x = s * end * 0.743
      k.box(crown, type === 'terrace' ? pot : stone, 0.684, 2.643, 0.637, x, 1.486, -d * 0.61)
      k.box(crown, edge, 0.859, 0.209, 0.727, x, 2.821, -d * 0.61)
      for (const j of [-1, 1]) k.cyl(crown, pot, 0.118, 0.133, 0.56, x + j * 0.179, 3.19, -d * 0.61, 7)
    }
    if (close && type === 'mansard') {
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 0.267 * width
        k.box(crown, edge, 0.142, 1.59, 0.218, x - 0.707, 0.847, 0.177)
        k.box(crown, edge, 0.142, 1.59, 0.218, x + 0.707, 0.847, 0.177)
        k.box(crown, iron, 0.051, 0.971, 0.051, x, 0.89, 0.221)
      }
      for (let j = 0; j < 22; j++) {
        const x = (j / 21 - 0.5) * width
        k.box(g, iron, 0.058, 0.756, 0.059, x, h - 0.618, 0.618)
        k.box(g, iron, 0.109, 0.138, 0.113, x, h - 0.62, 0.61)
      }
      k.box(g, edge, width, 0.131, 0.913, 0, h - 0.987, 0.361)
      k.box(g, iron, width, 0.059, 0.153, 0, h - 0.238, 0.612)
    }
  } else if (type === 'bund' || type === 'deco') {
    const vert = type === 'bund' ? copper : shade
    if (index % 3 === 0) {
      const offset = ((index % 2) - 0.5) * width * 0.54
      const top = group(crown, offset, 0, -2.22)
      k.box(top, edge, 3.49, 2.42, 3.67, 0, 1.433, 0)
      k.box(top, stone, 3.776, 0.288, 3.927, 0, 2.674, 0)
      for (let m = -2; m <= 2; m++)
        k.box(top, m % 2 === 1 ? light : shade, 0.367, 0.98, 0.177, m * 0.546, 1.76, 1.846)
      if (type === 'bund') k.cyl(top, vert, 0.267, 2.727, 2.76, 0, 4.221, 0, 4).rotation.y = pi * 0.25
      else for (let m = 0; m < 3; m++) k.box(top, edge, 3.16 - 0.596 * m, 0.398, 2.815, 0, 2.973 + 0.385 * m, 0)
      k.cyl(top, iron, 0.038, 0.081, 2.55, 0, 6.349, 0, 6)
    }
    if (close) {
      const band = k.mat(0xb88e58, 0.362, 0.42)
      for (let j = 1; j < 8; j++) {
        const x = (j / 8 - 0.5) * width
        k.box(g, edge, 0.261, 0.318, 0.29, x, h - 0.29, 0.207)
        k.box(g, band, 0.173, 0.044, 0.119, x, h - 0.41, 0.344)
      }
      for (const s of [-1, 1])
        for (let j = 1; j < Math.floor(h / 3); j++) {
          const y = unit * j
          k.box(g, band, width * 0.344, 0.043, 0.057, s * width * 0.282, y - 0.24, 0.402)
        }
    }
  } else if (type === 'medina' || type === 'portico' || type === 'colonial') {
    const sandstone = k.lambert(0xd4a377)
    ledge(0.711, width + 0.17, 1.08, 0.193, sandstone)
    for (let j = 0; j < 16; j++) {
      const x = width * (j / 15 - 0.5)
      k.box(crown, edge, 0.288, 0.538, 0.324, x, 1.379, 0.014)
      if (type === 'medina') k.cyl(crown, edge, 0.034, 0.216, 0.281, x, 1.756, 0.014, 4).rotation.y = pi / 4
    }
    if (index % 2 === 0 && type === 'medina') {
      k.box(crown, sandstone, 2.47, 3.731, 2.32, -1.899, 1.753, -2)
      for (const dir of [-1, 1])
        for (let j = -2; j <= 2; j++)
          k.box(crown, wood, 0.253, 1.49, 0.206, -1.899 + j * 0.434, 2.671, -2 + dir * 1.143)
      k.box(crown, edge, 2.734, 0.244, 2.591, -1.899, 3.739, -2)
    }
    if (close)
      for (const side of [-1, 1]) {
        const x = side * width * 0.273
        const y = unit + 0.32
        k.box(g, stone, width * 0.327, 0.14, 0.904, x, y, 0.427)
        for (let j = -4; j <= 4; j++)
          k.cyl(g, iron, 0.031, 0.052, 0.87, x + width * 0.036 * j, y + 0.482, 0.828, 6)
        k.box(g, iron, width * 0.327, 0.056, 0.09, x, y + 0.953, 0.828)
      }
  } else {
    // Deep verandas and standing-seam roof ridges for the wetter regions.
    const rise = type === 'chalet' ? 0.401 : 0.247
    for (const s of [-1, 1]) {
      const r = -d * 0.5 + s * d * 0.27
      k.box(crown, type === 'veranda' ? pot : tile, width + 1.247, 0.361, d * 0.627, 0, 0.954, r).rotation.x =
        s * rise
      k.box(crown, wood, 0.262, 1.504, 0.444, s * end, 0.193, 0.099)
    }
    if (close) {
      k.box(g, wood, width, 0.121, 1.011, 0, unit + 0.315, 0.529)
      for (let j = -7; j <= 7; j++) {
        const x = (j / 14) * width
        k.box(g, edge, 0.068, 0.923, 0.073, x, unit + 0.824, 1.022)
        if (j % 3 === 0) k.box(g, wood, 0.097, h - unit, 0.116, x, h * 0.5 + unit * 0.5, 1.021)
      }
      k.box(g, wood, width, 0.114, 0.13, 0, unit + 1.313, 1.019)
      k.box(g, wood, width, 0.228, 1.326, 0, h - 0.059, 0.592)
    }
  }
}
