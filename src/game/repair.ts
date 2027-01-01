import type { Fault } from './network'
import { clamp } from './travel'

export const CRACK: [[number, number], ...[number, number][]] = [
  [68, 137],
  [115, 119],
  [153, 143],
  [197, 101],
  [243, 127],
  [292, 84],
  [339, 110],
  [387, 89],
  [431, 111]
]
export function segmentDistance(x: number, y: number, a: number[], b: number[]) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1]
  const fraction = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(x - a[0] - fraction * dx, y - a[1] - fraction * dy)
}
export class Repair {
  time = 0
  misses = 0
  attempts = 0
  assisted = false
  done = false
  precise = false
  flash = 0
  phase = 0
  cursor = 0
  covered = new Set<number>()
  tracing = false
  roller = [68, 137]
  wentWide = false
  // Rotate clockwise. Elbow 0 connects up and right. Elbow 1 connects right and down.
  rotations: [number, number]
  turns = 0
  minimum: number
  degrees = 0
  private lastAngle = 0
  private clicked = false
  private backedUp = 0
  constructor(
    public kind: Fault,
    seed = 0,
    public sluice = false
  ) {
    this.rotations = [seed % 3, (2 + ((Math.floor(seed / 3) + 1) % 3)) % 4]
    this.minimum = 3 - this.rotations[0] + ((5 - this.rotations[1]) % 4)
  }
  get helpAvailable() {
    return this.time >= 12 || this.misses >= 2
  }
  get firstOpen() {
    return this.rotations[0] % 4 === 3
  }
  get secondOpen() {
    return this.rotations[1] % 4 === 1
  }
  get path() {
    return this.firstOpen ? (this.secondOpen ? 2 : 1) : 0
  }
  // Share the remaining leak with the mixer in practice and on a live route.
  get leakLevel() {
    if (this.done) return 0
    if (this.sluice) return 1 - this.degrees / 360
    if (this.kind === 1) return 1 - this.covered.size / CRACK.length
    return this.kind === 2 ? 1 - this.path * 0.5 : 1
  }
  get ready() {
    return Math.abs(this.cursor - 0.5) <= 0.14
  }
  get central() {
    return Math.abs(this.cursor - 0.5) <= 0.045
  }
  tick(dt: number) {
    if (this.done) return
    this.time += dt
    this.flash = Math.max(0, this.flash - dt)
    if (this.kind === 0 && !this.sluice) {
      this.phase += dt * (this.misses ? 0.38 : 0.64)
      this.cursor = 0.5 - 0.48 * Math.cos(Math.PI * this.phase)
    }
  }
  finish(precise: boolean) {
    if (this.done) return
    this.done = true
    this.precise = precise && !this.assisted
  }
  // The Paris gate has a one-way ratchet. Crossing the top of the circle wraps cleanly.
  private advanceWheel(degrees: number) {
    if (degrees < 0) this.backedUp -= degrees
    this.degrees = Math.min(360, this.degrees + Math.max(0, degrees))
    if (this.degrees >= 359.999) {
      this.degrees = 360
      this.finish(!this.clicked && this.attempts === 1 && this.backedUp < 20)
    }
  }
  turnWheel(x: number, y: number, start = false) {
    if (!this.sluice || this.done) return
    const angle = Math.atan2(y - 111, x - 142)
    const r = Math.hypot(y - 111, x - 142)
    if (r < 28 || r > 131) {
      this.tracing = false
      return
    }
    if (start) {
      this.tracing = true
      this.attempts++
      this.lastAngle = angle
      return
    }
    if (!this.tracing) return
    const a = angle - this.lastAngle
    this.lastAngle = angle
    this.advanceWheel((Math.atan2(Math.sin(a), Math.cos(a)) * 180) / Math.PI)
  }
  lock() {
    if (this.kind !== 0 || this.done) return
    if (this.sluice) {
      this.clicked = true
      this.advanceWheel(45)
      return
    }
    if (this.ready) this.finish(this.central)
    else {
      this.misses++
      this.flash = 0.64
    }
  }
  trace(x: number, y: number, start = false) {
    if (this.done || this.kind !== 1) return
    if (start) {
      this.tracing = true
      this.attempts++
      this.roller = [x, y]
    }
    if (!this.tracing) return
    const last = this.roller
    this.roller = [x, y]
    const n = Math.max(1, Math.ceil(Math.hypot(x - last[0], y - last[1]) / 9))
    for (let i = 1; i <= n; i++) {
      const u = last[0] + ((x - last[0]) * i) / n,
        v = last[1] + ((y - last[1]) * i) / n
      if (!CRACK.some((b, j) => j > 0 && segmentDistance(u, v, CRACK[j - 1], b) < 27)) this.wentWide = true
      CRACK.forEach(([px, py], j) => {
        if (Math.hypot(px - u, py - v) < 27) this.covered.add(j)
      })
    }
    if (this.covered.size === CRACK.length) this.finish(this.attempts === 1 && !this.wentWide)
  }
  release() {
    if (this.tracing && (this.kind === 1 || this.sluice) && !this.done) this.misses++
    this.tracing = false
  }
  rotate(i: 0 | 1) {
    if (this.done || this.kind !== 2) return
    if (i === 0 ? this.firstOpen : this.secondOpen) this.misses++
    this.rotations[i]++
    this.turns++
    if (this.path === 2) this.finish(this.turns === this.minimum)
  }
  help() {
    if (this.done || !this.helpAvailable) return
    this.assisted = true
    if (this.sluice) {
      this.advanceWheel(360)
      return
    }
    if (this.kind === 0) {
      this.cursor = 0.5
      this.finish(false)
    }
    if (this.kind === 1) {
      CRACK.forEach((_, i) => this.covered.add(i))
      this.roller = CRACK.at(-1)!
      this.finish(false)
    }
    if (this.kind === 2) {
      const i = this.firstOpen ? 1 : 0
      while (!(i === 0 ? this.firstOpen : this.secondOpen)) this.rotate(i)
    }
  }
}
