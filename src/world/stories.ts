import * as T from 'three'
import { spray } from './architecture/fountain'
import { Kit, group, v, pi, tau } from './kit'
import { lakesideBells } from './film/bells'
import { egrets } from './film/egrets'
import { paper } from './film/paper'
import { type Walker } from '../game/street'
import { clamp, mod } from '../game/travel'
import { paperTrip } from '../game/boat'

export class Stories {
  paperBoat?: T.Group
  voyage = paperTrip(0, 0, -1)
  wake = { value: 0 }
  run: (time: number, w: Walker) => void = () => {}
  constructor(
    private k: Kit,
    private scene: T.Scene,
    public walker: Walker,
    private count: number
  ) {
    const name = walker.layout.city.name
    if (name === '苏州') this.canal()
    else if (name === '杭州') this.lake()
    else this.fountain()
  }
  private canal() {
    const { k, scene, count } = this
    const boat = (this.paperBoat = paper(k, scene, count === 3))
    this.run = (time, w) => {
      const trip = (this.voyage = paperTrip(count, time, w.time - w.boardingAt))
      this.wake.value = trip.wake
      boat.position.set(trip.x, trip.y, trip.z)
      boat.rotation.set(trip.pitch, trip.yaw, trip.roll, 'YXZ')
    }
  }
  private lake() {
    const { k, scene, count, walker } = this
    const frame = group(scene, 1.64, 1.18, 5.33)
    const wood = k.mat(0x75422a, 0.67),
      gold = k.mat(0xedab59, 0.27, 0.68),
      dark = k.mat(0x3f2416, 0.6)
    const wheel = group(frame)
    k.bar(frame, dark, 0.151, v(-1.03, -1.71, -0.47), v(-1.03, 0.21, 0))
    k.bar(frame, dark, 0.151, v(-1.03, -1.71, 0.47), v(-1.03, 0.21, 0))
    k.cyl(frame, dark, 0.14, 0.14, 2.78).rotation.z = pi / 2
    for (const s of [-1, 1]) {
      k.ring(wheel, wood, 1.68, 0.074, 0.49 * s).rotation.y = pi / 2
      k.ring(wheel, gold, 1.47, 0.042, 0.49 * s).rotation.y = pi / 2
      for (let i = 0; i < 10; i++) {
        const a = (i * pi) / 5
        k.bar(wheel, wood, 0.073, v(s * 0.49, 0, 0), v(0.49 * s, 1.68 * Math.sin(a), 1.68 * Math.cos(a)), 7)
      }
    }
    for (let i = 0; i < 20; i++) {
      const a = (tau * i) / 20
      k.box(wheel, wood, 1.24, 0.369, 0.065, 0, Math.sin(a) * 1.698, Math.cos(a) * 1.698).rotation.x = -a
    }
    k.batch(wheel)
    const concert = lakesideBells(k, scene, walker, count)
    const wings = egrets(k, scene)
    this.run = (time, w) => {
      wheel.rotation.x = count >= 2 ? time * 0.64 : count === 1 ? 0.106 * Math.sin(2 * time) : 0
      concert(time, w)
      wings(w)
    }
  }
  private fountain() {
    const { k, scene, count, walker } = this
    const colors = [0x66c9d6, 0xffb864, 0xc87f9c]
    const groups = walker.layout.sites.map((p, i) => {
      const col = colors[i]
      const drain = group(scene, p.x, 0, p.z)
      const brass = k.mat(0x99714e, 0.411, 0.627)
      const iron = k.mat(0x2a3338, 0.449, 0.682)
      k.cyl(drain, iron, 0.841, 0.865, 0.047, 0, 0.021, 0, 48)
      for (const radius of [0.835, 0.724, 0.311, 0.183])
        k.ring(drain, brass, radius, 0.017, 0, 0.047, 0, 48).rotation.x = pi * 0.5
      k.ring(drain, k.lit(col, 1.47), 0.691, 0.014, 0, 0.049, 0, 48).rotation.x = pi * 0.5
      for (let j = 0; j < 36; j++) {
        const a = (j * tau) / 36
        k.box(drain, brass, 0.032, 0.014, 0.28, 0.494 * Math.sin(a), 0.053, 0.494 * Math.cos(a)).rotation.y = a
        if (j % 4 === 0) {
          k.cyl(drain, brass, 0.049, 0.064, 0.056, 0.144 * Math.sin(a), 0.063, 0.144 * Math.cos(a), 8)
          k.cyl(
            drain,
            k.lit(col, 1.782),
            0.018,
            0.028,
            0.078,
            0.144 * Math.sin(a),
            0.071,
            0.144 * Math.cos(a),
            8
          )
        }
      }
      k.batch(drain)
      const nozzle = k.cyl(
        scene,
        k.lit(count < 2 ? 0x586877 : col, 1.4),
        0.264,
        0.281,
        0.022,
        p.x,
        0.054,
        p.z,
        24
      )
      const g = group(scene, p.x, 0.082, p.z)
      const update = spray(k, g, col, i + walker.layout.city.i * 199)
      k.glow(g, '#' + col.toString(16), 0, 0.097, 0, 1.028, 0.823, 0.312)
      return { g, nozzle, update }
    })
    // Show the reward in the direction of travel even if the last pad is at the end of the row.
    const arch = group(scene, walker.layout.sites[1].x, 0, walker.layout.sites[1].z)
    const stream = (f: number, i: number) =>
      v((f - 0.5) * (4.65 + i * 0.091), (3.68 + 0.13 * i) * 4 * f * (1 - f), i * 0.215)
    let lifted = -1
    if (count === 3) {
      for (let i = -3; i <= 3; i++) {
        const col = colors[(i + 3) % 3]
        const water = k.own(
          new T.MeshBasicMaterial({
            transparent: true,
            opacity: 0.62,
            color: col,
            depthWrite: false,
            blending: T.AdditiveBlending
          })
        )
        k.tube(
          arch,
          water,
          0.024,
          Array.from({ length: 17 }, (_, n) => stream(n / 16, i)),
          6,
          32
        )
        for (const f of [0, 1]) {
          const p = stream(f, i)
          k.ring(arch, k.lit(col, 2.8), 0.118, 0.015, p.x, 0.034, p.z, 16).rotation.x = pi / 2
          k.glow(arch, '#' + col.toString(16), p.x, 0.138, p.z, 0.61, 1.56, 0.57)
        }
      }
    }
    const sprays = new Float32Array(count === 3 ? 252 * 3 : 0)
    const drops = k.own(new T.BufferGeometry())
    const vertices = new T.BufferAttribute(sprays, 3)
    drops.setAttribute('position', vertices)
    const stars = new T.Points(
      drops,
      k.own(
        new T.PointsMaterial({
          color: 0xbbfaff,
          size: 0.143,
          transparent: true,
          opacity: 0.95,
          map: k.softMap(),
          blending: T.AdditiveBlending,
          depthWrite: false
        })
      )
    )
    stars.frustumCulled = false
    if (count === 3) arch.add(stars)
    this.run = (t, w) => {
      const all = count === 3 && w.pressed.size === 3
      arch.visible = all
      if (all) {
        if (lifted < 0) {
          const target = w.layout.sites[w.ringing] ?? w.layout.sites[1]
          arch.position.z = target.z + (Math.cos(w.yaw) > 0 ? -5.65 : 5.65)
          lifted = t
        }
        const lift = clamp((t - lifted) * 1.75, 0, 1)
        arch.scale.y = (0.01 + 0.99 * lift * (2 - lift)) * (0.95 + Math.sin(t * 2) * 0.033)
        for (let i = 0; i < vertices.count; i++) {
          const f = mod(i * 0.19843 + t * (i % 2 ? 0.68 : -0.64), 1)
          const spread = 0.047 + 0.128 * Math.abs(f - 0.5)
          const stripe = (i % 7) - 3
          vertices.setXYZ(
            i,
            (f - 0.5) * (4.65 + stripe * 0.091) + spread * Math.sin(3 * t + i * 7.3),
            (3.68 + stripe * 0.13) * 4 * f * (1 - f) + spread * Math.sin(i * 2.47 - t),
            stripe * 0.215 + spread * Math.cos(i * 2.1 + t)
          )
        }
        vertices.needsUpdate = true
      }
      groups.forEach(({ nozzle, g, update }, i) => {
        update(t)
        const high = w.ringing === i && w.flash > 0
        g.visible = count >= 1
        g.scale.y = (count === 1 ? 0.074 : high ? 1.73 : 0.55) * (0.88 + 0.26 * Math.sin(t * 3.34 + i * 1.4))
        nozzle.material = k.lit(count < 2 ? 0x586877 : colors[i], w.pressed.has(i) ? 3.6 : 0.917)
      })
    }
  }
}
