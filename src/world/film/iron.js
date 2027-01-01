import * as T from 'three'
import { v, group, mesh, pi, tau, random } from '../kit'
import { ease } from './sculpt'
const { sin, cos, abs, pow, max, sqrt } = Math

// The rim and the supporting hand are posed in the same moving frame.
// Leave headroom during the upward bounce, including the reinforcing ribs.
export function coverPose(frame, t, up, bounce) {
  frame.rotation.set(0.352 * up, -0.033 * up, 0.375 * up + 0.031 * bounce, 'XYZ')
  frame.position.set(
    -0.249 * up,
    0.05 + 0.651 * up + 0.116 * up * (1 - up) + 0.007 * sin(t * 2.43) * up + 0.026 * bounce,
    0.268 * up
  )
}

export function lid(k, root, mats) {
  const { iron, steel, aged, glass } = mats
  const rng = random(8249)
  const footing = group(root)
  k.cyl(footing, k.lit(0x08070a), 0.75, 0.77, 0.024, 0, -0.006, 0, 144)
  k.cyl(footing, iron, 0.761, 0.799, 0.029, 0, 0.004, 0, 144, true)
  for (const [r, d, y] of [
    [0.744, 0.024, 0.021],
    [0.772, 0.013, 0.016],
    [0.793, 0.008, 0.009],
    [0.721, 0.009, 0.028]
  ]) {
    k.ring(footing, iron, r, d, 0, y, 0, 150).rotation.x = pi * 0.5
  }
  for (let i = 0; i < 96; i++) {
    const a = (tau * i) / 96
    k.box(footing, iron, 0.022, 0.015, 0.03, 0.778 * sin(a), 0.016, 0.778 * cos(a)).rotation.y = a
  }
  k.batch(footing)
  const lift = group(root)
  const body = group(lift)
  const casting = k.own(iron.clone())
  casting.onBeforeCompile = iron.onBeforeCompile
  casting.customProgramCacheKey = iron.customProgramCacheKey
  casting.bumpMap = null
  casting.map = null
  casting.roughnessMap = null
  casting.roughness = 0.4
  casting.color.set(0x413e3e)
  k.cyl(body, casting, 0.72, 0.732, 0.076, 0, 0, 0, 145)
  k.cyl(body, iron, 0.698, 0.714, 0.024, 0, 0.039, 0, 145)
  for (let i = 0; i < 4; i++)
    k.ring(body, iron, [0.696, 0.715, 0.657, 0.178][i], i === 1 ? 0.013 : 0.01, 0, 0.049, 0, 120).rotation.x =
      pi * 0.5
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    k.cyl(body, mats.black, 0.018, 0.018, 0.009, 0.686 * sin(a), 0.053, 0.686 * cos(a), 18)
    k.cyl(body, steel, 0.011, 0.012, 0.009, 0.686 * sin(a), 0.057, 0.686 * cos(a), 6)
    k.box(body, iron, 0.021, 0.026, 0.422, 0.439 * sin(a), -0.046, 0.439 * cos(a)).rotation.y = a
  }
  for (let i = -6; i <= 6; i++)
    for (let j = -6; j <= 6; j++) {
      const x = 0.094 * i,
        z = 0.094 * j
      const r = sqrt(x * x + z * z)
      if (r > 0.61 || r < 0.178) continue
      k.box(body, iron, 0.026, 0.016, 0.081, x, 0.057, z, 0.005).rotation.y =
        (i + j) % 2 ? pi * 0.25 : -pi * 0.25
    }
  for (const i of [-1, 1]) {
    if (i === 1) {
      k.ring(body, iron, 0.621, 0.021, 0, -0.041, 0, 84).rotation.x = pi * 0.5
      k.ring(body, iron, 0.146, 0.026, 0, -0.041, 0, 52).rotation.x = pi * 0.5
    }
    k.cyl(body, iron, 0.117, 0.118, 0.028, 0.366 * i, -0.04, 0, 26)
  }
  k.batch(body)
  const droplets = group(lift)
  for (let i = 0; i < 270; i++) {
    const a = tau * rng(),
      r = 0.659 * sqrt(rng()),
      s = 0.001 + rng() ** 4 * 0.007
    k.ball(droplets, steel, s, s * 0.76, s, r * cos(a), 0.053 + s * 0.33, r * sin(a), 9)
  }
  k.batch(droplets)
  const rain = group(root)
  const jet = k.mat(0xc4cbdd, 0.103, 0.822)
  const events = Array.from({ length: 23 }, (_, i) => {
    const angle = (i / 23) * tau + 0.02 * rng(),
      R = 0.003 + rng() * 0.004
    const p = v(cos(angle) * 0.729, -0.038, sin(angle) * 0.729)
    const splash = group(rain)
    const bead = k.ball(rain, glass, R, R, R, 0, 0, 0, 12)
    const thread = k.cyl(rain, jet, R * 0.667, R * 0.32, 0.038, 0, 0, 0, 7)
    const glint = k.ball(rain, k.lit(0xcbe8ff, 2.63), R * 0.48, R * 0.81, R * 0.36, 0, 0, 0, 8)
    const ring = k.ring(splash, k.lit(0x91b7c4, 0.45), 0.055, 0.0017, 0, 0.003, 0, 29)
    ring.rotation.x = pi * 0.5
    return { p, bead, glint, thread, splash, delay: rng(), period: 1.16 + rng() * 2.7 }
  })
  // Keep drop glints as true instanced geometry. Large fresh drops detach vertically.
  const castBeads = group(lift)
  const slip = k.mat(0x829db8, 0.12, 0.852)
  for (let i = 0; i < 362; i++) {
    const a = tau * rng(),
      s = 0.0015 + 0.003 * rng() ** 4,
      rr = 0.726 + rng() * 0.005
    k.ball(castBeads, slip, s, 0.83 * s, s, rr * cos(a), -0.032 + 0.042 * rng(), rr * sin(a), 6)
  }
  k.batch(castBeads)
  const circles = group(lift)
  for (let i = 0; i < 169; i++) {
    const a = tau * rng(),
      r = 0.001 + 0.004 * rng() ** 2
    k.ball(circles, steel, r, r * 1.29, r, 0.723 * cos(a), -0.032, 0.723 * sin(a), 7)
  }
  k.batch(circles)
  return {
    lift,
    footing,
    rain,
    play(t, up, bounce, clear = 0) {
      coverPose(lift, t, up, bounce)
      // From the moment the left rim catches, pivot about that edge. The centre
      // follows the radius of the disc as it tips back into the opening.
      if (clear > 0) {
        const a = 1.473 * up
        lift.rotation.x *= 1 - clear
        lift.rotation.y *= 1 - clear
        lift.rotation.z += (a - lift.rotation.z) * clear
        lift.position.lerp(v(-0.715 + 0.715 * cos(a), 0.05 + 0.718 * sin(a), -0.016 * up), clear)
      }
      lift.updateMatrix()
      rain.visible = up > 0.02
      if (!rain.visible) return
      for (const e of events) {
        const q = (t / e.period + e.delay) % 1
        e.bead.position.copy(e.p).applyMatrix4(lift.matrix)
        e.bead.scale.y = e.bead.scale.x * (0.6 + q * q * 3.3)
        const fall = max(0, (q - 0.54) * e.period)
        const height = e.bead.position.y
        const beadLength = 0.003 + 0.027 * ease(0.21, 0.54, q)
        e.bead.position.y -= fall * fall * 4.86 + beadLength
        e.thread.visible = up > 0.52 && q < 0.55
        e.thread.position.copy(e.bead.position)
        e.thread.position.y += 0.5 * beadLength
        e.thread.scale.y = beadLength
        e.glint.position.copy(e.bead.position).add(v(0.003, 0.003, 0.004))
        e.bead.visible = e.glint.visible = e.bead.position.y > 0.016
        const r2 = e.bead.position.x ** 2 + e.bead.position.z ** 2
        const splashT = (fall - sqrt(max(0, height) / 4.86)) / 0.28
        e.splash.visible = splashT >= 0 && splashT <= 1 && r2 > 0.642
        if (e.splash.visible) {
          e.splash.position.set(e.bead.position.x, -0.002 * splashT, e.bead.position.z)
          e.splash.scale.setScalar(0.07 + splashT * 0.98)
        }
      }
    }
  }
}
