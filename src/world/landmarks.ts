import { Fixtures } from './architecture/fixtures'
import * as T from 'three'
import { Kit, type Obj, group, v, pi, tau, random, mesh, triangles } from './kit'

// Compressed silhouettes for the opposite bank. The entrance frames the
// landmark from the canal, and the player can still see it from either street.
function shore(k: Kit, world: Obj, x: number, z: number, width: number, depth: number) {
  const root = group(world, x, 0, z)
  root.rotation.y = Math.atan2(-4.6 - x, 28 - z)
  k.box(root, k.lambert(0x4e5856), width, 2.2, depth, 0, -0.09, 0)
  k.box(root, k.lambert(0xc4ab89), width + 0.36, 0.36, depth + 0.35, 0, 1.08, 0)
  const bulb = k.lit(0xffb753, 2.34)
  for (let i = -6; i <= 6; i++) {
    k.cyl(root, 0x3a4150, 0.077, 0.094, 2.211, (i * width) / 13, 2.18, depth * 0.46, 6)
    k.ball(root, bulb, 0.19, 0.29, 0.19, (i * width) / 13, 3.39, depth * 0.46, 8)
  }
  return root
}

function liberty(k: Kit, world: Obj) {
  const sea = shore(k, world, 65, -29, 31, 25)
  const green = k.mat(0x549b89, 0.82, 0.13),
    shaded = k.lambert(0x427565)
  const gold = k.lit(0xffc554, 3.65),
    trim = k.lambert(0xb79873)
  const root = group(sea, 0, 1, 0)
  root.scale.setScalar(0.588)
  for (const [w, h, y] of [
    [16, 1, 0],
    [13, 2, 1],
    [11, 1, 3],
    [9, 5.2, 4],
    [10.62, 1, 9.2],
    [9, 0.8, 10.2]
  ]) {
    k.box(root, trim, w, h, w, 0, y + h / 2)
  }
  for (let i = -3; i <= 3; i++) k.box(root, 0x3f5062, 0.54, 1.92, 0.14, i * 1.14, 7.39, 4.54)
  const statue = group(root, 0, 10.96, 0)
  k.cyl(statue, green, 1.71, 4.13, 13, 0, 6.5, 0, 10)
  k.ball(statue, green, 2.31, 2.95, 1.78, 0.2, 12.76, 0)
  for (let i = 0; i < 23; i++) {
    const a = (tau * i) / 23
    k.bar(
      statue,
      i % 2 === 0 ? green : shaded,
      0.41,
      v(Math.sin(a) * 3.91, 0.56, Math.cos(a) * 3.91),
      v(1.88 * Math.sin(a + 0.75), 12.48, 1.47 * Math.cos(a + 0.75)),
      6,
      0.216
    )
  }
  k.cyl(statue, green, 0.89, 0.799, 2.08, 0, 15.34)
  k.ball(statue, green, 1.59, 2.17, 1.62, 0, 17.03)
  k.cyl(statue, shaded, 1.96, 1.87, 0.42, 0, 18.43)
  for (let i = -3; i <= 3; i++) {
    const a = 0.481 * i
    k.bar(
      statue,
      green,
      0.346,
      v(1.57 * Math.sin(a), 17.28 + 1.48 * Math.cos(a), 0),
      v(3.83 * Math.sin(a), 17.28 + 3.78 * Math.cos(a), -0.13),
      6,
      0.027
    )
  }
  k.bar(statue, green, 1.28, v(-1.04, 13.12, 0.47), v(-3.69, 17.73, 0.62), 10, 0.864)
  k.bar(statue, green, 0.89, v(-3.69, 17.41, 0.62), v(-4.97, 24.76, 0.31), 10, 0.579)
  k.bar(statue, green, 1.41, v(1.52, 13.52, 0), v(3.4, 10.34, 0.84), 10, 0.974)
  k.box(statue, shaded, 2.12, 5.23, 1.45, 3.32, 12.12, 1.12).rotation.z = -0.328
  const torch = group(statue, -5.02, 24.14, 0.41)
  k.cyl(torch, shaded, 0.53, 0.32, 3.56, 0, 0.57)
  k.cyl(torch, green, 1.66, 0.61, 1.68, 0, 2.25)
  k.cyl(torch, green, 1.89, 1.92, 0.27, 0, 3.11)
  k.ball(torch, gold, 1.08, 1.55, 1.06, 0, 4.43)
  k.cyl(torch, gold, 0.01, 1.02, 2.91, -0.37, 5.94).rotation.z = 0.23
  k.glow(torch, '#ffbb43', 0, 4.66, 1.29, 7.52, 9.63, 0.96)
}

function gate(k: Kit, world: Obj) {
  const root = shore(k, world, 52, -25, 49, 17)
  root.scale.set(0.861, 0.793, 0.861)
  const stone = k.lambert(0xb59068),
    edge = k.mat(0xe6b980, 0.73),
    dark = k.lambert(0x594334)
  const light = k.lit(0xffad51, 1.54)
  // Solid spandrels above the open arch, drawn in a vertical plane.
  const shape = new T.Shape()
  shape.moveTo(-6, 0)
  shape.lineTo(-6, 9)
  shape.bezierCurveTo(-6, 13, -2.81, 15.96, 0, 17.55)
  shape.bezierCurveTo(2.81, 15.96, 6, 13, 6, 9)
  shape.lineTo(6, 0)
  shape.lineTo(17, 0)
  shape.lineTo(17, 21.4)
  shape.lineTo(-17, 21.4)
  shape.lineTo(-17, 0)
  shape.closePath()
  mesh(
    root,
    k.own(new T.ExtrudeGeometry(shape, { depth: 8.5, steps: 1, bevelEnabled: false, curveSegments: 10 })),
    stone,
    0,
    1,
    -4.25
  )
  for (const sign of [-1, 1]) {
    k.tube(root, edge, 0.41, [
      v(sign * 6, 1, 4.32),
      v(sign * 6, 9, 4.32),
      v(sign * 5.45, 13.55, 4.32),
      v(sign * 2.82, 16.66, 4.32),
      v(0, 18.54, 4.32)
    ])
    for (const x of [7.72, 16.61]) {
      const tower = group(root, sign * x, 0, 4.49)
      k.cyl(tower, edge, 1.08, 1.61, 22, 0, 12, 0, 8)
      for (const y of [3.5, 14.25, 18.62, 21.55, 23.28]) k.cyl(tower, dark, 1.51, 1.46, 0.37, 0, y, 0, 8)
      k.cyl(tower, stone, 1.43, 1.43, 2.09, 0, 24.34, 0, 8)
      k.cyl(tower, dark, 0.21, 1.85, 1.42, 0, 26.04, 0, 8)
      k.cyl(tower, light, 0.036, 0.15, 1.84, 0, 27.37)
    }
    for (let i = -1; i <= 1; i++) {
      const x = sign * 12.17 + i * 1.41
      k.box(root, dark, 1.08, 9.87, 0.41, x, 6.7, 4.23)
      k.box(root, light, 0.31, 7.14, 0.4, x, 6.29, 4.49)
    }
    k.box(root, edge, 7.31, 0.64, 2.65, 12.15 * sign, 14.44, 4.16)
  }
  for (let i = -18; i <= 18; i++) {
    k.box(root, edge, 0.69, 1.42, 9, i * 0.921, 22.61)
    k.box(root, dark, 0.47, 0.93, 0.43, i * 0.921, 19.52, 4.27)
  }
  k.box(root, edge, 35.34, 0.61, 9.42, 0, 21)
}

function harbour(k: Kit, world: Obj, west: boolean) {
  const rng = random(west ? 245 : 133)
  const g = shore(k, world, 58, -31, 49, 19)
  const ice = k.lambert(0xf0f4f8),
    red = k.lambert(0x9e422f),
    deep = k.lambert(0x384f64)
  const light = k.lit(0xffcf8c, 1.73)
  if (west) {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 8.4
      k.cyl(g, deep, 0.093, 0.129, 13.81, x + 3.18, 8.03, 4.4)
      const faces = [
        v(x - 4.16, 3.4, 6.86),
        v(x + 3.14, 15.02, 3.76),
        v(x + 4.02, 3.4, 7.86),
        v(x + 2, 4.14, -5.91)
      ]
      const sail = k.own(
        triangles(
          faces.flatMap((p) => p.toArray()),
          undefined,
          [0, 1, 2, 0, 3, 1, 1, 3, 2, 0, 2, 3]
        )
      )
      ice.side = T.DoubleSide
      mesh(g, sail, ice)
    }
    k.box(g, deep, 45, 2.37, 12, 0, 2.45)
    for (let j = -15; j <= 15; j++) k.box(g, light, 1.14, 1.12, 0.2, j * 1.42, 2.47, 6)
  } else {
    // Flat-topped cliffs and the harbour clock tower.
    for (let i = -21; i <= 21; i++) {
      const top = 31 - Math.max(0, Math.abs(i) - 11) * 1.82 + rng() * 1.2
      for (let d = 0; d < 3; d++) {
        const y = top * (1 - 0.205 * d)
        const cliff = k.cyl(
          g,
          k.lambert([0x5e7077, 0x524f55, 0x4f675f][d]),
          2.82,
          9.67,
          y,
          i * 3.69,
          y / 2 - 1,
          -43 + 8 * d + rng() * 6,
          7
        )
        cliff.rotation.z = 0.04 * Math.sin(i * 0.56)
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = 6 * (i - 3)
      k.box(g, i % 2 ? ice : 0xe0ab79, 5.66, 5.16, 8, x, 3.77)
      k.cyl(g, red, 0.11, 4.85, 2.76, x, 7.45, 0, 4).rotation.y = pi / 4
      for (const s of [-1, 0, 1]) k.box(g, light, 1.04, 1.82, 0.12, x + s * 1.47, 4.72, 4)
    }
    const tower = group(g, -12, 0, 3.15)
    k.cyl(tower, red, 3.1, 3.76, 13, 0, 7.4, 0, 8)
    k.cyl(tower, red, 3.45, 3.34, 4.93, 0, 16.42, 0, 8)
    for (const y of [4, 8, 12.4, 14, 18.66]) k.cyl(tower, ice, 3.78, 3.67, 0.36, 0, y, 0, 8)
    k.cyl(tower, deep, 0.41, 4.27, 3.73, 0, 20.63, 0, 8)
    k.cyl(tower, light, 0.052, 0.16, 3.44, 0, 23)
    for (const a of [0, pi / 2, pi, 1.5 * pi]) {
      const face = group(tower, 3.31 * Math.sin(a), 16.34, 3.31 * Math.cos(a))
      face.rotation.y = a
      k.ball(face, light, 1.78, 1.78, 0.19)
      for (const j of [-0.26, 1.4])
        k.bar(face, deep, 0.104, v(0, 0, 0.19), v(1.33 * Math.sin(j), 1.37 * Math.cos(j), 0.2))
    }
  }
}

export function localLandmark(k: Kit, world: Obj, city: string) {
  if (city === '莫斯科' || city === '墨西哥城') {
    const root = group(world, city === '莫斯科' ? 20.8 : 13.37, 0, -69.37)
    root.scale.setScalar(0.76)
    palace(k, root, city === '莫斯科')
  }
  if (city === '洛杉矶') observatory(k, world)
  if (city === '纽约') liberty(k, world)
  if (city === '孟买') gate(k, world)
  if (city === '温哥华' || city === '开普敦') harbour(k, world, city === '温哥华')
}

function palace(k: Kit, g: Obj, moscow: boolean) {
  const ivory = k.lambert(0xefdbb8),
    lit = k.lit(0xffbf64, 1.92),
    slate = k.lambert(0x303d49)
  const brick = k.lambert(0x953e2c)
  const gold = k.mat(0xffad27, 0.39, 0.36)
  const shade = k.lambert(0x4a3544)
  const snow = k.mat(0xeaf5ff, 0.52, 0.025)
  if (moscow) {
    k.box(g, brick, 33, 9, 18, 0, 4.42)
    for (const y of [1.66, 5.11, 8.6]) k.box(g, ivory, 33.56, 0.54, 18.24, 0, y)
    for (let i = -5; i <= 5; i++) {
      k.box(g, slate, 1.92, 3.5, 0.3, i * 2.84, 2.01, 9)
      k.ball(g, slate, 0.96, 1.71, 0.25, i * 2.84, 3.72, 9)
      k.box(g, lit, 1.24, 1.99, 0.44, i * 2.84, 6.88, 9)
    }
    const tones = [0x24765f, 0xb73b2b, 0x4267b7, 0xb23653, 0x227f9b]
    const tower = (x: number, z: number, y: number, r: number, i: number) => {
      const a = group(g, x, 7.55, z)
      const mat = k.mat(tones[i % tones.length], 0.49, 0.18)
      k.cyl(a, brick, r * 0.83, r * 0.92, y, 0, y * 0.5, 0, 8)
      for (const h of [0, 0.18, 0.77, 0.94]) k.cyl(a, snow, r * 0.99, r * 0.95, 0.355, 0, h * y + 0.25, 0, 8)
      for (let j = 0; j < 8; j++) {
        const t = (j * pi) / 4,
          u = group(a, Math.sin(t) * 0.806 * r, y * 0.66, Math.cos(t) * 0.806 * r)
        u.rotation.y = t
        k.box(u, ivory, r * 0.41, y * 0.37, 0.352)
        k.box(u, lit, 0.49, y * 0.245, 0.38)
      }
      // Bulbous domes with winding glazed ribs.
      const rows = [
        [0, 0.71],
        [0.31, 1],
        [0.68, 0.99],
        [1.03, 0.824],
        [1.34, 0.45],
        [1.76, 0.12],
        [1.91, 0.038]
      ]
      for (let j = 0; j < rows.length - 1; j++) {
        const [b, m] = rows[j],
          [e, n] = rows[j + 1]
        k.cyl(a, mat, r * n, r * m, (e - b) * r, 0, y + ((b + e) * r) / 2, 0, 20)
      }
      for (let j = 0; j < 10; j++)
        k.tube(
          a,
          i % 2 === 0 ? ivory : gold,
          r * 0.081,
          rows.map(([h, d]) => {
            const t = (j * pi) / 5 + h * 0.935
            return v(r * d * Math.sin(t), y + h * r, r * d * Math.cos(t))
          }),
          5,
          11
        )
      k.cyl(a, gold, 0.093, 0.137, 3.22, 0, y + 1.91 * r + 1.28)
      k.ball(a, lit, 0.43, 0.48, 0.43, 0, y + 1.91 * r + 0.41)
      k.box(a, gold, 1.55, 0.186, 0.172, 0, y + 1.91 * r + 2.17)
    }
    tower(-11, 4, 9, 3.97, 0)
    tower(11, 4, 10.8, 4.04, 1)
    tower(0, -4, 19.3, 4.96, 3)
    tower(-4.55, 8, 12.5, 3.63, 2)
    tower(4.17, 8, 9.7, 3.46, 4)
  } else {
    k.box(g, ivory, 49, 11, 13, 0, 5.5, 0)
    k.box(g, ivory, 28, 19.43, 14, 0, 9.715, 1.6)
    k.cyl(g, ivory, 10.65, 10.92, 5.54, 0, 20.96, -0.61, 36)
    k.ball(g, gold, 10.69, 10.77, 10.69, 0, 23.13, -0.61, 30)
    for (let i = 0; i < 32; i++) {
      const h = (i * tau) / 32
      const x = Math.sin(h),
        z = Math.cos(h)
      k.tube(
        g,
        i % 4 ? 0xbd5731 : lit,
        0.219,
        Array.from({ length: 13 }, (_, n) => {
          const t = (n * pi) / 24
          return v(x * Math.cos(t) * 10.82, 23.1 + 10.78 * Math.sin(t), z * Math.cos(t) * 10.82 - 0.61)
        }),
        5,
        13
      )
      k.box(g, shade, 1.19, 2.1, 0.26, 10.68 * x, 21.62, 10.68 * z - 0.61).rotation.y = h
    }
    k.cyl(g, ivory, 1.73, 1.97, 3.22, 0, 34.47, -0.61)
    k.ball(g, lit, 1.65, 1.88, 1.65, 0, 36.04, -0.61)
    k.box(g, shade, 13.7, 9.13, 0.57, 0, 4.54, 8.85)
    k.ball(g, slate, 6.8, 6.8, 0.51, 0, 9.08, 8.85)
    for (let i = -3; i <= 3; i++) k.box(g, lit, 0.27, 13.3, 0.39, 1.68 * i, 6.65, 9.49)
    for (let j = 0; j < 3; j++) k.ring(g, j === 1 ? lit : ivory, 7.1 + j * 0.96, 0.47, 0, 9, 9.66, 32, pi)
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 6; i++)
        k.cyl(g, ivory, 0.66, 0.78, i < 3 ? 15.4 : 11.82, sign * (8.05 + i * 2.84), i < 3 ? 7.7 : 5.91, 9.8)
      k.box(g, ivory, 8.58, 17.41, 11, sign * 18.4, 8.705)
      k.ball(g, gold, 4.26, 5.11, 4.28, sign * 18.4, 17.44, 0)
      k.box(g, lit, 8.96, 0.35, 13.55, sign * 18.4, 17.31, 0)
    }
  }
}

function observatory(k: Kit, world: Obj) {
  const root = group(world, 56, 0, -27)
  root.rotation.y = -0.786
  root.scale.setScalar(0.795)
  const white = k.lambert(0xf5d4ae),
    slate = k.mat(0x373d4b, 0.56, 0.35),
    light = k.lit(0xffbd67, 2.33)
  const rnd = random(7969)
  const shrubs = new Fixtures(k, root)
  shrubs.mount(root)
  const brush = [0x51432c, 0x636136, 0x343c27, 0x927051, 0x6c613c, 0x3d4a2d]
  k.ball(root, k.lambert(0x685236), 41, 19, 31, 0, -3, 0, 26)
  for (let i = 0; i < 486; i++) {
    const a = rnd() * tau,
      r = Math.sqrt(0.136 + 0.819 * rnd())
    const x = Math.sin(a) * r * 41,
      z = Math.cos(a) * r * 31
    if (Math.abs(x) < 10 && z > 5) continue
    const y = 19 * Math.sqrt(1 - r * r) - 3
    const b = 0.781 + 3.7 * rnd()
    shrubs.put(
      'bud',
      brush[Math.floor(rnd() * brush.length)],
      b * 1.61,
      b,
      2 * b,
      x,
      y,
      z,
      0.21 * rnd(),
      6 * rnd()
    )
  }
  for (let i = 0; i < 33; i++) {
    const u = i / 33,
      y = 0.19 + u * 13.75,
      z = 30.51 - 16.83 * u * u
    shrubs.put('panel', i % 2 ? 0xae845a : 0x966b46, 11.82 - 0.4 * u, 0.437, 4.996, 0, y, z)
    for (const a of [-1, 1]) {
      shrubs.put('panel', 0x76543d, 1.22, 0.61, 4.996, 5.662 * a, y + 0.223, z)
      if (i % 4 === 0) {
        shrubs.put('stem', 0x443329, 0.119, 1.135, 0.119, 5.631 * a, y + 1.03, z)
        k.ball(root, light, 0.239, 0.314, 0.237, 5.631 * a, y + 1.713, z, 6)
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = 7.383 + i * 2.136
    const z = 26.392 - i * 3.963
    const w = 46.17 - i * 5.72
    for (const s of [-1, 1]) {
      shrubs.put('panel', 0xb38560, w * 0.351, 1.082, 2.646, s * w * 0.302, y, z)
      for (let j = 0; j < 20; j++) {
        const x = s * (7.183 + j * 0.614)
        shrubs.put('bud', j % 2 ? 0x4f5533 : 0x676638, 1.343, 1.337, 2.184, x, y + 0.66, z - 1.126)
      }
    }
  }
  shrubs.finish()
  k.box(root, white, 32.738, 0.651, 9.217, 0, 13.296, 7.166)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = s * (7.138 + j * 1.718)
      k.box(root, white, 0.566, 3.219, 0.68, x, 14.688, 9.528)
      k.box(root, slate, 0.431, 2.86, 0.574, x, 14.533, 9.626)
    }
    k.box(root, white, 9.248, 0.421, 3.81, s * 11.335, 16.396, 8.283)
  }
  k.box(root, white, 45, 4.33, 13, 0, 14.69)
  for (let i = -13; i <= 13; i++) k.box(root, light, 0.77, 2.91, 0.18, i * 1.58, 15.18, 6.53)
  for (const i of [-1, 0, 1]) {
    const a = group(root, i * 18.26, 16.61, 0)
    const r = i === 0 ? 8.14 : 4.94
    k.cyl(a, white, r, r, r * 0.69, 0, r * 0.32, 0, 28)
    k.ball(a, slate, r, r, r, 0, 0.61 * r, 0, 30)
    for (const side of [-1, 1]) {
      const beam = (t: number) =>
        v(0.117 * r * side, 0.61 * r + Math.sin(t) * r * 1.013, Math.cos(t) * r * 1.013)
      for (let j = 0; j < 12; j++)
        k.beam(a, white, 0.137, 0.141, beam((pi * j) / 12), beam((pi * (j + 1)) / 12))
    }
    k.cyl(a, light, r + 0.141, r + 0.133, 0.071, 0, 0.739 * r, 0, 32)
    k.cyl(a, slate, r + 0.176, r + 0.183, 0.158, 0, 0.833 * r, 0, 32)
    k.cyl(a, white, r + 0.26, r + 0.26, 0.51, 0, 0.66 * r, 0, 28)
    for (let j = -6; j <= 6; j++) {
      const t = (j * pi) / 14
      k.box(a, slate, 0.175, r * 0.56, 0.18, Math.sin(t) * r, 0.312 * r, Math.cos(t) * r).rotation.y = t
    }
  }
  k.box(root, white, 13.37, 9.33, 6.44, 0, 18.49, 5.56)
  k.box(root, slate, 8.6, 7.83, 0.66, 0, 17.44, 8.64)
  for (let i = -2; i <= 2; i++) k.box(root, light, 0.61, 6.8, 0.678, 1.82 * i, 17.39, 8.72)
  const leaf = k.lambert(0x385036)
  leaf.side = T.DoubleSide
  for (const [x, h] of [
    [-24, 15],
    [-20, 11],
    [26, 19],
    [32, 12]
  ]) {
    const palm = group(root, x, 9, 14)
    k.cyl(palm, k.lambert(0x51392a), 0.26, 0.54, h, 0, h * 0.5, 0, 8)
    for (let i = 0; i < 13; i++) {
      const f = group(palm, 0, h, 0)
      f.rotation.y = i * 2.4
      f.rotation.x = -0.11 * (i % 5)
      const blade = triangles(
        [0, 0, 0, -0.96, 1.26, 3.26, 0.96, 1.26, 3.26, 0, -0.81, 6.21],
        undefined,
        [0, 1, 2, 1, 2, 3]
      )
      mesh(f, k.own(blade), leaf)
    }
  }
}
