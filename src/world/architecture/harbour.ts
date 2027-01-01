import * as T from 'three'
import { type Kit, type Obj, group, mesh, pi, triangles, v, random } from '../kit'
import type { Modules } from './instancing'
import { Fixtures } from './fixtures'

export function opera(k: Kit, world: Obj, blocks: Modules) {
  const root = group(world, 49, 0, -38)
  root.rotation.y = -0.479
  const stone = k.lambert(0xb69378)
  const wall = k.lambert(0x705343)
  const marble = k.lambert(0xeaecdf)
  const lamp = k.lit(0xffce8a, 1.284)
  const bronze = k.mat(0x8d6b49, 0.459, 0.572)
  const shade = k.lambert(0x292f35)
  const ceramic = k.own(
    new T.MeshStandardMaterial({
      color: 0xfff3d7,
      roughness: 0.436,
      metalness: 0.088,
      side: T.DoubleSide,
      vertexColors: true,
      emissive: 0x5b5249,
      emissiveIntensity: 0.29
    })
  )
  const glass = k.own(
    new T.MeshStandardMaterial({
      color: 0x26333c,
      roughness: 0.283,
      metalness: 0.42,
      side: T.DoubleSide
    })
  )
  k.box(root, wall, 44.21, 1.428, 24, 0, 0.031, 0)
  k.box(root, stone, 44.544, 0.196, 24.251, 0, 0.837, 0)
  k.box(root, wall, 39.72, 1.514, 20.046, 0, 1.595, 0)
  blocks.add(root, 0x4e3a31, 38, 0.917, 20.388, 0, 1.75, 0, [2, 0.93, 0.97, 1])
  for (let i = 0; i < 7; i++)
    k.box(root, stone, 12.331, 0.22, 2.41 - i * 0.301, -10.89, 1.04 + 0.174 * i, 10.872)
  for (let j = -16; j <= 16; j++) {
    if (j < -4 && j > -15) continue
    k.box(root, stone, 0.184, 1.38, 0.521, j * 1.149, 1.591, 10.164)
    k.box(root, lamp, 0.723, 0.103, 0.153, j * 1.149, 2.067, 10.227)
  }
  k.box(root, stone, 40.274, 0.394, 20.662, 0, 2.484, 0)

  // Each pair of reinforced concrete fans springs from the podium and
  // converges on a shared ridge. A separate glazed curtain closes the arch.
  function fan(x: number, z: number, h: number, length: number, width: number, direction: number) {
    const p = group(root, x, 2.632, z)
    if (direction < 0) p.rotation.y = pi
    const rib = (a: number, t: number) => {
      // a runs across the vault, t runs from the spring to the front rim
      const edge = Math.abs(a)
      const peak = 1 - Math.pow(edge, 1.67)
      const apex = 1 - 0.421 * edge
      const u = t * apex
      return v(
        length * (u * u * 0.576 + u * 0.424),
        h * (0.376 + 0.624 * t) * peak * (0.238 + 0.762 * (1 - (1 - t) ** 2)),
        a * width * (0.774 + 0.226 * t)
      )
    }
    const n = 18,
      m = 12
    const xyz: number[] = [],
      uv: number[] = [],
      idx: number[] = [],
      paint: number[] = []
    for (let i = 0; i <= m; i++)
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * 2 - 1,
          t = i / m
        const q = rib(a, t)
        xyz.push(q.x, q.y, q.z)
        uv.push(a, t)
        const b = 0.704 + 0.265 * (1 - Math.abs(a)) + 0.035 * Math.cos(i * 12.423 + j * 7.23)
        paint.push(b, b, b)
        if (i && j) {
          const k = i * (n + 1) + j
          idx.push(k, k - 1, k - n - 1, k - 1, k - n - 2, k - n - 1)
        }
      }
    const dome = k.own(triangles(xyz, uv, idx))
    dome.setAttribute('color', new T.Float32BufferAttribute(paint, 3))
    mesh(p, dome, ceramic)
    const frame = (a: number) => {
      const q = rib(a, 1)
      return v(length * (0.869 - 0.29 * Math.abs(a)), 0, q.z)
    }
    const pane: number[] = [],
      faces: number[] = []
    for (let i = 0; i <= n; i++) {
      const a = (2 * i) / n - 1,
        q = rib(a, 1),
        s = frame(a)
      pane.push(q.x, q.y, q.z, s.x, s.y, s.z)
      if (i) {
        const t = i * 2
        faces.push(t, t - 2, t - 1, t - 1, t + 1, t)
        k.bar(p, marble, 0.092, q, rib(a - 2 / n, 1), 5)
      }
      if (i && i < n) k.bar(p, bronze, 0.047, q, s, 4)
    }
    mesh(p, k.own(triangles(pane, undefined, faces)), glass)
    for (const j of [-3, -2, -1, 0, 1, 2, 3])
      for (let i = 0; i < 6; i++) {
        const a = j / 4
        k.bar(p, j === 0 ? marble : stone, j === 0 ? 0.106 : 0.029, rib(a, i / 6), rib(a, (i + 1) / 6), 4)
      }
    k.box(p, shade, 0.184, 0.412, width * 1.644, length * 0.77, 0.18, 0)
    k.box(p, lamp, 0.211, 0.121, width * 1.651, length * 0.78, 0.34, 0)
  }
  // Stagger the smaller hall and restaurant so the skyline reads in profile.
  fan(4, -4.69, 15.46, 15.53, 4.947, -1)
  fan(3.03, -4.69, 11.04, 11.22, 4.921, 1)
  fan(-5.67, -4.69, 8.2, 10.208, 4.631, -1)
  fan(5.11, 4.44, 11.237, 11.266, 4.141, -1)
  fan(4.552, 4.44, 8.061, 8.31, 4.324, 1)
  fan(-2.837, 4.44, 7.11, 8.91, 3.936, -1)
  fan(-9.47, 4.44, 4.339, 6.206, 3.459, -1)
  fan(12.104, 2.53, 4.443, 5.924, 3.231, 1)
}

export function marina(k: Kit, world: Obj, blocks: Modules) {
  const bay = group(world, 63, 0, -42)
  bay.rotation.y = -0.602
  const metal = k.mat(0xc5b8a7, 0.361, 0.655)
  const steel = k.lambert(0x617682)
  const cream = k.lambert(0xe7dac5)
  const horizon = k.lit(0xffc37e, 1.652)
  const light = k.lit(0x8bb7d6, 0.827)
  const f = new Fixtures(k, bay)
  f.mount(bay)
  k.box(bay, steel, 51.22, 1.646, 19.91, 0, 0.273, 0)
  k.box(bay, horizon, 50.88, 0.103, 0.172, 0, 1.185, 9.81)
  for (let j = 0; j < 3; j++) {
    const hotel = group(bay, (j - 1) * 13.16, 0, (j - 1) * (j - 1) * -0.655)
    hotel.rotation.y = (j - 1) * 0.054
    for (const s of [-1, 1]) {
      const leaf = group(hotel, 2.113 * s, 0, s * 0.367)
      leaf.rotation.y = s * 0.085
      blocks.add(leaf, 0x365464, 4.36, 21.946, 6.134, 0, 11.717, 0, [36, 0.67, 0.331 + 0.24 * j, 1])
      k.box(leaf, metal, 0.169, 21.842, 6.232, s * 2.163, 11.731, 0)
      k.box(leaf, light, 0.133, 21.753, 0.23, s * 2.047, 11.688, 3.146)
      for (let n = 0; n <= 34; n++) {
        const y = 1.436 + n * 0.603
        k.box(leaf, steel, 4.42, 0.084, 6.539, 0, y, 0)
        if (n % 6 === 0) k.box(leaf, horizon, 4.41, 0.062, 0.097, 0, y + 0.047, 3.251)
      }
      for (let n = 0; n < 8; n++) k.box(leaf, metal, 0.064, 21.73, 0.191, (n - 3.5) * 0.513, 11.622, 3.066)
    }
    k.box(hotel, metal, 0.259, 21.825, 7.13, 0, 11.59, 0)
  }
  // Elliptic cantilever, with a concave underside and a light-rimmed bow.
  const xyz: number[] = [],
    faces: number[] = []
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * 2 - 1,
      x = 1.707 + a * 23.167,
      z = 4.784 * Math.sqrt(1 - a ** 8),
      y = 22.381 + 1.451 * a ** 8
    xyz.push(x, 24.163, -z, x, y, -z * 0.799, x, y, z * 0.799, x, 24.163, z)
    if (i)
      for (let b = 0; b < 4; b++) {
        const j = i * 4 + b,
          h = i * 4 + ((b + 1) % 4)
        faces.push(j, h, j - 4, j - 4, h, h - 4)
      }
    if (i < 36) {
      const b = a + 1 / 18
      for (const s of [-1, 1])
        k.bar(
          bay,
          horizon,
          0.074,
          v(x, 24.15, s * z),
          v(1.707 + b * 23.167, 24.15, s * 4.784 * Math.sqrt(Math.max(0, 1 - b ** 8))),
          5
        )
    }
  }
  mesh(
    bay,
    k.own(triangles(xyz, undefined, faces)),
    k.own(new T.MeshLambertMaterial({ color: 0xab9375, side: T.DoubleSide }))
  )
  k.box(bay, cream, 31, 0.539, 4.61, -0.19, 24.139, 0)
  const rnd = random(676)
  for (let j = -14; j <= 16; j++) {
    const x = j * 1.195,
      h = 0.647 + rnd() * 0.876
    f.put('stem', 0x5f4229, 0.112, h, 0.116, x, 24.43 + h * 0.5, 1)
    f.put('bud', j % 2 ? 0x30533d : 0x243e2b, 1.37, 1.261, 1.304, x, 24.32 + h, 1)
  }
  f.finish()
}
