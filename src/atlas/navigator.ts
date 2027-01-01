import { byId, start, type City } from '../game/network'
import type { Journal } from '../game/save'
import { RAD, DISTANCE, limit, wrap, latitude, smooth } from './geo'
import type { Globe, Windowing } from './globe'
import type { Flight } from './flight/shot'
import { beats, dive, flightPhase } from './flight/timing'
import { Labels } from './labels'
import { onLine, ticket, lineDirectory, type Pair } from './connections'

type Mode = 'cut' | 'surface' | 'plan'
type View = { lon: number; pitch: number; zoom: number; tilt: number; opening: number }
type Pin = { x: number; y: number }
const home = (): View => ({ lon: 106.4, pitch: 17.9, zoom: 1, tilt: 18.6, opening: 1 })
const chart = (): View => ({ lon: 0, pitch: 10, zoom: 1, tilt: 0, opening: 0 })
const upright = (w: number, h: number) => w / h <= 0.96
const mapY = (w: number, h: number) => (upright(w, h) ? 0.296 * h : 0.5 * h)
const mapK = (w: number, h: number) => Math.min((0.938 * w) / (2 * Math.PI), Math.max(138, h - 115) / 2.56)
const distances = (map: Map<number, Pin>) => {
  const [a, b] = map.values()
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
}
function station(c: City, opening = 1): View {
  const phi = latitude(c.lat * RAD, opening, c.lng * RAD) / RAD
  return { lon: c.lng - 4, pitch: phi * 0.59, zoom: 1.38, tilt: 12, opening }
}
function tween(a: View, b: View, f: number, plan = false): View {
  const mix = (x: number, y: number) => x + (y - x) * f
  return {
    lon: plan ? mix(a.lon, b.lon) : a.lon + wrap(b.lon - a.lon) * f,
    pitch: mix(a.pitch, b.pitch),
    tilt: mix(a.tilt, b.tilt),
    opening: mix(a.opening, b.opening),
    zoom: mix(a.zoom, b.zoom)
  }
}

export class Navigator {
  private root?: HTMLElement
  private drop?: { t: number; cue: (mark: number) => void; beat: number }
  private reel?: Flight
  private sequence?: Promise<void>
  private shotEpoch = 0
  private rail = 0
  private toRail = false
  private menu = false
  private menuMix = 0
  private explore = 0
  private xLook = 0
  private yLook = 0
  private mx = 0
  private my = 0
  private liveSeconds = 0
  private get homeScreen() {
    return !this.selection && !this.travel && this.mode !== 'plan'
  }
  private unspool() {
    if (this.sequence || this.reel) return
    const epoch = this.shotEpoch
    this.sequence = import('./flight/shot')
      .then(async ({ Flight, loadMaps }) => {
        const maps = await loadMaps()
        if (epoch !== this.shotEpoch) {
          Object.values(maps).forEach((m) => m.dispose())
          return
        }
        this.reel = new Flight(maps)
        this.changed = true
        this.warmFilm()
      })
      .catch(() => {
        // The geographic atlas stays interactive even if the film assets are unavailable.
        this.toRail = false
        this.rail = 0
        this.changed = true
      })
  }
  private warmFilm() {
    const epoch = this.shotEpoch
    if (!this.reel || this.gentle || !this.homeScreen) return
    const queue = () => {
      if (epoch !== this.shotEpoch || this.gentle || !this.globe || !this.root || this.lost || this.drop) return
      try {
        this.reel?.prime(this.globe.renderer)
      } catch {
        // Full map, ordinary station access and the trip book remain usable.
        this.toRail = false
        this.rail = 0
      }
    }
    if (window.requestIdleCallback) window.requestIdleCallback(queue, { timeout: 640 })
    else window.setTimeout(queue, 410)
  }
  private setMenu(show: boolean, focus = false) {
    const root = this.root,
      trigger = root?.querySelector<HTMLButtonElement>('.trip-switch')
    if (!root || !trigger) return
    this.menu = show
    root.toggleAttribute('data-menu', show)
    root.querySelector<HTMLElement>('.trip-sheet')!.hidden = !show
    root.querySelector<HTMLElement>('.or-layer')!.inert = show
    trigger.setAttribute('aria-expanded', String(show))
    trigger.setAttribute('aria-label', show ? '关闭旅行菜单' : '旅行菜单')
    trigger.title = show ? '关闭旅行菜单' : '旅行菜单'
    if (focus) (show ? root.querySelector<HTMLElement>('.trip-major') : trigger)?.focus({ preventScroll: true })
    this.tile = this.changed = true
  }
  private leaveRail(reset = false) {
    this.toRail = false
    if (reset || this.gentle) this.rail = 0
    this.root?.removeAttribute('data-plane')
    this.root?.removeAttribute('data-flying')
    this.changed = true
  }
  private turn() {
    this.interruptIntro()
    this.leaveRail()
    if (this.mode === 'cut' && this.homeScreen) this.explore = 1
    this.changed = true
  }
  private canvas = document.createElement('canvas')
  private engine?: typeof import('./globe')
  private globe?: Globe
  private task?: Promise<void>
  private events?: AbortController
  private labels?: Labels
  private mode: Mode = 'cut'
  private current = home()
  private aim = home()
  private memory?: { mode: Mode; view: View }
  private spin = home()
  private flat = chart()
  private selection?: City
  private travel?: City
  private w = 0
  private h = 0
  private changed = true
  private tile = true
  private pointers = new Map<number, Pin>()
  private moved = false
  private first?: Pin
  private frame = 0
  private last = 0
  private ready = false
  private lost = false
  private revisit = false
  private version = 0
  private firstReveal = true
  private opening = -1
  private timer = 0
  private diveTime = 0
  private origin?: View
  private directDive = false
  private finish?: () => void
  private focus?: City
  private connection?: Pair
  private traced?: Pair
  private gates: { x: number; y: number; r: number; c: City }[] = []
  constructor(
    private journal: Journal,
    private act: (action: string) => void,
    private shelter: () => void = () => {}
  ) {}
  private get gentle() {
    return this.journal.data.settings.gentle
  }
  private async build() {
    this.engine = await import('./globe')
    this.unspool()
    this.globe = new this.engine.Globe(this.canvas)
    // Load the station alongside the first globe textures. Constructing
    // the character midway through the orbit would interrupt the push in.
    if (this.homeScreen && !this.gentle) this.shelter()
    this.canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      this.lost = true
      if (this.diveTime) this.finish?.()
      this.restoreMessage()
    })
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.lost = false
      this.reel?.invalidate()
      this.warmFilm()
      if (this.root) delete this.root.dataset.lost
      this.changed = this.tile = true
    })
    await this.globe.ready
    this.ready = true
  }
  private restoreMessage() {
    if (!this.root) return
    this.root.dataset.lost = 'true'
    this.root.querySelector('.or-standby')!.innerHTML =
      '<button data-act="all">视图恢复中，点此从城市列表出发</button>'
  }
  // An explicit click can reselect the same station from the plan, unlike
  // re-rendering the current view for sound, full screen or preferences.
  refocus() {
    this.revisit = true
  }
  hide() {
    this.version++
    this.events?.abort()
    this.events = undefined
    this.pointers.clear()
    this.root = undefined
    this.menu = this.moved = false
    this.menuMix = 0
    this.labels = undefined
    this.first = undefined
    this.last = 0
    this.focus = undefined
    this.traced = undefined
    this.gates = []
    this.canvas.classList.remove('found')
    cancelAnimationFrame(this.frame)
    this.diveTime = 0
    this.directDive = false
    this.drop = undefined
    this.opening = -1
    this.finish?.()
    this.finish = undefined
  }
  release() {
    if (this.timer || !this.task) return
    // Pause immediately. Keep the GPU meshes for quick trips to neighbouring
    // menus, then release the atlas buffers during long tunnel rides.
    this.timer = window.setTimeout(() => {
      this.timer = 0
      if (this.root) return
      if (!this.ready) {
        this.release()
        return
      }
      this.globe?.dispose()
      this.shotEpoch++
      this.reel?.dispose()
      this.reel = undefined
      this.sequence = undefined
      this.task = undefined
      this.globe = undefined
      this.ready = false
      this.lost = false
      this.canvas = document.createElement('canvas')
    }, 12000)
  }
  show(panel: HTMLElement, travel?: City, pick?: City) {
    this.hide()
    clearTimeout(this.timer)
    this.timer = 0
    const version = this.version
    if (travel || pick) this.leaveRail(true)
    const root = (this.root = panel.querySelector<HTMLElement>('.or-map')!)
    this.labels = new Labels(root, this.journal, travel, pick)
    const from = this.selection
    if (pick && (pick !== from || this.revisit)) {
      if (!from) this.memory = { mode: this.mode, view: { ...this.aim } }
      this.aim = station(pick)
      if (this.mode === 'plan') this.current = { ...this.aim, zoom: 0.91, pitch: 13 }
      this.mode = 'cut'
    } else if (!pick && from) {
      this.mode = this.memory?.mode ?? 'cut'
      this.aim = this.memory?.view ?? home()
      if (this.mode === 'plan') this.current = { ...this.aim }
    }
    if (travel !== this.travel) {
      this.mode = 'cut'
      this.aim = travel ? { ...home(), lon: travel.lng - 10, pitch: travel.lat * 0.46 } : home()
      this.current = { ...this.aim }
    }
    this.revisit = false
    this.travel = travel
    this.selection = pick
    this.events = new AbortController()
    const scene = root.querySelector<HTMLElement>('.or-scene')!
    this.canvas.setAttribute('aria-label', '全球城市与管线')
    scene.prepend(this.canvas)
    this.bind(root, this.events.signal)
    this.size()
    this.sync()
    if (this.lost) this.restoreMessage()
    this.task ??= this.build().catch((error) => {
      this.globe?.dispose()
      this.globe = undefined
      this.task = undefined
      this.canvas = document.createElement('canvas')
      this.lost = false
      this.ready = false
      throw error
    })
    this.task
      .then(() => {
        if (this.version !== version) return
        root.dataset.ready = 'true'
        this.warmFilm()
        if (
          this.firstReveal &&
          !this.gentle &&
          !pick &&
          !travel &&
          this.mode === 'cut' &&
          this.aim.zoom === home().zoom &&
          !this.menu
        ) {
          this.opening = 0
          this.changed = true
        }
        this.firstReveal = false
        this.globe!.indexStation(pick ?? travel ?? start)
        this.globe!.routes.focus(pick ?? travel)
        this.offer(this.mode === 'plan' ? this.connection : undefined)
        this.changed = true
        this.tile = true
        this.frame = requestAnimationFrame(this.paint)
      })
      .catch(() => {
        if (this.version !== version) return
        root.dataset.error = 'true'
        const message = root.querySelector<HTMLElement>('.or-standby')!
        message.innerHTML = '<button data-act="all">地图加载失败，点此从城市列表出发</button>'
      })
  }
  private size = () => {
    if (!this.root) return
    this.w = this.root.clientWidth || innerWidth
    this.h = this.root.clientHeight || innerHeight
    this.changed = this.tile = true
  }
  private sync() {
    if (!this.root) return
    if (this.root.dataset.map !== this.mode) this.labels?.clear()
    this.root.dataset.map = this.mode
    for (const el of this.root.querySelectorAll<HTMLElement>('.or-modes button')) {
      el.setAttribute('aria-pressed', String(el.dataset.act === 'lens:' + this.mode))
    }
    const instructions = this.root.querySelectorAll('.or-instructions span')
    instructions[0].textContent =
      this.mode === 'plan' ? (this.travel ? '拖动平移' : '点橙线选路线') : '拖动旋转'
    instructions[1].textContent = matchMedia('(pointer:coarse)').matches ? '双指缩放' : '滚轮缩放'
    this.tile = this.changed = true
  }
  private bounds(v: View) {
    const { w, h } = this
    if (this.mode === 'plan') {
      v.zoom = limit(v.zoom, 1, 10)
      const k = mapK(w, h) * v.zoom
      const dx = Math.max(0, 180 - (w * 0.46) / (k * RAD))
      const dy = Math.max(0, 80 - Math.max(50, mapY(w, h) - 80) / (k * RAD))
      v.lon = limit(v.lon, -dx, dx)
      v.pitch = limit(v.pitch, 10 - dy, 10 + dy)
    } else {
      v.pitch = limit(v.pitch, -80, 80)
      v.zoom = limit(v.zoom, 0.7, 5.6)
    }
  }
  private lens(v: View): Windowing {
    const { w, h } = this
    const quality = this.journal.data.settings.quality
    if (this.reel) this.reel.shutter.quality = quality
    const pixels = quality === 'high' ? 5000000 : quality === 'low' ? 1100000 : 3100000
    const density = Math.min(devicePixelRatio || 1, 2, Math.max(0.72, Math.sqrt(pixels / (w * h))))
    if (this.mode === 'plan') {
      const k = mapK(w, h) * v.zoom
      return {
        w,
        h,
        density,
        radius: (k * DISTANCE) / Math.sqrt(DISTANCE ** 2 - 1),
        x: w / 2 - k * v.lon * RAD,
        y: mapY(w, h) + k * v.pitch * RAD
      }
    }
    if (this.homeScreen || this.directDive) {
      const tall = w <= h
      const m = this.menuMix,
        centerX = tall ? 0.5 : 0.329
      const y = tall ? Math.min(h * 0.277, (h - 334) * 0.55 + 24) : h * 0.519
      const radius = Math.min(0.487 * w, 0.489 * h) * v.zoom
      const menuRadius = tall
        ? Math.min(w * 0.396, h * 0.193, Math.max(68, (h - 387) * 0.5))
        : Math.min(w * 0.273, h * 0.418)
      return {
        w,
        h,
        density,
        x: w * (0.5 + (centerX - 0.5) * m),
        y: h * 0.502 + (y - 0.502 * h) * m,
        radius: radius + (menuRadius - radius) * m
      }
    }
    const f = this.engine!.framing(w, h, v.zoom, density)
    if (upright(w, h)) {
      f.y = h * (this.selection ? 0.316 : h < 740 ? 0.311 : 0.333)
      f.radius = Math.min(w * 0.478, h * (this.selection ? 0.223 : h < 740 ? 0.226 : 0.246)) * v.zoom
    }
    return f
  }
  private interruptIntro() {
    if (this.opening < 0) return
    this.root?.classList.remove('or-opening')
    this.opening = -1
    this.current = { ...this.aim }
    this.changed = true
  }
  action(kind: string) {
    if (!this.root || this.diveTime) return
    if (kind === 'menu') {
      this.interruptIntro()
      this.setMenu(!this.menu, document.body.dataset.input === 'keyboard')
      return
    }
    const hadRail = this.toRail || this.rail > 0
    if (this.menu) this.setMenu(false)
    this.interruptIntro()
    this.leaveRail(kind !== 'reveal')
    const plan = this.mode === 'plan'
    if (kind === 'lines' && plan && !this.travel) {
      lineDirectory(this.root, (pair) => {
        this.frameLine(pair)
        this.offer(pair)
      })
      return
    }
    if (kind === 'reverse' && this.connection) {
      this.offer({ a: this.connection.b, b: this.connection.a })
      return
    }
    if (kind === 'clear') {
      this.offer()
      return
    }
    if (kind === 'reveal') {
      this.resetHub()
      this.offer()
      this.sync()
      this.explore = 0
      if (!this.gentle && !hadRail && !plan) this.opening = 0
      this.labels?.clear()
      return
    }
    if (kind === 'depart') {
      if (this.root.dataset.error || this.lost) {
        this.act('all')
        return
      }
      this.flat = chart()
      kind = 'plan'
    }
    if (kind === 'reset') this.explore = 0
    if (kind === 'in' || kind === 'out') this.zoom(kind === 'in' ? 1.38 : 1 / 1.38)
    else if (kind === 'reset') {
      const a = this.selection ?? this.travel
      this.aim = plan ? chart() : a ? station(a, this.aim.opening) : { ...home(), opening: this.aim.opening }
    } else if (kind === 'plan') {
      if (plan) return
      this.spin = { ...this.aim }
      this.mode = 'plan'
      this.aim = { ...this.flat }
      this.current = { ...this.aim }
      this.sync()
    } else if (kind === 'cut' || kind === 'surface') {
      if (plan) {
        this.offer()
        this.flat = { ...this.aim }
        this.aim = { ...this.spin }
        this.current = { ...this.spin }
      }
      this.mode = kind
      this.explore = 0
      const opening = kind === 'cut' ? 1 : 0
      this.aim.opening = opening
      if (this.selection) this.aim = station(this.selection, opening)
      this.sync()
    }
    this.clearHover()
    this.changed = true
  }
  exitPlan() {
    if (this.menu) {
      this.setMenu(false, true)
      return true
    }
    if (this.toRail || this.rail > 0) {
      this.leaveRail()
      return true
    }
    if (!this.root || this.mode !== 'plan') return false
    if (this.connection) this.offer()
    else this.action(this.spin.opening < 0.5 ? 'surface' : 'cut')
    return true
  }
  resetHub() {
    this.explore = 0
    this.toRail = false
    this.mode = 'cut'
    this.aim = home()
    this.current = home()
    this.spin = home()
    this.flat = chart()
    this.selection = undefined
    this.travel = undefined
    this.memory = undefined
    this.connection = undefined
  }
  key(code: string) {
    if (this.homeScreen && (code === 'KeyM' || code === 'KeyP')) {
      this.action('menu')
      return true
    }
    if (this.menu) return false
    if (this.homeScreen && code === 'KeyF') {
      this.act('all')
      return true
    }
    if (this.homeScreen && (code === 'Enter' || code === 'Space')) {
      const city = this.labels?.destination
      this.act(city ? 'board:' + city.id : 'all')
      return true
    }
    if (code.startsWith('Arrow')) this.turn()
    const keys: Record<string, string> = {
      Minus: 'out',
      NumpadSubtract: 'out',
      Equal: 'in',
      NumpadAdd: 'in',
      KeyR: 'reset',
      Digit1: 'cut',
      Digit2: 'surface',
      Digit3: 'plan'
    }
    if (keys[code]) this.action(keys[code])
    else if (code === 'ArrowLeft' || code === 'ArrowRight')
      this.aim.lon += ((code === 'ArrowLeft' ? -1 : 1) * 24) / this.aim.zoom
    else if (!this.selection && (code === 'ArrowUp' || code === 'ArrowDown'))
      this.aim.pitch += ((code === 'ArrowUp' ? 1 : -1) * 12) / this.aim.zoom
    else return false
    this.changed = true
    return true
  }
  private move(v: View, x: number, y: number) {
    if (this.mode === 'plan') {
      const k = mapK(this.w, this.h) * v.zoom * RAD
      v.lon -= x / k
      v.pitch += y / k
    } else {
      if (!this.engine) return
      const f = this.lens(v),
        roll = v.tilt * RAD,
        cs = Math.cos(roll),
        sn = Math.sin(roll)
      const unit = f.radius * RAD * 1.13
      v.lon -= (cs * x - sn * y) / unit / Math.max(0.36, Math.cos(v.pitch * RAD))
      v.pitch += (sn * x + cs * y) / unit
    }
    this.bounds(v)
    this.changed = true
  }
  private zoom(scale: number, at?: Pin) {
    const v = this.aim
    const prev = v.zoom
    v.zoom *= scale
    this.bounds(v)
    if (this.engine && at) {
      const mid = this.lens(v),
        x = this.mode === 'plan' ? this.w / 2 : mid.x,
        y = this.mode === 'plan' ? mapY(this.w, this.h) : mid.y
      const ratio = 1 - v.zoom / prev
      this.move(v, (at.x - x) * ratio, (at.y - y) * ratio)
    }
    this.changed = true
  }
  get overview() {
    return this.mode === 'plan'
  }
  get itinerary() {
    return this.mode === 'plan' && !this.travel ? this.connection : undefined
  }
  private offer(line?: Pair) {
    this.connection = line
    const el = this.root?.querySelector<HTMLElement>('.or-ride')
    if (!el) return
    this.root!.classList.toggle('line-chosen', !!line)
    el.hidden = !line
    el.innerHTML = line ? ticket(line) : ''
    this.clearHover()
    this.globe?.routes.focus(line?.b ?? this.selection ?? this.travel, line?.a)
    this.tile = this.changed = true
  }
  // Give short tubes enough room to see both ends. Antimeridian crossings
  // need the entire plan to keep both segments visible.
  private frameLine({ a, b }: Pair) {
    const dx = Math.abs(a.lng - b.lng),
      dy = Math.abs(a.lat - b.lat)
    const k = mapK(this.w, this.h) * RAD
    const vertical = upright(this.w, this.h) ? 0.225 : 0.29
    const zoom = limit(
      Math.min((this.w * 0.43) / (Math.max(1, dx) * k), (this.h * vertical) / (Math.max(1, dy) * k)),
      1,
      10
    )
    this.aim =
      zoom < 1.35 || dx > 180
        ? chart()
        : { ...chart(), lon: (a.lng + b.lng) / 2, pitch: (a.lat + b.lat) / 2, zoom }
    this.bounds(this.aim)
    if (this.gentle) this.current = { ...this.aim }
  }
  private targetAt(x: number, y: number, touch: boolean) {
    const line = this.routeAt(x, y, touch)
    const gate = this.gate(x, y)
    // Hundreds of local dots share a few pixels at continental zoom. A named
    // hub wins, then a visible trunk. Only use the local dot as a fallback.
    const named = this.labels?.near(x, y, line ? (touch ? 9 : 5.5) : touch ? 16 : 10, true)
    const city = gate ?? named ?? (!line ? this.labels?.near(x, y, touch ? 9 : 5) : undefined)
    return { city, gate, line: city ? undefined : line }
  }
  private routeAt(x: number, y: number, touch: boolean) {
    if (this.mode !== 'plan' || this.travel) return
    const { w, h, current } = this
    const k = mapK(w, h) * current.zoom * RAD
    return onLine(current.lon + (x - w / 2) / k, current.pitch + (mapY(w, h) - y) / k, (touch ? 10 : 6) / k)
  }
  private hover(c?: City, traced?: Pair) {
    if (this.focus === c && this.traced === traced) return
    this.focus = c
    this.traced = traced
    if (this.labels?.hover(c)) this.changed = true
    const line = this.itinerary ?? traced
    this.globe?.routes.focus(line?.b ?? c ?? this.selection ?? this.travel, line?.a ?? this.travel)
    this.canvas.classList.toggle('found', !!c || !!traced)
    this.changed = true
  }
  private clearHover() {
    this.hover(undefined)
  }
  private gate(x: number, y: number) {
    const gate = this.gates.find((p) => Math.hypot(p.x - x, p.y - y) < Math.max(16, p.r * 1.02))
    return gate?.c
  }

  private bind(root: HTMLElement, signal: AbortSignal) {
    const scene = root.querySelector<HTMLElement>('.or-scene')!
    const mapTarget = (e: Event) => (e.target as HTMLElement).closest('.or-scene,.or-port')
    const block = (e: Event) => {
      if (mapTarget(e)) e.preventDefault()
    }
    window.addEventListener('resize', this.size, { signal })
    window.addEventListener(
      'blur',
      () => {
        this.pointers.clear()
        this.first = undefined
        this.moved = false
        scene.classList.remove('dragging')
        this.clearHover()
      },
      { signal }
    )
    root.addEventListener('contextmenu', block, { signal })
    root.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 || !mapTarget(e) || this.diveTime) return
        this.interruptIntro()
        if (this.menu) {
          this.setMenu(false)
          return
        }
        const p = { x: e.clientX, y: e.clientY }
        if (this.pointers.size === 0) {
          this.moved = false
          this.first = p
        }
        this.pointers.set(e.pointerId, p)
        if (this.pointers.size === 2) {
          this.moved = true
          for (const id of this.pointers.keys()) scene.setPointerCapture(id)
        }
        if (!this.moved && e.target === this.canvas) scene.setPointerCapture(e.pointerId)
      },
      { signal }
    )
    root.addEventListener(
      'pointermove',
      (e) => {
        if (this.diveTime) return
        const p = { x: e.clientX, y: e.clientY },
          last = this.pointers.get(e.pointerId)
        if (!last || !this.first) {
          if (this.menu) return
          if (this.rail > 0.92 && !this.gentle) {
            this.mx = p.x / this.w - 0.5
            this.my = p.y / this.h - 0.5
          }
          if (!this.pointers.size && e.pointerType === 'mouse') {
            if (e.target === this.canvas) {
              const { city, line } = this.targetAt(p.x, p.y, false)
              this.hover(city, line)
            } else if (!mapTarget(e)) this.clearHover()
          }
          return
        }
        const distance = this.pointers.size === 2 ? distances(this.pointers) : 0
        this.pointers.set(e.pointerId, p)
        if (!this.moved && Math.hypot(p.x - this.first.x, p.y - this.first.y) < 5) return
        if (!this.moved) scene.setPointerCapture(e.pointerId)
        this.moved = true
        this.turn()
        this.clearHover()
        scene.classList.add('dragging')
        if (distance) {
          const [a, b] = this.pointers.values()
          this.zoom(distances(this.pointers) / distance, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
          this.move(this.aim, (p.x - last.x) / 2, (p.y - last.y) / 2)
        } else this.move(this.aim, p.x - last.x, p.y - last.y)
        this.current = { ...this.aim }
      },
      { signal }
    )
    const release = (e: PointerEvent) => {
      if (!this.pointers.has(e.pointerId)) return
      this.pointers.delete(e.pointerId)
      if (!this.pointers.size) {
        this.first = undefined
        scene.classList.remove('dragging')
        if (!this.moved && e.type === 'pointerup' && !(e.target as Element).closest('.or-port')) {
          const { city, gate, line } = this.targetAt(e.clientX, e.clientY, e.pointerType === 'touch')
          if (city && this.homeScreen && city === this.labels?.destination) this.act('board:' + city.id)
          else if (city) this.act(gate && city === this.selection ? 'start' : 'choose:' + city.id)
          else if (this.mode === 'plan') this.offer(line)
        }
      }
    }
    root.addEventListener('pointerup', release, { signal })
    root.addEventListener('pointercancel', release, { signal })
    root.addEventListener(
      'pointerleave',
      (event) => {
        // Touch and pen may leave the map between pointerup and click.
        // Replacing the label then can hide the station that was tapped.
        if (event.pointerType === 'mouse' && !this.pointers.size) this.clearHover()
      },
      { signal }
    )
    root.addEventListener(
      'click',
      (e) => {
        if (e.detail && this.moved && mapTarget(e)) {
          e.preventDefault()
          e.stopPropagation()
        }
      },
      { signal, capture: true }
    )
    root.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        if (!mapTarget(e) || this.diveTime) return
        this.clearHover()
        if (this.menu) return
        if (this.toRail || this.rail > 0) {
          this.interruptIntro()
          this.leaveRail()
          return
        }
        this.interruptIntro()
        const speed = e.ctrlKey ? 0.012 : e.deltaMode === 1 ? 0.045 : 0.00155
        this.zoom(Math.exp(limit(-e.deltaY * speed, -0.5, 0.5)), { x: e.clientX, y: e.clientY })
      },
      { signal, passive: false }
    )
    root.addEventListener(
      'dblclick',
      (e) => {
        if (mapTarget(e) && !this.moved && !this.diveTime) this.zoom(1.65, { x: e.clientX, y: e.clientY })
      },
      { signal }
    )
    root.querySelector('.or-layer')!.addEventListener(
      'pointerover',
      (e) => {
        const target = (e.target as HTMLElement).closest<HTMLElement>('.or-port')
        if (!target || this.pointers.size || this.diveTime) return
        const c = target.dataset.act?.split(':')[1]
        if (c) this.hover(byId[c])
      },
      { signal }
    )
  }
  private paint = (now: number) => {
    if (!this.root || !this.globe || !this.ready) return
    this.frame = requestAnimationFrame(this.paint)
    if (this.lost) return
    const dt = this.last ? Math.min(0.133, (now - this.last) / 1000) : 0.016
    const diving = this.diveTime !== 0
    const intro = this.homeScreen && this.opening >= 0
    if (!diving && !intro && !this.changed && (this.gentle || dt < (this.rail === 1 ? 0.031 : 0.049))) return
    this.liveSeconds += dt
    this.last = now
    const view = this.current,
      plan = this.mode === 'plan'
    this.bounds(this.aim)
    const motion = this.changed
    if (this.tile) {
      this.labels?.measure()
      this.tile = false
    }
    let done = false,
      offset = 0
    if (this.drop && this.reel && this.rail >= 1) {
      const roll = this.drop
      const t = (roll.t = Math.min(dive.finish, roll.t + Math.min(0.089, dt)))
      if (roll.beat < beats.length && t >= beats[roll.beat]) roll.cue(roll.beat++)
      this.root.dataset.flight = flightPhase(t)
      this.globe.fit(this.lens(this.current))
      try {
        this.reel.frame(this.globe.renderer, this.w, this.h, this.liveSeconds, t, 0, this.xLook, this.yLook)
      } catch {
        this.finish?.()
        return
      }
      if (t >= dive.finish) this.finish?.()
      return
    }
    if (diving && !this.drop) {
      const p = limit((now - this.diveTime) / 1210, 0, 1)
      const lon = this.selection!.lng
      this.current = tween(
        this.origin!,
        { lon, tilt: 0, pitch: -0.91, opening: 1, zoom: 2.02 },
        smooth(p / 0.71)
      )
      offset = smooth(p / 0.76)
      this.current.zoom *= 1 + 12 * Math.pow(p, 4.6)
      done = p === 1
    } else if (this.opening >= 0) {
      // Count displayed frames during the first texture upload.
      this.opening += Math.min(0.053, dt)
      const t = this.opening
      const entrance = { ...home(), lon: 98.4, pitch: 22.4, tilt: 13.7, zoom: 0.919, opening: 0.34 }
      this.current = tween(entrance, this.aim, smooth(t / 1.23))
      this.changed = true
      if (t > 1.96 && (this.reel || t > 3.74)) {
        this.interruptIntro()
        this.toRail = !!this.reel
      }
    } else if (motion) {
      const f = this.gentle ? 1 : 1 - Math.exp(-dt * 8.1)
      const next = tween(view, this.aim, f, plan)
      const error = Math.max(
        ...(Object.keys(next) as (keyof View)[]).map(
          (k) =>
            Math.abs(!plan && k === 'lon' ? wrap(next[k] - this.aim[k]) : next[k] - this.aim[k]) *
            (k === 'zoom' || k === 'opening' ? 70 : 1)
        )
      )
      this.changed = error > 0.008
      this.current = this.changed ? next : { ...this.aim }
    }
    const solo = this.homeScreen
    this.menuMix = limit(this.menuMix + (this.menu ? 1 : -1) * (this.gentle ? 1 : dt * 3.71), 0, 1)
    if (this.menuMix !== Number(this.menu)) this.changed = true
    const run = solo && !!this.reel && this.toRail && !this.menu
    this.rail = limit(
      this.rail +
        (run ? 1 : -1) *
          (this.gentle
            ? 1
            : Math.min(dt, 0.066) *
              (this.pointers.size ? 4.87 : this.menu ? 3.34 : run ? (this.drop ? 1.51 : 0.831) : 1.68)),
      0,
      1
    )
    const track = this.rail
    const flying = track > 0 && track < 1
    if (flying) this.changed = true
    if (this.explore > 0 && !this.pointers.size) {
      this.explore = Math.max(0, this.explore - dt * 0.44)
      this.changed = true
    }
    if (track > 0.71) this.root.dataset.plane = 'rail'
    else delete this.root.dataset.plane
    this.root.toggleAttribute('data-flying', track > 0.084 && track < 0.919)
    const f = this.lens(this.current)
    f.x += (this.w / 2 - f.x) * offset
    f.y += (this.h / 2 - f.y) * offset
    if (track < 0.752) {
      const fly = smooth(track / 0.84)
      f.radius *= 1 + fly * fly * (3.5 + 3.42 * smooth((track - 0.298) / 0.3))
      f.y -= f.radius * fly * 0.165
      this.globe.position(
        f,
        {
          ...this.current,
          plan,
          menu: solo,
          exposed: solo && !this.gentle ? smooth(this.explore / 0.55) : 0,
          pitch: this.current.pitch - 16 * fly,
          lon: this.current.lon + fly * 6,
          tilt: this.current.tilt + fly * 13
        },
        this.gentle ? 0 : this.liveSeconds
      )
      this.globe.render()
      if (!diving && (motion || intro || this.changed)) {
        this.gates = this.globe.gates(!!(this.selection || this.travel))
        if (track <= 0.084)
          this.labels?.layout(this.globe, f, this.current.zoom, this.itinerary ?? this.traced, solo)
      }
    }
    if (track > 0.34 && this.reel) {
      this.globe.fit(f)
      const catchup = 1 - Math.exp(-dt * 4.44)
      this.xLook += (this.mx - this.xLook) * catchup
      this.yLook += (this.my - this.yLook) * catchup
      const pin = this.reel.frame(
        this.globe.renderer,
        this.w,
        this.h,
        this.gentle ? 0 : this.liveSeconds,
        0,
        (1 - track) / 0.66,
        this.xLook,
        this.yLook
      )
      if (track >= 0.919) this.labels?.single(f, pin)
    }
    this.root.dataset.still = String(!this.changed && !diving && this.opening < 0)
    if (done) {
      this.finish?.()
      this.finish = undefined
    }
  }
  skip() {
    if (this.diveTime && this.finish) this.finish()
  }
  async dive(city: City, cue: (beat: number) => void) {
    if (!this.root || !this.ready || this.lost || this.gentle) return false
    this.interruptIntro()
    this.setMenu(false)
    this.menuMix = 0
    if (city === start && !this.reel && this.sequence) {
      await Promise.race([this.sequence, new Promise<void>((resolve) => setTimeout(resolve, 720))])
    }
    if (!this.root || !this.globe || this.lost) return false
    // A click on the single globe label bypasses the station picker. Bind
    // the chosen city here too, including when the Shanghai reel is missing.
    this.globe.indexStation(city)
    this.globe.routes.focus(city)
    const film = city === start && !!this.reel
    if (film) {
      this.drop = { t: 0, cue, beat: 0 }
      this.toRail = true
      this.selection = undefined
      this.mode = 'cut'
      this.aim = home()
      this.changed = true
      this.root.dataset.flight = 'approach'
      this.root.dataset.still = 'false'
      this.last = performance.now()
    } else {
      this.leaveRail(true)
      this.directDive = this.homeScreen
      this.selection = city
    }
    this.root.classList.add('or-diving')
    if (this.mode === 'plan') {
      this.mode = 'cut'
      this.current = station(city)
    }
    this.diveTime = performance.now()
    this.origin = { ...this.current }
    // The closed iris must not strand a background tab if RAF is suspended.
    await new Promise<void>((resolve) => {
      const timeout = window.setTimeout(() => this.finish?.(), film ? 14500 : 1950)
      this.finish = () => {
        clearTimeout(timeout)
        this.finish = undefined
        resolve()
      }
    })
    cancelAnimationFrame(this.frame)
    return film
  }
}
