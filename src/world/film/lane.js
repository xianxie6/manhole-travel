import * as T from 'three'
import { group, mesh, v, random, pi, tau, drawTex, triangles } from '../kit'
const { cos, sin, abs, pow, max } = Math

// A short extra section of the lane visible behind the hatch. Positions stay in
// the scene, including during free camera motion and the planar capture.
export function lane(k, root, district, people, stage) {
  const rng = random(57108)
  const walls = group(root)
  const oak = k.mat(0x4b271b, 0.56, 0.13),
    coal = k.mat(0x261919, 0.47, 0.36)
  const plaster = k.mat(0xb7ac8e, 0.79),
    gold = k.lit(0xffbd61, 3.17),
    warm = k.lit(0xff7e27, 2.44)
  const roof = k.mat(0x1e2633, 0.44, 0.31),
    stone = k.mat(0x968f87, 0.79, 0.014, stage.sources.bluestone)
  district.tint.color.set(0x817776)
  district.tint.map = stage.sources.bluestone
  district.tint.needsUpdate = true
  district.windows[1].emissiveIntensity = 1.88
  district.windows[3].emissiveIntensity = 2.47
  const amber = k.own(
    new T.MeshStandardMaterial({
      emissive: 0xff4614,
      emissiveIntensity: 1.55,
      color: 0xb21608,
      roughness: 0.63
    })
  )
  function lantern(x, y, z, s) {
    const lamp = group(walls, x, y, z)
    lamp.scale.setScalar(s)
    k.bar(lamp, oak, 0.025, v(0, 0.57, 0), v(-0.63, 0.74, 0))
    k.bar(lamp, coal, 0.008, v(0, 0.65, 0), v(0, 0.206, 0))
    k.cyl(lamp, amber, 0.183, 0.185, 0.203, 0, 0, 0, 20)
    k.ball(lamp, amber, 0.205, 0.279, 0.208, 0, 0, 0, 24)
    for (let j = -1; j <= 1; j += 2) {
      k.cyl(lamp, coal, 0.126, 0.124, 0.045, 0, 0.234 * j, 0, 22)
      k.cyl(lamp, gold, 0.142, 0.139, 0.014, 0, 0.213 * j, 0, 22)
    }
    k.cyl(lamp, warm, 0.023, 0.054, 0.147, 0, -0.328, 0, 18)
    for (let i = 0; i < 10; i++)
      k.ring(
        lamp,
        0xb7250d,
        0.206 - 0.035 * (i / 9 - 0.5) ** 2,
        0.003,
        0,
        i * 0.032 - 0.136,
        0,
        24
      ).rotation.x = pi * 0.5
    k.glow(lamp, '#ff5320', 0.043, 0, 0.128, 0.871, 0.931, 0.76)
    k.glow(lamp, '#ffb347', 0.071, -0.18, 0.149, 0.414, 0.517, 0.54)
  }
  for (let i = 0; i < 4; i++) {
    const x = -2.42 - 0.087 * i,
      z = -3.773 - i * 3.14
    k.box(walls, plaster, 0.834, 4.21, 3.18, x - 0.44, 2.09, z)
    k.box(walls, stone, 0.306, 0.494, 3.172, x, 0.239, z)
    k.box(walls, oak, 0.29, 0.21, 3.17, x, 2.313, z)
    const window = k.plane(walls, district.windows[[1, 3, 4, 0][i]], 2.833, 1.948, x + 0.054, 1.254, z)
    window.rotation.y = pi * 0.5
    for (const j of [-1, 0, 1]) k.box(walls, oak, 0.176, 2.59, 0.144, x + 0.104, 1.237, z + j * 1.486)
    for (let j = 0; j < 6; j++) {
      k.box(walls, coal, 0.094, 0.062, 3.067, x + 0.105, [0.324, 0.52, 1.85, 2.21, 2.26, 2.44][j], z)
    }
    k.box(walls, roof, 1.073, 0.082, 3.21, x + 0.382, 2.629, z).rotation.z = -0.33
    for (let j = 0; j < 16; j++)
      k.bar(walls, roof, 0.054, v(x, 2.85, z - 1.57 + j * 0.201), v(x + 0.943, 2.532, z - 1.57 + j * 0.201))
    k.box(walls, oak, 0.104, 0.112, 3.2, x + 0.82, 2.398, z)
    lantern(x + 0.779, 1.871, z - 0.386, i === 0 ? 1.13 : 1.14)
    for (let j = 0; j < 3; j++) {
      k.ball(walls, gold, 0.038, 0.079, 0.04, x + 0.196, 1.433, z + j * 0.88 - 0.91, 12)
      k.glow(walls, '#ff9d52', x + 0.208, 1.475, z + j * 0.88 - 0.913, 0.659, 0.69, 0.72)
    }
  }
  const leaves = [0x315131, 0x263d33, 0x557444, 0x153a23].map((h) => k.lambert(h))
  const petals = [0x9897d1, 0xc68eb1, 0xeee4ee, 0x697aa2].map((h) => k.mat(h))
  for (const [x, z] of [
    [-1.72, -2.92],
    [-1.565, -4.92],
    [-1.39, -9.49]
  ]) {
    k.box(walls, stone, 0.72, 0.52, 1.12, x, 0.235, z)
    for (let j = 0; j < 7; j++) {
      const y = 0.77 + rng() * 0.36,
        px = x + rng() * 0.642 - 0.321,
        pz = z + 0.476 - rng() * 0.954
      k.bar(walls, leaves[0], 0.011, v(x, 0.382, z), v(px, y, pz))
      for (let h = 0; h < 28; h++) {
        const a = rng() * tau,
          b = rng() * pi
        k.ball(
          walls,
          petals[j % 4],
          0.038,
          0.038,
          0.043,
          px + 0.11 * cos(a) * sin(b),
          y + 0.114 * cos(b),
          pz + 0.114 * sin(a) * sin(b),
          6
        )
      }
      for (let h = 0; h < 10; h++) {
        const a = rng() * tau
        k.ball(
          walls,
          leaves[h % 4],
          0.089,
          0.032,
          0.173,
          px + sin(a) * 0.145,
          y - 0.25 + rng() * 0.136,
          pz + cos(a) * 0.139,
          7
        ).rotation.set(rng() - 0.24, a, 0)
      }
    }
  }
  // Distant warm windows just beyond the bridge give a fine edge to the pool.
  for (let i = 0; i < 44; i++) {
    const x = 2.64 + 0.489 * i,
      y = 0.64 + rng() * 0.49
    k.ball(walls, i % 3 ? gold : warm, 0.04, 0.068, 0.051, x, y, -26, 8)
    if (i % 3 === 0) k.glow(walls, '#ffa037', x, y, -25.9, 0.74, 0.74, 0.91)
  }
  k.batch(walls)
  // Narrow willow leaves curve out from tapered twigs. No camera-aligned foliage.
  const branches = group(root),
    pos = [],
    n = [],
    rgb = []
  const colors = [0x31563f, 0x153b25, 0x273e1d, 0x23483a, 0x548045].map((h) => new T.Color(h))
  for (let j = 0; j < 98; j++) {
    const x = 1.63 - rng() * 1.97,
      z = -4.3 - rng() * 2.28,
      y = 1.34 + 0.042 * j + 0.67 * rng()
    const pts = Array.from({ length: 9 }, (_, l) =>
      v(x + 0.077 * sin(j + l * 0.56) + l * 0.029, y + l * 0.227, z + 0.091 * cos(l * 0.496 + j))
    )
    k.tube(branches, leaves[1], 0.0049, pts, 3, 9)
    for (let h = 0; h < 27; h++) {
      const s = rng() * 7.99,
        a = rng() * tau,
        f = 0.072 + rng() * 0.156
      const base = pts[s | 0].clone().lerp(pts[(s | 0) + 1], s % 1)
      const top = base.clone().add(v(0.134 * cos(a), -f, 0.126 * sin(a)))
      const side = v(-0.021 * sin(a), 0.018 * cos(j), 0.018 * cos(a))
      const mid = base.clone().lerp(top, 0.49)
      mid.y += 0.013
      const u = mid.clone().add(side),
        b = mid.clone().sub(side)
      const normal = top.clone().sub(base).cross(side).normalize()
      const col = colors[h % 5]
      for (const pp of [base, u, top, top, b, base]) {
        pos.push(pp.x, pp.y, pp.z)
        n.push(normal.x, normal.y, normal.z)
        rgb.push(col.r, col.g, col.b)
      }
    }
  }
  const leavesGeo = k.own(triangles(pos, undefined, undefined, n))
  leavesGeo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  mesh(branches, leavesGeo, k.own(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })))
  k.batch(branches, false)
  // Keep a pair of walkers near frame centre. Use the rigged pedestrians from the city.
  return (t) => {
    branches.rotation.z = 0.012 * sin(t * 0.84)
    for (let i = 0; i < people.people.length; i++) {
      const p = people.people[i]
      if (i === 6 || i === 7) continue
      if (i !== 0 && i !== 2 && i !== 3) {
        p.root.visible = false
        continue
      }
      const f = i === 0 ? 0.22 : i === 2 ? 5.3 : 10.23
      const phase = (t * 0.59 + f) % 15
      const x = i === 0 ? -0.334 : i === 2 ? 0.427 : -0.802
      const z = -6.26 - phase
      const target = root.localToWorld(v(x + 0.26 * sin(phase * 0.25 + i * 0.3), 0, z))
      p.root.position.copy(target)
      p.root.rotation.y = root.rotation.y + 0.068 * sin(t * 2)
      p.root.visible = phase < 14.91
      p.root.scale.setScalar(0.85 * (0.96 + 0.04 * cos(i)))
      for (let j = 0; j < 2; j++) p.legs[j].rotation.x = 0.257 * sin(t * 4.07 + i * 0.46) * (j === 0 ? 1 : -1)
    }
  }
}
