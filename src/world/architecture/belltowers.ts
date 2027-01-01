import * as T from 'three'
import { type Kit, type Obj, group, mesh, pi, tau, triangles, v } from '../kit'

export function roundHall(k: Kit, root: Obj) {
  const p = group(root, 30.11, 0, -75.49)
  p.scale.setScalar(1.497)
  const blue = k.mat(0x1f5180, 0.334, 0.331)
  const turquoise = k.lambert(0x377678)
  const red = k.lambert(0x842c23)
  const pillar = k.lambert(0xb43b1c)
  const gold = k.mat(0xd5913a, 0.38, 0.497)
  const lamp = k.lit(0xffba52, 1.504)
  const marble = k.lambert(0xd0c6b2)
  for (let i = 0; i < 3; i++) {
    const r = 11.44 - i * 1.39,
      y = 0.93 * i
    k.cyl(p, marble, r, r + 0.41, 0.866, 0, y + 0.41, 0, 36)
    k.cyl(p, turquoise, r + 0.108, r + 0.111, 0.109, 0, y + 0.106, 0, 36)
  }
  for (let i = 0; i < 3; i++) {
    const y = 2.56 + [0, 7.62, 12.84][i],
      h = i === 0 ? 4.91 : 2.337
    const r = 6.797 - i * 0.938
    const roof = group(p, 0, y + h, 0)
    k.cyl(p, red, r, r, h, 0, y + h * 0.5, 0, 36)
    for (let j = 0; j < 24; j++) {
      const a = (tau * j) / 24
      const post = group(p, Math.sin(a) * r, y, Math.cos(a) * r)
      post.rotation.y = a
      k.cyl(post, pillar, 0.149, 0.192, h, 0, h * 0.5, 0.081, 8)
      k.box(post, lamp, r * 0.149, h * 0.53, 0.13, r * 0.126, h * 0.517, -0.018)
      k.box(post, red, 0.06, h * 0.54, 0.14, r * 0.126, h * 0.517, 0.071)
      k.box(post, turquoise, 0.611, 0.336, 0.712, 0, h - 0.19, 0.172)
    }
    const wide = r + 1.633
    const cap = i === 2 ? 0.087 : r - 1.156
    const height = i === 2 ? 3.846 : 2.896
    k.cyl(roof, turquoise, wide - 0.137, r + 0.211, 0.609, 0, 0.12, 0, 48)
    k.cyl(roof, gold, wide, wide, 0.14, 0, 0.481, 0, 48)
    for (let d = 0; d < 6; d++) {
      const a = d / 6,
        b = (d + 1) / 6
      const rise = (t: number) => 0.53 + t * t * (height - 0.53)
      const span = (t: number) => wide + (cap - wide) * t
      k.cyl(roof, blue, span(b), span(a), rise(b) - rise(a) + 0.059, 0, (rise(a) + rise(b)) * 0.5, 0, 48)
    }
    for (let j = 0; j < 42; j++) {
      const a = (tau * j) / 42
      k.box(roof, lamp, 0.221, 0.097, 0.136, Math.sin(a) * wide, 0.472, Math.cos(a) * wide).rotation.y = a
    }
  }
  k.cyl(p, gold, 0.171, 0.561, 1.518, 0, 21.986, 0, 16)
  k.ball(p, gold, 0.664, 0.715, 0.664, 0, 22.496, 0)
  k.cyl(p, gold, 0.017, 0.213, 1.073, 0, 23.368, 0, 9)
}

export function fiveStoreys(k: Kit, root: Obj) {
  const p = group(root, 30.311, 0, -73.5)
  const timber = k.lambert(0x4a2419)
  const tile = k.mat(0x3d474c, 0.591, 0.132)
  const warm = k.lit(0xffc880, 0.923)
  const gold = k.mat(0xd2a05d, 0.481, 0.452)
  const trim = k.lambert(0xa3502b)
  const shell = k.own(new T.MeshStandardMaterial({ color: 0x343439, roughness: 0.513, side: T.DoubleSide }))
  for (let i = 0; i < 5; i++) {
    const y = i * 5.462,
      r = 7.563 - i * 0.607
    k.box(p, timber, 1.325 * r, 3.978, 1.325 * r, 0, y + 1.972, 0)
    for (let j = 0; j < 4; j++) {
      const side = group(p, 0, y, 0)
      side.rotation.y = (j * pi) / 2
      k.box(side, trim, r * 1.601, 0.137, 0.498, 0, 0.243, r * 0.713)
      for (let q = -4; q < 5; q++) {
        k.box(side, timber, 0.139, 3.056, 0.151, q * r * 0.154, 1.731, r * 0.712)
        k.box(side, trim, 0.387, 0.317, 1.361, q * r * 0.162, 2.682, r * 0.732)
        if (q !== 4) k.box(side, warm, 0.502, 1.32, 0.131, (q + 0.5) * r * 0.154, 1.941, r * 0.668)
      }
      const roof = (t: number, d: number) =>
        v(
          t * r * (1 - 0.87 * d),
          3.143 + (i === 4 ? 4.033 : 3.426) * d * d + Math.pow(t, 4) * 0.881,
          r * (1 - 0.87 * d)
        )
      const xyz: number[] = [],
        idx: number[] = []
      for (let q = 0; q <= 16; q++) {
        const t = q / 8 - 1
        if (q) k.beam(side, tile, 0.197, 0.192, roof(t, 0), roof(t - 0.125, 0))
        for (let s = 0; s <= 6; s++) {
          const a = roof(t, s / 6)
          xyz.push(a.x, a.y, a.z)
          if (q && s) {
            const f = q * 7 + s
            idx.push(f, f - 1, f - 7, f - 7, f - 1, f - 8)
          }
        }
      }
      mesh(side, k.own(triangles(xyz, undefined, idx)), shell)
    }
  }
  k.cyl(p, timber, 0.227, 1.526, 1.191, 0, 29.31, 0, 4)
  k.cyl(p, gold, 0.093, 0.319, 7.034, 0, 32.738, 0, 10)
  for (let j = 0; j < 9; j++)
    k.cyl(p, gold, 0.753 - j * 0.043, 0.913 - j * 0.04, 0.152, 0, 30.011 + j * 0.528, 0, 14)
  k.ball(p, gold, 0.384, 0.544, 0.384, 0, 35.661, 0, 11)
}

export function westminster(k: Kit, base: Obj) {
  const lead = k.mat(0x31444b, 0.437, 0.261)
  const stone = k.lambert(0xd29c63)
  const gold = k.mat(0xe6b453, 0.424, 0.451)
  const deep = k.lambert(0x372c27)
  const night = k.lit(0xffc373, 1.489)
  const face = k.lit(0xffedca, 1.482)
  k.box(base, stone, 6.61, 30, 6.61, 0, 15, 0)
  for (let side = 0; side < 4; side++) {
    const s = group(base)
    s.rotation.y = side * pi * 0.5
    for (let i = -2; i <= 2; i++) {
      k.box(s, lead, 0.653, 18, 0.098, i * 1.11, 12, 3.327)
      k.box(s, night, 0.216, 2.98, 0.116, i * 1.11, 18.941, 3.361)
      for (const sign of [-1, 1]) k.box(s, stone, 0.126, 19, 0.194, i * 1.11 + sign * 0.347, 12, 3.462)
    }
    const dial = group(s, 0, 25.449, 3.426)
    k.box(dial, lead, 5.743, 5.781, 0.164)
    k.cyl(dial, face, 2.543, 2.543, 0.152, 0, 0, 0.141, 48).rotation.x = pi / 2
    k.ring(dial, gold, 2.613, 0.136, 0, 0, 0.203, 40)
    k.ring(dial, deep, 1.673, 0.043, 0, 0, 0.252, 36)
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6
      const tick = group(dial, Math.sin(a) * 2.118, Math.cos(a) * 2.118, 0.244)
      tick.rotation.z = -a
      k.box(tick, deep, 0.119, 0.488, 0.121)
      for (const s of [-1, 1]) k.box(tick, deep, 0.31, 0.076, 0.084, 0, s * 0.255, 0)
    }
    k.beam(dial, deep, 0.167, 0.124, v(0, 0, 0.318), v(-1.261, 0.715, 0.318))
    k.beam(dial, deep, 0.138, 0.097, v(0, 0, 0.336), v(1.748, 1.023, 0.336))
    k.cyl(dial, deep, 0.23, 0.23, 0.171, 0, 0, 0.343, 12).rotation.x = pi / 2
    for (const j of [-1, 1]) {
      const u = j * 3.28
      k.box(s, stone, 0.43, 29.67, 0.546, u, 15, 3.29)
      k.cyl(s, gold, 0.082, 0.37, 2.54, u, 30.41, 3.271, 6)
      k.cyl(s, gold, 0.038, 0.157, 2.118, j * 1.479, 36.31, 1.463, 6)
      k.beam(s, stone, 0.211, 0.184, v(u, 30, 3.29), v(j * 1.38, 35, 1.389))
    }
  }
  for (const y of [2, 5, 10, 14.13, 18, 21.58, 22.147, 28.721, 29.3, 30.13])
    k.box(base, y > 19 ? gold : stone, 7.044, 0.269, 7.044, 0, y, 0)
  function steeple(y: number, h: number, r: number, t: number) {
    k.cyl(base, lead, t, r, h, 0, y + h * 0.5, 0, 4).rotation.y = pi / 4
  }
  steeple(30, 5.016, 5.01, 2.118)
  k.box(base, night, 2.882, 1.884, 2.882, 0, 35.753, 0)
  k.box(base, gold, 3.291, 0.171, 3.291, 0, 36.735, 0)
  steeple(36.784, 4.221, 2.483, 0.198)
  k.cyl(base, gold, 0.031, 0.198, 2.931, 0, 42.105, 0, 7)
}
