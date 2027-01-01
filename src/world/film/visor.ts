import * as T from 'three'
import { group, v, pi, random, type Kit } from '../kit'
import type { Stage } from '../stage'

/** Keep the knuckles in camera space, with their true aspect ratio on narrow screens.
 * The rim sits just outside the sharp plane as the player turns to inspect the city. */
export function visor(k: Kit, stage: Stage, rig: T.Group) {
  const { leather, aged, iron, steel } = stage.paint
  const ledge = group(rig),
    deck = group(ledge, 0, -0.311, -0.14),
    cap = group(ledge, 0, 0.366, -0.051)
  const rng = random(237)
  k.cyl(deck, iron, 0.501, 0.522, 0.071, 0, 0, 0, 96)
  k.cyl(deck, steel, 0.49, 0.502, 0.009, 0, 0.032, 0, 96)
  for (const [d, h] of [
    [0.514, 0.029],
    [0.501, 0.037],
    [0.47, 0.034]
  ]) {
    k.ring(deck, iron, d, 0.009, 0, h, 0, 86).rotation.x = pi * 0.5
  }
  for (let i = 0; i < 64; i++) {
    const a = (i * pi) / 64 - pi * 0.5
    const x = Math.sin(a),
      z = -Math.cos(a)
    k.box(deck, iron, 0.016, 0.011, 0.028, x * 0.492, 0.04, z * 0.492).rotation.y = -a
    if (i % 3 === 0) k.cyl(deck, aged, 0.008, 0.009, 0.003, x * 0.478, 0.044, z * 0.478, 7)
    for (let j = 0; j < 3; j++) {
      const size = 0.0007 + 0.0048 * rng() ** 2
      const r = 0.435 + rng() * 0.079
      k.ball(deck, steel, size, size * 0.59, size, x * r, 0.046, z * r, 7)
    }
  }
  cap.rotation.x = -0.124
  k.cyl(cap, iron, 0.573, 0.561, 0.044, 0, 0, 0, 102)
  for (const d of [0.547, 0.529, 0.473, 0.432, 0.396]) {
    k.ring(cap, iron, d, 0.009, 0, -0.023, 0, 88).rotation.x = pi * 0.5
  }
  for (let i = 0; i < 17; i++) {
    const a = (i * pi) / 16 - pi * 0.5,
      x = Math.sin(a),
      z = -Math.cos(a)
    k.box(cap, iron, 0.021, 0.03, 0.392, x * 0.348, -0.034, z * 0.348).rotation.y = -a
    k.cyl(cap, steel, 0.014, 0.014, 0.012, x * 0.499, -0.056, z * 0.499, 6)
    if (rng() < 0.5) k.ball(cap, steel, 0.004, 0.013, 0.004, x * 0.516, -0.052, z * 0.516, 8)
  }
  k.batch(ledge)
  const hands = [-1, 1].map((s) => {
    const hand = group(rig)
    hand.rotation.set(-0.14, -s * 0.22, 0.054 * s)
    k.ball(hand, leather, 0.097, 0.053, 0.074, 0, -0.024, 0.039, 28)
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.052 * s,
        y = -0.006 * j ** 2
      const finger = group(hand, x, y, -0.016 + j * 0.004)
      finger.rotation.set(-0.346, 0.082 * s * j, s * 0.18)
      k.ball(finger, leather, 0.029, 0.041, 0.058, 0, 0.015, 0.0, 25)
      k.ball(finger, leather, 0.029, 0.023, 0.043, 0, -0.012, -0.035, 22)
      k.tube(
        finger,
        aged,
        0.0018,
        [
          v(-0.029, 0.014, 0.009),
          v(-0.014, 0.044, 0.016),
          v(0, 0.053, 0.023),
          v(0.014, 0.045, 0.018),
          v(0.029, 0.02, 0.012)
        ],
        7,
        8
      )
    }
    k.ball(hand, leather, 0.038, 0.037, 0.057, -s * 0.068, -0.034, 0.038, 26).rotation.y = -s * 0.54
    k.batch(hand, false)
    return { hand, s }
  })
  return (t: number, cam: T.PerspectiveCamera) => {
    const h = Math.tan((cam.fov * pi) / 360)
    rig.scale.setScalar(1)
    const width = Math.min(2.75, cam.aspect) * h
    ledge.scale.set(width / 0.737, h / 0.492, 1)
    deck.position.y = -0.327
    cap.position.y = 0.337 + 0.003 * Math.sin(2.4 * t)
    const size = Math.min(1, 0.64 * cam.aspect + 0.243)
    for (const { hand, s } of hands) {
      hand.position.set(0.373 * width * s, -h * (0.484 + 0.004 * Math.sin(2.14 * t + s)), -0.538)
      hand.scale.setScalar(size)
    }
  }
}
