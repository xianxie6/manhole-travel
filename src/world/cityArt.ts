import { archedBridges } from './architecture/spans'
import { riverEdge, StreetLamps } from './architecture/banks'
import { Canopies } from './architecture/canopy'
import { stalls } from './architecture/market'
import * as T from 'three'
import { Kit, color, pi, tau, v, mesh, group, drawTex, random, triangles, type Obj, type Paint } from './kit'
import { roof } from './architecture/roofs'
import { bay, returns } from './architecture/bays'
import { StreetWindows } from './architecture/windows'
import { sign, business } from './architecture/style'
import type { Stage } from './stage'
import { Layout, type Shop } from '../game/street'

/** Shared architectural vocabulary. The same neighbourhood is seen at ground level and from each lid. */
export class District {
  group: T.Group
  stone: T.Material
  iron: T.Material
  wood: T.Material
  tile: T.Material
  tint: T.Material
  windows: StreetWindows
  canopies: Canopies
  signs = new Map<string, T.Material>()
  eastern: boolean
  soft: T.Sprite[] = []
  seed: () => number
  lamps: T.Material
  ferry?: T.Group
  constructor(
    public k: Kit,
    public stage: Stage,
    parent: T.Scene,
    public layout: Layout
  ) {
    this.group = group(parent)
    this.seed = random(530 + layout.city.i * 571)
    const style = layout.city.style
    this.canopies = new Canopies(k)
    this.windows = new StreetWindows(k, stage, parent, layout)
    this.eastern =
      this.windows.type === 'machiya' || style === 'canal' || style === 'lake' || style === 'garden'
    this.wood = k.mat(0x522e24, 0.75, 0.03)
    this.iron = k.mat(0x203140, 0.37, 0.61)
    this.tile = k.mat(this.eastern ? 0x283849 : 0x536572, 0.46, 0.15, stage.sources.steel)
    this.stone = k.mat(0xccbeb0, 0.78, 0.07, stage.sources.bluestone)
    this.tint = k.mat(0xafa99a, 0.88, 0.03)
    this.lamps = k.lit(0xffbe69, 3.3)
    layout.shops.forEach((a) => this.build(a))
    this.windows.finish(this.group)
    this.walkway()
    this.vegetation()
    this.markets()
    if (layout.city.name === '墨西哥城' || layout.city.name === '布宜诺斯艾利斯') this.fiesta()
    if (['上海', '纽约', '温哥华', '开普敦', '孟买'].includes(layout.city.name)) this.riverBoat(parent)
    k.batch(this.group)
  }
  private fiesta() {
    const { k, group: root, layout } = this
    const mexico = layout.city.name === '墨西哥城'
    const colors = [0xd84941, 0xfac346, 0x138999, 0x5460b7, 0xe975a1]
    for (const base of [-39, -27, -14, -5, 5, 16.75, 35, 49]) {
      const direction = base > 0 ? 1 : -1
      const length = base % 2 === 0 ? 20 : 17
      const point = (t: number) => v(-9 + 10 * t, 6.74 - 1.23 * Math.sin(t * pi), base + direction * 4 * t)
      k.tube(
        root,
        this.iron,
        0.019,
        Array.from({ length: 9 }, (_, i) => point(i / 8)),
        4,
        14
      )
      for (let i = 0; i < length; i++) {
        const top = point(i / length)
        k.ball(root, this.lamps, 0.053, 0.089, 0.053, top.x, top.y - 0.084, top.z, 6)
        if (!mexico || i % 2 !== 0) continue
        const q = point((i + 0.88) / length)
        const mat = k.lambert(colors[(i + length) % 5])
        mat.side = T.DoubleSide
        const b = group(root, q.x, q.y, q.z)
        b.rotation.y = -direction * 0.38
        k.box(b, mat, 0.77, 0.61, 0.023, 0, -0.33, 0)
        for (const x of [-0.278, 0, 0.278]) {
          k.ball(b, mat, 0.129, 0.14, 0.018, x, -0.602, 0, 8)
          k.ball(b, k.lit(0xffdb7e, 1.11), 0.047, 0.047, 0.022, x, -0.36, 0, 6)
        }
      }
    }
  }
  private build(a: Shop) {
    const { k, group: root, layout, eastern, wood, iron, tile, windows } = this
    const g = group(root, a.front, 0, a.z)
    g.rotation.y = (a.side * pi) / 2
    const w = a.d,
      h = a.h,
      d = a.w,
      i = a.index,
      trim = eastern ? wood : iron
    const tango = layout.city.name === '布宜诺斯艾利斯'
    const european = ['mansard', 'terrace', 'colonial'].includes(windows.type)
    windows.shell(g, a)
    k.box(g, this.stone, w + 0.08, 0.66, d + 0.11, 0, 0.31, -d / 2)
    const near = Math.abs(a.front) <= 27
    const levels = Math.max(2, Math.floor(h / 3))
    const unit = h / levels
    for (let j = 0; j < levels; j++) {
      const count = eastern ? 2 : 3
      for (let b = 0; b < count; b++) {
        const width = (w - 1.36) / count,
          x = (b - (count - 1) * 0.5) * width
        bay(k, g, a, windows, wood, iron, j, b, count, x, unit, width, near)
      }
      if (near) {
        k.box(g, trim, w, 0.18, 0.46, 0, unit * (j + 1) - 0.13, 0.15)
        if (j === 1 && european) {
          k.box(g, this.tint, w, 0.128, 0.94, 0, unit + 0.25, 0.405)
          k.box(g, iron, w, 0.064, 0.085, 0, unit + 1.16, 0.83)
          for (let n = 0; n < 23; n++)
            k.box(g, iron, 0.047, 0.935, 0.047, w * (n / 22 - 0.5), unit + 0.704, 0.833)
          if (tango) {
            const red = k.lambert(0xbe382a)
            for (let n = 0; n < 8; n++) k.box(g, red, 0.126, h, 0.084, w * (n / 7 - 0.5), h / 2, 0.211)
            for (let n = -2; n <= 2; n++) {
              k.box(g, this.wood, 1.1, 0.31, 0.51, n * 1.64, unit + 0.44, 0.52)
              for (let s = -1; s <= 1; s++)
                k.ball(
                  g,
                  n % 2 ? 0xfe5269 : 0xffc62e,
                  0.18,
                  0.166,
                  0.15,
                  n * 1.64 + s * 0.266,
                  unit + 0.627,
                  0.52,
                  6
                )
            }
          }
        }
        if (j > 0 && eastern) {
          k.box(g, wood, w, 0.12, 0.66, 0, unit * j + 0.28, 0.325)
          k.box(g, wood, w, 0.08, 0.14, 0, unit * j + 1.04, 0.59)
          for (let q = 0; q <= 16; q++)
            k.box(g, wood, 0.056, 0.74, 0.057, (w - 0.15) * (q / 16 - 0.5), unit * j + 0.68, 0.58)
        }
      }
    }
    for (let j of [-1, 1]) {
      k.box(g, eastern ? wood : this.tint, 0.28, h, 0.23, j * (w / 2 - 0.18), h / 2, 0.08)
      for (let l = 0; l < (near ? levels : 1); l++) {
        k.box(g, this.tint, d * 0.93, 0.24, 0.06, 0, unit * (l + 1) - 0.05, -d - 0.08)
      }
    }
    if (near) {
      returns(k, g, a, windows, iron, wood, unit, levels)
      const back = group(g, 0, 0, -d - 0.09)
      back.rotation.y = pi
      k.box(back, trim, 2.5, 2.94, 0.15, -w * 0.212, 1.45, 0.03)
      windows.opening(back, a, 0, 9, 2.21, 2.68, -w * 0.212, 1.46, 0.12, 0, true)
      k.box(back, this.stone, 2.89, 0.146, 0.516, -w * 0.212, 0.069, 0.157)
      k.box(back, tile, 3.07, 0.154, 0.83, -w * 0.212, 2.86, 0.258).rotation.x = 0.26
      for (let n = 0; n < levels; n++) {
        const u = n * unit
        const cols = n === 0 ? [1] : [-1, 1]
        for (const j of cols) {
          const x = j * w * 0.224
          k.box(back, trim, 2.29, 1.71, 0.088, x, u + 1.62, 0.034)
          windows.opening(back, a, n, j + 1, 2.11, 1.56, x, u + 1.62, 0.093)
          k.box(back, this.tint, 2.49, 0.121, 0.324, x, u + 0.792, 0.168)
        }
        k.box(back, tile, w, 0.167, 0.176, 0, u + unit - 0.21, 0.074)
      }
      k.cyl(back, iron, 0.077, 0.077, h, w * 0.416, h * 0.5, 0.16, 8)
      k.box(back, trim, 0.31, 0.113, 0.6, 0.02, 2.681, 0.22)
      k.cyl(back, this.lamps, 0.107, 0.142, 0.386, 0.022, 2.43, 0.397, 7)
      this.soft.push(k.glow(back, '#ff933a', 0.02, 2.44, 0.49, 1.43, 1.91, 0.78))
    }
    roof(k, g, a, windows.type, iron, wood, tile, unit)
    if (eastern) {
      for (let side of [-1, 1]) {
        const z = -d / 2 + side * (d / 4 + 0.31)
        k.box(g, tile, w + 0.91, 0.25, d * 0.55 + 0.61, 0, h + 0.65, z).rotation.x = side * 0.287
        k.box(g, wood, w + 1.13, 0.17, 0.18, 0, h - 0.065, -d * 0.5 + side * (d * 0.5 + 0.619))
      }
      k.cyl(g, tile, 0.202, 0.202, w + 1, 0, h + 1.32, -d * 0.5).rotation.z = pi / 2
      if (near) {
        k.box(g, tile, w + 0.9, 0.175, 1.24, 0, unit + 0.04, 0.571).rotation.x = 0.27
        for (let j = -10; j <= 10; j++)
          k.cyl(g, tile, 0.085, 0.085, 1.31, (w * j) / 20, unit + 0.118, 0.59, 7).rotation.x = pi / 2 + 0.27
        this.lantern(g, -w * 0.32, unit - 0.65, 1.062, 0.9)
        if (i % 3 === 1) this.lantern(g, w * 0.32, unit - 0.65, 1.062, 0.9)
        this.label(g, sign(layout.city, business(layout.city, i)), 0.1, unit - 0.53, 0.533)
      }
    } else {
      k.box(g, this.tint, w + 0.7, 0.291, d + 0.56, 0, h, -d / 2)
      k.box(g, tile, w - 0.362, 1.288, d - 0.368, 0, h + 0.44, -d / 2)
      if (near && (windows.type === 'mansard' || windows.type === 'terrace')) {
        for (const n of [-1, 0, 1]) {
          k.box(g, this.tint, 1.58, 1.61, 1.26, n * w * 0.282, h + 0.89, -0.61)
          k.box(g, iron, 1.1, 1.08, 0.23, n * w * 0.282, h + 0.94, 0.05)
          k.box(g, this.lamps, 0.853, 0.85, 0.16, n * w * 0.282, h + 0.92, 0.12)
          k.cyl(g, tile, 0.211, 1.387, 0.84, n * w * 0.282, h + 2.11, -0.61, 4).rotation.y = pi / 4
        }
        if (layout.city.name === '莫斯科') k.box(g, 0xebf6ff, w, 0.19, d, 0, h + 1.39, -d * 0.5)
      }
      if (near) {
        this.canopies.shade(g, w, unit, i, windows.type, business(layout.city, i), iron)
        this.label(g, sign(layout.city, business(layout.city, i)), 0, unit - 0.448, 1.399)
      }
    }
  }
  private label(g: Obj, word: string, x: number, y: number, z: number) {
    const { k } = this
    let paint = this.signs.get(word)
    if (!paint) {
      const tex = k.own(
        drawTex(256, 96, (ctx, w, h) => {
          ctx.fillStyle = '#2d1b11'
          ctx.fillRect(0, 0, w, h)
          ctx.strokeStyle = '#ebbc76'
          ctx.lineWidth = 4
          ctx.strokeRect(5, 5, w - 10, h - 10)
          ctx.font = '700 55px "Songti SC",serif'
          ctx.textBaseline = 'middle'
          ctx.textAlign = 'center'
          ctx.fillStyle = '#ffd58d'
          ctx.fillText(word, 128, 52, 229)
        })
      )
      paint = k.own(new T.MeshBasicMaterial({ map: tex }))
      this.signs.set(word, paint)
    }
    k.box(g, this.wood, 1.56, 0.583, 0.076, x, y, z - 0.038)
    k.plane(g, paint, 1.51, 0.55, x, y, z + 0.002)
  }
  lantern(parent: Obj, x: number, y: number, z: number, s = 1) {
    const { k } = this,
      g = group(parent, x, y, z)
    g.scale.setScalar(s)
    k.ball(g, k.lit(0xfe3b17, 1.65), 0.327, 0.398, 0.333, 0, 0, 0, 16)
    for (let h of [-1, 1]) {
      k.cyl(g, this.wood, 0.17, 0.17, 0.065, 0, h * 0.365, 0, 12)
      k.cyl(g, this.lamps, 0.18, 0.18, 0.027, 0, h * 0.32, 0, 12)
    }
    k.cyl(g, this.wood, 0.018, 0.018, 0.58, 0, 0.653, 0)
    k.cyl(g, 0xb32111, 0.05, 0.063, 0.34, 0, -0.523, 0, 8)
    for (let i = -2; i <= 2; i++)
      k.ring(g, 0xc32413, 0.32 * Math.sqrt(1 - (i * 0.28) ** 2), 0.009, 0, i * 0.113, 0, 16).rotation.x = pi / 2
    this.soft.push(k.glow(g, '#ff3513', 0, 0, 0.22, 1.72, 1.68, 0.67))
  }

  private walkway() {
    const { layout, k, group: root } = this
    riverEdge(k, root, layout, this.stone)
    if (!layout.canal) return
    archedBridges(k, root, layout, this.stone, this.soft)
    // The covered canal boat is moored outside the moving paper boat's path.
    const boat = group(root, 11.3, -0.34, -5.2)
    k.ball(boat, this.wood, 1.01, 0.41, 3.58, 0, -0.1, 0, 20)
    k.box(boat, this.wood, 1.69, 0.31, 5.09, 0, 0.155, 0)
    for (const x of [-0.78, 0.78])
      for (const z of [-1.83, 1.83]) k.cyl(boat, this.wood, 0.059, 0.059, 1.35, x, 0.94, z)
    k.box(boat, this.tile, 2.18, 0.24, 4.42, 0, 1.56, 0)
    k.box(boat, this.lamps, 1.37, 0.32, 3.46, 0, 0.63, 0)
    this.lantern(boat, 0.69, 1.11, 1.45, 0.48)
  }
  private riverBoat(parent: Obj) {
    const { k, lamps, iron } = this
    const vessel = (this.ferry = group(parent, 24, -0.21, -10))
    const trim = k.mat(0xffecbf, 0.28, 0.33),
      glass = k.mat(0x26405f, 0.17, 0.43)
    k.ball(vessel, iron, 1.62, 0.72, 6.22, 0, -0.09, 0, 20)
    k.box(vessel, trim, 2.81, 0.32, 9.39, 0, 0.388, 0)
    for (let n = 0; n < 2; n++) {
      const y = n * 0.78 + 0.595,
        len = 7.94 - n * 2.25
      k.box(vessel, glass, 2.34, 0.75, len, 0, y + 0.32, 0.22)
      k.box(vessel, trim, 2.82, 0.128, len + 0.56, 0, y + 0.72, 0.17)
      k.box(vessel, lamps, 2.84, 0.063, len + 0.563, 0, y + 0.687, 0.17)
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++)
          k.box(
            vessel,
            n === 0 ? lamps : k.lit(0x7aefff, 2.43),
            0.041,
            0.41,
            len * 0.111,
            1.17 * side,
            y + 0.36,
            (i - 3) * len * 0.14 + 0.22
          )
      }
    }
    k.cyl(vessel, iron, 0.06, 0.11, 1.4, 0, 2.686, -1.48)
    k.ball(vessel, k.lit(0xff2041, 4), 0.094, 0.093, 0.093, 0, 3.39, -1.48, 8)
    for (let i = 0; i < 5; i++)
      k.box(
        vessel,
        k.lit(0x7ee6e7, 1.23),
        0.068,
        0.04,
        1.1 + i * 0.45,
        -1.06 - i * 0.25,
        -0.124,
        5 + i * 0.75
      ).rotation.y = -0.31
    k.batch(vessel, false)
  }
  private vegetation() {
    const { layout, k, seed, group: root } = this
    const colors =
      layout.city.name === '莫斯科'
        ? [0xebf4ff, 0xb7c9db, 0x7691ac, 0x91adc1]
        : layout.city.name === '洛杉矶'
          ? [0x85418a, 0xbe6dc6, 0x742b81, 0x753f65]
          : ['巴黎', '温哥华', '纽约'].includes(layout.city.name)
            ? [0xab5425, 0xe09938, 0xd17a38, 0x95632d]
            : layout.city.style === 'sun'
              ? [0x708438, 0x9fa53a, 0x568067, 0x6b9350]
              : [0x236042, 0x638741, 0x3d752e, 0x7c9947]
    const foliage = colors.map((c) => k.lambert(c)),
      bark = k.lambert(0x4b3629)
    const willow = this.eastern
    const shrub = k.shape('leaf-bush', () => new T.IcosahedronGeometry(1, 0))
    // Layered sprays of leaves break up the crown. Each tuft has an irregular silhouette
    // and several orientations so it still has depth while walking around a tree.
    const twigs = random(92114)
    const spray = k.own(
      drawTex(256, 256, (g) => {
        g.lineCap = 'round'
        const branch = (x: number, y: number, a: number, l: number, depth: number) => {
          const u = x + Math.cos(a) * l,
            b = y + Math.sin(a) * l
          g.lineWidth = Math.max(1, depth * 1.6)
          g.strokeStyle = '#99948a'
          g.beginPath()
          g.moveTo(x, y)
          g.lineTo(u, b)
          g.stroke()
          if (depth) {
            for (let i = -1; i <= 1; i++)
              branch(u, b, a + i * (0.53 + twigs() * 0.43), l * (0.51 + twigs() * 0.36), depth - 1)
          }
          if (depth < 2) {
            for (let j = 0; j < 13; j++) {
              const r = twigs() * 21,
                t = twigs() * tau,
                lum = 108 + Math.floor(twigs() * 145)
              g.fillStyle = 'rgb(' + lum + ',' + lum + ',' + lum + ')'
              g.beginPath()
              g.ellipse(u + r * Math.cos(t), b + Math.sin(t) * r, 3 + twigs() * 3.7, 5 + twigs() * 9, t, 0, tau)
              g.fill()
            }
          }
        }
        for (let a = 0; a < 6; a++) branch(128, 128, (a * tau) / 6, 32, 3)
      })
    )
    const crown: number[] = [],
      uv: number[] = [],
      norm: number[] = [],
      hues: number[] = []
    const tuft = (u: number, y: number, z: number, size: number, pigment: T.Color) => {
      const root = v(u, y, z),
        up = v(0.24 * seed(), 0.26 + seed() * 0.57, 0.42 * (seed() - 0.5))
      const a = tau * seed(),
        across = v(0.84 * Math.cos(a), 0.41 * seed() - 0.2, 0.84 * Math.sin(a))
      const light = 0.64 + seed() * 0.64
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1]
      ]) {
        const p = root
          .clone()
          .addScaledVector(up, dy * size)
          .addScaledVector(across, dx * size)
        const q = (1.16 + 0.37 * dy) * light
        crown.push(p.x, p.y, p.z)
        uv.push((dx + 1) * 0.5, (dy + 1) * 0.5)
        norm.push(0.34 * Math.sin(a), 0.9, 0.34 * Math.cos(a))
        hues.push(q * pigment.r, q * pigment.g, q * pigment.b)
      }
    }
    const leaves: number[] = [],
      normals: number[] = [],
      tint: number[] = []
    const leaf = (x: number, y: number, z: number, w: number, h: number, c: T.Color) => {
      const theta = tau * seed(),
        dx = w * Math.cos(theta),
        dz = w * Math.sin(theta)
      for (const [a, b] of [
        [0, 0],
        [-1, 0.36],
        [0.23, 1],
        [0.23, 1],
        [1, 0.41],
        [0, 0]
      ]) {
        leaves.push(x + dx * a, y - h * b, z + dz * a)
        normals.push(Math.sin(theta) * 0.7, 0.76, Math.cos(theta) * 0.67)
        tint.push(c.r * (1.25 - 0.54 * b), c.g * (1.25 - 0.54 * b), c.b * (1.25 - 0.54 * b))
      }
    }
    const posts = new StreetLamps(k, root, layout, this.soft)
    layout.decor.forEach(({ x, z }, i) => {
      const avenue = layout.city.style === 'stone' && x < 1 && z >= -27 && z < 23
      if (avenue || (!layout.lake && i % 3 !== 1)) {
        posts.put(x, z)
        return
      }
      const tall = 3.7 + seed() * 1.2
      const tree = group(root, x, 0, z)
      const top = v((seed() - 0.5) * 1.3, tall, (seed() - 0.5) * 1.3)
      k.bar(tree, bark, 0.37, v(), top, 9, 0.18)
      k.cyl(tree, bark, 0.34, 0.52, 0.47, 0, 0.235, 0, 8)
      const far = Math.abs(x) > 24
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4,
          r = seed() * 1.67 + 1.25
        const head = v(r * Math.sin(a), tall + seed() * 1.84 + 0.44, r * Math.cos(a))
        k.bar(tree, bark, 0.139, top.clone().multiplyScalar(0.63 + seed() * 0.33), head, 8, 0.048)
        for (let q = 0; q < (far ? 2 : 4); q++) {
          const pos = head.clone().add(v((seed() - 0.5) * 1.8, seed() * 1.41, (seed() - 0.5) * 1.86))
          const tip = pos.clone().add(v((seed() - 0.5) * 0.72, 0.16 + seed() * 0.44, (seed() - 0.5) * 0.72))
          if (!far) k.bar(tree, bark, 0.052, head, tip, 5, 0.022)
          const cluster = mesh(tree, shrub, foliage[(q + i + j) % 4], pos.x, pos.y, pos.z)
          cluster.scale.set(0.53 + seed() * 0.33, 0.41 + seed() * 0.28, 0.55 + seed() * 0.37)
          cluster.rotation.set(a * 0.67, a, seed())
          const shade = color(colors[(q + i + j) % 4])
          for (let n = 0; n < (far ? 3 : 8); n++) {
            tuft(
              x + pos.x + (seed() - 0.5) * 1.87,
              pos.y + (seed() - 0.3) * 1.17,
              z + pos.z + (seed() - 0.5) * 1.8,
              1.03 + seed() * 0.96,
              shade
            )
          }
        }
        if (far) continue
        for (let q = 0; q < (willow ? 22 : 8); q++) {
          const u = x + head.x + seed() * 2.4 - 1.2,
            b = z + head.z + seed() * 2.4 - 1.2
          const n = willow ? 11 + Math.floor(13 * seed()) : 6,
            shade = color(colors[Math.floor(seed() * 4)])
          for (let m = 0; m < n; m++) {
            const d = m * 0.164
            leaf(
              u + Math.sin(d) * 0.31,
              // Pruned clearance over the arrival camera. Hanging leaf
              // tips close to the lens otherwise fill the top of a shot.
              x < 1 && Math.abs(z - layout.wells.A.z) < 9
                ? Math.max(4.07 + d * 0.13, head.y + 0.12 - d)
                : head.y + 0.12 - d,
              b + 0.24 * Math.cos(2 * d),
              0.036 + seed() * 0.064,
              0.38,
              shade
            )
          }
        }
      }
    })
    if (crown.length) {
      const geometry = k.own(triangles(crown, uv, undefined, norm))
      geometry.setAttribute('color', new T.Float32BufferAttribute(hues, 3))
      mesh(
        root,
        geometry,
        k.own(
          new T.MeshLambertMaterial({
            map: spray,
            vertexColors: true,
            side: T.DoubleSide,
            alphaTest: 0.33,
            alphaToCoverage: true
          })
        )
      )
    }
    posts.finish()
    if (leaves.length) {
      const geom = k.own(triangles(leaves, undefined, undefined, normals))
      geom.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
      mesh(root, geom, k.own(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })))
    }
  }
  private markets() {
    const { layout, k, eastern, group: root, seed } = this
    stalls(k, root, layout, eastern)
    if (layout.lake) {
      const greens = [0x345f31, 0x416a32, 0x6c933b].map((c) => k.lambert(c))
      for (let j = 0; j < 85; j++) {
        const x = 1.48 + seed() * 13,
          z = seed() * 81 - 34
        k.cyl(root, greens[j % 3], 0.34, 0.33, 0.012, x, -0.42 + seed() * 0.03, z, 9)
        if (j % 3 === 0)
          for (let q = 0; q < 7; q++) {
            const a = (q * tau) / 7
            const petal = k.ball(
              root,
              0xffabc0,
              0.053,
              0.133,
              0.091,
              x + Math.cos(a) * 0.109,
              -0.257,
              z + Math.sin(a) * 0.109,
              8
            )
            petal.rotation.set(0.57 * Math.sin(a), 0, -0.57 * Math.cos(a))
          }
      }
    }
    for (const p of layout.barriers.filter((q) => q.h < 2))
      k.shadow(root, p.w * 2.3, p.d * 2.3, p.x, 0.014, p.z, 0.64)
  }
  update(pos: T.Vector3, time = 0) {
    if (this.ferry) {
      this.ferry.position.z = ((time * 3.24 + 106) % 240) - 143
      this.ferry.position.y = -0.26 + 0.04 * Math.sin(time * 1.65)
      this.ferry.rotation.z = 0.032 * Math.cos(time * 0.86)
    }
    for (const sprite of this.soft) {
      // Parent transforms are static after the build.
      const p = (sprite.userData.anchor ??= sprite.getWorldPosition(v()))
      sprite.visible = pos.distanceToSquared(p) < 1600
    }
  }
}
