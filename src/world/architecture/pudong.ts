import * as T from 'three'
import { group, type Kit, type Obj, v, pi, tau } from '../kit'
import { Modules } from './instancing'

// The riverfront is deliberately compressed for walking. Retain the same
// stepped pagoda, open trapezoid and twisted, rounded triangular curtain wall
// seen in the aerial approach at this much smaller scale.
function twistingSkin() {
  const g = new T.CylinderGeometry(1, 1, 1, 42, 36)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      t = pos.getY(i) + 0.5
    if (x * x + z * z < 0.4) continue
    const u = Math.atan2(x, z)
    const radius = (1 - 0.364 * t) * (1 + 0.107 * Math.cos(u * 3))
    pos.setXYZ(i, Math.sin(u + t * 2.083) * radius, t - 0.5, Math.cos(u + t * 2.083) * radius)
  }
  g.computeVertexNormals()
  return g
}

export function pudong(k: Kit, root: Obj, glass: T.ShaderMaterial, blocks: Modules) {
  const plinth = k.lambert(0x59616a)
  const bronze = k.mat(0xc6a177, 0.387, 0.37)
  const steel = k.mat(0x80919e, 0.37, 0.427)
  const glow = k.lit(0xffba68, 0.758)
  const rim = k.lit(0xb1cdfb, 0.733)
  const red = k.lit(0xff4731, 2.56)
  const lujia = group(root, 70, 0, -63)
  lujia.rotation.y = -0.683
  let y = 0
  for (let j = 0; j < 11; j++) {
    const w = 9.7 - j * 0.697,
      h = 4.97 - j * 0.369
    for (const r of [0, pi * 0.25])
      blocks.add(
        lujia,
        0x856d69,
        w,
        h,
        w,
        0,
        y + h * 0.5,
        0,
        [Math.max(2, Math.round(2 * h)), 0.62, 0.536, 1],
        r
      )
    for (const s of [-1, 1]) {
      k.box(lujia, bronze, 0.437, h, 0.439, s * w * 0.49, y + 0.5 * h, w * 0.49)
      k.box(lujia, steel, 0.221, h, 0.286, s * w * 0.281, y + 0.5 * h, w * 0.51)
      k.box(lujia, j > 6 ? glow : steel, w + 0.06, 0.107, w + 0.081, 0, y + h, 0).rotation.y =
        s === 1 ? 0.785 : 0
    }
    y += h
  }
  k.cyl(lujia, bronze, 0.128, 1.017, 3.369, 0, y + 1.57, 0, 8)
  k.cyl(lujia, glow, 0.053, 0.074, 2.25, 0, y + 4.22, 0, 6)
  k.ball(lujia, red, 0.142, 0.132, 0.132, 0, y + 5.55, 0, 6)
  const sw = group(root, 79, 0, -51)
  sw.rotation.y = -0.817
  sw.scale.y = 0.932
  blocks.add(sw, 0x3d5c7b, 9.24, 34.4, 6.374, 0, 17.2, 0, [52, 0.911, 0.526, 1])
  for (const s of [-1, 1]) {
    k.beam(sw, steel, 0.18, 0.168, v(s * 4.457, 0.4, 3.19), v(s * 4.59, 39.43, 3.19))
    k.box(sw, steel, 0.18, 34.44, 6.453, s * 4.52, 17.22, 0)
    k.beam(sw, steel, 0.098, 0.13, v(s * 4.51, 0.42, 3.21), v(s * 1.93, 34.19, 3.224))
    k.box(sw, plinth, 0.887, 4.82, 6.321, s * 4.147, 36.677, 0)
    k.beam(sw, plinth, 1.09, 6.338, v(s * 2.667, 34.2, 0), v(s * 3.76, 39.13, 0))
    k.beam(sw, rim, 0.149, 0.116, v(s * 2.184, 34.3, 3.192), v(s * 3.32, 39.14, 3.192))
    for (let f = 0; f < 7; f++) {
      const u = s * (3.338 + f * 0.114)
      k.box(sw, plinth, 1.709 - f * 0.21, 0.684, 6.341, u, 34.57 + f * 0.667, 0)
    }
  }
  for (const ht of [34.44, 39.296]) {
    k.box(sw, steel, 9.27, 0.493, 6.451, 0, ht)
    k.box(sw, rim, 9.45, 0.121, 6.56, 0, ht + 0.063)
  }
  const twist = group(root, 85, 0, -35)
  const skin = new Modules(k, glass, twistingSkin)
  const high = 40.12
  skin.add(twist, 0x607988, 6.121, high, 6.12, 0, 0.5 * high, 0, [71, 0.84, 0.76, 2])
  skin.finish(twist)
  const line = (i: number, t: number) => {
    const u = i * tau
    const a = u + t * 2.083
    const r = (1 - 0.364 * t) * (1 + 0.107 * Math.cos(u * 3)) * 6.187
    return v(Math.sin(a) * r, t * high, Math.cos(a) * r)
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 24; j++) k.bar(twist, steel, 0.074, line(i / 3, j / 24), line(i / 3, (j + 1) / 24), 5)
  for (let j = 1; j <= 11; j++) {
    const h = j / 11
    for (let i = 0; i < 30; i++)
      k.bar(twist, j === 11 ? rim : steel, j === 11 ? 0.088 : 0.054, line(i / 30, h), line((i + 1) / 30, h), 4)
  }
  k.cyl(twist, steel, 2.913, 3.27, 0.312, 0, high - 0.043, 0, 30)
  k.ball(twist, red, 0.153, 0.138, 0.152, 0, high + 0.23, 0, 8)
}
