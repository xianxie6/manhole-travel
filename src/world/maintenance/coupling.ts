import * as T from 'three'
import { group, v } from '../kit'
import { manometer } from './hardware'
import { type Motion, type Rig, smooth } from './rig'

export function coupling({ k, fixed, moving, spray, m }: Rig): Motion {
  const z = -58
  for (const side of [-1, 1]) {
    const x = side * 216
    k.shaft(fixed, k.shell, 46, 657, side * 339, 0, z, 80)
    k.shaft(fixed, k.nickel, 46.3, 162, side * 93, 0, z, 80)
    k.shaft(fixed, k.black, 46.6, 5, side * 12.9, 0, z, 80)
    k.rim(fixed, k.brass, 45.2, 1.3, side * 10.2, 0, z)
    for (let i = 0; i < 4; i++) {
      k.rim(fixed, k.iron, 46, 0.54, side * (24 + i * 4), 0, z)
      k.rim(fixed, k.iron, 46, 0.55, side * (151 + i * 4), 0, z)
    }
    k.flange(fixed, x, 0, z, 48, 18)
    k.flange(fixed, side * 247, 0, z, 48, 12, k.iron)
    k.shaft(fixed, k.black, 48.5, 20, side * 232, 0, z)
    k.shaft(fixed, k.safety, 46.8, 8, side * 274, 0, z)
    k.rim(fixed, k.safety, 46.7, 1.7, side * 290, 0, z)
    const bracket = group(fixed, side * 176, 0, z)
    k.box(bracket, k.iron, 19, 171, 23, 0, 0, -66, 4)
    k.box(bracket, k.brass, 27, 18, 65, 0, 78, -33, 3)
    k.bolt(bracket, 0, 78, 2, 5)
    k.box(bracket, k.iron, 28, 21, 71, 0, -73, -34, 4)
    k.bolt(bracket, 0, -73, 1, 5)
  }
  k.shaft(fixed, k.black, 37.5, 31, 0, 0, z)
  k.shaft(fixed, k.wet, 37.6, 9, 0, 0, z)
  k.condensate(fixed, 46.54, z, 158, 186)
  const seam = group(moving)
  k.shaft(seam, k.wet, 45.6, 13, 0, 0, z, 64)
  k.rim(seam, k.fresh, 45.6, 1.8, 0, 0, z)
  k.glow(seam, '#41ddff', 0, 0, -3, 71, 164, 0.49)
  const jets = [
    spray.nozzle(v(1, 39, -33), v(16, 320, 100), 80),
    spray.nozzle(v(-3, -37, -30), v(-8, -302, 175), 79),
    spray.nozzle(v(1, -19, -10), v(-75, -121, 193), 41),
    spray.nozzle(v(-2, 15, -10), v(86, 168, 162), 42)
  ]
  // The rail is graduated in the exact same units used by the timing window.
  const rack = group(fixed, 0, 79, 0)
  k.box(rack, k.iron, 328, 30, 24, 0, 0, -16, 5)
  k.box(rack, k.black, 303, 19, 2, 0, 0, -3, 1)
  k.box(rack, k.brass, 306, 1.1, 2, 0, 10, -1)
  k.box(rack, k.brass, 306, 1.1, 2, 0, -10, -1)
  for (let i = -29; i <= 29; i++) {
    k.box(rack, k.ivory, i % 5 ? 0.67 : 1.42, i % 5 ? 5 : 11, 1, i * 5.0, i % 5 ? 3 : 0, -1)
  }
  for (const s of [-1, 1]) k.bolt(rack, s * 157, 0, -3, 3.5, k.nickel, true)
  k.box(rack, k.lit('#00c1bd', 1.07), 81.2, 14, 2, 0, 0, 0.55, 1)
  k.box(rack, k.lit('#ffb82d', 1.8), 26.1, 16, 2, 0, 0, 1.6, 1)
  k.box(rack, k.lit('#fff8c0', 3), 1.45, 18, 1, 0, 0, 2.76)
  // Lower leadscrew, guides and travelling shoe.
  k.shaft(fixed, k.iron, 6, 331, 0, -73, z + 9, 20)
  for (let j = -31; j <= 31; j++) {
    k.rim(fixed, k.nickel, 6.1, 0.94, j * 4.85, -73, z + 9).rotation.z = 0.35
  }
  const carrier = group(moving)
  const core = group(carrier, 0, 0, z)
  k.shaft(core, k.rubber, 50, 70, 0, 0, 0, 72)
  k.shaft(core, k.iron, 55, 58, 0, 0, 0, 72)
  k.shaft(core, k.shell, 57, 32, 0, 0, 0, 72)
  k.box(core, k.brass, 45, 20, 38, 0, -68, 8, 5)
  k.box(core, k.iron, 29, 28, 30, 0, 61, 22, 3)
  for (const s of [-1, 1]) {
    k.flange(core, s * 26, 0, 0, 53, 13)
    k.rim(core, k.copper, 56.7, 1.13, s * 14, 0, 0)
    k.rim(core, k.nickel, 57.1, 0.93, s * 10, 0, 0)
  }
  k.box(core, k.black, 17, 64, 12, 0, 0, 51, 3)
  for (const s of [-1, 1]) k.bolt(core, 0, s * 26, 57, 3, k.nickel, true)
  const indicator = k.own(new T.MeshBasicMaterial())
  k.box(core, indicator, 5.6, 40, 2, 0, 0, 58, 0.94)
  k.batch(core)
  const pawls = [-1, 1].map((s) => {
    const shoe = group(carrier, 0, 47 * s, -14)
    k.box(shoe, k.safety, 31, 10, 20, 0, 0, 0, 2)
    for (const t of [-1, 1]) k.bolt(shoe, t * 10.4, 0, 10, 2.55, k.iron)
    return shoe
  })
  const gauge = manometer(k, fixed, moving, -235, 79, -42, 28)
  const blue = new T.Color('#48e8ff'),
    amber = new T.Color('#ffb11f'),
    red = new T.Color('#ff3210'),
    ok = new T.Color('#59ffba')
  return (_dt, t, closed, gentle) => {
    const bite = smooth(closed * 1.38)
    const recoil = gentle || m.done ? 0 : Math.sin(m.flash * 48) * m.flash ** 2
    carrier.position.set((m.cursor - 0.5) * 290 * (1 - bite), recoil * 2.2, 0)
    indicator.color.copy(m.done ? ok : m.flash > 0.42 ? red : m.ready ? amber : blue).multiplyScalar(2.35)
    pawls.forEach((pawl, i) => {
      pawl.position.y = (i ? 1 : -1) * (47 - 5 * smooth((closed - 0.38) * 2))
      pawl.position.z = -14 + 5 * bite
    })
    seam.visible = closed < 0.52
    jets.forEach((jet) => (jet.power = (1 - bite) * (1 + recoil * 0.55)))
    gauge(0.125 + bite * 0.62, t)
  }
}
