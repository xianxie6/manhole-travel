import type * as T from 'three'
import { type Kit, type Obj, group, pi } from '../kit'
import { bridgeHalf, bridges, type Layout } from '../../game/street'
import { buildingType, type Type } from './style'
import { Fixtures } from './fixtures'

// Infill sits on the water side of the existing curb. The mesh stops at the
// exact ends of each crossing, including the narrow interval by the north quay.
export function parapets(canal: boolean) {
  const stops = canal ? [...bridges].sort((a, b) => a - b) : []
  const cuts = [-66, ...stops.flatMap((z) => [z - bridgeHalf - 0.12, z + bridgeHalf + 0.12]), 66]
  const spans: { start: number; step: number; count: number }[] = []
  for (let i = 0; i < cuts.length; i += 2) {
    const start = cuts[i],
      length = cuts[i + 1] - start
    const count = Math.max(1, Math.round(length / 2.43))
    spans.push({ start, step: length / count, count })
  }
  return spans
}

const bronze = 0xb7884e
const slate = 0x303941
const trim = 0x9c7549
const iron: Record<Type, number> = {
  bund: 0x414449,
  timber: 0x584430,
  machiya: 0x762c23,
  terrace: 0x1a3835,
  mansard: 0x2b4544,
  portico: 0x504738,
  colonial: 0x4e3935,
  medina: 0x975f33,
  veranda: 0x264c47,
  deco: 0x264148,
  harbour: 0x425360,
  chalet: 0x644134,
  loft: 0x343638
}
export function riverEdge(k: Kit, root: Obj, layout: Layout, stone: T.Material) {
  const t = buildingType(layout.city)
  const cast = iron[t]
  const chalk = t === 'medina' ? 0xd3a879 : t === 'colonial' ? 0xd5c6ad : 0xc0b7a4
  const posts = t === 'mansard' || t === 'portico' || t === 'medina' || t === 'colonial' || t === 'timber'
  const wood = t === 'machiya' || t === 'chalet'
  const port = t === 'harbour' || t === 'loft' || t === 'veranda'
  const f = new Fixtures(k, root)
  for (const side of layout.canal ? [1, -1] : [1]) {
    const x = side === 1 ? -0.17 : 14.17
    k.box(root, stone, 0.6, 1.3, 132, x, -0.62, 0)
    // Raise the capping stone slightly. Each bay has a separate drip edge,
    // shadow joint and foot, instead of a luminous strip around the district.
    for (const { start, step: L, count } of parapets(layout.canal)) {
      for (let i = 0; i <= count; i++) {
        const z = start + L * i
        const pillar = posts && (i % 2 === 0 || i === count)
        const c = pillar ? chalk : cast
        const b = pillar ? 0.272 : wood ? 0.158 : 0.105
        f.put('panel', c, b, 0.944, b, x, 0.508, z)
        f.put('panel', pillar ? chalk : slate, b + 0.087, 0.138, b + 0.087, x, 0.109, z)
        f.put('panel', c, b + 0.062, 0.071, b + 0.062, x, 0.944, z)
        f.put('panel', wood ? slate : trim, b + 0.034, 0.037, b + 0.034, x, 0.893, z)
        if (pillar) {
          f.put('panel', chalk, b + 0.123, 0.082, b + 0.123, x, 1.016, z)
          f.put('panel', chalk, b + 0.036, 0.042, b + 0.036, x, 1.073, z)
        } else if (!port && t !== 'bund') {
          f.put('bud', bronze, 0.122, 0.164, 0.122, x, 1.035, z)
        }
        if (i === count) continue
        const mid = z + L * 0.5
        f.put('panel', chalk, 0.575, 0.058, L - 0.016, x, 0.056, mid)
        f.put('panel', cast, 0.49, 0.02, L - 0.012, x, 0.025, mid)
        const panel = (tint: number, w: number, h: number, y: number, sz = L, offset = 0) => {
          f.put('panel', tint, w, h, sz, x + offset * side, y, mid)
        }
        const spindle = (tint: number, w: number, height: number, at: number, y = 0.57, rotation = 0) => {
          f.put('panel', tint, w, height, w, x, y, z + L * at, rotation)
        }
        if (wood || t === 'timber') {
          // Lacquered timber or local stone. Mortises return into the post.
          const colour = t === 'timber' ? chalk : cast
          panel(colour, 0.127, 0.125, 0.859)
          panel(colour, 0.102, 0.089, 0.303)
          panel(t === 'machiya' ? 0x231e21 : colour, 0.145, 0.036, 0.941)
          for (let j = 1; j < 6; j++) spindle(colour, 0.065, 0.56, j / 6)
          if (t === 'machiya') panel(0xac4224, 0.084, 0.054, 0.704)
        } else if (t === 'medina' || t === 'portico' || t === 'colonial') {
          panel(chalk, 0.189, 0.172, 0.226)
          panel(chalk, 0.179, 0.096, 0.87)
          panel(chalk, 0.226, 0.045, 0.942)
          for (let j = 1; j <= 7; j++) {
            const h = z + (L * j) / 8
            f.put('stem', chalk, 0.103, 0.529, 0.103, x, 0.575, h)
            f.put('cup', chalk, 0.164, 0.26, 0.164, x, 0.651, h)
            for (const y of [0.343, 0.789]) f.put('panel', chalk, 0.151, 0.074, 0.151, x, y, h)
          }
        } else if (t === 'terrace' || t === 'mansard') {
          panel(cast, 0.083, 0.066, 0.898)
          panel(bronze, 0.075, 0.017, 0.938)
          panel(cast, 0.058, 0.048, 0.222)
          if (t === 'mansard') {
            for (let j = 0; j < 4; j++) {
              for (const s of [-1, 1]) {
                spindle(cast, 0.033, 0.471, (j + 0.5 + s * 0.223) / 4, 0.719, -s * 0.71)
                spindle(cast, 0.033, 0.469, (j + 0.5 + s * 0.223) / 4, 0.398, s * 0.71)
              }
              f.put('bud', trim, 0.085, 0.145, 0.114, x, 0.556, z + (L * (j + 0.5)) / 4)
            }
          } else {
            panel(cast, 0.045, 0.042, 0.729)
            for (let j = 1; j <= 11; j++) {
              spindle(cast, 0.028, 0.673, j / 12)
              if (j % 2) f.put('stem', trim, 0.046, 0.063, 0.046, x, 0.725, z + (L * j) / 12)
            }
          }
        } else if (port) {
          panel(t === 'loft' ? cast : 0x966342, 0.124, 0.078, 0.944)
          for (let j = 0; j < 4; j++) panel(0xa6a6a1, 0.018, 0.021, 0.246 + j * 0.167)
          panel(cast, 0.078, 0.071, 0.146)
          if (t === 'loft')
            for (const s of [-1, 1])
              spindle(cast, 0.034, Math.hypot(L, 0.766), 0.5, 0.537, s * Math.atan(L / 0.766))
          else spindle(cast, 0.054, 0.795, 0.5)
        } else {
          // Steel railing in the Pudong establishing shot. Thin square
          // verticals catch the low light from the opposite bank.
          for (const y of [0.223, 0.792, 0.975]) panel(cast, 0.073, y > 0.9 ? 0.068 : 0.041, y)
          for (let j = 1; j <= 6; j++) spindle(cast, 0.028, 0.581, j / 7, 0.507)
          panel(t === 'bund' ? 0x968266 : bronze, 0.084, 0.019, 1.011)
          if (t === 'deco') for (let j = 1; j <= 3; j++) spindle(bronze, 0.035, 0.159, j / 4, 0.883)
        }
      }
    }
  }
  f.finish()
}

export class StreetLamps {
  private fixtures: Fixtures
  private style: Type
  constructor(
    private k: Kit,
    private root: Obj,
    layout: Layout,
    private halos: T.Sprite[]
  ) {
    this.fixtures = new Fixtures(k, root)
    this.style = buildingType(layout.city)
  }
  put(x: number, z: number) {
    const { k, root, fixtures: f, style: t } = this
    const g = group(root, x, 0, z)
    f.mount(g)
    const timber = t === 'timber' || t === 'machiya' || t === 'chalet'
    const pier = t === 'harbour' || t === 'loft'
    const twin = t === 'bund' || t === 'mansard' || t === 'deco'
    const arabic = t === 'medina' || t === 'portico'
    const metal = timber ? 0x492d21 : iron[t]
    const light = k.lit(arabic ? 0xffae4f : t === 'machiya' ? 0xff993f : pier ? 0xffeac5 : 0xffd892, 2.95)
    const shape = timber ? 'panel' : 'stem'
    const stem = (c: number, w: number, h: number, y: number, at = 0) => f.put(shape, c, w, h, w, 0, y, at)
    const strip = (w: number, h: number, d: number, y: number, dz = 0, c = metal) =>
      f.put('panel', c, w, h, d, 0, y, dz)
    const halo = (h: number, dz: number, w = 1.86) => {
      this.halos.push(
        k.glow(g, arabic ? '#ff873a' : '#ffb464', x < 1 ? -0.139 : 0.139, h, dz, w, w * 1.15, 0.69)
      )
    }
    strip(0.41, 0.117, 0.41, 0.056)
    stem(metal, 0.27, 0.546, 0.351)
    stem(metal, timber ? 0.149 : 0.119, 2.75, 1.889)
    for (const y of [0.148, 0.615, 0.706, 2.978]) stem(trim, 0.204, 0.052, y)
    if (timber) {
      strip(0.449, 0.082, 0.449, 3.086)
      k.box(g, light, 0.355, 0.669, 0.355, 0, 3.456, 0)
      for (const s of [-1, 1])
        for (const r of [-1, 1]) f.put('panel', metal, 0.033, 0.72, 0.033, s * 0.19, 3.45, r * 0.19)
      for (const y of [3.26, 3.58, 3.76]) strip(0.409, 0.027, 0.409, y)
      strip(0.65, 0.083, 0.65, 3.824)
      k.cyl(g, k.mat(slate), 0.057, 0.481, 0.247, 0, 3.973, 0, 4).rotation.y = pi / 4
      stem(trim, 0.072, 0.166, 4.137)
      halo(3.425, 0)
      return
    }
    if (pier) {
      // Stepped enamel shade on an angled arm.
      f.put('panel', metal, 0.089, 0.883, 0.086, 0, 3.23, 0.312, 0.88)
      strip(0.089, 0.074, 0.466, 3.495, 0.754)
      stem(metal, 0.131, 0.263, 3.41, 0.935)
      k.cyl(g, k.mat(metal), 0.116, 0.41, 0.195, 0, 3.27, 0.935, 12)
      k.ball(g, light, 0.214, 0.149, 0.214, 0, 3.136, 0.935, 10)
      halo(3.1, 0.935)
      return
    }
    if (twin) {
      strip(0.078, 0.092, 1.369, 3.081)
      for (const s of [-1, 1]) f.put('panel', metal, 0.049, 0.667, 0.054, 0, 2.889, 0.274 * s, s * 0.985)
      stem(bronze, 0.187, 0.289, 3.235)
      f.put('bud', trim, 0.139, 0.36, 0.139, 0, 3.475, 0)
    }
    for (const d of twin ? [-0.59, 0.59] : [0]) {
      stem(metal, 0.242, 0.14, 3.167, d)
      stem(trim, 0.316, 0.046, 3.26, d)
      if (t === 'mansard' || t === 'deco' || t === 'veranda') {
        k.ball(g, light, 0.261, 0.312, 0.261, 0, 3.548, d, 13)
        stem(metal, 0.171, 0.056, 3.852, d)
        stem(trim, 0.04, 0.151, 3.927, d)
      } else {
        const sides = arabic ? 8 : t === 'terrace' ? 4 : 6
        k.cyl(g, light, 0.27, 0.177, 0.547, 0, 3.535, d, sides)
        k.cyl(g, k.mat(metal), 0.077, 0.347, arabic ? 0.34 : 0.213, 0, arabic ? 4 : 3.942, d, sides)
        stem(metal, 0.589, 0.051, 3.826, d)
        for (let j = 0; j < sides; j++) {
          const theta = (2 * pi * j) / sides
          f.put(
            'panel',
            metal,
            0.027,
            0.569,
            0.026,
            0.226 * Math.sin(theta),
            3.533,
            d + 0.226 * Math.cos(theta),
            0.177,
            theta
          )
        }
        stem(trim, 0.047, 0.264, arabic ? 4.203 : 4.1, d)
      }
      halo(3.54, d, twin ? 1.577 : 2.23)
    }
  }
  finish() {
    this.fixtures.finish()
  }
}
