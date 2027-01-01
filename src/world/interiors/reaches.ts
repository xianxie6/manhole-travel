import * as T from 'three'
import type { Tunnel } from '../tunnel'
import { pi, v, group, mesh, drawTex, tau, type Kit } from '../kit'
import type { ClockUniform } from '../chambers'
import { foundry } from '../film/works'
import type { Theme } from '../../game/network'
import { archBlocks, colonnade, grating, reliefStone } from './courses'
import { icefall, roots, rubble } from './formations'
import { hexFlange, baySet, transform } from './assembly'

export interface Metals {
  iron: T.Material
  brass: T.Material
  coal: T.Material
}
function scaffold(k: Kit, metals: Metals, dock: boolean) {
  const { iron, brass, coal } = metals
  const frame = new T.Group()
  const paint = dock ? k.mat(0xc77222, 0.42, 0.54) : iron
  const stripe = k.lit(dock ? 0xff9934 : 0x9ce8ff, 2.372)
  for (const s of [-1, 1]) {
    const side = group(frame)
    const railPoints = [
      [3.29, 0.061],
      [3.78, 1.331],
      [3.813, 4.327],
      [2.253, 6.371],
      [0, 6.482]
    ]
    for (let j = 1; j < railPoints.length; j++) {
      const [x1, y1] = railPoints[j - 1],
        [x2, y2] = railPoints[j]
      for (const z of [-0.214, 0.214]) {
        k.beam(side, iron, 0.243, 0.092, v(s * x1, y1, z), v(s * x2, y2, z))
        k.beam(side, paint, 0.116, 0.049, v(s * (x1 - 0.134), y1, z), v(s * Math.max(0, x2 - 0.134), y2, z))
      }
      k.beam(side, coal, 0.088, 0.421, v(s * x1, y1, 0), v(s * x2, y2, 0))
      const n = Math.ceil(Math.hypot(x1 - x2, y2 - y1) * 2.47)
      for (let i = 0; i < n; i++) {
        const xa = x1 + ((x2 - x1) * i) / n,
          ya = y1 + ((y2 - y1) * i) / n
        k.beam(
          side,
          brass,
          0.048,
          0.057,
          v(s * xa, ya, i % 2 ? 0.18 : -0.18),
          v(s * (xa + (x2 - x1) / n), ya + (y2 - y1) / n, i % 2 ? -0.18 : 0.18)
        )
      }
    }
    k.box(side, paint, 0.297, 0.73, 0.61, s * 3.76, 1.426)
    k.box(side, coal, 0.351, 0.761, 0.48, s * 3.71, 4.158)
    k.box(side, stripe, 0.073, 0.476, 0.363, s * 3.505, 4.159)
    for (let i = 0; i < 5; i++) {
      const b = k.box(side, i % 2 === 0 ? coal : brass, 0.066, 0.099, 0.447, s * 3.56, 1.426 + (i - 2) * 0.121)
      b.rotation.x = -0.227
    }
    const hoist = group(frame, 2.746 * s, 5.676)
    k.cyl(hoist, iron, 0.429, 0.429, 0.34, 0, 0, 0.287, 18).rotation.x = pi / 2
    k.ring(hoist, brass, 0.311, 0.047, 0, 0, 0.47)
    k.cyl(hoist, coal, 0.168, 0.168, 0.31, 0, 0, 0.398, 8).rotation.x = pi / 2
    if (dock) {
      k.cyl(hoist, iron, 0.036, 0.036, 1.851, 0.238 * s, -0.979, 0.399)
      k.ring(hoist, brass, 0.167, 0.042, 0.239 * s, -1.964, 0.399, 16, pi * 1.68).rotation.z = pi * 0.68
    }
  }
  return frame
}

function timberBay(k: Kit, m: Metals, wood: T.Material, red: boolean) {
  const frame = new T.Group()
  const lantern = k.lit(red ? 0xff662b : 0x72eecf, 2.52)
  for (let s of [-1, 1]) {
    const unit = group(frame, s * 3.707, 0, 0)
    k.cyl(unit, wood, 0.173, 0.214, 5.512, 0, 2.832, 0, 12)
    k.cyl(unit, m.iron, 0.327, 0.359, 0.821, 0, 0.41, 0, 10)
    for (let y of [1.113, 3.883, 4.661, 4.849]) k.cyl(unit, m.brass, 0.248, 0.251, 0.113, 0, y, 0, 12)
    for (let i = 0; i < 4; i++) {
      k.box(unit, i % 2 ? wood : m.iron, 0.679 + 0.237 * i, 0.127, 0.471, -s * i * 0.174, 4.771 + 0.171 * i, 0)
      k.box(unit, m.brass, 0.087, 0.141, 0.521, -s * (0.27 + 0.316 * i), 4.782 + 0.171 * i, 0)
    }
    k.beam(unit, wood, 0.233, 0.213, v(0, 3.91, 0.127), v(-s * 1.37, 5.46, 0.127))
    k.beam(unit, wood, 0.303, 0.226, v(0, 4.812, -0.127), v(-s * 2.721, 6.364, -0.127))
    const cage = group(unit, -s * 1.583, 4.511, 0)
    k.cyl(cage, m.iron, 0.026, 0.026, 1.19, 0, 0.674, 0, 8)
    k.ball(cage, lantern, 0.278, 0.425, 0.278, 0, -0.062, 0, 16)
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3
      const pts = Array.from({ length: 7 }, (_, j) =>
        v(
          0.28 * Math.cos(a) * Math.sin((pi * j) / 6),
          0.427 * Math.cos((pi * j) / 6) - 0.062,
          0.28 * Math.sin(a) * Math.sin((pi * j) / 6)
        )
      )
      k.tube(cage, m.iron, 0.014, pts, 5, 7)
    }
    for (const j of [-1, 1]) k.cyl(cage, m.brass, 0.191, 0.192, 0.087, 0, 0.383 * j - 0.062, 0, 12)
    k.cyl(cage, wood, 0.047, 0.08, 0.279, 0, -0.644, 0, 7)
  }
  k.box(frame, wood, 7.043, 0.361, 0.394, 0, 5.543)
  k.box(frame, m.brass, 6.86, 0.068, 0.418, 0, 5.431)
  k.box(frame, wood, 4.713, 0.318, 0.325, 0, 6.317)
  return frame
}

function pressure(k: Kit, m: Metals) {
  const g = new T.Group()
  k.cyl(g, m.iron, 0.527, 0.561, 3.914, 0, 0, -0.438, 22).rotation.y = pi / 2
  k.cyl(g, m.coal, 0.739, 0.657, 0.553, 0, 0, -0.177, 22).rotation.x = pi / 2
  for (const h of [-1, 1]) {
    const fitting = group(g, 0, h * 1.59, -0.437)
    fitting.rotation.x = pi * 0.5
    hexFlange(k, fitting, m.iron, m.brass, 0.569, 0, 10)
  }
  k.ring(g, m.brass, 0.607, 0.069, 0, 0, 0.149)
  const dial = k.own(
    drawTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d2c39c'
      ctx.fillRect(0, 0, w, h)
      ctx.translate(128, 128)
      for (let i = 0; i < 51; i++) {
        ctx.save()
        ctx.rotate(-2.36 + 0.0944 * i)
        ctx.fillStyle = i < 37 ? '#14282c' : '#ac3520'
        ctx.fillRect(-1.8, -108, 3.6, i % 5 === 0 ? 26 : 13)
        ctx.restore()
      }
      ctx.font = 'bold 17px "DIN Alternate",sans-serif'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#182b29'
      ctx.fillText('kPa', 0, 55)
      ctx.fillStyle = '#a72a14'
      ctx.rotate(0.656)
      ctx.fillRect(-4, -85, 8, 112)
      ctx.fillStyle = '#171f1c'
      ctx.beginPath()
      ctx.arc(0, 0, 14, 0, tau)
      ctx.fill()
    })
  )
  mesh(
    g,
    k.shape('gage', () => new T.CircleGeometry(0.568, 36)),
    k.own(new T.MeshBasicMaterial({ map: dial })),
    0,
    0,
    0.19
  )
  k.box(g, k.lit(0xffb146, 3.14), 0.347, 0.067, 0.077, 0, 0.697, 0.168)
  return g
}

function ironBay(k: Kit, m: Metals, host: Tunnel, theme: Theme) {
  const top = new T.Group()
  const rib = archBlocks(k, 4.11, 4.811, 0.136, 23, 1.961, 781)
  mesh(top, rib, theme === 'alpine' ? reliefStone(host, 0x9dc5dc, 0x466e8b, 1.33) : m.brass, 0, 3.19)
  const cyan = k.lit(theme === 'alpine' ? 0x9cdbff : 0x68f4d4, 2.42)
  for (const r of [4.048, 4.31]) {
    k.ring(top, r < 4.1 ? cyan : m.iron, r, r < 4.1 ? 0.032 : 0.057, 0, 3.19, 0.197, 56, 4.486).rotation.z =
      pi * 0.5 - 2.243
  }
  for (let j = -9; j <= 9; j++) {
    const a = j * 0.226
    const lug = group(top, 4.083 * Math.sin(a), 3.19 + 4.083 * Math.cos(a))
    lug.rotation.z = -a
    k.box(lug, m.iron, 0.124, 0.471, 0.418)
    k.cyl(lug, m.brass, 0.04, 0.042, 0.467, 0, 0, 0, 7).rotation.x = pi / 2
  }
  return top
}
function channelRails(host: Tunnel, m: Metals) {
  const { k, scene, track, ride } = host
  if (!ride.school && !ride.stone && !ride.calm) return
  const sub = group(scene)
  const last = ride.length + 14
  for (const dir of [-1, 1]) {
    for (const y of [0.257, 0.855]) {
      const path = []
      for (let s = -12; s <= last; s += 2) path.push(track.basis(s).xy(3.249 * dir, y))
      k.tube(sub, y > 0.3 ? m.brass : m.iron, 0.048, path, 6, path.length - 1)
    }
    for (let s = -8; s < last; s += 3.257) {
      const pole = group(sub)
      track.put(pole, s, 3.247 * dir, 0)
      k.cyl(pole, m.iron, 0.051, 0.073, 0.913, 0, 0.456, 0, 8)
      k.cyl(pole, m.brass, 0.096, 0.096, 0.103, 0, 0.844, 0, 8)
      k.cyl(pole, k.lit(ride.school ? 0x85faff : 0xffbc63, 2.81), 0.068, 0.067, 0.052, 0, 0.912, 0, 8)
    }
  }
  k.batch(sub)
}
export function reaches(host: Tunnel, clock: ClockUniform) {
  const { ride, k, stage, track } = host
  if (ride.kind === 'junction' || track.art.legacy) return
  const m: Metals = {
    iron: foundry(k, 0x74787c, stage.weathering, 1, 0.51),
    brass: foundry(k, 0xb17e48, stage.weathering, 1, 0.67),
    coal: foundry(k, 0x383634, stage.weathering)
  }
  const red = k.mat(0xa53211, 0.46, 0.18)
  const lookup = new Map<string, { part: T.Group; range: number; stops: { s: number; m: T.Matrix4 }[] }>()
  function place(key: string, create: () => T.Group, s: number, x = 0, y = 0, rot = 0, range = 62) {
    if (!lookup.has(key)) lookup.set(key, { part: create(), range, stops: [] })
    const f = track.basis(s)
    lookup
      .get(key)!
      .stops.push({ s, m: transform(...f.xy(x, y).toArray(), Math.atan2(-f.forward.x, -f.forward.z) + rot) })
  }
  const wallStone = reliefStone(
    host,
    ride.school ? 0x587787 : 0xb37c4f,
    ride.school ? 0x253044 : 0x4c382d,
    0.89
  )
  const rough = reliefStone(host, 0xd48a56, 0x5d2815, 1.53)
  for (let s = -12; s < ride.length + 56; s += 12) {
    if (track.inside(s + 4) || track.inside(s - 3)) continue
    const theme = track.art.reach(s).family
    const side = (s / 12 + track.art.route) % 2 ? -1 : 1
    const cycle = Math.floor((s + 48) / 12)
    if (ride.ochre) {
      place('clay' + (cycle % 2), () => rubble(host, rough, (cycle % 2) + 2), s, 0, 0, 0, 43)
      continue
    }
    if (track.art.arched(s)) {
      const sun = theme === 'sun' && !ride.stone && !ride.school
      const angle = ride.school ? 24 : 12
      if (s % angle === 0)
        place('arch' + sun, () => colonnade(host, m, sun ? rough : wallStone, sun, ride.school), s)
      if (theme === 'garden' && !track.art.heritage) {
        place('leaves' + (cycle % 2), () => roots(host, clock, cycle % 2), s + 1.647, 0, 0, 0, 42)
      } else if (!ride.school && (!ride.stone || ![75, 188, 306].some((t) => Math.abs(t - (s + 6)) < 5))) {
        place(
          'grille',
          () => grating(k, m.iron, m.brass, theme !== 'stone'),
          s + 6,
          side * 4.244,
          2.174,
          -side * 1.473,
          45
        )
      }
      if (sun) place('pebbles', () => rubble(host, rough, 8), s, 0, 0, 0, 41)
    } else if (theme === 'alpine') {
      place('drip' + (cycle % 2), () => icefall(host, cycle % 2), s + 2.471, 0, 0, 0, 43)
      if (cycle % 2 === 0) place('frost', () => ironBay(k, m, host, theme), s)
    } else if (theme === 'canal') {
      place('timber', () => timberBay(k, m, red, true), s + 2.751)
    } else if (theme === 'lake') {
      if (cycle % 2) place('aquatic', () => ironBay(k, m, host, theme), s)
      else place('jade', () => timberBay(k, m, m.coal, false), s + 2.647)
    } else {
      place('bay' + theme, () => scaffold(k, m, theme === 'port'), s + 1.36)
      if (cycle % 2 === 1) place('gauge', () => pressure(k, m), s + 4.43, side * 3.844, 2.32, -side * 1.268, 42)
    }
  }
  channelRails(host, m)
  const clusters = Array.from(lookup.values(), (p) => baySet(host, p.part, p.stops, p.range))
  return (s: number, h: number) => {
    for (const show of clusters) show(s, h)
  }
}
