import * as T from 'three'
import { group, mesh, v, tau, pi, triangles } from '../kit'
import { Carpentry, CLOTH, SKIN, PARASOL, METAL } from './carpentry'
import { mod, clamp } from '../../game/travel'
import { bridges, bridgeY, distance2, type Walker } from '../../game/street'
import { face } from './faces'
const { sin, cos, abs } = Math

// Elliptical cross sections, with small wrinkles following the seams of a garment.
function tailor(c: Carpentry, root: T.Group, m: T.Material, rows: number[][], bones = 18) {
  const verts: number[] = [],
    faces: number[] = []
  for (const [i, [y, w, d, z = 0, x = 0]] of rows.entries()) {
    for (let j = 0; j < bones; j++) {
      const a = (j * tau) / bones
      const fold = 1 + 0.039 * cos(7 * a + i * 0.54) + 0.054 * sin(a * 4.36 + y)
      verts.push(x + w * cos(a) * fold, y, z + d * sin(a) * fold)
      if (i === 0) continue
      const b = i * bones + j,
        p = i * bones + ((j + 1) % bones)
      faces.push(b, p, p - bones, p - bones, b - bones, b)
    }
  }
  mesh(root, c.k.own(triangles(verts, undefined, faces)), m)
}
function parasol(c: Carpentry, coat: T.Group, color: number) {
  const { k } = c
  const canopy = c.paint(color, PARASOL),
    frame = c.paint(0xded9cc, METAL),
    bone = c.paint(0x4a3a30, METAL)
  const u = group(coat, 0.192, 0.313, -0.243)
  u.rotation.set(0.156, 0, 0.129)
  k.cyl(u, bone, 0.008, 0.011, 1.066, 0, 0.452, 0, 7)
  k.cyl(u, frame, 0.019, 0.018, 0.16, 0, 0, 0, 8)
  k.ball(u, bone, 0.032, 0.045, 0.032, 0, 0.967, 0, 8)
  const n = 64,
    r = 9,
    verts: number[] = [],
    faces: number[] = []
  for (let i = 0; i <= r; i++) {
    const t = i / r,
      p = sin(t * 1.11) * 0.769
    const y = 0.957 - 0.319 * (1 - cos(1.497 * t))
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n,
        b = abs(sin(4 * a))
      const x = p * (1 - b * 0.041) * cos(a),
        z = p * (1 - b * 0.041) * sin(a)
      const h = y - 0.024 * b * t + 0.033 * b * t ** 6
      verts.push(x, h, z)
      if (!i) continue
      const q = i * n + j,
        at = i * n + ((j + 1) % n)
      faces.push(q, at, at - n, q, at - n, q - n)
      if (j % 8 === 0) {
        const a1 = v().fromArray(verts, (q - n) * 3)
        const a2 = v(x, h + 0.006, z)
        k.bar(u, frame, 0.0048, a1, a2, 3)
        if (i === r) k.ball(u, bone, 0.011, 0.012, 0.011, x, h, z, 6)
        if (i === 5) k.bar(u, bone, 0.005, v(0, 0.65, 0), a1, 3)
      }
    }
  }
  mesh(u, k.own(triangles(verts, undefined, faces)), canopy)
}
function traveller(c: Carpentry, scene: T.Object3D, i: number) {
  const k = c.k
  const root = group(scene),
    coat = group(root, 0, 0.874, 0)
  const hand = c.paint([0xbc8156, 0xe1a67b, 0xa8714a, 0xe1b889][i % 4], SKIN)
  const hair = c.paint([0x1c1514, 0x191411, 0x302017][i % 3], CLOTH)
  const linen = c.paint(
    [0x947960, 0x3b5360, 0x6b868a, 0x536574, 0x7a5743, 0x334451, 0x99716a, 0x938071][i % 8],
    CLOTH
  )
  const trousers = c.paint([0x343947, 0x957c63, 0x232228, 0x282731][i % 4], CLOTH)
  const shoe = c.paint(i % 3 === 1 ? 0xb8b1a0 : 0x241b15, CLOTH)
  const bag = c.paint(i % 3 === 2 ? 0x633e27 : 0x271c18, CLOTH),
    sole = c.paint(0x382c29, CLOTH)
  const carries = i === 0 || i === 3 || i === 5 || i === 9
  const slim = i % 3 === 1
  const w = slim ? 0.89 : 1
  // Shoulders, collar and a gathered hem above the waistband.
  tailor(c, coat, linen, [
    [-0.114, 0.242 * w, 0.184],
    [-0.086, 0.243 * w, 0.181],
    [-0.052, 0.235 * w, 0.166],
    [0.021, 0.223 * w, 0.151],
    [0.111, 0.208 * w, 0.143],
    [0.195, 0.187 * w, 0.124, -0.013],
    [0.31, 0.218 * w, 0.139, -0.026],
    [0.43, 0.23 * w, 0.136, -0.031],
    [0.491, 0.207 * w, 0.124, -0.028],
    [0.541, 0.111, 0.103, -0.02],
    [0.534, 0.079, 0.081, -0.019]
  ])
  tailor(c, coat, trousers, [
    [-0.09, 0.116, 0.082],
    [-0.064, 0.19, 0.128],
    [0.037, 0.187, 0.136]
  ])
  k.cyl(coat, hand, 0.069, 0.074, 0.157, 0, 0.568, -0.038, 14)
  k.cyl(coat, linen, 0.109, 0.124, 0.059, 0, 0.535, -0.032, 16).scale.z *= 0.851
  const head = face(c, coat, i, hand, hair)
  const trim = c.paint([0x4e3f35, 0x67503c, 0x402c22, 0x193042][i % 4], CLOTH)
  const seam = c.paint([0xe6d2aa, 0x98a58e, 0xb78c54][i % 3], CLOTH)
  const pin = c.paint(0xbb9e66, METAL)
  for (const s of [-1, 1]) {
    const lapel = k.box(coat, linen, 0.094, 0.176, 0.025, 0.067 * s, 0.444, -0.154)
    lapel.rotation.z = -s * 0.546
    k.beam(coat, trim, 0.012, 0.012, v(0.112 * s, 0.519, -0.173), v(0.012 * s, 0.381, -0.174))
    k.box(coat, linen, 0.101, 0.099, 0.024, s * 0.139, 0.131, -0.125).rotation.z = 0.104 * s
    k.box(coat, seam, 0.083, 0.006, 0.012, s * 0.14, 0.172, -0.144).rotation.z = 0.104 * s
  }
  k.beam(coat, trim, 0.012, 0.013, v(0.011, 0.374, -0.173), v(0.003, -0.043, -0.157))
  for (let j = 0; j < 4; j++) {
    k.ball(coat, pin, 0.009, 0.009, 0.007, 0.014, 0.348 - 0.097 * j, -0.174, j === 0 ? 9 : 7)
  }
  if (slim) {
    const scarf = c.paint(0x9b441e, CLOTH)
    k.ring(coat, scarf, 0.096, 0.031, 0, 0.497, -0.029, 20).rotation.x = pi / 2
    k.box(coat, scarf, 0.06, 0.197, 0.032, 0.045, 0.392, -0.166).rotation.z = 0.217
  }
  if (i % 3 !== 1) {
    k.box(coat, bag, 0.209, 0.219, 0.129, -0.146, 0.053, 0.146, 0.035).rotation.z = -0.157
    k.box(coat, c.paint(0x976844, METAL), 0.045, 0.044, 0.022, -0.153, 0.047, 0.214)
    k.beam(coat, bag, 0.046, 0.019, v(-0.183, 0.096, 0.136), v(0.133, 0.488, 0.064))
    k.beam(coat, bag, 0.046, 0.019, v(0.133, 0.488, 0.064), v(0.16, 0.537, -0.034))
    k.beam(coat, bag, 0.046, 0.019, v(0.16, 0.537, -0.034), v(0.144, 0.466, -0.147))
    k.beam(coat, bag, 0.044, 0.021, v(0.144, 0.466, -0.147), v(-0.177, 0.054, -0.118))
  }
  if (carries) parasol(c, coat, i === 3 ? 0xa28474 : 0x7b8fa8)
  c.pack(coat)
  const limbs = [-1, 1].map((s) => {
    const shoulder = group(coat, s * 0.216 * w, 0.428, -0.037)
    const hold = carries && s === 1
    const elbow = v(s * 0.048, -0.275, 0.032)
    k.ball(shoulder, linen, 0.078, 0.068, 0.082, 0, 0, 0, 11)
    k.bar(shoulder, linen, 0.078, v(), elbow.clone().multiplyScalar(0.736), 12, 0.079)
    k.bar(shoulder, hand, 0.053, elbow.clone().multiplyScalar(0.685), elbow, 11, 0.048)
    const wrist = hold ? v(-0.024, -0.138, -0.209) : v(s * 0.018, -0.519, -0.075)
    k.bar(shoulder, hand, 0.05, elbow, wrist, 10, 0.038)
    k.bar(shoulder, linen, 0.073, elbow, elbow.clone().lerp(wrist, 0.71), 12, 0.059)
    k.bar(shoulder, linen, 0.082, elbow.clone().multiplyScalar(0.68), elbow, 12, 0.077)
    k.bar(shoulder, trim, 0.061, elbow.clone().lerp(wrist, 0.638), elbow.clone().lerp(wrist, 0.756), 12, 0.057)
    k.ball(shoulder, hand, 0.023, 0.053, 0.025, wrist.x - 0.027 * s, wrist.y - 0.014, wrist.z - 0.019, 8)
    k.ball(shoulder, hand, 0.041, 0.073, 0.045, wrist.x, wrist.y - 0.014, wrist.z, 9)
    c.pack(shoulder)
    const leg = group(root, 0.095 * w * s, 0.874)
    const shin = group(leg, 0, -0.407),
      boot = group(shin, 0, -0.382)
    const thigh = group(leg),
      calf = group(shin)
    tailor(
      c,
      thigh,
      trousers,
      [
        [-0.449, 0.077, 0.072],
        [-0.393, 0.089, 0.091],
        [-0.359, 0.093, 0.086],
        [-0.266, 0.095, 0.093],
        [-0.122, 0.086, 0.081],
        [-0.02, 0.087, 0.088],
        [0.032, 0.081, 0.085]
      ],
      12
    )
    tailor(
      c,
      calf,
      trousers,
      [
        [-0.394, 0.083, 0.075],
        [-0.366, 0.082, 0.08],
        [-0.344, 0.075, 0.079],
        [-0.303, 0.083, 0.081],
        [-0.231, 0.077, 0.071],
        [0, 0.087, 0.086],
        [0.039, 0.088, 0.079]
      ],
      12
    )
    k.box(boot, shoe, 0.143, 0.112, 0.247, 0, -0.014, -0.048, 0.042)
    k.box(boot, sole, 0.147, 0.036, 0.264, 0, -0.065, -0.048, 0.013)
    c.pack(thigh)
    c.pack(calf)
    c.pack(boot)
    return { s, hold, shoulder, leg, shin, boot }
  })
  root.scale.setScalar([1.047, 0.955, 1.01, 0.919, 1.014, 0.974][i % 6])
  k.shadow(root, 1.55, 1.17, 0, 0.016, 0, 0.86)
  const alpha = { value: 1 }
  const pedestrian = k.own(
    new T.ShaderMaterial({
      ...{ vertexShader: c.mat.vertexShader, fragmentShader: c.mat.fragmentShader },
      uniforms: { ...c.mat.uniforms, visibility: alpha },
      side: T.DoubleSide,
      defines: { WALKER: 1 }
    })
  )
  root.traverse((o) => {
    if (o instanceof T.Mesh && o.material === c.mat) o.material = pedestrian
  })
  return { root, coat, limbs, i, head, alpha }
}

export class Strollers {
  private walkers: ReturnType<typeof traveller>[]
  private readonly routes = [
    [-2.64, 22.47, 0.71],
    [-5.44, 20.71, 0.553],
    [-3.484, 15.48, 0.811],
    [-2.53, 11.94, 0.859],
    [18.24, 18.41, 0.835],
    [20.17, -13.88, -0.614],
    [0, 10, 0.731],
    [0, -21, -0.614],
    [-4.91, -19.83, -0.78],
    [-21.67, 19.37, 1.174]
  ]
  constructor(c: Carpentry, scene: T.Object3D, lake = false) {
    if (lake)
      this.routes = [
        [-5.83, 17.42, 0.87],
        [-6.1, 7.56, 0.43],
        [-4.566, -6.27, -0.58],
        [-4.25, -19.53, 0.86],
        [-13.97, 26.55, 0.98],
        [-16.29, 14.33, -0.76],
        [-22.81, -23.29, 0.673],
        [-21.37, 23.87, 0.565],
        [-5.39, 42.15, -0.896],
        [-3.54, -34.83, 0.73]
      ]
    this.walkers = this.routes.map((_, i) => traveller(c, scene, i))
  }
  update(t: number, w: Walker, cam: T.Camera) {
    for (const { root, coat, limbs, i, head, alpha } of this.walkers) {
      const [lane, z0, speed] = this.routes[i]
      const over = lane === 0
      const len = over ? 18.44 : 99
      const u = mod((over ? 5.84 : 48 - z0) + t * speed, len * 2)
      const dir = Math.sign(speed) * (u > len ? -1 : 1)
      const q = u > len ? 2 * len - u : u
      let x = over ? q - 2.236 : lane + 0.103 * sin(t * 0.91 + i)
      const z = over ? z0 : 48 - q
      let apron = 0
      if (!over && !w.layout.lake) {
        apron = clamp((6.8 - Math.min(...bridges.map((b) => abs(b - z)))) / 3.36, 0, 1)
        apron = apron * apron * (3 - 2 * apron)
        if (x > -3.88 && x < 0) x += (-3.88 - x) * apron
        if (x < 17.84 && x > 0) x += (17.84 - x) * apron
      }
      const height = over ? bridgeY(x) : 0
      const point = root.position.set(x, height, z)
      const distance = distance2(point, w.pos)
      root.visible = !(w.shot && distance < 4.7) && distance < 43 && distance2(point, cam.position) > 1.298
      if (!root.visible) continue
      const shift = clamp(1 - distance / 2.8, 0, 1)
      if (over) point.z += (i % 2 ? 1 : -1) * shift
      else {
        const stepAside = point.x + (point.x < w.pos.x ? -1 : 1) * shift * 0.89
        if (w.layout.legal(stepAside, z)) point.x = stepAside
      }
      // Move aside when close to the line of sight to the hero.
      const dx = cam.position.x - w.pos.x,
        dz = cam.position.z - w.pos.z
      const offset = clamp(
        ((point.x - w.pos.x) * dx + (point.z - w.pos.z) * dz) / Math.max(0.01, dx * dx + dz * dz),
        0,
        1
      )
      const ortho = Math.hypot(point.x - w.pos.x - offset * dx, point.z - w.pos.z - offset * dz)
      const occlusion =
        clamp((1.015 - ortho) * 2.5, 0, 1) *
        clamp((offset - 0.015) * 5.21, 0, 1) *
        clamp(3.11 + height - cam.position.y, 0, 1)
      alpha.value =
        (1 - occlusion) *
        clamp((distance2(point, cam.position) - 1.468) * 1.655, 0, 1) *
        clamp((43 - distance) / 3, 0, 1)
      root.visible = alpha.value > 0.005
      root.rotation.y = over ? -dir * pi * 0.5 : dir > 0 ? 0 : pi
      const step = t * (3.65 + 1.251 * abs(speed)) + i * 1.439
      const pace = sin(step)
      coat.rotation.set(-0.044, 0.094 * pace, 0.027 * pace)
      head.rotation.set(
        -0.071 + 0.027 * cos(1.27 * t + i),
        0.136 * sin(t * 0.94 + i * 1.339) + 0.083 * pace,
        0.014 * sin(0.821 * t) - 0.021 * pace
      )
      root.position.y -= 0.032 * pace * pace
      for (const { s, leg, shin, boot, shoulder, hold } of limbs) {
        const stride = s * pace
        const lift = Math.max(0, s * cos(step))
        leg.rotation.x = 0.269 * stride + 0.298 * lift + 0.076
        shin.rotation.x = -0.14 - 0.648 * lift
        boot.rotation.x = -leg.rotation.x - shin.rotation.x + 0.36 * lift
        if (!hold) shoulder.rotation.x = -stride * 0.256
      }
    }
  }
}
