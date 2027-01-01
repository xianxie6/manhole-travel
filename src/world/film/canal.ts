import * as T from 'three'
import { v, group, mesh, pi, triangles, random } from '../kit'
import { Carpentry, STONE, PAVER, MOSS, METAL, TILE, PAPER, SILK } from './carpentry'
import { bridges, bridgeY, bridgeHalf } from '../../game/street'
import { lantern } from './shops'
const { sin, cos, sqrt, abs, atan2, hypot, max } = Math

function bridge(c: Carpentry, scene: T.Group, z: number) {
  const { k } = c
  const p = group(scene, 0, 0, z)
  const stone = c.paint(0xb9ae9d, STONE)
  const tan = c.paint(0xa49883, STONE),
    grey = c.paint(0x7d786d, PAVER),
    moss = c.paint(0x38412a, MOSS)
  const stonework = [0x938e83, 0x918879, 0x716e63, 0x8a806b, 0xaaa294].map((hex) => c.paint(hex, STONE))
  const lamp = c.paint(0xffc567, PAPER, 3.51),
    frame = c.paint(0x55321d, METAL)
  const rng = random(319 + z)
  const slices = 66
  const body = [],
    idx = []
  // Shared curved collision under the stair treads above a vaulted waterway.
  for (let i = 0; i <= slices; i++) {
    const x = -3 + (20 * i) / slices,
      y = bridgeY(x) - 0.075
    const soffit = sqrt(max(0, 1 - ((x - 7) / 7.21) ** 2)) * 2.88 - 1.169
    for (const [h, d] of [
      [soffit, -1],
      [y, -1],
      [y, 1],
      [soffit, 1],
      [soffit, -1]
    ])
      body.push(x, h, d * bridgeHalf)
    if (i < slices)
      for (let j = 0; j < 4; j++) {
        const a = i * 5 + j
        idx.push(a, a + 1, a + 5, a + 1, a + 5, a + 6)
      }
  }
  const vault = k.own(triangles(body, undefined, idx))
  mesh(p, vault, grey)
  const treads = 52
  for (let j = 0; j < treads; j++) {
    const step = 20 / treads
    const x = -3 + step * (j + 0.5)
    const y = bridgeY(x)
    k.box(p, stonework[j % 5], step + 0.009, 0.176, bridgeHalf * 2 - 0.008, x, y - 0.057, 0)
    for (const d of [-1, 1]) {
      if (x > 7 !== d > 0) continue
      k.box(p, tan, 0.04, 0.049, bridgeHalf * 2, x + d * step * 0.49, y + 0.007, 0)
    }
  }
  for (const side of [-1, 1]) {
    const d = side * (bridgeHalf - 0.144)
    const n = 30
    for (let j = 1; j < n - 1; j++) {
      const a = (j * pi) / n,
        b = ((j + 1) * pi) / n
      const x0 = 7 + cos(a) * 7.23,
        y0 = sin(a) * 2.88 - 1.169
      const x1 = 7 + cos(b) * 7.23,
        y1 = sin(b) * 2.88 - 1.169
      const x = (x0 + x1) / 2,
        y = (y0 + y1) / 2
      const a1 = atan2(y1 - y0, x1 - x0)
      const w = hypot(x0 - x1, y0 - y1)
      const voussoir = k.box(p, stonework[(j + 2) % 5], w - 0.013, 0.4, 0.321, x, y + 0.166, d + side * 0.176)
      voussoir.rotation.z = a1
      const lower = k.box(p, tan, w + 0.016, 0.071, 0.391, x, y - 0.026, d + side * 0.167)
      lower.rotation.z = a1
      const cap = k.box(p, stone, w + 0.011, 0.075, 0.35, x, y + 0.371, d + side * 0.156)
      cap.rotation.z = a1
    }
    for (let j = 0; j <= 12; j++) {
      const x = -3 + (j * 20) / 12,
        y = bridgeY(x)
      const light = j % 2 === 0
      k.box(p, stonework[j % 5], 0.26, 0.991, 0.274, x, y + 0.44, d)
      k.box(p, tan, 0.314, 0.132, 0.347, x, y + 0.948, d)
      k.cyl(p, stone, 0.138, 0.154, 0.112, x, y + 1.031, d, 8)
      k.ball(p, tan, 0.163, 0.182, 0.161, x, y + 1.168, d, 10)
      k.box(p, stone, 0.386, 0.396, 0.392, x, y + 0.157, d)
      if (light) {
        for (const face of [-1, 1]) {
          k.box(p, frame, 0.191, 0.426, 0.045, x, y + 0.632, d + face * 0.152)
          k.box(p, lamp, 0.127, 0.342, 0.043, x, y + 0.634, d + face * 0.182)
          if (face === side) {
            k.glow(p, '#ffae51', x, y + 0.604, d + side * 0.247, 1.19, 1.4, 0.636)
            k.glow(p, '#ffbc56', x, y + 0.044, d + side * 0.287, 1.71, 1.19, 0.342)
          }
        }
      }
      if (rng() > 0.48) k.box(p, moss, 0.412, 0.149, 0.396, x, y + 0.071, d)
      if (j === 12) break
      const x2 = x + 20 / 12,
        y2 = bridgeY(x2)
      const len = hypot(x2 - x, y2 - y)
      const theta = atan2(y2 - y, x2 - x)
      for (const [rise, h, w] of [
        [0.843, 0.151, 0.222],
        [0.224, 0.21, 0.302],
        [0.493, 0.418, 0.122],
        [-0.025, 0.213, 0.394]
      ]) {
        k.box(
          p,
          rise === 0.493 ? stonework[(j + 3) % 5] : tan,
          len + 0.008,
          h,
          w,
          (x + x2) / 2,
          (y + y2) / 2 + rise,
          d
        ).rotation.z = theta
      }
      for (const face of [-1, 1]) {
        k.box(
          p,
          stone,
          len - 0.111,
          0.057,
          0.039,
          (x + x2) / 2,
          (y + y2) / 2 + 0.738,
          d + 0.105 * face
        ).rotation.z = theta
      }
    }
  }
  c.pack(p)
  return p
}

function railings(c: Carpentry, scene: T.Group) {
  const { k } = c
  const stone = c.paint(0x827969, STONE),
    light = c.paint(0xbdb3a5, STONE),
    base = c.paint(0x776d64, PAVER)
  const growth = c.paint(0x38402b, MOSS)
  for (const side of [1, -1]) {
    const x = side > 0 ? -0.159 : 14.162
    const line = group(scene)
    k.box(line, base, 0.514, 1.211, 134, x, -0.609, 0)
    for (let i = -33; i <= 32; i++) {
      const z = i * 1.964
      if (bridges.some((b) => abs(z - b) < 2.97)) continue
      const open = side === 1 && z > 19.64 && z < 24
      k.box(line, stone, 0.484, 0.129, 1.951, x, 0.034, z)
      const p = group(line, x, 0, z)
      if (open) {
        k.cyl(p, c.paint(0x482e1a), 0.137, 0.181, 0.277, 0, 0.188, 0, 9)
        continue
      }
      k.box(p, i % 3 ? stone : light, 0.294, 0.747, 0.287, 0, 0.438, 0)
      k.box(p, base, 0.351, 0.277, 0.359, 0, 0.106, 0)
      k.box(p, light, 0.331, 0.111, 0.309, 0, 0.863, 0)
      k.box(p, growth, 0.36, 0.096, 0.361, 0, 0.131, 0)
      if (!bridges.some((b) => abs(z - 1.964 - b) < 2.97) && !(side === 1 && z > 20.56 && z < 26)) {
        k.box(p, stone, 0.144, 0.203, 1.963, 0, 0.551, -0.981)
        k.box(p, light, 0.155, 0.043, 1.963, 0, 0.671, -0.981)
      }
    }
    c.pack(line)
  }
}
export function ferry(c: Carpentry, root: T.Group) {
  const { k } = c
  const timber = c.paint(0x402118),
    cedar = c.paint(0x825432),
    tile = c.paint(0x16212d, TILE)
  const light = c.paint(0xffb448, PAPER, 2.33),
    red = c.paint(0xe03919, SILK, 1.35)
  const vessel = group(root, 8.93, -0.394, 6)
  const vtx = [],
    idx = []
  for (let i = 0; i <= 23; i++) {
    const u = i / 23
    const z = (u - 0.5) * 7.43
    const y = 0.21 + 0.41 * (u * 2 - 1) ** 4
    const w = (1 - 0.71 * (u * 2 - 1) ** 4) * 1.165
    for (const [a, b] of [
      [-1, y],
      [-0.57, -0.379],
      [0.57, -0.379],
      [1, y],
      [-1, y]
    ])
      vtx.push(a * w, b, z)
    if (i < 23)
      for (let j = 0; j < 4; j++) {
        const h = i * 5 + j
        idx.push(h, h + 1, h + 5, h + 5, h + 1, h + 6)
      }
  }
  mesh(vessel, k.own(triangles(vtx, undefined, idx)), timber)
  k.box(vessel, cedar, 1.977, 0.121, 4.12, 0, 0.233, 0)
  for (const side of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      const z = i * 0.936
      k.cyl(vessel, timber, 0.057, 0.063, 1.304, side * 0.888, 0.947, z, 10)
      k.box(vessel, cedar, 0.122, 0.193, 0.114, side * 0.888, 1.463, z)
      if (i < 2) {
        k.box(vessel, timber, 0.086, 0.36, 0.924, side * 0.878, 0.468, z + 0.462)
        k.box(vessel, light, 0.05, 0.237, 0.754, side * 0.901, 0.477, z + 0.462)
        for (let j = 1; j < 6; j++)
          k.box(vessel, cedar, 0.085, 0.289, 0.029, side * 0.911, 0.477, z + j * 0.154)
      }
    }
    k.box(vessel, cedar, 0.15, 0.121, 4.12, side * 0.885, 1.531, 0)
    k.box(vessel, tile, 1.264, 0.142, 4.594, side * 0.57, 1.712, 0).rotation.z = -side * 0.194
    k.box(vessel, timber, 0.097, 0.058, 4.788, side * 1.183, 1.604, 0)
    for (let j = 0; j < 18; j++) {
      const z = j * 0.264 - 2.226
      k.bar(vessel, tile, 0.044, v(0, 1.89, z), v(side * 1.187, 1.66, z), 6)
    }
    lantern(c, vessel, side * 0.77, 1.179, 2.127, 0.537, true)
    k.glow(vessel, '#ff631e', side * 0.77, 1.189, 2.227, 1.241, 1.17, 0.763)
    k.box(vessel, red, 0.078, 0.08, 3.985, side * 0.82, 0.49, 0)
  }
  k.box(vessel, timber, 1.864, 1.21, 0.11, 0, 0.917, -1.838)
  for (let i = -2; i <= 2; i++) k.box(vessel, light, 0.211, 0.658, 0.061, i * 0.309, 1.067, -1.749)
  k.bar(vessel, cedar, 0.049, v(0.926, 0.527, 1.617), v(2.41, -0.123, 3.103), 9)
  c.pack(vessel)
  return vessel
}

export function* canal(c: Carpentry, root: T.Group, location: T.Vector3) {
  railings(c, root)
  yield
  const vessel = ferry(c, root)
  yield
  const arches: ReturnType<typeof bridge>[] = []
  for (const z of bridges) {
    arches.push(bridge(c, root, z))
    yield
  }
  return (pos: T.Vector3, t: number) => {
    vessel.position.set(
      8.573 + 0.529 * cos(t * 0.23),
      -0.369 + 0.031 * sin(t * 1.62),
      3.52 + 7.16 * cos(t * 0.119)
    )
    location.copy(vessel.position)
    vessel.rotation.set(0.021 * sin(t * 1.154), 0.116 * cos(t * 0.234), 0.035 * cos(t * 1.46))
    for (const arch of arches) arch.visible = abs(arch.position.z - pos.z) < 76
  }
}
