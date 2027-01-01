import * as T from 'three'
import { Stock, random, v, tau } from './construction'

type Sprig = (p: T.Vector3, size: number, accent?: boolean) => void

// Asymmetrical bifurcating branches leave real holes in the crowns, through
// which a passenger sees trams, facades, and the changing evening sky.
export function avenue(b: Stock, plant: Sprig, foliage: T.Material) {
  const rnd = random(5220)
  const limb = b.kit.shape('slender-bough', () => new T.CylinderGeometry(0.593, 1, 1, 7))
  const up = v(0, 1, 0)
  const branch = (a: T.Vector3, e: T.Vector3, r: number, col = 0x645444) => {
    const axis = e.clone().sub(a)
    const size = v(r, axis.length() + 0.03, r)
    const q = new T.Quaternion().setFromUnitVectors(up, axis.normalize())
    b.put(limb, b.metal, col, a.clone().lerp(e, 0.5), size, q)
  }
  for (let i = -16; i <= 27; i++) {
    const z = i * 15 + 3.7 + rnd() * 0.74
    const near = Math.abs(z) < 77
    const x = i === 0 ? -9.84 : -11.03 - rnd() * 2.327
    const scale = 0.782 + rnd() * 0.557
    const knee = 2.476 + rnd() * 1.57
    const foot = v(x, 0, z),
      joint = v(x + (rnd() - 0.5) * 0.33, knee, z - 0.2)
    b.box(0x393736, 2.26, 0.083, 2.27, v(x, 0.052, z))
    if (near) for (let k = -5; k <= 5; k++) b.box(0x57504a, 2.09, 0.037, 0.098, v(x, 0.111, z + k * 0.181))
    branch(foot, joint, 0.418 * scale)
    if (near)
      for (let j = 0; j < 6; j++) {
        const ang = (j * tau) / 6
        branch(v(x + Math.sin(ang) * 0.478, 0.108, z + Math.cos(ang) * 0.477), foot.clone().setY(0.87), 0.152)
      }
    const n = near ? 7 : 5
    for (let j = 0; j < n; j++) {
      const a = (tau * j) / n + 0.35 * rnd()
      const offset = (r: number, h: number, u = a) =>
        v(x + r * scale * Math.sin(u), knee + h * scale, z + r * scale * Math.cos(u))
      const elbow = offset(0.79 + 0.551 * rnd(), 1 + rnd() * 1.24)
      branch(joint, elbow, (0.121 + 0.119 * rnd()) * scale)
      const radius = 1.9 + rnd() * 2.211
      for (let m = 0; m < (near ? 3 : 2); m++) {
        const inner = m === 0
        const h = inner ? 3.88 + rnd() * 2.777 : 2.16 + rnd() * 2.573
        const angle = a + (m - 1) * (0.22 + 0.44 * rnd())
        const e = offset(inner ? radius * 0.54 : radius, h, angle)
        branch(elbow, e, (0.059 + rnd() * 0.064) * scale, 0x554538)
        const size = (0.85 + 0.967 * rnd()) * scale
        const col = [0x617040, 0x3c522f, 0x7c8443, 0x64682e][(j + m + i + 24) % 4]
        const core = near ? 0.417 : 0.732
        b.ball(col, e, core * size, core * size * 0.86, core * size, 6, foliage)
        plant(e, size)
        if (near && m === 2)
          for (let twig = 0; twig < 3; twig++) {
            const c = e.clone().add(v((rnd() - 0.5) * 3.206, (rnd() - 0.63) * 2.27, (rnd() - 0.5) * 3.266))
            branch(e, c, 0.036, 0x524e39)
            plant(c, size * 0.697, true)
          }
      }
    }
  }
}

// Petals and leaves at the scale of the camera's last two metres.
export function flowerBeds(b: Stock, plant: Sprig) {
  const rnd = random(2606)
  const floret = b.kit.shape('quay-floret', () => new T.IcosahedronGeometry(1))
  const colors = [0xdbc6b2, 0xc69798, 0xd16d64, 0xaa4247, 0xd39964]
  for (let i = -2; i <= 3; i++) {
    const z = 15 * i + 3.7
    for (const [x, l, length] of [
      [1.969, z - 11, 2.62],
      [-8.34, z + 6.6, 5.136]
    ]) {
      if (x > 0 && Math.abs(l) < 6) continue
      for (let j = 0; j < Math.floor(length * 5); j++) {
        const anchor = v(x + (rnd() - 0.5) * 0.54, 0.85 + 0.177 * rnd(), l + (rnd() - 0.5) * (length - 0.22))
        plant(anchor, 0.194 + 0.11 * rnd(), true)
        const color = colors[(i + 5 + Math.floor(j * 0.37)) % 5]
        for (let m = 0; m < 10; m++) {
          const p = anchor.clone().add(v((rnd() - 0.5) * 0.29, rnd() * 0.124 + 0.039, (rnd() - 0.5) * 0.262))
          const size = 0.015 + rnd() * 0.043
          b.put(floret, b.metal, color, p, v(size, 0.84 * size, size), m * 2.36)
        }
      }
      for (const side of [-1, 1]) {
        b.box(0x514e41, 0.034, 0.326, length - 0.21, v(x + 0.405 * side, 0.303, l))
        for (let j = 1; j <= 4; j++)
          b.box(0x787268, 0.051, 0.051, length - 0.21, v(x + 0.41 * side, 0.137 + j * 0.067, l))
      }
    }
  }
}
