import * as T from 'three'
import { type Kit, group, mesh, pi, tau, v, triangles } from '../kit'
import type { Tunnel } from '../tunnel'
import { vapour, type Vent } from './vapour'
import { baySet, transform } from '../interiors/assembly'

type Finish = { iron: T.Material; brass: T.Material; black: T.Material; zinc: T.Material }

// Local +Z points towards the rider. The two return bends penetrate
// separate bolted sockets at the radii of the upper and lower shell.
function bypass(k: Kit, { iron, brass, black, zinc }: Finish) {
  const p = new T.Group()
  const hand = k.mat(0xa33d1c, 0.32, 0.51)
  const axis = (m: T.Material, r: number, d: number, x: number, y: number, z: number, n = 12) =>
    (k.cyl(p, m, r, r, d, x, y, z, n).rotation.x = pi / 2)
  k.tube(
    p,
    iron,
    0.149,
    [
      v(0, -0.96, -0.84),
      v(0, -0.96, -0.454),
      v(0, -0.937, -0.233),
      v(0, -0.813, -0.101),
      v(0, -0.66, -0.082),
      v(0, 0.64, -0.082),
      v(0, 0.823, -0.117),
      v(0, 0.933, -0.241),
      v(0, 0.96, -0.494),
      v(0, 0.96, -1.071)
    ],
    16,
    30
  )
  for (const side of [-1, 1]) {
    const y = side * 0.96,
      z = side > 0 ? -0.707 : -0.247
    axis(iron, 0.259, 0.18, 0, y, z, 22)
    axis(brass, 0.227, 0.056, 0, y, z + 0.104, 22)
    axis(black, 0.179, 0.049, 0, y, z + 0.148, 20)
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8
      axis(zinc, 0.024, 0.103, 0.192 * Math.sin(a), y + 0.192 * Math.cos(a), z + 0.116, 6)
    }
    for (const dy of [-0.057, 0.057]) k.cyl(p, iron, 0.224, 0.219, 0.086, 0, side * 0.49 + dy, -0.082, 22)
    k.cyl(p, black, 0.211, 0.211, 0.039, 0, side * 0.49, -0.082, 18)
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8
      k.cyl(p, brass, 0.021, 0.022, 0.242, 0.187 * Math.cos(a), side * 0.49, 0.187 * Math.sin(a) - 0.082, 6)
    }
    k.cyl(p, zinc, 0.16, 0.16, 0.047, 0, side * 0.652, -0.082, 16)
  }
  k.ball(p, iron, 0.231, 0.287, 0.221, 0, 0, -0.082, 18)
  axis(black, 0.201, 0.115, 0, 0, 0.107, 24)
  axis(brass, 0.188, 0.064, 0, 0, 0.171, 24)
  axis(zinc, 0.074, 0.264, 0, 0, 0.29)
  k.ring(p, hand, 0.371, 0.044, 0, 0, 0.389, 36)
  for (let j = 0; j < 6; j++) {
    const a = (tau * j) / 6
    k.bar(p, hand, 0.024, v(0, 0, 0.33), v(0.365 * Math.sin(a), 0.365 * Math.cos(a), 0.389), 8, 0.019)
    axis(zinc, 0.023, 0.072, 0.152 * Math.sin(a), 0.152 * Math.cos(a), 0.192, 6)
  }
  axis(hand, 0.081, 0.105, 0, 0, 0.37)
  axis(brass, 0.047, 0.066, 0, 0, 0.439, 6)
  return p
}

// Inspection shutter. The deep throat penetrates the liner and the
// inward sloping blades overlap, leaving the interior of the duct black.
function louvres(k: Kit, { black, brass, zinc, iron }: Finish) {
  const p = new T.Group()
  k.box(p, iron, 1.52, 1.257, 0.565, 0, 0, -0.307)
  k.box(p, black, 1.481, 1.206, 0.101, 0, 0, -0.039, 0.027)
  const shade = k.mat(0x0e1316, 0.81, 0.19)
  k.box(p, shade, 1.272, 1.007, 0.026, 0, 0, 0.017)
  for (let j = 0; j < 8; j++) {
    const y = -0.426 + 0.118 * j
    k.box(p, iron, 1.229, 0.061, 0.143, 0, y, 0.076).rotation.x = 0.515
    k.box(p, zinc, 1.225, 0.014, 0.019, 0, y - 0.022, 0.145)
  }
  for (const sign of [-1, 1]) {
    k.box(p, iron, 1.398, 0.089, 0.221, 0, sign * 0.549, 0.062)
    k.box(p, zinc, 0.092, 1.176, 0.187, sign * 0.66, 0, 0.07)
    k.box(p, black, 0.051, 1.071, 0.054, sign * 0.37, 0, 0.154)
    for (const side of [-1, 0, 1]) {
      k.cyl(p, black, 0.045, 0.048, 0.024, sign * 0.659, side * 0.512, 0.164, 10).rotation.x = pi / 2
      k.cyl(p, brass, 0.03, 0.034, 0.052, sign * 0.659, side * 0.512, 0.178, 6).rotation.x = pi / 2
    }
    k.cyl(p, brass, 0.057, 0.057, 0.186, -0.708, 0.313 * sign, 0.112, 10)
    k.cyl(p, iron, 0.031, 0.031, 0.221, -0.708, 0.313 * sign, 0.112, 8)
  }
  k.cyl(p, iron, 0.026, 0.026, 0.353, 0.552, 0, 0.245, 10)
  for (const sign of [-1, 1]) {
    k.bar(p, iron, 0.031, v(0.552, 0.169 * sign, 0.246), v(0.631, 0.169 * sign, 0.127))
    k.cyl(p, brass, 0.035, 0.035, 0.05, 0.552, 0.156 * sign, 0.245, 8)
  }
  return p
}

function hoop(k: Kit, m: Finish) {
  const part = new T.Group(),
    angle = Math.acos(-3.19 / 4.72)
  // Rolled channel with two flanges. A flat washer carries each hex nut.
  const path = [
    [4.694, -0.207],
    [4.535, -0.207],
    [4.508, -0.176],
    [4.508, -0.13],
    [4.552, -0.108],
    [4.552, 0.108],
    [4.508, 0.13],
    [4.508, 0.176],
    [4.535, 0.207],
    [4.694, 0.207]
  ]
  const points: number[] = [],
    idx: number[] = []
  for (let j = 0; j <= 66; j++) {
    const a = angle * ((2 * j) / 66 - 1)
    for (const [i, [r, z]] of path.entries()) {
      const b = points.length / 3,
        c = b - path.length
      points.push(r * Math.sin(a), 3.19 + r * Math.cos(a), z)
      if (j && i) idx.push(c - 1, b - 1, b, b, c, c - 1)
    }
  }
  const channel = k.own(triangles(points, undefined, idx))
  mesh(part, channel, m.iron)
  for (let i = -13; i <= 13; i++) {
    const w = i * 0.17,
      g = group(part, 4.542 * Math.sin(w), 3.19 + 4.542 * Math.cos(w))
    g.rotation.z = -w
    k.cyl(g, m.black, 0.083, 0.082, 0.018, 0, -0.009, 0, 10)
    k.cyl(g, m.zinc, 0.052, 0.061, 0.064, 0, -0.046, 0, 6)
    k.cyl(g, m.brass, 0.032, 0.032, 0.013, 0, -0.084, 0, 8)
  }
  return part
}

function lantern(k: Kit, { black, brass, zinc }: Finish) {
  const p = new T.Group()
  for (const y of [-0.201, -0.066, 0.069, 0.13])
    k.ring(p, black, 0.164, 0.012, 0, y, 0, 18).rotation.x = pi * 0.5
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8
    k.cyl(p, black, 0.009, 0.011, 0.417, 0.162 * Math.cos(a), -0.029, 0.162 * Math.sin(a), 5)
  }
  k.cyl(p, brass, 0.111, 0.212, 0.122, 0, 0.194, 0, 18)
  k.cyl(p, black, 0.212, 0.226, 0.03, 0, 0.142, 0, 20)
  // Anchor plate against the rolled channel and an offset mounting arm.
  k.box(p, black, 0.117, 0.427, 0.246, 0, 0.242, -0.388)
  k.box(p, brass, 0.099, 0.075, 0.421, 0, 0.274, -0.229)
  k.beam(p, black, 0.039, 0.041, v(0, 0.276, -0.156), v(0, 0.086, -0.394))
  for (const y of [0.083, 0.396]) k.cyl(p, zinc, 0.032, 0.032, 0.148, 0, y, -0.339, 6).rotation.x = pi / 2
  return p
}

function catEye(k: Kit, m: Finish, side: number) {
  const body = new T.Group()
  // Recessed amber lenses inside a cast housing. In the handrail post the
  // bottom feet reach down to the kerb, even in a glazed section.
  k.box(body, m.black, 1.015, 0.465, 0.132, 0, 0, -0.08, 0.037)
  k.box(body, m.zinc, 0.99, 0.435, 0.101, 0, 0, -0.047, 0.03)
  k.box(body, m.black, 0.93, 0.384, 0.083, 0, 0, -0.017, 0.016)
  const lens = k.lit(0xff8a1d, 2.27)
  const core = k.lit(0xffcf72, 2.07)
  for (const i of [-1, 1]) {
    k.box(body, m.iron, 0.157, 0.302, 0.073, i * 0.316, -0.219, -0.104)
    for (const j of [-1, 1]) {
      const x = i * 0.175,
        y = j * 0.079
      k.box(body, lens, 0.291, 0.084, 0.024, x, y, 0.033).rotation.z = side * j * 0.624
      k.box(body, core, 0.282, 0.031, 0.027, x, y, 0.037).rotation.z = side * j * 0.624
      k.cyl(body, m.zinc, 0.022, 0.022, 0.033, i * 0.424, j * 0.148, 0.031, 6).rotation.x = pi / 2
    }
  }
  return body
}

function cover(k: Kit, m: Finish) {
  const lid = new T.Group()
  for (let j = -4; j <= 4; j++) {
    const w = Math.sqrt(0.84 - j * j * 0.0324) * 2
    k.box(lid, m.black, w, 0.076, 0.056, 0, 0, j * 0.18)
  }
  k.ring(lid, m.brass, 0.956, 0.058, 0, 0.002, 0, 32).rotation.x = pi * 0.5
  k.cyl(lid, m.iron, 1.081, 1.124, 0.133, 0, 0.025, 0, 36, true)
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16
    k.cyl(lid, m.zinc, 0.033, 0.039, 0.09, 1.032 * Math.sin(a), -0.035, 1.032 * Math.cos(a), 6)
  }
  return lid
}

// A bundle between consecutive saddles. Bends are evaluated on the actual
// track, not along the tangent of a straight, repeated six metre module.
function harness(host: Tunnel, m: Finish) {
  const { k, scene, track, ride } = host
  if (ride.kind === 'junction' || track.art.heritage) return
  const wires = group(scene)
  const side = 1
  const active = (s: number) =>
    !track.inside(s) &&
    !track.glass(s) &&
    (track.art.legacy || ['port', 'skyline'].includes(track.art.reach(s).family))
  function saddle(s: number, terminal: boolean) {
    const clip = group(wires)
    track.put(clip, s, 4.141 * side, 4.602)
    k.box(clip, m.iron, 0.403, 0.061, 0.134)
    k.box(clip, m.brass, 0.059, 0.195, 0.125, -0.18, -0.067)
    k.box(clip, m.black, 0.328, 0.039, 0.127, 0, -0.144)
    k.box(clip, m.iron, 0.347, 0.161, 0.084, 0.247, 0.008)
    if (terminal) {
      k.box(clip, m.iron, 0.528, 0.335, 0.253, 0.092, -0.069)
      k.box(clip, m.black, 0.052, 0.281, 0.207, -0.183, -0.067)
      for (const dz of [-0.068, 0.068])
        for (const y of [-0.149, 0.011])
          k.cyl(clip, m.brass, 0.018, 0.021, 0.042, -0.208, y, dz, 6).rotation.z = pi / 2
    }
  }
  for (let s = -12; s < ride.length + 42; s += 6) {
    if (!active(s) || !active(s + 6)) continue
    saddle(s, !active(s - 6))
    if (!active(s + 12) || s + 6 >= ride.length + 42) saddle(s + 6, true)
    for (let i = 0; i < 3; i++) {
      const points: T.Vector3[] = []
      const stretch = 0.212 + 0.109 * Math.sin(0.23 * s + i * 0.63) + 0.053 * i
      for (let j = 0; j <= 8; j++) {
        const u = j / 8
        const span = u * (1 - u) * 4
        points.push(
          track.basis(s + u * 6).xy(side * (4.037 + i * 0.087 - span * 0.065), 4.513 - span * stretch)
        )
      }
      k.tube(wires, i === 2 ? m.brass : m.black, i === 0 ? 0.039 : 0.027, points, 6, 8)
    }
  }
  k.batch(wires, false)
  host.mirror.special.push(wires)
}

export function plant(host: Tunnel, m: Finish) {
  const { k, track, ride } = host
  const sets = new Map<
    string,
    { part: T.Group; stops: { s: number; m: T.Matrix4 }[]; range: number; reflected: boolean }
  >()
  const mount = (
    name: string,
    make: () => T.Group,
    s: number,
    x = 0,
    y = 0,
    angle = 0,
    range = 50,
    reflected = false
  ) => {
    if (!sets.has(name)) sets.set(name, { part: make(), stops: [], range, reflected })
    const f = track.basis(s),
      rot = Math.atan2(-f.forward.x, -f.forward.z)
    sets.get(name)!.stops.push({ s, m: transform(...f.xy(x, y).toArray(), rot + angle) })
  }
  const vents: Vent[] = []
  const junction = ride.kind === 'junction'
  // Leave the working shutoff and pressure dial a clear silhouette at either
  // end of a repair spur, including when approaching a previously fixed leak.
  const serviceArea = (at: number) =>
    ride.kind === 'local' &&
    ((typeof ride.start === 'number' && Math.abs(at) < 6.1) ||
      (typeof ride.end === 'number' && Math.abs(ride.length - at) < 6.1))
  harness(host, m)
  for (let s = -12; s < ride.length + (junction ? 6 : 66); s += 6) {
    if (
      (ride.school && s % 24 !== 0) ||
      (junction && s > 4) ||
      track.inside(s) ||
      (track.art.heritage && s % 12 !== 0)
    )
      continue
    const glass = track.glass(s)
    if (glass && s % 12 !== 0) continue
    const arch = track.art.arched(s) && s % 12 === 0
    if (!arch) {
      mount('hoop', () => hoop(k, m), s)
      for (const side of [-1, 1]) {
        mount('lamp', () => lantern(k, m), s, side * 4.09, 3.52, (-side * pi) / 2, 43)
        const at = s - 1.51 * side
        if (
          !glass &&
          !serviceArea(at) &&
          !track.glass(at) &&
          !track.inside(at) &&
          !track.art.heritage &&
          !junction &&
          !track.art.arched(s) &&
          (s / 6 + 2 * side + 5) % 3 === 0 &&
          !ride.markers.some((o) => o.kind === 'jet' && Math.abs(o.s - at) < 2.25)
        ) {
          mount('bypass', () => bypass(k, m), at, side * 3.908, 2.068, (-side * pi) / 2, 47, true)
        }
      }
      if (
        !junction &&
        !glass &&
        !ride.school &&
        !ride.stone &&
        !ride.calm &&
        !track.art.heritage &&
        (s + 30) % 36 === 0 &&
        (track.art.legacy || ['port', 'skyline'].includes(track.art.reach(s).family))
      ) {
        const u = s + 2.673
        if (
          !serviceArea(u) &&
          !track.glass(u) &&
          !track.inside(u) &&
          !track.art.arched(u) &&
          !ride.markers.some((o) => o.kind === 'jet' && Math.abs(o.s - u) < 2.587)
        ) {
          mount('shutter', () => louvres(k, m), u, -4.284, 2.193, pi / 2, 54, true)
          const f = track.basis(u)
          vents.push({ origin: f.xy(-4.121, 2.259), direction: f.right.clone(), size: 1.183 })
        }
      }
      if (!junction && !ride.school && !ride.stone && !ride.calm) {
        const side = Math.sign(Math.sin(s * 0.06)) || 1
        for (const t of [s + 0.71, s + 3.61]) {
          if (
            serviceArea(t) ||
            track.inside(t) ||
            ride.markers.some((o) => o.kind === 'jet' && Math.abs(o.s - t) < 1)
          )
            continue
          mount('lamp' + side, () => catEye(k, m, side), t, side * 3.38, 0.543, (-side * pi) / 2, 77, true)
        }
      }
    }
    if (!glass && !ride.school && !track.inside(s + 2) && s % 24 === 0)
      mount('grate', () => cover(k, m), s + 2, 0, 7.424)
  }
  if (vents.length && !host.stage.low && !host.stage.settings.gentle) {
    const steam = vapour(k, host.scene, vents, host.mirror.params.now, host.stage.weathering)
    host.mirror.special.push(steam)
  }
  const groups = Array.from(sets.values(), ({ part, stops, range, reflected }) =>
    baySet(host, part, stops, range, reflected)
  )
  return (s: number, h: number) => {
    for (const apply of groups) apply(s, h)
  }
}
