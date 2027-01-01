import * as T from 'three'
import { group, pi, random, v } from '../kit'
import { CRACK } from '../../game/repair'
import { manometer } from './hardware'
import { type Motion, type Rig, smooth } from './rig'

export function seal({ k, fixed, moving, spray, m }: Rig): Motion {
  const rng = random(375)
  const r = 74
  const depth = (y: number) => Math.sqrt(Math.max(0, r * r - y * y)) - r
  k.shaft(fixed, k.shell, r, 1330, 0, 0, -r, 112)
  for (const s of [-1, 1]) {
    k.flange(fixed, s * 230, 0, -r, 75, 21)
    k.flange(fixed, s * 267, 0, -r, 74, 12, k.iron)
    k.rim(fixed, k.nickel, 74.1, 1.22, s * 208, 0, -r)
    k.rim(fixed, k.black, 74, 0.83, s * 204, 0, -r)
    k.rim(fixed, k.brass, 74, 2.8, s * 310, 0, -r)
    k.shaft(fixed, k.iron, 6.7, 587, 0, s * 89, -153)
    for (let n = -2; n <= 2; n++) k.shaft(fixed, k.copper, 9.2, 13, n * 84 + 22, s * 89, -153)
  }
  k.condensate(fixed, r, -r, 202, 486)
  const gauge = manometer(k, fixed, moving, 214, 106, -77, 29)
  const crack = CRACK.map(([x, y]) => v(x - 250, 111 - y, depth(111 - y)))
  const rim = k.mat('#08121a', 0.73, 0.46)
  const pins = crack.map((p, j) => {
    // A narrow jagged cut in the steel and a separate brazed bead on top.
    const strips: T.Group[] = []
    for (const end of [crack[j - 1], crack[j + 1]]) {
      if (!end) continue
      const mid = v().lerpVectors(p, end, 0.5)
      const path = [p, v().lerpVectors(p, mid, 0.4), v().lerpVectors(p, mid, 0.66), mid]
      path[1].y += rng() * 8 - 4
      path[2].y += rng() * 6.4 - 3.2
      for (const q of path) q.z = depth(q.y) + 0.4
      k.tube(fixed, rim, 3.19, path, 7, 9)
      const stray = path[1].clone().add(v(rng() * 15 - 7, (rng() - 0.5) * 31, 0))
      stray.z = depth(stray.y) + 0.38
      k.bar(fixed, rim, 1.47, path[1], stray, 5, 0.12)
      const seam = group(moving)
      const bead = group(moving)
      k.tube(
        seam,
        k.lit('#2a9bbd', 1.19),
        1.03,
        path.map((u) => v(u.x, u.y, u.z + 2.94)),
        8,
        8
      )
      k.tube(
        bead,
        k.copper,
        5.05,
        path.map((u) => v(u.x, u.y, u.z + 1.1)),
        8,
        8
      )
      k.tube(
        bead,
        k.brass,
        3.42,
        path.map((u) => v(u.x, u.y, u.z + 3.72)),
        8,
        8
      )
      for (let a = 1; a <= 5; a++) {
        const pt = v().lerpVectors(p, mid, a / 5)
        k.ball(bead, k.nickel, 2.15, 2.15, 1, pt.x, pt.y, depth(pt.y) + 6.25, 8)
      }
      k.batch(bead)
      strips.push(seam, bead)
    }
    const black = group(fixed, p.x, p.y, p.z)
    black.rotation.x = -Math.asin(p.y / r)
    k.disk(black, k.rubber, 8, 4, 0, 0, 2, 24)
    k.ring(black, k.iron, 8.2, 1.3, 0, 0, 4, 24)
    const hole = group(moving, p.x, p.y, p.z + 3.5)
    hole.rotation.x = black.rotation.x
    k.ball(hole, k.lit('#008fbf', 1.36), 6, 6, 3.3, 0, 0, 1, 16)
    k.ring(hole, k.wet, 6.6, 0.69, 0, 0, 1.4, 24)
    const cap = group(moving, p.x, p.y, p.z + 4)
    cap.rotation.x = black.rotation.x
    k.disk(cap, k.brass, 10.2, 4, 0, 0, 0, 10)
    k.ring(cap, k.copper, 7.46, 1.16, 0, 0, 2, 20)
    k.bolt(cap, 0, 0, 2, 5, k.nickel, true)
    const glow = k.glow(cap, '#ffb657', 0, 0, 10, 38, 46, 0.87)
    const nozzle = spray.nozzle(
      v(p.x, p.y, p.z + 6),
      v(59 * (rng() - 0.5), 99 + rng() * 137, 115 + rng() * 63),
      42
    )
    return { nozzle, cap, hole, glow, strips, age: 0 }
  })
  const handle = group(moving)
  const drum = group(handle)
  k.cyl(drum, k.safety, 10, 10, 32, 0, 0, 0, 36)
  for (const s of [-1, 1]) {
    k.cyl(drum, k.brass, 10.8, 10.8, 3, 0, s * 15, 0, 36)
    k.cyl(drum, k.black, 8.4, 8.4, 3, 0, s * 18, 0, 36)
    k.cyl(drum, k.nickel, 4.1, 4.1, 4, 0, s * 20, 0, 20)
    for (let j = 1; j <= 4; j++) k.cyl(drum, k.copper, 10.1, 10.1, 0.61, 0, s * j * 2.7, 0, 24)
    k.bar(handle, k.nickel, 2.7, v(0, s * 21, 0), v(-19, s * 21, 7))
    k.bar(handle, k.nickel, 2.7, v(-19, s * 21, 7), v(-29, 0, 14))
  }
  for (let j = 0; j < 8; j++) {
    const mark = group(drum)
    mark.rotation.y = (pi * j) / 4
    k.box(mark, k.iron, 1.28, 24, 0.6, 0, 0, 10)
  }
  k.batch(drum)
  k.bar(handle, k.brass, 5.2, v(-28, 0, 14), v(-43, -11, 23))
  k.bar(handle, k.iron, 7.6, v(-43, -11, 23), v(-68, -31, 36), 16)
  for (let j = 0; j < 6; j++) {
    const u = v(-43 - j * 4, -11 - j * 3.2, 23 + j * 2.1)
    k.bar(handle, k.rubber, 8.1, u, u.clone().add(v(-2.1, -1.68, 1.11)), 16)
  }
  k.ball(handle, k.safety, 7, 7, 7, -68, -31, 36)
  k.stencil(fixed, 'DN  150', 48, 12, -347, 2, 0.6)
  let previous = m.roller[0]
  return (dt, t, closed, gentle) => {
    pins.forEach(({ nozzle, cap, hole, glow, strips }, i) => {
      const sealed = m.covered.has(i)
      const a = (pins[i].age = sealed ? pins[i].age + dt : 0)
      nozzle.power = 1 - smooth(a * 12)
      cap.visible = sealed
      hole.visible = !sealed
      strips.forEach((s, n) => (s.visible = n % 2 === 1 ? sealed : !sealed))
      if (sealed) {
        const tilt = gentle ? 1 : smooth(a * 8)
        cap.rotation.z = (tilt - 1) * 1.25
        cap.position.z = crack[i].z + 4 + 7 * (1 - tilt)
        glow.visible = a < 0.4 && !gentle
        glow.scale.setScalar(52 * (1 - smooth(a * 2.5)))
      }
    })
    const [x, y] = m.roller
    const dx = x - previous
    previous = x
    drum.rotation.y += dx * 0.098
    const parked = !m.attempts && !m.done
    const cx = parked ? -165 : Math.min(240, Math.max(-240, x - 250))
    const cy = parked ? -65 : Math.min(89, Math.max(-89, 111 - y))
    // Release pressure before drawing the roller away from the last seal.
    // The last point can be on either side, or in the middle after a retry.
    const side = cx < 0 ? -1 : 1
    const withdraw = closed ** 1.6
    const lift = smooth(closed * 2.2)
    handle.position.set(
      cx + side * 275 * withdraw,
      cy - 284 * withdraw,
      Math.max(-19, depth(cy)) + 17 + 45 * lift + 215 * withdraw
    )
    handle.rotation.z = parked ? 0.71 : 0.31 - side * 0.5 * closed
    handle.visible = gentle ? !m.done : closed < 1
    gauge(0.085 + (0.68 * m.covered.size) / CRACK.length, t)
  }
}
