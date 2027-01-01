import { distance, exits, type City, type Node, type Well, type Fault } from './network'
import type { RecordBook } from './save'

export const CARVINGS = [75, 188, 306]
export const INSCRIPTIONS = ['锚', '浪', '日']
export const LOOP = 164
export const STOPS: Node[] = ['A', 0, 'B', 1, 2]
export const MARKS = [0, 27, 59, 88, 126]
export const at = (node: Node) => MARKS[STOPS.indexOf(node)]
export const mod = (n: number, b: number) => ((n % b) + b) % b
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, fraction: number) => a + (b - a) * fraction
export const approach = (a: number, b: number, step: number) =>
  a < b ? Math.min(a + step, b) : Math.max(a - step, b)
export function gap(a: Node, b: Node) {
  const ahead = mod(at(b) - at(a), LOOP)
  return ahead <= LOOP / 2 ? ahead : ahead - LOOP
}
export function closestWell(a: Node): Well {
  return Math.abs(gap(a, 'A')) <= Math.abs(gap(a, 'B')) ? 'A' : 'B'
}
export function closestFault(a: Node, book: RecordBook): Fault {
  const undone = ([0, 1, 2] as Fault[]).filter((f) => book.best[f] === 0)
  return (undone.length ? undone : ([0, 1, 2] as Fault[])).sort(
    (i, j) => Math.abs(gap(a, i)) - Math.abs(gap(a, j))
  )[0]
}
export function adjacent(node: Node, dir: number): Node {
  return STOPS[mod(STOPS.indexOf(node) + dir, STOPS.length)]
}
export type Kind = 'link' | 'local' | 'junction'
export type Event = 'arrive' | 'select' | 'boost' | 'water' | 'scrape' | 'approach' | 'turn'
export interface Marker {
  s: number
  x: number
  kind: 'jet' | 'pad'
}
export interface Input {
  steer: number
  boost: boolean
}
export function gates(length: number): Marker[] {
  const sequence: Marker[] = []
  for (let s = 29, i = 0; s < length - 40; s += 27, i++) {
    sequence.push({
      s,
      x: [0, -1.45, 1.6, -1.6, 0, 1.55, -1.65, 1.45][i % 8],
      kind: i % 3 === 1 ? 'jet' : 'pad'
    })
  }
  return sequence
}

/** Coordinates stay fixed in the tunnel when the skater turns. Stops between frames cannot be skipped. */
export class Travel {
  kind: Kind = 'link'
  from: City
  to: City
  start: Node = 'A'
  end: Node = 'A'
  length = 0
  s = 0
  heading = 1
  offset = 0
  lateral = 0
  speed = 0
  braked = false
  elapsed = 0
  skid = 0
  spray = 0
  boosted = 0
  turn = 0
  reached = false
  approaching = false
  selection = 0
  markers: Marker[] = []
  marks: number[] = []
  guided = false
  service: 'ask' | 'skip' | 'fix' = 'ask'
  get optional() {
    return this.kind === 'local' && !this.guided && typeof this.target === 'number'
  }
  get offer() {
    return this.optional && !this.reached && this.left < 25 && this.service === 'ask' && !this.braked
  }
  get passThrough() {
    return this.optional && this.service !== 'fix'
  }
  get nextNode() {
    return adjacent(this.target, Math.sign(gap(this.start, this.end)) * this.heading)
  }
  private constructor(
    from: City,
    to: City,
    private readonly signed?: [City, City]
  ) {
    this.from = from
    this.to = to
  }
  includes(name: string) {
    return this.from.name === name || this.to.name === name
  }
  carrying = false
  get silkRoute() {
    return this.kind === 'link' && this.includes('苏州') && this.includes('杭州')
  }
  get school() {
    return this.includes('蒙特利尔')
  }
  get ochre() {
    return this.includes('马拉喀什')
  }
  get stone() {
    return this.includes('悉尼')
  }
  get twin() {
    return this.from.name === '布宜诺斯艾利斯'
  }
  get rapid() {
    return this.twin && this.to.name === '利马'
  }
  get calm() {
    return this.twin && this.to.name === '蒙得维的亚'
  }
  get carving() {
    if (!this.stone || this.kind !== 'link') return -1
    return CARVINGS.findIndex((s) => (s - this.s) * this.heading < 48 && (s - this.s) * this.heading > -2)
  }
  static link(a: City, b: City) {
    const t = new Travel(a, b)
    t.length = distance(a, b)
    t.markers = gates(t.length)
    if (t.calm) t.markers = t.markers.filter((m) => m.kind === 'pad')
    if (t.rapid) t.markers = t.markers.map((m, i) => (i % 3 === 0 ? { ...m, x: 0 } : m))
    return t
  }
  // Marking a future station from the map must not rewire the two
  // physical exits that are already in front of the rider.
  get branches() {
    return this.signed ?? exits(this.from)
  }
  static junction(c: City, waypoint?: City, signed = exits(c, waypoint)) {
    const t = new Travel(c, c, signed)
    t.kind = 'junction'
    t.length = 26
    return t
  }
  static local(c: City, from: Node, to: Node, guided = false) {
    const t = new Travel(c, c)
    t.kind = 'local'
    t.start = from
    t.end = to
    t.guided = guided
    t.length = Math.abs(gap(from, to))
    return t
  }
  get origin() {
    return this.heading > 0 ? this.from : this.to
  }
  get destination() {
    return this.heading > 0 ? this.to : this.from
  }
  get target() {
    return this.heading > 0 ? this.end : this.start
  }
  get left() {
    return Math.max(0, this.heading === 1 ? this.length - this.s : this.s)
  }
  get progress() {
    return this.length ? 1 - this.left / this.length : 1
  }
  reverse() {
    if (this.turn > 0 || this.reached) return false
    this.heading *= -1
    this.lateral = 0
    this.turn = 0.48
    this.speed = 0
    this.boosted = 0
    this.braked = false
    this.approaching = false
    this.selection = 0
    this.service = 'ask'
    return true
  }
  tick(dt: number, input: Input, slow: boolean): Event[] {
    if (this.reached) return []
    const cues: Event[] = []
    this.elapsed += dt
    this.skid = Math.max(0, this.skid - dt)
    this.spray = Math.max(0, this.spray - dt)
    this.boosted = Math.max(0, this.boosted - dt)
    if (this.turn > 0) {
      this.turn = Math.max(0, this.turn - dt)
      return cues
    }
    const inter = this.kind === 'link'
    const v = inter ? (slow ? 11 : this.rapid ? 21 : this.calm ? 13 : 16) : slow ? 6 : 8
    const cutoff = inter ? 26 : this.kind === 'junction' ? 21 : 12
    if (this.left < cutoff && !this.approaching) {
      this.approaching = true
      cues.push('approach')
    }
    const turbo = inter && !this.approaching && (input.boost || this.boosted > 0)
    let target = turbo ? (slow ? 17 : 24) : v
    if (this.spray > 0) target *= 0.61
    if (this.approaching && !this.passThrough)
      target = Math.min(target, 2.5 + Math.sqrt(this.left * (inter ? 8 : 2)))
    if (this.braked) target = 0
    this.speed = approach(
      this.speed,
      target,
      dt * (this.braked ? 55 : target < this.speed ? 15 : inter ? 17 : 13)
    )
    // The last few metres of the service spur guide the skates away from
    // the wheel. Passing the station, braking and intercity steering stay free.
    const parking =
      this.kind === 'local' && typeof this.target === 'number' && !this.passThrough && this.left < 8
    const rollIn = (d: number) => {
      const u = clamp(d / 8, 0, 1)
      return u * u * (3 - 2 * u)
    }
    const lane = parking ? rollIn(this.left) : 1
    const steer = this.braked ? 0 : clamp(input.steer, -1, 1) * lane
    this.lateral = lerp(this.lateral, steer * this.heading * (inter ? 5 : 3.5), 1 - Math.exp(-dt * 12))
    this.offset += this.lateral * dt
    if (Math.abs(this.offset) > 2.48) {
      this.lateral = -Math.sign(this.offset) * 1.6
      this.offset = clamp(this.offset, -2.41, 2.41)
      if (this.skid <= 0 && this.speed > 1) {
        this.skid = 0.45
        cues.push('scrape')
      }
    }
    if (this.kind === 'junction' && this.heading > 0)
      this.selection = Math.abs(this.offset) > 0.52 ? Math.sign(this.offset) : 0
    const prior = this.s
    const step = dt * this.speed
    this.s = clamp(this.s + step * this.heading, 0, this.length)
    if (parking && step > 0) {
      this.offset *= lane > 0 ? rollIn(this.left) / lane : 0
      if (this.left < 0.0001) this.lateral = 0
    }
    for (const gate of this.markers) {
      const diff = (gate.s - prior) * this.heading
      if (diff <= 0 || diff > step || Math.abs(this.offset - gate.x) > 1.03) continue
      if (gate.kind === 'jet') {
        this.spray = 0.95
        this.speed *= 0.65
        this.boosted = 0
        cues.push('water')
      } else {
        this.boosted = 1.5
        cues.push('boost')
      }
    }
    if (this.left < 0.0001) {
      this.reached = true
      if (!this.passThrough) this.speed = 0
      cues.push(this.kind === 'junction' && this.heading === 1 ? 'select' : 'arrive')
    }
    return cues
  }
}
