import * as T from 'three'
import { group, mesh, pi, tau, v, type Kit, type Obj } from '../kit'
import type { Modules } from './instancing'
import { Fixtures } from './fixtures'

// A site sits beyond the walkable shore, in the same scene (and planar
// reflection) as the near geometry. Local units are deliberately compressed
// for the toy scale of the two wells, not surveyed building dimensions.
export type SiteBuilder = (site: Site) => void
export class Site {
  parts: Fixtures
  constructor(
    public kit: Kit,
    public root: Obj,
    public town: string,
    public glass: Modules,
    public round: Modules
  ) {
    this.parts = new Fixtures(kit, root)
  }
  at(x: number, y: number, z: number, yaw = 0, scale = 1) {
    const frame = group(this.root, x, y, z)
    frame.rotation.y = yaw
    frame.scale.setScalar(scale)
    this.parts.mount(frame)
    return frame
  }
  box(c: number, w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0, yaw = 0) {
    this.parts.put('panel', c, w, h, d, x, y, z, 0, yaw, r)
  }
  drum(c: number, r: number, base: number, h: number, x = 0, z = 0) {
    this.parts.put('clock', c, r * 2, h, r * 2, x, base + h * 0.5, z)
  }
  // Each radius/elevation pair describes a section through a dome, finial
  // or lantern. Close the profile against the axis at its top and foot.
  turn(g: Obj, c: number, sections: number[][], sides = 20, x = 0, z = 0) {
    const pts = [
      new T.Vector2(0, sections[0][1]),
      ...sections.map(([r, h]) => new T.Vector2(r, h)),
      new T.Vector2(0, sections.at(-1)![1])
    ]
    const key = 'section:' + sides + ':' + sections.join('/')
    const body = mesh(
      g,
      this.kit.shape(key, () => new T.LatheGeometry(pts, sides)),
      this.kit.lambert(c),
      x,
      0,
      z
    )
    if (sides === 4) body.rotation.y = pi * 0.25
    return body
  }
  spar(c: number, r: number, x: number, y: number, u: number, h: number, z = 0) {
    this.parts.put(
      'stem',
      c,
      r * 2,
      Math.hypot(u - x, h - y),
      r * 2,
      (x + u) * 0.5,
      (y + h) * 0.5,
      z,
      0,
      0,
      Math.atan2(x - u, h - y)
    )
  }
  // Soft circular bands of lit windows. Keep bulbs small on the horizon.
  gallery(g: Obj, r: number, y: number, h: number, bays = 16, shade = 0x343039) {
    const lamp = this.kit.lit(0xffc373, 1.63)
    for (let j = 0; j < bays; j++) {
      const a = (tau * j) / bays
      const x = r * Math.sin(a),
        z = r * Math.cos(a)
      this.box(shade, (r * 4.17) / bays, h, 0.17, x, y, z, 0, a)
      if ((7 * j + Math.round(y)) % 9 < 5)
        this.kit.box(g, lamp, (r * 3.58) / bays, h * 0.67, 0.085, x * 1.06, y, z * 1.06).rotation.y = a
    }
  }
  // Recessed masonry portals; the inset is dark even in direct sun.
  arcade(g: Obj, x: number, y: number, z: number, w: number, h: number, c: number, trim: number) {
    const r = w * 0.5,
      spring = y + h - r
    this.box(c, w, h - r, 0.194, x, y + (h - r) * 0.5, z)
    this.parts.put('clock', c, w, 0.21, w, x, spring, z, pi * 0.5)
    for (const side of [-1, 1]) {
      this.box(trim, 0.13 * w, h - r, 0.35, x + side * r, y + (h - r) * 0.5, z)
      this.box(trim, 0.216 * w, 0.087 * w, 0.43, x + side * r, spring, z)
    }
    this.kit.ring(g, this.kit.lambert(trim), r, 0.067 * w, x, spring, z + 0.059, 12, pi)
  }
  garden(w: number, depth: number, bare = false) {
    const p = this.at(0, 0, 0)
    const lamp = this.kit.lit(0xffc373, 1.63)
    for (const d of [-1, 1]) {
      const span = w * 0.91
      for (let j = 0; j < 17; j++) {
        const u = 0.273 + 0.574 * Math.abs(Math.sin(j * 17.3 + d * 11.361))
        const x = d * (w * 0.316 + span * 0.183 * (j / 16))
        const z = depth * (0.351 - 0.14 * Math.cos(j * 7.961 + d))
        const h = 1.099 + 4.77 * u
        if (!bare) {
          this.box(0x483528, 0.261, h, 0.282, x, h * 0.5, z)
          this.parts.put('bud', j % 2 ? 0x335241 : 0x41583d, 3.774 * u, h * 0.82, 3.419 * u, x, h, z)
          this.parts.put('bud', 0x253b32, 3.517 * u, h * 0.83, 4.612 * u, x - 0.42, 0.678 * h, z + 0.615)
        }
        if (j % 3 === 0) this.kit.box(p, lamp, 0.331, 1.174, 0.296, x, 1.736, depth * 0.51)
      }
    }
  }
  pier(w = 31, d = 17) {
    const p = this.at(0, 0, 0)
    this.box(0x736455, w, 2.73, d, 0, -0.66)
    this.box(0xbfaa8c, w + 0.18, 0.169, d + 0.17, 0, 0.69)
    for (let j = 0; j < Math.floor(w / 2); j++) {
      const x = (j - Math.floor(w / 2) * 0.5 + 0.5) * 2
      this.box(0x4e4a4b, 0.142, 0.62, 0.14, x, 0.977, d * 0.5)
      this.kit.box(p, this.kit.lit(0xffc373, 1.63), 0.103, 0.087, 0.1, x, 1.287, d * 0.5)
    }
    this.kit.bar(p, this.kit.lambert(0x483d38), 0.068, v(-w * 0.5, 1.24, d * 0.5), v(w * 0.5, 1.24, d * 0.5))
  }
}
