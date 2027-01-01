import * as T from 'three'
import { Kit, mesh, group, drawTex, v, random, tau, pi } from '../kit'
import { Stock } from '../../atlas/flight/construction'
import type { City } from '../../game/network'

const iron = 0x6e6a66,
  steel = 0x777e85,
  band = 0xa09681,
  dark = 0x383536,
  amber = 0xffb350,
  safety = 0xe29328
const front = -6.43
const poles = [
  { x: -2.256, y: 1.611, r: 3.15, s: -1, signY: 3.79 },
  { x: 4.684, y: 1.241, r: 2.477, s: 1, signY: 3.169 }
]

export function enamel(k: Kit, label: string, right: boolean, across = '') {
  const rnd = random(10149)
  const texture = k.own(
    drawTex(1024, 316, (g, w, h) => {
      const enamel = g.createLinearGradient(0, 0, w, h)
      enamel.addColorStop(0, '#225156')
      enamel.addColorStop(0.4, '#143e41')
      enamel.addColorStop(0.81, '#123337')
      enamel.addColorStop(1, '#215051')
      g.fillStyle = enamel
      g.fillRect(0, 0, w, h)
      g.lineWidth = 5
      g.strokeStyle = '#c6be9d'
      g.strokeRect(14, 14, w - 28, h - 28)
      for (let i = 0; i < 6314; i++) {
        const x = rnd() * w,
          y = rnd() * h,
          old = Math.min(x, y, w - x, h - y) < 29
        g.fillStyle = rnd() < 0.6 ? '#150d0744' : '#e4be8e23'
        g.fillRect(x, y, rnd() * (old ? 14 : 4), rnd() * (old ? 13 : 4))
      }
      g.fillStyle = '#fff3d4'
      g.font = '800 194px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const word = [...label].length === 2 ? [...label].join(' ') : label
      const x = right ? 392 : 632
      if (across) {
        g.fillStyle = '#ffd28b'
        g.font = '600 64px "PingFang SC","Microsoft YaHei",sans-serif'
        g.fillText(across, x, 67, 602)
        g.fillStyle = '#fff3d4'
        g.font = '800 144px "PingFang SC","Microsoft YaHei",sans-serif'
      }
      g.fillText(word, x, across ? 201 : 163, 626)
      g.save()
      g.translate(right ? 859 : 165, 164)
      g.scale(right ? 1 : -1, 1)
      g.beginPath()
      g.moveTo(-61, -87)
      g.lineTo(83, -87)
      g.lineTo(83, 56)
      g.lineTo(42, 56)
      g.lineTo(42, -16)
      g.lineTo(-56, 81)
      g.lineTo(-86, 49)
      g.lineTo(12, -45)
      g.lineTo(-61, -45)
      g.fill()
      g.restore()
      for (let i = 0; i < 75; i++) {
        g.strokeStyle = i % 3 ? '#ffecce17' : '#0b0b0b36'
        g.lineWidth = rnd() * 2
        const x = rnd() * w,
          y = rnd() * h
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + rnd() * 23, y + rnd() * 15)
        g.stroke()
      }
    })
  )
  return texture
}

export function signboards(k: Kit, scene: T.Scene, b: Stock, choices: [City, City]) {
  return poles.map(({ x, s, signY }, i) => {
    const width = s < 0 ? 2.36 : 2.13,
      height = width * 0.314
    const texture = enamel(k, choices[i].name, s > 0)
    const surface = k.own(new T.MeshBasicMaterial({ map: texture, color: 0xfff5e8 }))
    const p = group(scene, x, signY, front + 0.694)
    const board = k.plane(p, surface, width, height)
    b.box(0x998773, width + 0.091, height + 0.084, 0.073, v(x, signY, p.position.z - 0.05))
    for (const u of [-1, 1]) {
      const q = x + u * width * 0.391
      b.bar(iron, 0.027, v(q, signY + height * 0.4, p.position.z), v(q, 6.43, p.position.z))
      b.bar(
        band,
        0.046,
        v(q, signY + height * 0.46, p.position.z),
        v(q, signY + height * 0.63, p.position.z),
        10
      )
      for (const t of [-1, 1]) {
        const g = v(x + u * (width * 0.5 - 0.07), signY + t * (height * 0.5 - 0.063), p.position.z)
        b.bar(band, 0.026, g, g.clone().add(v(0, 0, 0.028)), 7)
      }
    }
    return {
      board,
      city: choices[i],
      width,
      height,
      set(city: City) {
        if (city === this.city) return
        this.city = city
        surface.map?.dispose()
        surface.map = enamel(k, city.name, s > 0)
        surface.needsUpdate = true
      },
      highlight(on: boolean) {
        surface.color.setScalar(on ? 1.52 : 0.982)
      }
    }
  })
}

function flange(b: Stock, c: T.Vector3, n: T.Vector3, r: number, detail = false, base = iron) {
  const p = (f: number) => c.clone().addScaledVector(n, f * r)
  if (!detail) {
    b.bar(base, r * 1.14, p(-0.145), p(0.145), 20)
    b.bar(band, r * 1.193, p(-0.081), p(0.081), 20)
    b.bar(dark, r * 1.201, p(-0.024), p(0.024), 20)
    return
  }
  // Forged lip, rubber joint and a washer under every nut.
  b.bar(dark, 1.191 * r, p(-0.034), p(0.034), 24)
  for (const side of [-1, 1]) {
    b.collar(
      base,
      c,
      n.clone().multiplyScalar(side),
      r,
      [
        [0.974, 0.024],
        [1.166, 0.024],
        [1.231, 0.041],
        [1.231, 0.116],
        [1.206, 0.144],
        [1.06, 0.144],
        [1.017, 0.191],
        [0.978, 0.201],
        [0.974, 0.024]
      ],
      24
    )
    b.bar(band, r * 1.235, p(side * 0.091), p(side * 0.113), 24)
  }
  const u = v(0, 0, 1).cross(n).normalize(),
    w = u.clone().cross(n)
  if (!u.lengthSq()) {
    u.set(1, 0, 0)
    w.set(0, 1, 0)
  }
  for (let i = 0; i < 12; i++) {
    const a = (tau * (i + 0.5)) / 12
    const o = v()
      .addScaledVector(u, 1.132 * r * Math.sin(a))
      .addScaledVector(w, 1.132 * r * Math.cos(a))
    b.bar(0x5b5552, 0.084 * r, p(-0.162).add(o), p(0.162).add(o), 8)
    b.bar(0xb6a081, 0.064 * r, p(-0.221).add(o), p(0.221).add(o), 6)
  }
}

function lamp(b: Stock, p: T.Vector3, scale = 1, cool = false) {
  const q = (x: number, y: number, z = 0) => p.clone().add(v(x * scale, y * scale, z * scale))
  const warm = cool ? 0xaed4ff : amber
  b.bar(warm, 0.074 * scale, q(0, -0.144), q(0, 0.144), 12)
  for (const s of [-1, 1]) {
    b.bar(iron, 0.131 * scale, q(0, 0.148 * s), q(0, 0.199 * s), 12)
    b.bar(iron, 0.091 * scale, q(0, 0.058 * s), q(0, 0.067 * s), 12)
    b.bar(iron, 0.067 * scale, q(0, 0.199 * s), q(0, 0.227 * s), 12)
  }
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    b.bar(
      0x594637,
      0.008 * scale,
      q(0.094 * Math.sin(a), -0.16, 0.094 * Math.cos(a)),
      q(0.094 * Math.sin(a), 0.16, 0.094 * Math.cos(a)),
      5
    )
  }
}

function arch(k: Kit, geo: T.Shape, root: T.Object3D, brick: T.Material, y = front) {
  const wall = k.own(new T.ExtrudeGeometry(geo, { depth: 0.45, bevelEnabled: false, curveSegments: 38 }))
  return mesh(root, wall, brick, 0, 0, y - 0.384)
}

function turn(k: Kit, scene: T.Scene, brick: T.Material, b: Stock, pole: (typeof poles)[number]) {
  const { x, y, r, s } = pole
  const at = (d: number, dx = 0, dy = 0) => {
    const z = front - d,
      a = Math.max(0, -z - 10)
    const shift = s * (s < 0 ? 0.017 : 0.018) * a * a
    return v(x + shift + dx, y + dy, z)
  }
  const points = Array.from({ length: 22 }, (_, j) => at(j * 1.63))
  const curve = new T.CatmullRomCurve3(points)
  mesh(scene, k.own(new T.TubeGeometry(curve, 68, r, 48, false)), brick)
  const forward = v(0, 0, 1)
  const ring = [
    [1, 0],
    [1, 0.067],
    [0.982, 0.085],
    [0.941, 0.082],
    [0.928, 0.063],
    [0.928, -0.025],
    [0.947, -0.039],
    [0.993, -0.033],
    [1, 0]
  ]
  const trim = [
    [1, 0.0],
    [1, 0.015],
    [0.988, 0.022],
    [0.977, 0.013],
    [0.977, 0],
    [1, 0]
  ]
  b.collar(iron, at(0), forward, r * 1.092, ring, 76)
  b.collar(band, at(-r * 0.103), forward, r * 1.078, trim, 76)
  b.collar(0x635344, at(-r * 0.086), forward, r * 1.028, trim, 76)
  for (let i = 0; i < 46; i++) {
    const a = (tau * i) / 46
    const p = at(-r * 0.093, r * 1.047 * Math.cos(a), r * 1.047 * Math.sin(a))
    b.bar(0xb2a48d, 0.057, p, p.clone().add(v(0, 0, 0.063)), 6)
  }
  for (let i = 0; i < 9; i++) {
    const d = i * 3.26 + 1
    b.collar(i % 2 ? iron : dark, at(d), forward, r * 1.018, ring, 42)
    for (const j of [-1, 1]) {
      const hand = j * (r - 0.64)
      const a = at(d, hand, 0.79 - y),
        q = at(d + 3.26, hand, 0.79 - y)
      b.bar(safety, 0.033, a, q)
      b.bar(safety, 0.023, a.clone().setY(0.43), q.clone().setY(0.43))
      b.bar(steel, 0.056, a, a.clone().setY(0.08), 6)
      b.beam(iron, 0.26, 0.3, a.clone().setY(0.133), q.clone().setY(0.133))
    }
    if (i % 2 === 0) {
      const p = at(d + 1.63, s * (r - 0.591), r * 0.516)
      lamp(b, p, 0.977)
      const opposite = at(d + 0.64, -s * (r - 0.593), r * 0.224)
      lamp(b, opposite, 0.889)
      b.bar(dark, 0.053, opposite, at(d + 0.64, -s * r, r * 0.224))
      for (const side of [-1, 1]) {
        const foot = at(d + 0.216, side * (r - 0.756), 0.167 - y)
        b.box(band, 0.089, 0.193, 0.481, foot)
        b.box(0xffc572, 0.092, 0.103, 0.311, foot.clone().add(v(-side * 0.039, 0, 0)))
      }
      b.bar(dark, 0.059, p, at(d + 1.63, s * r, r * 0.516))
      b.box(0x91cfff, 0.926, 0.076, 0.195, at(d + 2.86, 0, r - 0.287))
    }
  }
  for (const t of [-1, 1]) {
    const dx = t * (r - 0.495),
      dy = 0.19
    // Rolled elbows connect each bore's steam feed to the floor manifold.
    const joint = (a: number) => at(-0.61 * Math.sin(a), dx, dy - 0.61 * (1 - Math.cos(a)))
    for (let j = 0; j < 9; j++) {
      const a = (j * pi) / 18
      b.bar(steel, 0.399, joint(a - 0.042), joint(a + pi / 18 + 0.042), 20)
    }
    const lower = joint(pi / 2)
    b.bar(iron, 0.403, lower.clone().setY(0), lower, 24)
    flange(b, lower.clone().setY(0.24), v(0, 1, 0), 0.403, true)
    b.bar(0x786d64, 0.124, at(0.12, dx - 0.131 * t, dy + 0.531), at(-0.19, dx - 0.131 * t, dy + 0.531), 12)
    for (let i = 0; i < 14; i++) {
      const d = i * 1.696
      const q = at(d, dx, dy)
      b.bar(i % 5 === 1 ? 0x735046 : steel, 0.403, q, at(d + 1.708, dx, dy), 16)
      b.bar(0x7b5238, 0.09, at(d, dx - 0.131 * t, dy + 0.531), at(d + 1.707, dx - 0.131 * t, dy + 0.531))
      if (i % 2 === 0) flange(b, q, forward, 0.403, i === 0)
    }
  }
  b.bar(0x39485b, r * 1.56, at(30), at(31), 28)
}

export function ironHall(k: Kit, scene: T.Scene, b: Stock, brick: T.Material) {
  const wall = new T.Shape()
  wall.moveTo(-12, -4)
  wall.lineTo(12, -4)
  wall.lineTo(12, 10)
  wall.lineTo(-12, 10)
  wall.closePath()
  for (const pole of poles) {
    const hole = new T.Path()
    hole.absarc(pole.x, pole.y, pole.r, 0, tau, true)
    wall.holes.push(hole)
    turn(k, scene, brick, b, pole)
  }
  arch(k, wall, scene, brick)
  for (const s of [-1, 1]) {
    k.plane(scene, brick, 19, 12, s * 8.5, 3, -1).rotation.y = pi * 0.5
    if (s === 1)
      for (const y of [4.93, 6.42]) {
        b.box(iron, 20, 0.115, 0.218, v(0, y > 1 ? y + 0.87 : y, front - 0.16))
      }
  }
  k.plane(scene, brick, 20, 18, 0, 7.84, 0).rotation.x = pi * 0.5
  // Central riser, accessible hand wheel and overhead crossover.
  const pipeX = 1.394
  const up = v(0, 1, 0)
  for (const [x, r, z] of [
    [pipeX, 0.425, -5.85],
    [1.974, 0.122, -5.91],
    [-6.05, 0.381, -6.05],
    [0.79, 0.11, -5.943],
    [7.981, 0.317, -5.964],
    [-5.874, 0.139, -5.567]
  ]) {
    b.bar(steel, r, v(x, -0.03, z), v(x, 8.6, z), 32)
    for (const y of [0.153, 0.876, 3.571, 5.322, 6.72]) flange(b, v(x, y, z), up, r, r > 0.3 && y < 4)
  }
  const valve = v(pipeX, 1.986, -5.123)
  b.bar(iron, 0.099, valve.clone().setZ(-5.75), valve.clone().setZ(-5.016), 12)
  const wheel = [
    [1, 0.03],
    [0.986, 0.071],
    [0.926, 0.088],
    [0.856, 0.05],
    [0.84, -0.039],
    [0.906, -0.082],
    [0.976, -0.071],
    [1, 0.03]
  ]
  b.collar(0xbd411d, valve, v(0, 0, 1), 0.413, wheel, 40)
  for (let i = 0; i < 6; i++) {
    b.bar(
      0xb84b21,
      0.025,
      valve,
      valve.clone().add(v(Math.sin((i * pi) / 3) * 0.376, Math.cos((i * pi) / 3) * 0.376, 0))
    )
  }
  b.bar(band, 0.066, valve.clone().setZ(-5.027), valve.clone().setZ(-4.983), 6)
  for (let i = 0; i < 4; i++) {
    const r = [0.423, 0.211, 0.166, 0.091][i]
    const p = v(-6, 4.644 + i * 0.57, -4.509 + 0.305 * i)
    b.bar(i === 2 ? 0x855139 : steel, r, p, p.clone().setX(8.52), 24)
    for (let j = -4; j <= 5; j += 2) flange(b, p.clone().setX(j - 0.212), v(1, 0, 0), r, i === 0)
  }
  // A raised maintenance gallery to the right, with overhead steam feeds.
  for (let i = 0; i < 7; i++) {
    const z = 1 - i * 1.12
    for (const [x, y, s] of [
      [4.49, 0.18, 0.4],
      [4.63, 2.15, 0.29],
      [4.984, 2.55, 0.117]
    ]) {
      const q = v(x, y, z)
      b.bar(i % 2 ? iron : steel, s, q, q.clone().setZ(z - 1.13), 16)
      if (i % 2 === 0) flange(b, q, v(0, 0, 1), s, s > 0.18)
    }
    for (const y of [0, 3.934]) {
      b.box(dark, 2.81, 0.153, 1.146, v(5.677, y + 0.01, z - 0.56))
      b.box(steel, 0.089, 0.163, 1.138, v(4.271, y - 0.009, z - 0.56))
      if (y > 0) {
        b.box(iron, 2.8, 0.139, 0.082, v(5.677, y - 0.118, z))
        b.box(steel, 0.157, 0.172, 1.12, v(4.717, y - 0.126, z - 0.56))
        b.box(iron, 0.106, 0.161, 1.12, v(5.469, y - 0.125, z - 0.56))
        if (i % 2 === 1) {
          b.beam(steel, 0.113, 0.119, v(4.478, y - 0.109, z), v(5.841, y - 1.093, z))
          b.bar(band, 0.097, v(5.841, -0.06, z), v(5.841, y, z))
        }
      }
      b.bar(safety, 0.034, v(4.341, y, z), v(4.341, y + 1, z))
      for (const h of [0.57, 1]) b.bar(safety, 0.029, v(4.341, y + h, z), v(4.341, y + h, z - 1.12))
    }
    b.bar(steel, 0.043, v(4.485, 0.914, z), v(4.485, 2.01, z))
  }
  for (const p of [
    [0.49, 2.893, -5.72],
    [-4.783, 2.11, -5.445],
    [4.23, 2.01, -2.176],
    [-3.11, 1.81, -0.66],
    [-2.432, 2.63, -0.672],
    [5.5, 4.4, -4.52]
  ]) {
    lamp(b, v(...p), p[0] < -3 && p[1] < 2 ? 0.824 : 1)
  }
  // Hangers and power conduits tie every caged light to its support.
  b.bar(dark, 0.022, v(0.49, 2.893, -5.72), v(0.49, 2.893, -6.44))
  b.bar(dark, 0.042, v(4.23, 2.01, -2.176), v(4.63, 2.15, -2.176))
  b.bar(iron, 0.041, v(-4.783, 2.11, -5.445), v(-4.783, 2.11, -6.42))
  b.bar(iron, 0.044, v(-3.11, 1.981, -0.66), v(-3.11, 3.357, -0.66))
  b.bar(iron, 0.037, v(-3.11, 3.274, -0.66), v(-2.69, 3.274, -0.66))
  b.bar(iron, 0.033, v(-2.432, 2.833, -0.672), v(-2.432, 3.347, -0.672))
  for (const x of [-0.413, -0.207, 0, 0.207, 0.413]) {
    const point = v(pipeX + x, 0.274, -5.406 + 0.057 * Math.cos(x * 4.318))
    b.box(0xc58121, 0.12, 0.416, 0.032, point, new T.Quaternion().setFromAxisAngle(v(0, 0, 1), -0.418))
  }
  // Collector ladder. Pitted cast collars and bolts continue up into the sleeve.
  const left = v(-2.26, 3.232, -0.43)
  const bottom = left.clone().setY(0)
  for (let i = 0; i < 4; i++) {
    b.collar(
      i % 2 ? band : iron,
      left.clone().add(v(0, 0.073 * i, 0)),
      up,
      0.844 - 0.049 * i,
      [
        [1, 0],
        [1, 0.065],
        [0.899, 0.071],
        [0.876, 0.043],
        [0.88, -0.021],
        [0.975, -0.036],
        [1, 0]
      ],
      54
    )
  }
  b.bar(0xabdeff, 0.651, left.clone().setY(3.561), left.clone().setY(3.631), 52)
  b.bar(steel, 0.737, left.clone().setY(3.578), left.clone().setY(8.1), 36)
  for (const y of [3.69, 4.66, 6.94]) flange(b, left.clone().setY(y), up, 0.744, y < 4)
  // The height of the vault is visible in portrait. Run collector mains
  // over the camera, alongside two conduits carried by sliding saddles.
  for (let j = 0; j < 4; j++) {
    const x = [-0.73, 0.484, 1.187, 1.581][j],
      r = [0.602, 0.361, 0.176, 0.113][j],
      y = 6.34 + 0.492 * j
    for (let i = 0; i < 4; i++) {
      const p = v(x, y, -6.52 + i * 3.143)
      b.bar(j < 2 ? steel : 0x936246, r, p, p.clone().add(v(0, 0, 3.15)), 20)
      flange(b, p, v(0, 0, 1), r, i === 1)
    }
  }
  for (const z of [-3.87, 0.29, 3.891]) {
    b.box(iron, 5.618, 0.116, 0.166, v(0.26, 5.594, z))
    for (const x of [-1.501, 2.38]) {
      b.bar(steel, 0.035, v(x, 5.54, z), v(x, 7.871, z))
      b.bar(0x977149, 0.086, v(x, 5.485, z), v(x, 5.58, z), 6)
    }
    b.box(dark, 1.52, 0.13, 0.318, v(0.344, 5.472, z))
    b.box(0xffd99b, 1.28, 0.05, 0.286, v(0.344, 5.398, z))
  }
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14
    const q = left.clone().add(v(0.774 * Math.sin(a), -0.063, 0.774 * Math.cos(a)))
    b.bar(band, 0.035, q, q.clone().setY(q.y + 0.113), 7)
  }
  for (let i = 0; i < 2; i++) {
    const x = -2.73 + 0.447 * i
    const t = v(x, 3.56, -0.247)
    b.bar(steel, 0.047, t, t.clone().setY(0), 12)
    for (const y of [0.113, 1.21, 2.64]) flange(b, t.clone().setY(y), up, 0.051)
  }
  for (let i = 0; i < 12; i++)
    b.bar(iron, 0.022, v(-2.73, 0.176 + i * 0.281, -0.247), v(-2.282, 0.176 + i * 0.281, -0.247), 10)
  for (let j = -1; j <= 1; j += 2) {
    const q = bottom.clone().add(v(0.051 * j, 0.042, 0))
    b.box(dark, 0.109, 0.063, 2.23, q)
  }
  for (let i = 0; i < 28; i++) b.box(band, 0.24, 0.056, 0.027, bottom.clone().add(v(0, 0.039, i * 0.08 - 1.08)))
  for (const x of [-2.437, 2.474]) {
    b.beam(dark, 0.218, 0.059, v(x, 0.006, 6.64), v(x, -0.011, -4.82))
    for (let i = 0; i < 102; i++) b.box(iron, 0.177, 0.046, 0.045, v(x, 0.019, 6.582 - i * 0.112))
    for (const side of [-1, 1]) b.box(band, 0.019, 0.044, 11.46, v(x + side * 0.103, 0.024, 0.91))
    for (let j = 0; j < 10; j++) b.box(dark, 0.227, 0.066, 0.074, v(x, 0.021, 6.62 - j * 1.268))
    const hand = x < 0 ? -1 : 1
    for (let j = -6; j < 4; j++) {
      const p = v(x + hand * 0.74, 0.088, -0.896 - j * 1.268)
      b.box(dark, 0.396, 0.216, 1.27, p)
      b.box(band, 0.414, 0.039, 1.269, p.clone().setY(0.199))
      if (j % 2 === 0 && j >= 0) {
        b.box(0xffbd69, 0.019, 0.108, 0.334, p.clone().add(v(-hand * 0.201, 0.021, 0)))
        b.box(iron, 0.411, 0.034, 0.482, p.clone().setY(0.177))
      }
    }
  }
}
