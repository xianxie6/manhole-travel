import * as T from 'three'
import { group, type Kit, mesh, random, triangles, v } from '../kit'
import { ease } from './sculpt'
import type { Walker } from '../../game/street'

/** The reply disturbs a small flock. They travel across the reflected lake
 * and beyond the lens rather than panning across a background plate. */
export function egrets(k: Kit, scene: T.Scene) {
  const root = group(scene)
  const ivory = k.mat(0xfff8e8, 0.86, 0.012),
    charcoal = k.mat(0x26272e, 0.74, 0.06)
  const gold = k.mat(0xe4951b, 0.62, 0.14)
  const feathers = k.own(new T.MeshStandardMaterial({ color: 0xfff7e2, side: T.DoubleSide, roughness: 0.86 }))
  const bird = new T.Group()
  k.ball(bird, ivory, 0.107, 0.119, 0.342, 0, 0, 0, 9)
  k.ball(bird, ivory, 0.102, 0.064, 0.224, 0, 0.026, 0.211, 9)
  k.tube(
    bird,
    ivory,
    0.049,
    [v(0, 0, -0.138), v(0, 0.023, -0.337), v(0, 0.162, -0.294), v(0, 0.165, -0.416)],
    7,
    9
  )
  k.ball(bird, ivory, 0.055, 0.061, 0.116, 0, 0.168, -0.421, 9)
  k.bar(bird, gold, 0.026, v(0, 0.167, -0.499), v(0, 0.144, -0.726), 7, 0.003)
  for (const sign of [-1, 1]) {
    k.ball(bird, charcoal, 0.012, 0.012, 0.016, sign * 0.05, 0.184, -0.455, 6)
    k.bar(bird, charcoal, 0.013, v(sign * 0.048, -0.043, 0.13), v(sign * 0.046, -0.063, 0.641), 5, 0.009)
    k.bar(bird, charcoal, 0.009, v(sign * 0.046, -0.063, 0.641), v(sign * 0.073, -0.086, 0.721), 5, 0.005)
  }
  k.batch(bird, false)
  // The elbow follows the leading edge. The primaries fan and lag on the upstroke.
  const inside = k.own(
    triangles(
      [0, 0, -0.127, 0, 0, 0.253, 0.241, 0.038, -0.193, 0.242, 0.03, 0.181, 0.446, 0, -0.169, 0.446, 0, 0.165],
      undefined,
      [0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]
    )
  )
  const tips: number[] = [],
    ids: number[] = []
  for (let i = 0; i < 9; i++) {
    const q = i / 8,
      z = -0.169 + 0.334 * q,
      len = 0.369 - 0.132 * q + 0.076 * Math.sin(q * 3.144)
    const j = tips.length / 3
    tips.push(
      0,
      0,
      z - 0.012,
      0,
      0,
      z + 0.062,
      len * 0.66,
      0.041,
      z - 0.054 + 0.163 * q,
      len,
      0.053,
      z + 0.021 + 0.19 * q,
      len * 0.68,
      0.04,
      z + 0.083 + 0.15 * q
    )
    ids.push(j, j + 1, j + 2, j + 2, j + 1, j + 4, j + 2, j + 4, j + 3)
  }
  const feathersGeo = k.own(triangles(tips, undefined, ids))
  const rng = random(1409)
  const flock = Array.from({ length: 7 }, (_, i) => {
    const body = bird.clone()
    root.add(body)
    const wings = [-1, 1].map((side) => {
      const base = group(body, side * 0.029, 0.031, -0.023)
      base.scale.x = side
      const shoulder = mesh(base, inside, feathers)
      const elbow = mesh(shoulder, feathersGeo, feathers, 0.446)
      return { shoulder, elbow }
    })
    const spread = rng(),
      delay = 0.154 * i + 0.192 * rng(),
      phase = rng() * 6.28
    body.scale.setScalar(0.783 + rng() * 0.376)
    return { wings, body, spread, delay, phase }
  })
  return (w: Walker) => {
    root.visible = w.shot === 'send' && w.ringing >= 0
    if (!root.visible) return
    const z = w.layout.sites[w.ringing].z
    for (const [i, { body, wings, spread, delay, phase }] of flock.entries()) {
      const age = w.shotTime - delay
      const u = ease(0.04, 1.28, age)
      const beat = age * (11.2 + 1.7 * spread) + phase
      const glide = ease(1.75, 2.18, age)
      body.position.set(
        10.7 + 1.19 * i + age * 1.24,
        0.46 + 0.39 * spread + age * (0.71 + 0.78 * spread) + 0.556 * u - 0.069 * Math.sin(beat),
        z + 11.36 + spread * 4.61 - 7.674 * age
      )
      body.rotation.set(0.201 - 0.133 * u, -0.162, 0.152 * Math.sin(phase + age), 'YXZ')
      for (const { shoulder, elbow } of wings) {
        shoulder.rotation.z = 0.203 + (0.88 - 0.67 * glide) * Math.sin(beat)
        elbow.rotation.z = -0.24 + (0.64 - 0.55 * glide) * Math.sin(beat - 1.43)
      }
    }
  }
}
