import type { City, Well } from './network'
import { blankLetter, nextBell, type Shot } from './letter'
import { approach, clamp, lerp } from './travel'

export const riverside = {
  cat: { name: '纸船码头', hint: '桥头井边的橘猫', x: -1.71, z: 22.474 },
  bay: { name: '望桥楼', hint: '从糕点巷登楼望水', x: -9.274, z: 32.491 },
  arch: { name: '石拱桥', hint: '沿河走到桥心看晚霞', x: 7, z: 10 },
  white: { name: '柳下的小白', hint: '湖堤井旁的白猫', x: -2.13, z: 18.7 },
  breeze: { name: '风铃', hint: '柳梢下的第一只铜铃', x: -1.35, z: 10.6 },
  ripple: { name: '水铃', hint: '荷塘边的第二只铜铃', x: -1.35, z: 0.4 },
  dusk: { name: '暮铃', hint: '望塔处的第三只铜铃', x: -1.35, z: -11.98 }
}
export type PointOfInterest = keyof typeof riverside
export type StreetGoal = Well | PointOfInterest
export type V2 = { x: number; z: number }
export type Barrier = { x: number; z: number; w: number; d: number; h: number }
export type Shop = Barrier & { side: 1 | -1; front: number; index: number }
export const colonnade = Array.from({ length: 21 }, (_, i) => i * 5.5 - 54)
export const bridges = [10, -21, 44, -48]
export const distance2 = (a: V2, b: V2) => Math.hypot(b.x - a.x, b.z - a.z)
export function angleDiff(a: number, b: number) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b))
}
export const focusYaw = (a: V2, b: V2) => Math.atan2(b.x - a.x, a.z - b.z)
export const bridgeY = (x: number) =>
  x >= -3 && x <= 17 ? Math.pow(Math.max(0, Math.sin(((x + 3) * Math.PI) / 20)), 1.55) * 2.37 : 0
export const bridgeHalf = 2.48
// The wooden stairs occupy just the northern half of the pastry lane.
// The southern half stays open at street level all the way to the back lane.
export const stair = {
  foot: -16.67,
  top: -10.71,
  edge: -7.971,
  inside: 31.675,
  rail: 33.307,
  rise: 2.678,
  steps: 16
}
export const onStair = (x: number, z: number) =>
  x > stair.foot && x < stair.edge && z >= stair.inside && z < stair.rail
export const treadHeight = (x: number) => stair.rise * clamp((x - stair.foot) / (stair.top - stair.foot), 0, 1)
const inside = (x: number, z: number, b: Barrier, padding: number) =>
  Math.abs(x - b.x) < b.w / 2 + padding && Math.abs(z - b.z) < b.d / 2 + padding

/** Authoritative shared layout for rendering, story events, occlusion, and walkable collision. */
export class Layout {
  wells: Record<Well, V2>
  sites: V2[]
  shops: Shop[] = []
  barriers: Barrier[] = []
  canal: boolean
  lake: boolean
  facing: number
  decor: V2[] = []
  constructor(public city: City) {
    this.canal = city.style === 'canal' || city.style === 'stone'
    this.lake = city.style === 'lake' || city.style === 'garden'
    this.facing = this.canal
      ? 0.18
      : this.lake
        ? city.name === '杭州'
          ? 0.172
          : 0.336
        : city.name === '上海'
          ? 0.31
          : 0.55
    this.wells = { A: { x: -4.6, z: 28 }, B: { x: this.canal ? 18.8 : -19.8, z: -31 } }
    this.sites =
      city.name === '苏州'
        ? [{ x: -1.35, z: 22.2 }]
        : city.name === '杭州'
          ? [riverside.breeze, riverside.ripple, riverside.dusk]
          : [
              { x: -3.9, z: 22 },
              { x: -3.9, z: 17 },
              { x: -3.9, z: 12 }
            ]
    // Store every solid prop with the same dimensions used to instantiate its mesh.
    let index = 0
    const row = (front: number, side: 1 | -1, offset: number, depth: number, spacing: number) => {
      for (let z = -54 + offset; z < 60; z += spacing) {
        const i = index++,
          h = (this.canal ? 6.6 : this.lake ? 4 : 9) + ((i + city.i) % 4) * 1.1
        const b: Shop = {
          x: front - (side * depth) / 2,
          z,
          w: depth,
          d: spacing - 3.7,
          h,
          front,
          side,
          index: i
        }
        this.shops.push(b)
        this.barriers.push(b)
      }
    }
    if (city.name === '苏州') row(-8.42, 1, 1.4, 8.2, 13.25)
    else if (!this.lake) row(-9.2, 1, 0, 8.2, 13.25)
    else row(-25, 1, 3, 8, 23.5)
    if (this.canal) row(23, -1, 5, 10, 15.6)
    if (!this.lake) row(-27, 1, 5, 10.5, 17.7)
    row(-49, 1, 0.5, 10.5, 14.5)
    if (this.canal) row(44, -1, 0, 12, 15)
    for (const shop of this.markets) {
      this.barriers.push({ x: shop.front + 0.75 * shop.side, z: shop.z + 3, w: 1.19, d: 1.55, h: 1.47 })
      if (shop.index % 2 === 0 && !this.lake)
        this.barriers.push({ x: shop.front + shop.side * 1.05, z: shop.z - 1.81, w: 1.59, d: 2.72, h: 1.69 })
    }
    for (const side of this.canal ? [0, 1] : [0]) {
      for (let i = 0; i < 12; i++) {
        const z = city.name === '杭州' && i === 4 ? -17.42 : -54 + 9.55 * i,
          x = side ? 15.2 : -1.15
        if (
          (city.name === '杭州' && Math.abs(z - 22.5) < 2) ||
          (this.canal && bridges.some((k) => Math.abs(z - k) < 4.7)) ||
          this.sites.some((k) => Math.abs(k.z - z) < 3)
        )
          continue
        this.decor.push({ x, z })
        this.barriers.push({ x, z, w: 0.86, d: 0.86, h: 4 })
      }
    }
    if (city.name === '苏州') {
      this.barriers.push(
        { x: (stair.edge + stair.foot) / 2, z: stair.rail, w: stair.edge - stair.foot, d: 0.062, h: 1.13 },
        { x: stair.edge, z: (stair.rail + stair.inside) / 2, w: 0.15, d: stair.rail - stair.inside, h: 5.41 }
      )
      this.decor.push({ x: -0.96, z: 16.9 })
      this.barriers.push({ x: -0.96, z: 16.9, w: 0.86, d: 0.86, h: 4 })
    }
    if (city.name === '杭州') {
      for (const z of colonnade)
        for (const x of [-11.62, -7.63]) this.barriers.push({ x, z, w: 0.476, d: 0.476, h: 3.4 })
      this.decor.push({ x: -0.82, z: 16.25 })
      this.barriers.push({ x: -0.82, z: 16.25, w: 0.87, d: 0.87, h: 4.7 })
    }
    if (this.lake) {
      for (let i = 0; i < 10; i++)
        for (const x of [city.name === '杭州' ? -15.5 : -11, -36]) {
          const z = i * 11.8 - 53.4
          this.decor.push({ x, z })
          this.barriers.push({ x, z, w: 1.4, d: 1.4, h: 4.5 })
        }
    }
  }
  get markets() {
    return this.shops.filter((b) => Math.abs(b.front) < 25 || (this.city.name === '杭州' && b.front === -25))
  }
  bridgeAt(z: number) {
    return this.canal && bridges.some((b) => Math.abs(z - b) < bridgeHalf - 0.45)
  }
  height(x: number, z: number) {
    if (this.city.name === '苏州' && onStair(x, z)) return treadHeight(x)
    return this.canal && bridges.some((b) => Math.abs(z - b) < bridgeHalf) ? bridgeY(x) : 0
  }
  yaw(well: Well) {
    return well === 'A' ? this.facing : this.canal ? Math.PI + 0.32 : Math.PI + 0.116
  }
  legal(x: number, z: number, margin = 0) {
    if (x < -55 || z < -58 || z > 58 || x > 55) return false
    const inBridge =
      this.bridgeAt(z) && (!margin || bridges.some((b) => Math.abs(b - z) < bridgeHalf - 0.45 - margin))
    if (!inBridge && x > -0.65 - margin && (!this.canal || x < 14.65 + margin)) return false
    if (
      this.canal &&
      !inBridge &&
      x > -2.85 - margin &&
      x < 16.85 + margin &&
      bridges.some((b) => Math.abs(z - b) < bridgeHalf + 0.36 + margin)
    )
      return false
    return !this.barriers.some((b) => inside(x, z, b, 0.39 + margin))
  }
  // Use the same collision envelope as the walker, including water and market stalls.
  clear(a: V2, b: V2) {
    const n = Math.ceil(distance2(a, b) / 0.14)
    for (let i = 1; i <= n; i++) if (!this.legal(lerp(a.x, b.x, i / n), lerp(a.z, b.z, i / n))) return false
    return true
  }
  private grid?: Uint8Array
  route(a: V2, b: V2): V2[] {
    if (this.clear(a, b)) return [b]
    const width = 113,
      cells = width * 119
    const xy = (i: number): V2 => {
      const x = (i % width) - 56,
        z = Math.floor(i / width) - 59
      // Keep a node in the middle of the narrow flight, between wall and rail.
      const step = this.city.name === '苏州' && z === 33 && x >= -17 && x <= -9
      return { x, z: step ? (stair.inside + stair.rail) * 0.5 : z }
    }
    if (!this.grid) {
      this.grid = new Uint8Array(cells)
      for (let i = 0; i < cells; i++) {
        const { x, z } = xy(i)
        this.grid[i] = +this.legal(x, z, 0.22)
      }
    }
    const snap = (p: V2) => {
      const c = Math.round(p.x) + 56 + (Math.round(p.z) + 59) * width
      let closest = -1,
        d = Infinity
      for (let r = -2; r <= 2; r++)
        for (let j = -2; j <= 2; j++) {
          const id = c + j + r * width
          if (!this.grid![id]) continue
          const q = xy(id),
            gap = distance2(p, q)
          if (gap < d && this.clear(p, q)) {
            d = gap
            closest = id
          }
        }
      return closest
    }
    const start = snap(a),
      end = snap(b)
    if (start < 0 || end < 0) return []
    const parent = new Int16Array(cells).fill(-1),
      pending = new Uint16Array(cells)
    pending[0] = end
    parent[end] = end
    let left = 0,
      right = 1
    const offsets = [width, -width, 1, -1]
    while (left < right && parent[start] < 0) {
      const n = pending[left++]
      for (const d of offsets) {
        const u = n + d
        if (!this.grid[u] || parent[u] !== -1) continue
        // The shifted stair row has a larger gap to the street-side lane.
        // Never shortcut across a narrow rail between two open sample points.
        if (
          this.city.name === '苏州' &&
          Math.abs(d) === width &&
          Math.floor(Math.min(n, u) / width) - 59 === 33 &&
          !this.clear(xy(n), xy(u))
        )
          continue
        parent[u] = n
        pending[right++] = u
      }
    }
    if (parent[start] < 0) return []
    const raw: V2[] = []
    for (let n = start; n !== end; n = parent[n]) raw.push(xy(n))
    raw.push(xy(end), b)
    // Collapse collinear cells, then smooth only along unobstructed lines of sight.
    const corners = raw.filter(
      (q, i) =>
        i === 0 ||
        i >= raw.length - 2 ||
        q.x * 2 !== raw[i - 1].x + raw[i + 1].x ||
        q.z * 2 !== raw[i - 1].z + raw[i + 1].z
    )
    const path: V2[] = []
    let prev = a
    for (let i = 0; i < corners.length;) {
      let n = corners.length - 1
      while (n > i && !this.clear(prev, corners[n])) n--
      if (!this.clear(prev, corners[n])) return []
      path.push((prev = corners[n]))
      i = n + 1
    }
    return path
  }
  cameraRange(pos: V2, y: number, dx: number, dz: number, rise: number, max: number) {
    for (let r = 0.24; r <= max; r += 0.15) {
      const x = pos.x + dx * r,
        z = pos.z + dz * r
      if (this.barriers.some((b) => y + rise * r < b.h && inside(x, z, b, 0.2))) return Math.max(0.62, r - 0.24)
    }
    return max
  }
}

export class Walker {
  pos: V2
  yaw: number
  pitch = 0.12
  facing: number
  speed = 0
  step = 0
  time = 0
  pressed = new Set<number>()
  invited = false
  letter = blankLetter()
  shot?: Shot
  shotTime = 0
  receiveHere() {
    this.pos = { x: riverside.white.x - 1.593, z: riverside.white.z - 0.679 }
    this.time = Math.max(this.time, 4.2)
    this.yaw = this.facing = 0.045
    this.pitch = 0.123
  }
  resumeLetter() {
    this.time = 6
    const m = this.letter
    if (m.chapter === 'echo' && this.layout.city.name === '杭州') {
      this.ringing = m.lastBell ?? 2
      this.pos = { x: -3.429, z: this.layout.sites[this.ringing].z - 0.636 }
      this.flash = 2
      return
    }
    if (m.chapter !== 'reading' && m.chapter !== 'reply') return
    this.receiveHere()
    // Resume at the start of the first missing stretch. A non-linear order
    // never skips an unanswered bell, nor starts the avatar inside the frame.
    const previous = m.bells & 1 ? (m.bells & 2 ? 1 : 0) : -1
    if (previous >= 0) {
      this.pos = { x: -3.429, z: this.layout.sites[previous].z - 0.636 }
      this.companion.z = this.pos.z - 0.61
      this.companion.x = -1.52
      this.companion.yaw = -Math.PI * 0.5
    }
  }
  get byWhite() {
    return this.layout.city.name === '杭州' && distance2(this.pos, riverside.white) < 2.33
  }
  get mailGoal() {
    if (this.layout.city.name !== '杭州') return
    if (this.letter.chapter === 'landed' || this.letter.chapter === 'reading') return 'white'
    if (this.letter.chapter === 'reply') return nextBell(this.letter)
  }
  get canHandOver() {
    return this.byWhite && this.letter.chapter === 'landed'
  }
  // The cat knows the shore. Keep her on its clear strip, just ahead of the
  // walker. When they leave the lakeside she waits at the bell, not in a shop.
  readonly companion = { x: riverside.white.x, z: riverside.white.z, yaw: -0.405, haste: 0, stride: 0 }
  get together() {
    return this.layout.city.name === '杭州' && (this.letter.chapter === 'reply' || this.shot === 'send')
  }
  accompany(dt: number) {
    if (!this.together) return
    const cat = this.companion
    const singing = this.shot === 'send'
    const picked =
      this.find === 'breeze' || this.find === 'ripple' || this.find === 'dusk' ? this.find : this.mailGoal
    const close = this.site
    const bell = singing
      ? this.layout.sites[this.ringing]
      : close >= 0 && !(this.letter.bells & (1 << close))
        ? this.layout.sites[close]
        : picked
          ? riverside[picked]
          : null
    if (!bell) return
    const dir = this.pos.z > bell.z ? -1 : 1
    const approachBell = bell.z - 1.32
    // Match the reverse angle on the final cut even when the last bell was
    // approached from the back lane or rung in an unexpected order.
    if (singing && this.shotTime === 0) {
      cat.z = approachBell
      cat.x = -1.49
      cat.yaw = 1.21
      cat.haste = 0
    }
    const wish =
      singing || this.pos.x < -7 || Math.abs(this.pos.z - bell.z) < 3.22
        ? approachBell
        : clamp(this.pos.z + dir * 2.786, -13.52, 18.7)
    const old = cat.z
    const step = clamp((wish - old) * 5.23, -7.48, 7.48) * dt
    cat.z = approach(cat.z, wish, Math.abs(step))
    const move = cat.z - old
    const tree = Math.exp(-0.332 * (cat.z + 6.25) ** 2)
    const root = Math.exp(-0.42 * (cat.z - 16.25) ** 2)
    const avoid = !singing && this.pos.x > -2.124 && this.pos.x < -0.47 && Math.abs(this.pos.z - cat.z) < 1.63
    const line = avoid ? -2.852 : -1.41 - 0.743 * tree - 0.398 * root - 0.086 * Math.sin(cat.z * 1.28)
    cat.x = lerp(cat.x, line, 1 - Math.exp(-5.95 * dt))
    cat.haste = lerp(cat.haste, clamp(Math.abs(move) / (1.67 * dt || 1), 0, 1), 1 - Math.exp(-14 * dt))
    cat.stride += Math.abs(move) * 5.787
    const listen = Math.atan2(this.pos.z - cat.z, cat.x - this.pos.x)
    const yaw = singing
      ? 1.276 + 0.626 * clamp((this.shotTime - 0.62) / 1.69, 0, 1)
      : Math.abs(move) > dt * 0.219
        ? Math.sign(move) * 1.571
        : listen
    cat.yaw += angleDiff(yaw, cat.yaw) * (1 - Math.exp(-7.4 * dt))
  }
  boardingAt = Infinity
  tracking = false
  atPane = false
  openedAt = -10
  pan = 0
  tilt = 0
  get windowNear() {
    return this.layout.city.name === '苏州' && onStair(this.pos.x, this.pos.z) && this.pos.x > stair.top + 0.16
  }
  windowView() {
    if (!this.windowNear) return
    this.atPane = !this.atPane
    this.openedAt = this.time
    this.pan = this.tilt = 0
    this.find = null
  }
  lastSite = -1
  flash = 0
  ringing = -1
  find: StreetGoal | null = null
  get guideName() {
    const target = this.find ?? this.nearest
    return target === 'A' || target === 'B'
      ? this.layout.city.lids[target] + ' ' + target
      : riverside[target].name
  }
  here(target: StreetGoal) {
    if (target === 'A' || target === 'B') return this.nearLid === target
    if (this.layout.city.name === '杭州') {
      if (target === 'white') return this.byWhite
      return this.site !== -1 && this.layout.sites[this.site] === riverside[target]
    }
    if (this.layout.city.name !== '苏州') return false
    if (target === 'bay') return this.windowNear
    if (target === 'cat') return this.site === 0
    return distance2(this.pos, riverside[target]) < 1.31
  }
  jumpAt = -1
  private routeTo?: StreetGoal
  private routePoints: V2[] = []
  private checkedAt: V2 = { x: Infinity, z: Infinity }
  constructor(
    public layout: Layout,
    public well: Well
  ) {
    this.pos = { ...layout.wells[well] }
    this.yaw = this.facing = layout.yaw(well)
  }
  get nearest() {
    const { A, B } = this.layout.wells
    return distance2(this.pos, A) <= distance2(this.pos, B) ? 'A' : 'B'
  }
  get nearLid() {
    return distance2(this.pos, this.layout.wells[this.nearest]) < 1.82 ? this.nearest : null
  }
  get site() {
    let best = 2.65,
      result = -1
    this.layout.sites.forEach((p, i) => {
      const d = distance2(this.pos, p)
      if (d < best) {
        best = d
        result = i
      }
    })
    return result
  }
  get goal() {
    const well = this.find || this.nearest
    const point = well === 'A' || well === 'B' ? this.layout.wells[well] : riverside[well]
    const v = this.pos
    if (this.routeTo !== well || distance2(v, this.checkedAt) > 0.31) {
      this.checkedAt = { ...v }
      if (this.routeTo !== well || !this.routePoints.length || !this.layout.clear(v, this.routePoints[0])) {
        this.routeTo = well
        this.routePoints = this.layout.route(v, point)
      }
      while (this.routePoints.length > 1 && this.layout.clear(v, this.routePoints[1])) this.routePoints.shift()
    }
    const route = this.routePoints
    const target = route[0] ?? point
    let d = distance2(v, target)
    for (let i = 1; i < route.length; i++) d += distance2(route[i - 1], route[i])
    return { well, d, target, yaw: angleDiff(focusYaw(v, target), this.yaw), route }
  }
  tick(dt: number, mx: number, mz: number, run: boolean) {
    this.time += dt
    this.flash = Math.max(0, this.flash - dt)
    const mag = Math.hypot(mx, mz)
    if (mag > 0.055) this.tracking = this.atPane = false
    const direction = this.yaw + Math.atan2(mx, mz)
    const suzhou = this.layout.city.name === '苏州' || this.layout.city.name === '杭州'
    const speed = Math.min(mag, 1) * (suzhou ? (run ? 6.41 : 2.41) : run ? 7.55 : 3.62)
    if (speed > 0) {
      this.facing += angleDiff(direction, this.facing) * (1 - Math.exp(-16 * dt))
    }
    const n = Math.max(1, Math.ceil((speed * dt) / 0.12))
    const step = (speed * dt) / n
    let dist = 0
    for (let i = 0; i < n && step > 0; i++) {
      const { x, z } = this.pos
      const X = x + Math.sin(direction) * step,
        Z = z - Math.cos(direction) * step
      if (this.layout.legal(X, z)) this.pos.x = X
      if (this.layout.legal(this.pos.x, Z)) this.pos.z = Z
      dist += Math.hypot(this.pos.x - x, this.pos.z - z)
    }
    this.speed = lerp(this.speed, dist / (dt || 1), 1 - Math.exp(-dt * 15))
    this.step += dist * (suzhou ? (run ? 2.88 : 4.89) : 4.7)
    if (this.jumpAt < 0 && this.well === 'A' && distance2(this.pos, this.layout.wells.B) < 5.2)
      this.jumpAt = this.time
    this.accompany(dt)
    if (this.find && this.here(this.find)) this.find = null
    const site = this.layout.sites.findIndex((p) => distance2(p, this.pos) < 1.1)
    const old = this.lastSite
    this.lastSite = site
    return site !== old ? site : -1
  }
  look(dx: number, dy: number) {
    this.tracking = false
    if (this.atPane) {
      this.pan = clamp(this.pan + dx, -0.54, 0.57)
      this.tilt = clamp(this.tilt + dy, -0.39, 0.486)
      return
    }
    this.yaw += dx
    this.pitch = clamp(this.pitch + dy, -0.28, 0.88)
  }
}
