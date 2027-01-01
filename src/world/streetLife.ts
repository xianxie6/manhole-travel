import * as T from 'three'
import { Kit, group, pi, tau, v, random, type Obj } from './kit'
import { clamp, lerp, mod } from '../game/travel'
import { bridgeY, distance2, type Walker } from '../game/street'
import type { SurfaceMode } from './surface'

function pigeon(k: Kit, scene: Obj) {
  const root = group(scene),
    chest = group(root, 0, 0.172, 0)
  const lead = k.mat(0x434c60, 0.75, 0.14),
    pale = k.mat(0x8d95ac, 0.8, 0.06)
  const neck = k.mat(0x1b7577, 0.22, 0.38),
    feet = k.mat(0xad4034, 0.64)
  const tip = k.mat(0x1b2335, 0.9)
  const head = group(chest, 0, 0.194, -0.143)
  k.ball(chest, pale, 0.118, 0.128, 0.212, 0, 0.029, -0.014, 20)
  k.ball(chest, lead, 0.11, 0.134, 0.097, 0, 0.103, -0.145)
  k.ball(chest, neck, 0.101, 0.103, 0.093, 0, 0.141, -0.154)
  k.ball(head, lead, 0.095, 0.097, 0.1, 0, 0, -0.034, 22)
  k.ball(head, tip, 0.031, 0.017, 0.071, 0, -0.024, -0.149).rotation.x = -0.14
  k.ball(head, 0xf6d1a6, 0.026, 0.022, 0.033, 0, -0.01, -0.112)
  const wings: T.Group[] = []
  for (const s of [-1, 1]) {
    k.ball(head, k.lit(0xdf7535, 1.08), 0.023, 0.023, 0.02, s * 0.073, 0.011, -0.085)
    k.ball(head, 0x0a0f10, 0.016, 0.016, 0.017, s * 0.082, 0.011, -0.091)
    k.ball(head, k.lit(0xffdfab, 2), 0.005, 0.005, 0.006, s * 0.093, 0.018, -0.101)
    k.bar(root, feet, 0.011, v(s * 0.04, 0.013, 0.03), v(s * 0.039, 0.114, -0.01))
    for (const a of [-1, 0, 1])
      k.bar(root, feet, 0.006, v(s * 0.04, 0.011, 0.03), v(s * 0.04 + 0.034 * a, 0.01, -0.041))
    const wing = group(chest, s * 0.078, 0.082, -0.057)
    wings.push(wing)
    k.ball(wing, lead, 0.061, 0.09, 0.175, 0, -0.03, 0.128)
    for (let i = 0; i < 5; i++) {
      const feather = k.ball(
        wing,
        i === 1 || i === 3 ? tip : pale,
        0.024,
        0.025,
        0.146,
        0.037 * s,
        -0.069 + 0.028 * i,
        0.184 + 0.01 * i,
        9
      )
      feather.rotation.x = -0.097
    }
    k.ball(chest, tip, 0.049, 0.022, 0.151, s * 0.033, 0.03, 0.186, 12).rotation.x = -0.15
    k.batch(wing, false)
  }
  k.batch(head, false)
  return { root, head, wings }
}

export function parisBird(k: Kit, scene: T.Scene, w: Walker) {
  const bird = pigeon(k, scene)
  const { A } = w.layout.wells
  const post = v(-0.17, 0.961, 24.6)
  const lidPoint = v()
  let followT = 0
  return (t: number, mode: SurfaceMode, stamp: number, lid: T.Group, dt: number) => {
    const { root, head, wings } = bird
    const visible = mode === 'walk' || w.well === 'A'
    root.visible = visible
    if (!visible) return
    const atLid = mode === 'rise' || mode === 'sink'
    let speed = 0
    if (atLid) {
      lid.updateWorldMatrix(true, false)
      root.position.copy(lid.localToWorld(lidPoint.set(1.288, 0.04, 0.047)))
      root.rotation.y = -1.24 - w.layout.facing
      root.scale.setScalar(0.87)
      head.rotation.x = -0.57 - 0.18 * Math.sin(t * 3.4)
      speed = Math.min(1, Math.max(0, 1 - Math.abs(stamp - 0.69) * 3))
    } else {
      root.scale.setScalar(1.12)
      if (mode === 'walk' && distance2(w.pos, A) > 2.46)
        followT = Math.max(followT, Math.min(43, 28 - w.pos.z + 4.5))
      const landing = Math.floor(followT / 4.92) * 4.92
      const z = post.z - landing
      const f = mode === 'look' ? clamp(stamp / 0.98, 0, 1) : mode === 'climb' ? clamp(stamp / 0.65, 0, 1) : 1
      speed = 1 - f
      if (mode !== 'walk') {
        root.position.lerpVectors(v(A.x + 0.08, 1.17, A.z - 1.13), post, f)
        root.position.y += Math.sin(pi * f) * 0.552
      } else {
        root.position.x = post.x
        root.position.z = lerp(root.position.z || z, z, 1 - Math.exp(-dt * 2.8))
        speed = clamp((root.position.z - z) * 0.68, 0, 1)
        root.position.y = post.y + speed * (0.62 + 0.2 * Math.sin(t * 4.87))
      }
      root.rotation.y = 2.36 * (1 - speed)
      head.rotation.x = -0.106 + 0.16 * Math.sin(t * 5.31)
    }
    head.rotation.y = 0.48 * Math.cos(t * 2.53)
    for (const [i, wing] of wings.entries()) {
      const s = i ? 1 : -1
      wing.rotation.y = s * speed * 1.19
      wing.rotation.z = s * speed * Math.sin(t * 19) * 1.247
      wing.rotation.order = 'ZXY'
    }
  }
}

type Person = {
  root: T.Group
  legs: T.Group[]
  shoes: T.Group[]
  coat: T.Group
  lane: number
  speed: number
  start: number
  bridge: boolean
  index: number
}

/** Pedestrians walk on the far pavement and bridge, clear of the player's landing circle. */
export class Promenade {
  people: Person[] = []
  constructor(k: Kit, scene: T.Scene, w: Walker) {
    const { layout: l } = w
    const rng = random(l.city.i * 2251 + 2)
    const hair = k.mat(0x30211d, 0.87),
      boots = k.mat(0x281e1c, 0.52, 0.23),
      trousers = k.lambert(0x263348)
    const umbrella = k.mat(0x445765, 0.49, 0.35),
      rim = k.lambert(0xac997b)
    const lanes = l.canal
      ? [-6.28, -6.72, 20.68, 20.23, -20.5, -22.3, 0, 0]
      : l.lake
        ? [-6.2, -5.95, -8.24, -12.91, -19.72, -8.1]
        : [-6.19, -6.62, -18.62, -20.89, -24.39, -4.24]
    for (let i = 0; i < lanes.length; i++) {
      const root = group(scene),
        waist = group(root, 0, 0.81, 0)
      const plays = l.city.name === '上海' && i === 5
      const main = k.lambert(
        plays ? 0xec6131 : [0x92442e, 0x37425e, 0xbf985d, 0x437079, 0xae6881, 0x546b4b][(i + l.city.i) % 6]
      )
      const skin = k.mat([0xecbe96, 0xc28569, 0xe0aa88, 0xb8765a][i % 4])
      k.cyl(waist, main, 0.205, 0.243, 0.665, 0, 0.196, 0, 10)
      k.ball(waist, main, 0.228, 0.145, 0.184, 0, 0.469, 0)
      k.cyl(waist, skin, 0.083, 0.084, 0.163, 0, 0.582, 0)
      k.ball(waist, skin, 0.143, 0.17, 0.144, 0, 0.76, -0.014)
      k.ball(waist, hair, 0.156, 0.129, 0.15, 0, 0.811, 0.009)
      k.ball(waist, hair, 0.143, 0.144, 0.092, 0, 0.768, 0.074)
      k.cyl(waist, i % 2 ? rim : trousers, 0.176, 0.194, 0.103, 0, 0.539, 0, 10)
      if (plays) {
        k.ball(waist, k.mat(0xffc049), 0.171, 0.124, 0.168, 0, 0.872, 0)
        k.ball(waist, main, 0.17, 0.024, 0.191, 0, 0.867, -0.086)
        k.box(waist, k.mat(0x1695c0), 0.33, 0.378, 0.188, 0, 0.257, 0.205, 0.072)
        for (const x of [-0.065, 0.065]) k.ball(waist, 0x281a13, 0.018, 0.021, 0.022, x, 0.759, -0.147)
      }
      const rain = i % 3 !== 1 && !plays
      for (const side of [-1, 1]) {
        const arm = side > 0 && rain
        const elbow = v(0.286 * side, 0.186, -0.094)
        const hand = arm ? v(0.174, 0.31, -0.34) : v(side * 0.244, -0.051, -0.106)
        k.bar(waist, main, 0.087, v(0.146 * side, 0.499, 0), elbow, 9, 0.078)
        k.bar(waist, main, 0.078, elbow, hand, 9, 0.066)
        k.ball(waist, skin, 0.051, 0.079, 0.053, hand.x, hand.y, hand.z, 9)
      }
      if (rain) {
        const cover = group(waist, 0.16, 0.28, -0.31)
        cover.rotation.x = 0.164
        k.cyl(cover, rim, 0.012, 0.012, 1.14, 0, 0.566, 0, 6)
        k.cyl(cover, umbrella, 0.066, 0.72, 0.255, 0, 1.01, 0, 10)
        k.cyl(cover, umbrella, 0.461, 0.76, 0.126, 0, 0.93, 0, 10, true)
        for (let h = 0; h < 10; h++) {
          const a = (tau * h) / 10
          k.bar(cover, rim, 0.006, v(0, 1.15, 0), v(0.76 * Math.sin(a), 0.875, 0.76 * Math.cos(a)), 4)
        }
      }
      k.batch(waist, false)
      const legs: T.Group[] = [],
        shoes: T.Group[] = []
      for (const side of [-1, 1]) {
        const leg = group(root, 0.111 * side, 0.825, 0),
          foot = group(leg, 0, -0.74, 0)
        k.cyl(leg, trousers, 0.091, 0.069, 0.747, 0, -0.355, 0, 8)
        k.box(foot, boots, 0.154, 0.124, 0.257, 0, -0.014, -0.043, 0.04)
        legs.push(leg)
        shoes.push(foot)
      }
      k.shadow(root, 1.39, 1.06)
      root.scale.setScalar(plays ? 0.685 : 0.85 + 0.17 * rng())
      this.people.push({
        root,
        legs,
        shoes,
        coat: waist,
        lane: lanes[i],
        start: [46, 61, 24, 73, 19, 80, 8, 13][i],
        speed: (0.77 + 0.48 * rng()) * (i % 2 ? -1 : 1),
        bridge: l.canal && i > 5,
        index: i
      })
    }
  }
  update(t: number, w: Walker, camera: T.Camera) {
    for (const p of this.people) {
      const { root, lane, index, speed, bridge } = p
      if (index === 5 && w.layout.city.name === '上海') {
        const phase = mod(t * 1.6, 8)
        const lap = phase < 4 ? phase : 8 - phase
        const step = lap % 1,
          air = clamp((step - 0.15) / 0.76, 0, 1)
        const hop = Math.sin(pi * air)
        const z = 20.82 - (Math.floor(lap) + air) * 0.94
        const x = -2.39 + 0.176 * Math.sin((lap * pi) / 2)
        const close = clamp((2.94 - distance2({ x, z }, w.pos)) / 1.48, 0, 1)
        root.position.set(x + close * 0.67, 0.34 * hop, z)
        const base = Math.acos(clamp(3.2 * Math.sin((phase * pi) / 4), -1, 1))
        const facing = Math.atan2(x - w.pos.x, z - w.pos.z) - base
        root.rotation.y = base + 0.17 + close * Math.atan2(Math.sin(facing), Math.cos(facing))
        root.visible = distance2(root.position, camera.position) > 1.5 && distance2(root.position, w.pos) < 36
        p.coat.rotation.x = -0.12 * hop
        p.coat.rotation.z = 0.087 * Math.sin(phase * pi)
        p.legs[0].rotation.x = hop * 0.44
        p.legs[1].rotation.x = -hop * 0.32
        p.shoes[0].rotation.x = -hop * 0.36
        p.shoes[1].rotation.x = hop * 0.45
        continue
      }
      const length = bridge ? 18.4 : 95
      const s = mod(p.start + t * speed, length * 2)
      const q = s > length ? length * 2 - s : s,
        direction = (s > length ? -1 : 1) * Math.sign(speed)
      const x = bridge ? q - 2.25 : lane,
        z = bridge ? (index === 6 ? 10 : -21) : 46 - q
      const dest = root.position.set(x, bridge ? bridgeY(x) : 0, z)
      root.visible =
        distance2(dest, w.pos) > 1.35 && distance2(dest, w.pos) < 38 && distance2(dest, camera.position) > 1.92
      if (!root.visible) continue
      root.rotation.y = bridge ? -direction * pi * 0.5 : direction > 0 ? 0 : pi
      const step = Math.sin(t * 5.75 * Math.abs(speed) + index * 1.73)
      p.coat.position.y = 0.81 + 0.033 * Math.abs(step)
      p.coat.rotation.y = 0.092 * step
      p.coat.rotation.z = 0.04 * step
      for (let i = 0; i < 2; i++) {
        const kick = (i ? 1 : -1) * step * 0.36
        p.legs[i].rotation.x = kick
        p.shoes[i].rotation.x = -kick
      }
    }
  }
}
