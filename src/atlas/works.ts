import * as T from 'three'
import { Foundry as Shop, V, rim, radial, east, tau, turn } from './steel'
import { RAD } from './geo'
import { fault } from './fault'
import { bracket, signage, trunks, boreY, boreR, mainBore } from './gantry'
import type { Light, Float } from './shell'

const zinc = 0x91a2a8,
  lead = 0x344254,
  coal = 0x171c25,
  black = 0x080e14,
  cast = 0x586677,
  pipe = 0x647380
const red = 0xb74421,
  clay = 0x9a4826,
  cream = 0xccab6e,
  brass = 0xc4863f,
  hazard = 0xf5ae35
const warm = 0x1ffa449,
  cool = 0x1c7f3ff,
  ruby = 0x1ff3101
const sky = V(0, 1, 0)
const space = (n: number) => Array.from({ length: n }, (_, i) => (turn * i) / n)
const pair = [-1, 1]

function ironwork(b: Shop) {
  const hoop = (r: number, w: number, y: number, col: number) => {
    const g = new T.TorusGeometry(r, w, 8, 176).rotateX(Math.PI * 0.5).translate(0, y, 0)
    b.skin(col, g)
  }
  for (const side of pair) {
    fault(b, side)
    for (const [r, w, h, c] of [
      [889, 6, 212, coal],
      [873, 4, 209, zinc],
      [840, 10, 202, coal],
      [879, 11, 181, cast],
      [886, 3, 174, cream],
      [784, 11, 207, lead],
      [801, 5, 176, zinc]
    ]) {
      hoop(r, w, h * side, c)
    }
    for (const x of space(132)) {
      b.slab(cast, x + 0.6, side * 189, 842, 6, 67, 58)
    }
  }
  b.cyl(black, V(), sky, 706, 455, 152)
  for (const x of space(82)) {
    b.slab(cast, x, 0, 718, 49, 444, 14)
    b.slab(lead, x + 4, 0, 767, 11, 441, 118)
    b.slab(zinc, x + 4, 0, 818, 21, 444, 9)
    for (const sign of pair) {
      b.slab(cast, x + 30, sign * 101, 828, 10, 218, 12, sign * 0.245)
      b.slab(lead, x + 29, sign * 150, 818, 66, 16, 20)
      for (let k = 0; k < 4; k++) {
        const r = b.random(),
          h = 164 - 83 * k
        b.slab(r > 0.53 ? cool : warm, x + 23 + sign * 11, h, 801, 4 + r * 12, 3, 3)
        if (r > 0.8) b.lamp(rim(x + 22 + sign * 11, h, 806), 47, r <= 0.9)
      }
    }
  }
  for (let i = 0; i < 11; i++) {
    const y = (i - 5) * 35.2
    hoop(757 + (i % 3) * 12.5, 8.5 + b.random() * 6, y, [zinc, lead, red, pipe, coal, brass][i % 6])
  }
  for (const s of space(48)) {
    const height = (b.random() - 0.5) * 230
    b.slab(lead, s, height, 821, 37, 80, 45)
    b.slab(coal, s, height, 844, 30, 63, 4)
    for (let ix = 0; ix < 7; ix++) b.slab(pipe, s, height + ix * 7 - 23, 849, 28, 2.9, 7)
  }
}

type Bend = (s: number) => T.Vector3
function header(b: Shop, line: Bend, r: number, body: number, links: number, steps = 220) {
  const axis = b.tube(body, space(104).map(line), r, steps, r > 25 ? 24 : 12, true)
  const high = r > 23
  for (let i = 0; i < links; i++) {
    const f = (i + 0.5) / links,
      p = axis.getPoint(f),
      n = axis.getTangent(f)
    const length = high ? 0.449 : 0.46
    const parts = high
      ? [
          [1.114, length, coal, 0],
          [1.183, 0.126, cast, -0.116],
          [1.183, 0.126, pipe, 0.116],
          [1.041, 0.081, cream, -0.566],
          [1.028, 0.11, lead, 0.59]
        ]
      : [
          [1.14, 0.55, lead, 0],
          [1.2, 0.206, zinc, 0.11]
        ]
    for (const [k, len, col, dist] of parts)
      b.cyl(col, p.clone().addScaledVector(n, r * dist), n, r * k, r * len, high ? 24 : 12)
    if (high) {
      const up = V()
        .crossVectors(n, radial(Math.atan2(p.x, p.z) * 1000))
        .normalize()
      const out = V().crossVectors(up, n).normalize()
      for (let a = -4; a <= 4; a++) {
        const angle = a * 0.36
        const q = p
          .clone()
          .addScaledVector(up, Math.sin(angle) * r * 1.107)
          .addScaledVector(out, Math.cos(angle) * r * 1.107)
        b.cyl(a % 2 ? zinc : cast, q, n, r * 0.054, r * 0.497, 6)
      }
    }
  }
}
function bends(b: Shop) {
  const sway = (s: number) => Math.sin(s * 0.007 + 0.7) * 22 + Math.sin(s * 0.011) * 9
  const main = (s: number) => rim(s, 43 + sway(s), 866 + 14 * Math.sin(0.009 * s))
  const low = (s: number) => rim(s, -89 + 24 * Math.sin(s * 0.007 + 0.9), 876)
  header(b, main, 53, pipe, 31, 260)
  header(b, low, 36, clay, 38)
  header(b, (s) => rim(s, 143 + sway(s) * 0.49, 914), 21, cast, 37)
  header(b, (s) => rim(s, 164 + 8 * Math.sin(0.006 * s), 870), 13, brass, 27)
  header(b, (s) => rim(s, 107 + sway(s), 917), 6.1, cream, 39)
  header(b, (s) => rim(s, -37 + sway(s) * 0.5, 926), 9.1, lead, 44)
  header(b, (s) => rim(s, -151 + 8 * Math.cos(0.007 * s), 889), 17, cast, 31)
  header(b, (s) => rim(s, -178, 920), 8, brass, 37)
  // A few bypasses jump past the face of the main supply in long swan necks.
  for (let i = 0; i < 13; i++) {
    const x = (turn * i) / 13 + 130
    const s = i % 3 ? 1 : -1
    const c = [red, zinc, pipe, brass][i % 4]
    const a = b.tube(
      c,
      [
        rim(x - 152, -226 * s, 843),
        rim(x - 152, -181 * s, 864),
        rim(x - 152, -146 * s, 941),
        rim(x - 135, -109 * s, 961),
        rim(x - 103, -94 * s, 961),
        rim(x + 58, -94 * s, 961),
        rim(x + 100, -78 * s, 961),
        rim(x + 122, -38 * s, 961),
        rim(x + 122, 110 * s, 960),
        rim(x + 135, 143 * s, 954),
        rim(x + 165, 158 * s, 945),
        rim(x + 284, 158 * s, 944),
        rim(x + 305, 166 * s, 940),
        rim(x + 323, 210 * s, 911)
      ],
      15,
      56,
      14
    )
    for (const t of [0.17, 0.33, 0.568, 0.764, 0.91]) {
      const p = a.getPoint(t),
        axis = a.getTangent(t)
      b.cyl(coal, p, axis, 18.4, 14, 16)
      b.cyl(zinc, p, axis, 19, 6, 16)
    }
    const d = s > 0 ? -1 : 1
    for (const w of [0, 1]) {
      const u = x + 235 - 19 * w
      b.tube(
        w ? pipe : brass,
        [
          rim(u - 55, -218 * s, 850),
          rim(u - 4, -186 * s, 931),
          rim(u, -131 * s, 973),
          rim(u, -22 * s, 976),
          rim(u + 24, -7 * s, 976),
          rim(u + 71, -7 * s, 971),
          rim(u + 101, -34 * s, 934)
        ],
        w ? 4.3 : 7.2,
        30,
        8
      )
      b.cyl(lead, rim(u, -82 * s, 976), sky, w ? 6 : 10, 18)
    }
    b.slab(coal, x + 137, d * 68, 957, 38, 11, 9)
  }
}

function walkway(b: Shop, y: number, r: number, n: number) {
  for (const [h, d, col] of [
    [0, 6.7, lead],
    [4.8, 2.3, zinc],
    [32, 1.88, cream],
    [21, 1.35, brass]
  ])
    b.skin(col, new T.TorusGeometry(r, d, 5, 240).rotateX(Math.PI * 0.5).translate(0, y + h, 0))
  for (const x of space(n)) {
    const width = turn / n
    b.slab(cast, x, y, r - 23, (width * r) / 1000 + 2, 8, 51)
    b.slab(pipe, x, y + 18, r, 2.8, 31, 2.8)
    b.rod(pipe, rim(x, y - 2, r), rim(x, y - 37, r - 66), 3, 6)
    if (b.random() < 0.46) {
      b.slab(coal, x, y + 40, r, 4, 58, 4)
      b.slab(lead, x, y + 69, r - 1, 11, 6, 16)
      const lit = b.random() > 0.19
      b.slab(lit ? warm : cool, x, y + 65, r + 3, 9, 4, 12)
      b.lamp(rim(x, y + 63, r + 10), 55 + b.random() * 32, lit)
    }
  }
}

function iris(b: Shop, s: number, y: number, r: number, accent: number) {
  const n = radial(s),
    eastward = east(s)
  const p = (z: number, rot = 0, d = 0) =>
    rim(s, y, z)
      .addScaledVector(eastward, Math.cos(rot) * d)
      .addScaledVector(sky, Math.sin(rot) * d)
  b.cyl(lead, p(903), n, r * 1.04, 116, 48)
  b.cyl(coal, p(967), n, r * 1.013, 20, 48)
  b.ring(cast, p(977), n, r * 0.977, r * 0.082, 56)
  b.ring(zinc, p(982), n, r * 1.031, r * 0.021, 56)
  b.ring(accent, p(989), n, r * 0.887, r * 0.079, 56)
  b.cyl(black, p(980), n, r * 0.845, 10, 64)
  // A machined throat, bolted flanges and inset barrel. The aperture is
  // shaded in its own local frame, independent of which hemisphere is visible.
  const front = p(992)
  const aperture = new T.CircleGeometry(r * 0.789, 68).rotateY(s * 0.001).translate(front.x, front.y, front.z)
  b.skin(-2, aperture)
  b.ring(black, p(992), n, r * 0.804, r * 0.039, 60)
  b.ring(pipe, p(995), n, r * 0.812, r * 0.019, 60)
  for (const dir of pair) {
    const angle = dir > 0 ? 0.435 : Math.PI - 0.435
    const point = p(1001, angle, r * 0.772)
    b.box(coal, point, r * 0.1, r * 0.24, 14, s * 0.001, dir * 0.435)
    b.box(cool, p(1009, angle, r * 0.772), r * 0.044, r * 0.14, 5, s * 0.001, dir * 0.435)
    b.lamp(p(1015, angle, r * 0.758), r * 1.21, false)
    const lip = dir > 0 ? -0.605 : Math.PI + 0.605
    b.box(coal, p(1002, lip, r * 0.776), r * 0.18, r * 0.142, 12, s * 0.001)
    b.box(warm, p(1010, lip, r * 0.775), r * 0.091, r * 0.037, 3, s * 0.001)
    b.lamp(p(1015, lip, r * 0.775), r * 0.66, true)
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    b.cyl(i % 3 ? pipe : cream, p(986, a, 0.976 * r), n, r * 0.028, 12, 6)
    if (i % 3 === 0) {
      b.box(coal, p(1001, a, r * 0.895), r * 0.108, r * 0.136, 11, s * 0.001, a)
      if (i % 6 === 0) b.box(cream, p(1008, a, r * 0.895), r * 0.047, r * 0.098, 3, s * 0.001, a)
    }
  }
  for (const dir of pair) {
    b.box(
      lead,
      p(982, dir > 0 ? -0.93 : Math.PI + 0.93, 1.075 * r),
      0.118 * r,
      r * 0.587,
      36,
      s * 0.001,
      dir * 0.21
    )
    b.box(zinc, p(989, dir > 0 ? 0.877 : 2.265, 1.12 * r), r * 0.25, r * 0.16, 12, s * 0.001)
    b.lamp(p(998, dir > 0 ? 0.877 : 2.265, 1.12 * r), r * 0.79, true, dir > 0 ? 0.5 : 2.7)
  }
}
function wheel(b: Shop, s: number, h: number, r: number) {
  const n = radial(s),
    a = east(s),
    p = rim(s, h, 975)
  b.cyl(lead, rim(s, h, 936), n, r * 0.99, 33, 28)
  b.cyl(brass, rim(s, h, 941), n, r * 0.57, 47, 24)
  b.ring(red, p, n, r, r * 0.118, 32)
  b.ring(clay, p, n, r * 0.817, r * 0.041, 32)
  for (let i = 0; i < 4; i++) {
    const f = (i * Math.PI) / 4 + 0.23
    const d = a.clone().multiplyScalar(Math.cos(f)).addScaledVector(sky, Math.sin(f))
    b.cyl(red, p, d, r * 0.064, r * 2, 8)
  }
  b.cyl(clay, p, n, r * 0.28, r * 0.26)
  b.cyl(zinc, p.clone().addScaledVector(n, r * 0.14), n, r * 0.14, r * 0.185, 6)
}

function ties(b: Shop) {
  for (let i = 0; i < 16; i++) {
    const s = (i * turn) / 16 + 113
    for (const sign of pair) {
      const x = s + sign * 24
      b.slab(cast, x, 0, 938, 10, 392, 22)
      b.slab(lead, x, 0, 949, 14, 390, 7)
      b.slab(zinc, x, 0, 954, 3, 383, 4)
      for (const h of [-193, -36, 132, 191]) {
        b.slab(cast, x, h, 970, 29, 19, 9)
        for (const y of [-4, 4]) b.cyl(zinc, rim(x, h + y, 977), radial(s), 2, 5, 6)
      }
      if (i % 3 === 1) {
        b.cyl(i % 2 ? cream : red, rim(x, 0, 965), sky, 8, 403)
        b.cyl(coal, rim(x, 114, 965), sky, 11, 21)
      }
    }
    for (let j = 0; j < 6; j++)
      b.slab(j % 2 ? coal : brass, s, (j - 2.5) * 70, 965, 6, 85, 7, j % 2 ? 0.54 : -0.54)
    b.slab(lead, s, 57, 973, 49, 72, 10)
    for (let j = 0; j < 4; j++) b.slab(zinc, s, 68 - j * 5, 980, 36, 2, 3)
    b.slab(warm, s, 31, 980, 24, 6, 2)
    b.lamp(rim(s, 31, 987), 69, true)
    b.slab(ruby, s, 180, 979, 9, 5, 6)
    b.lamp(rim(s, 180, 983), 61, true, i + 1)
  }
}
// One-gauge inspection line on the trusses, just outside the pressure locks.
// The closely spaced windows are a human-scale reference when reading the globe.
function viaduct(b: Shop) {
  for (const [radius, depth, h, c] of [
    [993, 7, -180, lead],
    [991, 2.6, -172, pipe],
    [1002, 2.1, -173, zinc],
    [1000, 2.6, -191, cast]
  ]) {
    b.skin(c, new T.TorusGeometry(radius, depth, 6, 264).rotateX(Math.PI * 0.5).translate(0, h, 0))
  }
  for (const s of space(148)) {
    b.slab(lead, s, -184, 970, 5.5, 10, 69)
    b.rod(cast, rim(s, -208, 923), rim(s, -185, 994), 3.6, 6)
    b.slab(coal, s, -179, 997, 7, 8, 29)
  }
}
function inspectors(b: Shop) {
  for (const start of space(5)) {
    const y = -154,
      radius = 992
    for (let i = 0; i < 3; i++) {
      const a = start - 86 * i
      b.slab(black, a, y - 12, radius, 83, 5, 21)
      b.slab(coal, a, y - 7, radius, 89, 8, 16)
      b.slab(i === 0 ? hazard : zinc, a, y, radius, 81, 21, 19)
      b.slab(lead, a, y + 6, radius, 80.5, 7, 19.6)
      b.slab(coal, a, y + 10.8, radius, 52, 3, 14)
      b.slab(pipe, a + 13, y + 13, radius, 21, 3, 9)
      b.slab(red, a, y - 7, radius + 10, 80, 3.6, 1.5)
      b.slab(black, a, y + 3, radius + 10, 81, 10, 2)
      for (let j = -3; j <= 3; j++) {
        const x = a + j * 10.7
        const lit = b.random()
        b.slab(lit < 0.18 ? cast : lit < 0.74 ? warm : cool, x, y + 3, radius + 11.5, 7.4, 6.6, 1.1)
        if (lit > 0.85) b.lamp(rim(x, y + 3, radius + 14), 26, false)
      }
      for (const side of pair) {
        b.slab(coal, a + side * 31, y - 9, radius + 8, 8, 9, 6)
        b.cyl(black, rim(a + side * 29, y - 12, radius + 9), radial(a + side * 29), 4.5, 8, 10)
      }
    }
    b.slab(hazard, start + 43, y - 4, radius, 11, 12, 20)
    b.slab(lead, start + 40, y + 1, radius, 8, 8, 20)
    b.slab(cool, start + 45, y - 2, radius + 11, 8, 4, 2)
    b.lamp(rim(start + 50, y, radius + 14), 135, false)
    b.lamp(rim(start + 62, y, radius + 15), 72, false)
    b.slab(ruby, start - 212, y - 4, radius + 11, 5, 6, 2)
    b.lamp(rim(start - 214, y - 4, radius + 12), 63, true)
  }
}

export function works(light: Light, clock: Float, open: Float) {
  const b = new Shop(light, clock, open)
  ironwork(b)
  bends(b)
  ties(b)
  viaduct(b)
  walkway(b, -164, 943, 90)
  walkway(b, 126, 901, 86)
  // Index the travelling bore to the longitude of the selected station.
  const drum = new Shop(light, clock, open)
  for (const city of trunks)
    iris(drum, city.lng * RAD * 1000, boreY(city), boreR(city), mainBore(city) ? hazard : clay)
  bracket(drum)
  const sign = signage()
  for (const s of [80, 22, 174, -16, -96, -158]) wheel(drum, s * RAD * 1000, -23, 70)
  const train = new Shop(light, clock, open)
  inspectors(train)
  const main = b.finish(),
    rotor = drum.finish(),
    motor = train.finish()
  rotor.group.scale.setScalar(1)
  motor.group.scale.setScalar(1)
  rotor.group.add(sign.panel)
  main.group.add(rotor.group, motor.group)
  return { ...main, rotor, motor, sign }
}
