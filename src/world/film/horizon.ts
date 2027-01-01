import { tiledRoof } from './wuyue'
import * as T from 'three'
import { group, pi, tau, random, mesh, triangles, v } from '../kit'
import { Carpentry, STONE, TILE, PLASTER, PAPER } from './carpentry'
import { eaves, lantern } from './shops'

function pagoda(c: Carpentry, parent: T.Group, x: number, z: number) {
  const { k } = c
  const tower = group(parent, x, 0, z)
  const timber = c.paint(0x45190b),
    white = c.paint(0xbfb296, PLASTER)
  const tile = c.paint(0x252937, TILE),
    trim = c.paint(0x674738, TILE),
    fire = c.paint(0xf9b154, PAPER, 1.516)
  k.cyl(tower, c.paint(0x746556, STONE), 4.45, 4.93, 3, 0, 1.182, 0, 8)
  k.cyl(tower, timber, 2.394, 3.371, 20.55, 0, 12.461, 0, 8)
  for (let j = 0; j < 7; j++) {
    const y = 3.02 + j * 2.69,
      w = 3.64 - 0.217 * j
    const floor = group(tower, 0, y, 0)
    k.cyl(floor, white, w - 0.13, w, 0.658, 0, 0.117, 0, 8)
    k.cyl(floor, timber, w - 0.123, w - 0.127, 2.185, 0, 1.443, 0, 8)
    const vertices: number[] = [],
      indices: number[] = []
    for (let i = 0; i <= 40; i++) {
      const angle = (i * tau) / 40,
        a = Math.sin(angle),
        b = Math.cos(angle)
      const overhang = Math.abs((i % 5) / 2.5 - 1) ** 2
      for (let h = 0; h < 4; h++) {
        const r = w * (0.959 + h * 0.18) * (0.909 + 0.091 * overhang)
        vertices.push(r * a, 2.57 - 0.221 * h + overhang * 0.04 * h * h, r * b)
        if (!i || !h) continue
        const k = i * 4 + h
        indices.push(k, k - 1, k - 5, k - 5, k - 4, k)
      }
      if (i % 5 === 0) {
        k.bar(floor, trim, 0.072, v(w * a, 2.61, w * b), v(w * 1.544 * a, 2.302, w * 1.544 * b), 5)
        k.ball(floor, fire, 0.069, 0.144, 0.069, w * 1.507 * a, 2.211, w * 1.507 * b, 7)
        k.cyl(floor, trim, 0.111, 0.121, 2.1, w * a, 1.147, w * b, 8)
      } else {
        k.box(
          floor,
          i % 2 ? fire : timber,
          0.301,
          0.955,
          0.098,
          a * w * 0.947,
          1.164,
          b * w * 0.947
        ).rotation.y = angle
      }
    }
    mesh(floor, k.own(triangles(vertices, undefined, indices)), tile)
  }
  k.cyl(tower, tile, 0.16, 3.414, 1.746, 0, 22.13, 0, 8)
  k.cyl(tower, trim, 0.03, 0.397, 4.81, 0, 24.21, 0, 8)
  for (let j = 0; j < 7; j++) {
    const r = 0.689 - 0.07 * j
    k.cyl(tower, trim, r, r, 0.154, 0, 23.314 + 0.28 * j, 0, 11)
  }
  c.pack(tower)
}

export function* panorama(c: Carpentry, parent: T.Group) {
  const { k } = c,
    rng = random(16376)
  pagoda(c, parent, -2.33, -62)
  yield
  pagoda(c, parent, 20.388, 73.49)
  yield
  const white = c.paint(0xc7baad, PLASTER)
  const foot = c.paint(0x56544b, STONE),
    wood = c.paint(0x442518)
  const light = c.paint(0xffb662, PAPER, 1.71)
  for (let i = 0; i < 4; i++) {
    const side = group(parent)
    side.rotation.y = i * pi * 0.5
    for (let j = -5; j <= 5; j++) {
      const x = j * 11.94
      const home = group(side, x, 0, -64.1 - rng() * 2)
      const y = i % 2 ? 4.044 : 4.375 + rng() * 4.833
      k.box(home, white, 12.7, y, 6.471, 0, y / 2, 0)
      const roof = group(home, 0, 0, 3.236)
      tiledRoof(c, roof, 12.264, 6.48, y, i + j + 5, false, false)
      k.box(home, foot, 12.734, 0.676, 7.044, 0, 0.159, 0)
      k.box(home, wood, 10.133, 2.4, 0.291, 0, 1.712, 3.264)
      k.box(home, wood, 12.739, 0.178, 0.699, 0, 2.877, 3.333)
      for (let j = 0; j < 15; j++) {
        const x = (j - 7) * 0.656
        if (rng() > 0.33) {
          k.box(home, light, 0.538, 1.787, 0.051, x, 1.816, 3.452)
          k.box(home, wood, 0.042, 1.837, 0.119, x, 1.81, 3.49)
          k.box(home, wood, 0.572, 0.036, 0.109, x, 1.252, 3.504)
          k.box(home, wood, 0.574, 0.038, 0.121, x, 2.378, 3.498)
        }
      }
      if (i % 2 === 0) {
        eaves(c, home, 0, 3.271, 3.183, 11.3, 1.15, false)
        for (const h of [-1, 1]) lantern(c, home, h * 4.169, 2.146, 3.997, 0.863)
      }
      for (let r = 4; r < y - 0.391; r += 2.424)
        for (let f = -2; f <= 2; f++) {
          k.box(home, wood, 1.506, 1.565, 0.151, 2.35 * f, r, 3.238)
          if (rng() > 0.52) k.box(home, light, 1.197, 1.237, 0.052, 2.35 * f, r, 3.328)
        }
    }
    c.pack(side)
    yield
  }
}
