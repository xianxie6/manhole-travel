import * as T from 'three'
import { artDirection, type ArtDirection } from './film/regions'
import { tau, v, type Obj } from './kit'
import { clamp, type Travel } from '../game/travel'
const UP = v(0, 1, 0)

/** Continuous arclength is the single source for geometry, camera, avatar and stop triggers. */
export const radius = 16.4,
  depth = 17.5,
  entry = 104
export const exit = entry + Math.hypot(tau * radius, depth)
export const shaftCenter = v(radius, -depth * 0.5, -entry)
export class Line {
  readonly type: ArtDirection['chamber']
  readonly art: ArtDirection
  readonly lake: boolean
  readonly inlet = 48
  readonly outlet = 324
  glass(s: number) {
    return this.lake && s >= this.inlet && s < this.outlet
  }
  lakeLight(s: number) {
    if (!this.lake) return 0
    const u = clamp(Math.min(s - this.inlet + 7, this.outlet - s + 7) / 22, 0, 1)
    return u * u * (3 - 2 * u)
  }
  get basin() {
    return (
      this.type === 'hall' ||
      this.type === 'glacier' ||
      this.type === 'grove' ||
      this.type === 'quarry' ||
      this.type === 'arcade' ||
      this.type === 'lock' ||
      this.type === 'shipyard' ||
      this.type === 'oculus' ||
      this.type === 'organ'
    )
  }
  opens = Infinity
  closes = -Infinity
  inside(s: number) {
    return s > this.opens && s < this.closes
  }
  daylight(s: number) {
    return clamp(Math.min(s - this.opens, this.closes - s) / 14, 0, 1)
  }
  curve: T.CatmullRomCurve3
  zero = 42
  len: number
  constructor(t: Travel) {
    this.lake = t.silkRoute
    const pts = []
    const twist = t.kind === 'junction' ? 0 : t.kind === 'link' ? 1 : 0.5
    const sep = 9
    const art = (this.art = artDirection(t))
    this.type = art.chamber
    if (this.type === 'vortex') {
      this.opens = 86
      this.closes = 226
      for (let s = -42; s < entry; s += 2) pts.push(v(0, 0, -s))
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * tau
        pts.push(v(radius * (1 - Math.cos(a)), (-depth * i) / 72, -entry - radius * Math.sin(a)))
      }
      for (let s = 2; s < t.length - exit + 115; s += 2) pts.push(v(0, -depth, -entry - s))
    } else if (this.type !== 'standard') {
      // Join each room at a real cross-section of the lining. Ease into a
      // straight approach before the doors so steelwork meets the wall.
      const start = 86 + (art.route % 4) * 12
      const spans: Record<typeof this.type, [number, number]> = {
        hall: [74, 258],
        gallery: [20, Math.floor((t.length - 29) / 2) * 2],
        pump: [116, 236],
        glacier: [start, start + 132],
        grove: [start, start + 120],
        arcade: [start + 12, start + 156],
        quarry: [start, start + 120],
        lock: [start + 16, start + 112],
        shipyard: [start, start + 144],
        oculus: [start, start + 120],
        organ: [start, start + 132]
      }
      ;[this.opens, this.closes] = spans[this.type]
      const straight = this.type === 'hall' || this.type === 'gallery'
      for (let s = -42; s < t.length + 112; s += 3) {
        const u = s - this.opens
        const taper = clamp(Math.max(this.opens - s, s - this.closes) / 56, 0, 1)
        const x = straight ? 0 : 7.14 * Math.sin(u * 0.045) ** 2 * Math.sin(u * 0.023 + art.route) * taper ** 2
        pts.push(v(x, 0, -s))
      }
    } else {
      for (let i = -5; i < Math.ceil((t.length + 115) / sep); i++) {
        const d = i * sep
        const x = this.lake
          ? 7.9 * Math.sin(d * 0.043) + 2.18 * Math.sin(d * 0.069 + 1.182)
          : art.legacy
            ? twist * (8.5 * Math.sin(d * 0.038) + 5.65 * Math.sin(d * 0.061 + 0.23))
            : twist *
              (8.5 * Math.sin(d * 0.038 * art.a.curve + art.route * 0.61) +
                5.26 * Math.sin(d * 0.059 * art.b.curve + art.route * 0.37))
        pts.push(v(x, 0, -d))
      }
    }
    this.curve = new T.CatmullRomCurve3(pts, false)
    this.curve.arcLengthDivisions = 1900
    this.len = this.curve.getLength()
  }
  at(s: number) {
    return this.curve.getPointAt(clamp((this.zero + s) / this.len, 0, 1))
  }
  dir(s: number) {
    return this.curve.getTangentAt(clamp((this.zero + s) / this.len, 0, 1))
  }
  basis(s: number) {
    const p = this.at(s),
      forward = this.dir(s),
      right = forward.clone().cross(UP).normalize()
    return {
      p,
      forward,
      right,
      xy: (x: number, y: number) => p.clone().addScaledVector(right, x).addScaledVector(UP, y)
    }
  }
  put(o: Obj, s: number, x: number, y: number, heading = 1) {
    const f = this.basis(s)
    o.position.copy(f.xy(x, y))
    o.rotation.y = Math.atan2(-f.forward.x * heading, -f.forward.z * heading)
    return o
  }
}
