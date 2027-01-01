import { group, pi, v } from '../kit'
import { manometer } from './hardware'
import { type Motion, type Rig, smooth } from './rig'
import { water } from './flow'

export function bends({ k, fixed, moving, spray, m }: Rig): Motion {
  const mount = group(fixed, 0, 0, -64)
  k.box(mount, k.iron, 152, 247, 38, 0, 0, 0, 12)
  k.box(mount, k.shell, 137, 238, 11, 0, 0, 21, 5)
  for (const s of [-1, 1]) {
    k.box(mount, k.brass, 4, 214, 11, s * 62, 0, 26, 2)
    for (const j of [-1, 0, 1]) k.bolt(mount, s * 60, 104 * j, 28, 5)
  }
  const gauge = manometer(k, fixed, moving, -161, 35, -94, 37)
  k.tube(
    fixed,
    k.iron,
    9,
    [
      v(-161, 12, -102),
      v(-161, -8, -102),
      v(-183, -14, -102),
      v(-241, -14, -102),
      v(-251, -41, -102),
      v(-251, -59, -102)
    ],
    12,
    26
  )
  k.flange(fixed, -204, -14, -102, 12, 12, k.copper)
  k.cyl(fixed, k.brass, 9, 9, 8, -161, -5, -97, 10)
  const feed = water(k, fixed, [v(-509, -53, -2), v(-52.6, -53, -2)], 7.3)
  const out = water(k, fixed, [v(52.6, 53, -2), v(509, 53, -2)], 7.3)
  const lamps: { arrow: ReturnType<typeof group>; s: number; j: number }[] = []
  for (const s of [-1, 1]) {
    const y = s * 53
    const tube = group(fixed, 0, y, -21)
    k.shaft(tube, k.iron, 21, 561, 333 * s, 0, 0, 44)
    k.box(tube, k.black, 558, 19, 8, 333 * s, 0, 18, 2)
    for (const t of [-1, 1]) k.shaft(tube, k.brass, 1.68, 550, 329 * s, t * 10, 19, 12)
    for (const x of [70, 215, 248, 371]) {
      // Open top retainer leaves the water channel visible.
      k.shaft(tube, k.rubber, 25, 15, x * s, 0, -6)
      k.shaft(tube, k.copper, 28, 11, x * s, 0, -8)
      for (const t of [-1, 1]) {
        k.box(tube, k.brass, 15, 16, 25, x * s, 18 * t, 8, 2)
        k.bolt(tube, x * s, 18 * t, 21, 3.29)
      }
    }
    k.box(fixed, k.black, 96, 18, 7, s * 142, y - 35, -24, 3)
    for (const off of [-1, 1]) k.box(fixed, k.iron, 8, 11, 8, s * 142 + off * 33, y - 23, -22, 1)
    if (s > 0) {
      for (let j = -2; j <= 2; j++)
        for (const dir of [-1, 1]) {
          k.bar(fixed, k.iron, 1.85, v(139 + j * 16, y - 35 + dir * 5, -19), v(145 + j * 16, y - 35, -19))
        }
    }
    for (let j = -2; j <= 2; j++) {
      const arrow = group(moving, s * 142 + j * 16, y - 35, -17)
      for (const d of [-1, 1]) k.bar(arrow, k.wet, 1.75, v(-3, d * 5, 0), v(3, 0, 0))
      lamps.push({ arrow, s, j })
    }
    const base = group(fixed, 0, y, -26)
    k.disk(base, k.black, 55, 7, 0, 0, -7, 64)
    k.disk(base, k.copper, 54, 8, 0, 0, -6, 64)
    k.ring(base, k.brass, 51, 2.6, 0, 0, -2, 64)
    k.disk(base, k.iron, 48.8, 9, 0, 0, -3, 64)
    for (let j = 0; j < 32; j++) {
      const pivot = group(base)
      pivot.rotation.z = (j * pi) / 16
      k.box(pivot, j % 4 === 0 ? k.ivory : k.brass, 1.6, j % 4 === 0 ? 6.8 : 3.2, 1.5, 0, 46, 1.6)
    }
  }
  const wheels = ([0, 1] as const).map((i) => {
    const wheel = group(moving, 0, i ? 53 : -53, 0)
    const part = group(wheel)
    k.disk(part, k.rubber, 43, 5, 0, 0, -22, 52)
    k.ring(part, k.copper, 40, 1.76, 0, 0, -19, 44)
    const line = [
      v(0, 52.8, -13),
      v(0, 27, -13),
      v(1, 13, -13),
      v(6, 6, -13),
      v(13, 1, -13),
      v(27, 0, -13),
      v(52.8, 0, -13)
    ]
    k.tube(part, k.nickel, 15, line, 22, 34)
    const channel = line.map((q) => v(q.x, q.y, -1))
    k.tube(part, k.black, 9, channel, 16, 31)
    const fill = water(
      k,
      wheel,
      (i ? channel.reverse() : channel).map((q) => v(q.x, q.y, 2)),
      6.8
    )
    for (const s of [-1, 1]) {
      k.box(part, k.brass, 8, 10, 12, s * 12.5, 39, -3, 1)
      k.box(part, k.brass, 10, 8, 12, 39, s * 12.5, -3, 1)
      k.bolt(part, s * 12.5, 39, 3, 2.8, k.iron)
      k.bolt(part, 39, s * 12.5, 3, 2.8, k.iron)
    }
    for (const j of [3, 5, 7])
      k.bolt(part, 31 * Math.sin((j * pi) / 4), 31 * Math.cos((j * pi) / 4), -18, 4, k.brass, true)
    k.batch(part)
    wheel.rotation.z = (-m.rotations[i] * pi) / 2
    return { wheel, fill, i }
  })
  const left = spray.nozzle(v(-54, -54, 0), v(57, -106, 180), 56)
  const middle = spray.nozzle(v(0, 0, 0), v(69, 99, 163), 43)
  let level = 0
  return (dt, t, _closed, gentle) => {
    let inLine = m.path as number
    for (const { wheel, i } of wheels) {
      const target = (-m.rotations[i] * pi) / 2
      const deg = target - wheel.rotation.z
      if (Math.abs(deg) > 0.09) inLine = Math.min(inLine, i)
      wheel.rotation.z =
        gentle || Math.abs(deg) < 0.004 ? target : wheel.rotation.z + deg * (1 - Math.exp(-dt * 23))
      wheel.position.z = gentle ? 0 : Math.min(7, Math.abs(deg) * 6)
    }
    const want = inLine === 2 ? 3 : inLine
    level = Math.min(want, level + dt * 4.9)
    feed(t, 1)
    wheels.forEach(({ fill, i }) => fill(t, smooth(level - i)))
    out(t, smooth(level - 2))
    left.power = 1 - smooth(level * 3)
    middle.power = smooth(level - 0.1) * (1 - smooth(level - 1))
    for (const { arrow, s, j } of lamps) {
      arrow.visible = s < 0 || level > 2
      arrow.scale.setScalar(gentle ? 1 : 0.83 + 0.18 * Math.cos(t * 8 - j * 1.25))
    }
    gauge(0.108 + level * 0.218, t)
  }
}
