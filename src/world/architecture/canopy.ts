import * as T from 'three'
import { type Obj, type Kit, type Paint, group, pi, tau, v, drawTex, random } from '../kit'
import type { Type } from './style'

const textiles = ['#882d21', '#234d4d', '#2d5064', '#9d6632']
export class Canopies {
  cloth = new Map<number, T.MeshStandardMaterial>()
  constructor(private k: Kit) {}
  private weave(id: number, striped: boolean) {
    const key = id + (striped ? 4 : 0)
    const old = this.cloth.get(key)
    if (old) return old
    const rng = random(9412 + id)
    const map = this.k.own(
      drawTex(1024, 128, (g, w, h) => {
        g.fillStyle = textiles[id]
        g.fillRect(0, 0, w, h)
        for (let j = 0; j < 16; j++) {
          g.fillStyle = striped ? '#dfc9a1' : '#ffffff0e'
          g.fillRect(j * 64, 0, striped ? 24 : 2, h)
          g.fillStyle = '#21130351'
          g.fillRect(j * 64 + 1, 0, 1, h)
          const mid = 64 * j
          const shade = g.createLinearGradient(mid, 0, mid + 64, 0)
          shade.addColorStop(0, '#1111184a')
          shade.addColorStop(0.23, '#ffffff13')
          shade.addColorStop(0.72, '#ffffff05')
          shade.addColorStop(0.985, '#11111821')
          g.fillStyle = shade
          g.fillRect(mid, 0, 64, h)
        }
        for (let i = 0; i < 4096; i++) {
          g.fillStyle = i % 2 ? '#ffe7bb20' : '#1f110921'
          g.fillRect(w * rng(), h * rng(), 1 + rng() * 3, 1)
        }
        for (const y of [3, 8, h - 7, h - 4]) {
          g.fillStyle = '#d0aa73'
          g.fillRect(0, y, w, 1)
        }
        const shade = g.createLinearGradient(0, 0, 0, h)
        shade.addColorStop(0, '#0a131b70')
        shade.addColorStop(0.51, '#0a131b0a')
        shade.addColorStop(1, '#0a131b26')
        g.fillStyle = shade
        g.fillRect(0, 0, w, h)
      })
    )
    const material = this.k.own(new T.MeshStandardMaterial({ map, roughness: 0.94 }))
    this.cloth.set(key, material)
    return material
  }
  shade(g: Obj, w: number, unit: number, i: number, type: Type, shop: number, iron: Paint) {
    const k = this.k
    const striped = (shop === 0 || shop === 2) && !['loft', 'medina', 'bund'].includes(type)
    const fabric = this.weave((i + shop * 2) % 4, striped)
    const length = w - 0.48
    const frame = k.mat(0xb5854e, 0.372, 0.536)
    k.box(g, fabric, length, 0.072, 1.36, 0, unit - 0.14, 0.71).rotation.x = 0.31
    k.box(g, fabric, length + 0.035, 0.293, 0.062, 0, unit - 0.47, 1.317)
    k.box(g, frame, length + 0.063, 0.047, 0.072, 0, unit - 0.349, 1.321)
    k.box(g, frame, length + 0.054, 0.023, 0.072, 0, unit - 0.61, 1.319)
    for (const s of [-1, 1]) {
      const x = s * (length * 0.5 - 0.077)
      k.bar(g, iron, 0.029, v(x, unit - 0.023, 0.138), v(x, unit - 0.415, 1.33), 6)
      k.bar(g, iron, 0.023, v(x, unit - 0.816, 0.139), v(x, unit - 0.435, 1.221), 6)
      k.box(g, iron, 0.114, 0.294, 0.09, x, unit - 0.727, 0.121)
      k.ball(g, frame, 0.073, 0.073, 0.073, x, unit - 0.412, 1.322, 6)
    }
    // Projecting railway clocks are only installed over watchmakers.
    if (shop === 3 && (i !== 6 || type === 'terrace' || type === 'mansard' || type === 'bund')) {
      const post = group(g, length * 0.418, unit + 0.414, 0)
      k.box(post, iron, 0.131, 1.152, 0.143, 0, 0.087, 0.233)
      k.box(post, iron, 0.084, 0.093, 1.958, 0, 0.39, 1.157)
      k.bar(post, iron, 0.036, v(0, 0.384, 1.147), v(0, 1.021, 0.219), 8)
      k.ball(post, frame, 0.107, 0.107, 0.103, 0, 0.39, 2.119, 8)
      for (const s of [-1, 1]) k.box(post, frame, 0.037, 0.491, 0.047, 0, 0.146, 1.749 + s * 0.19)
      const clock = group(post, 0, -0.242, 1.784)
      k.cyl(clock, iron, 0.434, 0.434, 0.187, 0, 0, 0, 32).rotation.z = pi / 2
      k.cyl(clock, k.lit(0xffd699, 1.158), 0.383, 0.383, 0.2, 0, 0, 0, 32).rotation.z = pi / 2
      for (const s of [-1, 1]) {
        const face = group(clock, 0.105 * s)
        face.rotation.y = (pi / 2) * s
        k.ring(face, frame, 0.393, 0.026, 0, 0, 0, 32)
        for (let j = 0; j < 12; j++) {
          const a = (tau * j) / 12
          k.box(
            face,
            iron,
            j % 3 ? 0.023 : 0.039,
            j % 3 ? 0.061 : 0.087,
            0.013,
            0.319 * Math.sin(a),
            0.319 * Math.cos(a),
            0.005
          ).rotation.z = -a
        }
        k.beam(face, iron, 0.031, 0.023, v(0, 0, 0.013), v(-0.196, 0.09, 0.013))
        k.beam(face, iron, 0.021, 0.021, v(0, 0, 0.019), v(0.215, 0.171, 0.019))
        k.ball(face, frame, 0.039, 0.039, 0.024, 0, 0, 0.029, 7)
      }
    }
  }
}
