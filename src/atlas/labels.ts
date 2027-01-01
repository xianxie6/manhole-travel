import { cities, start, type City } from '../game/network'
import { primary, DISTANCE, limit } from './geo'
import type { Globe, Windowing } from './globe'
import type { Pair } from './connections'
import type { Journal } from '../game/save'
import { unlocked } from '../game/save'

type Pt = { x: number; y: number }
type Rect = { left: number; right: number; top: number; bottom: number }
const overlaps = (a: Rect, b: Rect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
const pointRect = (x: number, y: number, w: number, h: number) => ({
  left: x - w,
  top: y - h,
  right: x + w,
  bottom: y + h
})
const inside = (r: Rect, w: number, h: number) =>
  r.left >= 6 && r.top >= 6 && r.right < w - 6 && r.bottom < h - 6
const onLand = [...primary, ...cities.filter((c) => !primary.includes(c))]
const sides = [1, -1]
// Printed atlas offsets, in ems, give closely spaced capitals independent
// targets without displacing the real sites. They follow zoom and pan.
const guides: Record<string, number[]> = {
  上海: [1.75, 1.22],
  北京: [-1.84, -2.03],
  东京: [1.33, -1.93],
  新加坡: [1.4, 1.53],
  孟买: [1.43, -0.91],
  迪拜: [-1.2, 1.9],
  开罗: [-1.5, -0.2],
  开普敦: [-1.31, 2.01],
  莫斯科: [1.62, -1.15],
  伦敦: [-1.46, -1.61],
  巴黎: [-1.21, 1.34],
  纽约: [1.56, -1.39],
  温哥华: [-1.54, -1.6],
  洛杉矶: [-1.56, 0.55],
  墨西哥城: [-1.45, 1.43],
  里约热内卢: [1.52, 0.29],
  布宜诺斯艾利斯: [-1.19, 1.71],
  悉尼: [-1.52, 1.58]
}

const phoneGuides: Record<string, number[]> = {
  纽约: [0.14, -4.28],
  伦敦: [0.21, -3.97],
  上海: [0.11, -4.1],
  悉尼: [-0.08, 2.4],
  温哥华: [-1.67, -2.92],
  里约热内卢: [-1.37, 2.67],
  开普敦: [0.24, 2.3],
  孟买: [0.01, -4.5]
}

// Screen-space callouts. A label may move to the other side of its station but
// never moves the station or the click position away from its actual latitude.
export class Labels {
  private root: HTMLElement
  private elements = new Map<City, HTMLButtonElement>()
  private reserve: Rect[] = []
  private projected = new Map<City, Pt>()
  private focused?: City
  private hovered?: City
  private layer: HTMLElement
  constructor(
    root: HTMLElement,
    private journal: Journal,
    private travel?: City,
    private pick?: City
  ) {
    this.root = root
    this.layer = root.querySelector<HTMLElement>('.or-layer')!
    this.focused = pick ?? travel
  }
  clear() {
    this.projected.clear()
    this.elements.clear()
    this.layer.replaceChildren()
  }
  near(x: number, y: number, range: number, namedOnly = false) {
    let best: City | undefined
    for (const [c, p] of this.projected) {
      if (namedOnly && !this.elements.has(c)) continue
      const d = Math.hypot(p.x - x, p.y - y)
      if (d < range) {
        range = d
        best = c
      }
    }
    return best
  }
  hover(c?: City) {
    if (this.hovered === c) return false
    this.hovered = c
    return true
  }
  measure() {
    this.reserve = []
    for (const el of this.root.querySelectorAll<HTMLElement>(
      '.opening-title, .opening-tools, .or-brand, .or-tools, .or-return, .or-console, .or-scale, .or-modes, .or-instructions, .or-map-key, .or-index, .or-ride, .or-cancel'
    )) {
      const r = el.getBoundingClientRect()
      if (r.width && r.height)
        this.reserve.push({ left: r.left - 6, right: r.right + 6, top: r.top - 5, bottom: r.bottom + 5 })
    }
  }
  private callout(
    c: City,
    x: number,
    y: number,
    left: number,
    dy: number,
    dx: number,
    fs: number,
    labelW: number,
    l: number,
    t: number,
    width: number,
    height: number,
    highlighted: boolean
  ) {
    const el = this.elements.get(c) ?? this.create(c)
    el.classList.toggle('current', highlighted)
    el.style.cssText = `transform:translate3d(${Math.round(x + l)}px,${Math.round(y + t)}px,0);width:${width}px;height:${height}px;font-size:${fs}px`
    const svg = el.firstElementChild as SVGElement
    svg.style.cssText = `left:${-l - 50}px;top:${-t - 50}px`
    const r = Math.max(1, Math.hypot(dx, dy))
    svg.firstElementChild!.setAttribute(
      'd',
      `M${50 + (dx / r) * 7} ${50 + (dy / r) * 7}L${50 + dx} ${50 + dy}h${Math.sign(dx) * 4}`
    )
    const label = el.lastElementChild as HTMLElement
    label.style.cssText = `left:${left - l}px;top:${dy - t}px;width:${labelW}px`
  }
  private create(c: City) {
    const button = document.createElement('button')
    const visit = !!this.journal.data.cities[c.id]
    const suffix = c === this.travel ? ' · 所在' : visit && unlocked(this.journal.book(c)) ? ' ✓' : ''
    button.className = 'or-port' + (primary.includes(c) ? ' major' : '') + (visit ? ' visited' : '')
    button.dataset.act = 'choose:' + c.id
    button.setAttribute('aria-label', c.name)
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 100 100" width="100" height="100"><path/><circle cx="50" cy="50" r="6"/><circle cx="50" cy="50" r="2.6"/></svg><span>${c.name}${suffix}</span>`
    this.layer.append(button)
    this.elements.set(c, button)
    return button
  }
  get destination() {
    return this.elements.keys().next().value
  }
  // On the globe only one place name is printed. Hit testing for every
  // projected city is retained. The full map still has its normal labels.
  single(f: Windowing, rail?: { x: number; y: number }) {
    const { w, h } = f
    if (rail) {
      this.projected.clear()
      this.projected.set(start, { x: w * rail.x, y: h * rail.y })
    }
    const at = (c: City) => this.projected.get(c)
    let to = this.hovered && at(this.hovered) ? this.hovered : undefined
    if (!to && rail) to = start
    const sh = at(start)
    if (!to && sh && Math.hypot(sh.x - f.x, sh.y - f.y) < 0.641 * f.radius) to = start
    if (!to) {
      let best = Infinity
      for (const [city, p] of this.projected) {
        const d =
          Math.hypot(p.x - f.x - 0.1 * f.radius, p.y - f.y + 0.31 * f.radius) +
          (primary.includes(city) ? 0 : Math.min(90, 0.4 * f.radius))
        if (d < best) {
          best = d
          to = city
        }
      }
    }
    for (const [other, el] of this.elements)
      if (other !== to) {
        el.remove()
        this.elements.delete(other)
      }
    if (!to) return
    const { x, y } = at(to)!
    const size = Math.round(limit(Math.min(w * 0.0115, h * 0.021), 16, 26))
    const width = Math.ceil(size * (to.name.length * 1.07 + 1.94))
    const dir = x + width + 46 < w ? 1 : -1
    let left = dir === 1 ? 32 : -width - 32
    left = limit(left, 10 - x, w - x - width - 10)
    const dy = y < 88 ? 23 : -22,
      dx = dir * 23
    const l = Math.min(-21, left - 5),
      top = Math.min(-22, dy - 22)
    this.callout(
      to,
      x,
      y,
      left,
      dy,
      dx,
      size,
      width,
      l,
      top,
      Math.max(22, left + width + 5) - l,
      Math.max(22, dy + 22) - top,
      true
    )
    const el = this.elements.get(to)!
    el.dataset.act = 'board:' + to.id
    el.title = '从' + to.name + '下井'
    if (el.lastElementChild!.textContent !== to.name) el.lastElementChild!.textContent = to.name
  }
  layout(globe: Globe, f: Windowing, zoom: number, line?: Pair, single = false) {
    const { w, h } = f,
      plan = globe.plane,
      small = w < 700 || h < 480
    const focus = this.focused ?? start
    const visible = new Set<City>()
    this.projected.clear()
    for (const c of onLand) {
      const p = globe.project(c.lng, c.lat)
      if (p.z < 1 / DISTANCE + 0.05 || p.x < 0 || p.y < 0 || p.x > w || p.y > h) continue
      if (this.reserve.some((a) => overlaps(a, pointRect(p.x, p.y, 5, 5)))) continue
      this.projected.set(c, p)
    }
    if (single) return this.single(f)
    const list = [...(line ? [line.a, line.b] : []), focus, ...(this.hovered ? [this.hovered] : []), ...primary]
    if (zoom > (plan ? 1.55 : 1.4)) list.push(...cities)
    const used = [...this.reserve]
    let count = 0
    const max = plan
      ? (small ? 11 : 18) + Math.floor(zoom * 4)
      : (this.pick ? 4 : small ? 5 : 8) + Math.round(Math.max(0, zoom - 1) * 2)
    for (const c of list) {
      const pos = this.projected.get(c)
      if (!pos || visible.has(c) || count >= max) continue
      const key = line ? c === line.a || c === line.b : c === focus && (!plan || !!this.focused)
      const major = primary.includes(c)
      const highlighted = key || (!line && this.hovered === c)
      const fs =
        Math.round(limit(w * 0.0109, small ? 12 : 14, 19)) + (highlighted && !plan ? 2 : major ? 0 : -1)
      const { x, y } = pos
      const visited = !!this.journal.data.cities[c.id]
      const length =
        c.name.length + (c === this.travel ? 3 : visited && unlocked(this.journal.book(c)) ? 1.3 : 0)
      const labelW = fs * length * 1.05 + 8,
        labelH = small ? 27 : 31
      const pocket = plan && w < 700 && w < h && zoom < 1.48
      if (pocket && !phoneGuides[c.name] && !key && !highlighted) continue
      if (plan && major && (!small || pocket || key)) {
        const anchor = (pocket ? phoneGuides[c.name] : undefined) ?? guides[c.name] ?? [1, 1]
        const unit = pocket ? Math.min(fs, h * 0.0135) : limit(w / 90, 11, fs)
        // On narrow screens let a ticket's two labels sit on opposite sides
        // of the link. Move the text independently of the two precise pins.
        const other = line && key ? this.projected.get(c === line.a ? line.b : line.a) : undefined
        const sx = x > w / 2 ? -1 : 1,
          sy = y > (other?.y ?? h / 2) ? 1 : -1
        const offsets = other
          ? [
              anchor,
              [anchor[0], -anchor[1]],
              [sx * 1.6, sy * 2.15],
              [sx * 1.7, -sy * 2.15],
              [-sx * 1.7, sy * 2.15],
              [-sx * 1.7, -sy * 2.15],
              [0, sy * 3.55],
              [0, -sy * 3.55],
              [sx * 2, 0],
              [-sx * 2, 0]
            ]
          : [anchor]
        for (const [mx, my] of offsets) {
          const dx = Math.round(mx * unit),
            dy = Math.round(my * unit)
          const left = Math.abs(mx) < 0.55 ? dx - labelW / 2 : dx < 0 ? dx - labelW : dx
          const l = left - 4,
            t = dy - 18
          const box = { left: x + l, top: y + t, right: x + l + labelW + 8, bottom: y + t + 36 }
          if (!inside(box, w, h) || used.some((a) => overlaps(a, box))) continue
          if (other && overlaps(pointRect(other.x, other.y, 8, 8), box)) continue
          this.callout(c, x, y, left, dy, dx, fs, labelW, l, t, labelW + 8, 36, highlighted)
          visible.add(c)
          used.push(box)
          count++
          break
        }
        if (visible.has(c)) continue
      }
      if (pocket && !key && !highlighted) continue
      const target = pointRect(x, y, small ? 8 : 11, small ? 8 : 11)
      if (used.some((r) => overlaps(r, target))) continue
      const prefer =
        c.name === '北京' || c.name === '伦敦' || c.name === '孟买' || c.name === '洛杉矶' || c.name === '巴黎'
          ? -1
          : 1
      const up = c.name === '巴黎' || c.name === '悉尼' || c.name === '新加坡' ? 1 : -1
      const span = key && this.pick ? 1.6 : 1
      const reach = (small ? 14 : plan ? 17 : 23) * span
      let found = false
      for (const v of [1, -1, 0, 1.9, -1.9]) {
        for (const s of sides) {
          const dx = Math.round(prefer * s * (v ? reach : reach * 0.78))
          const dy = Math.round(up * v * reach * 0.87)
          const left = Math.round(dx < 0 ? dx - labelW : dx)
          const width = Math.max(16, left + labelW) - Math.min(-16, left)
          const height = Math.max(16, dy + labelH / 2) - Math.min(-16, dy - labelH / 2)
          const l = Math.min(-16, left),
            t = Math.min(-16, dy - labelH / 2)
          const box = { left: x + l, right: x + l + width, top: y + t, bottom: y + t + height }
          if (!inside(box, w, h) || used.some((a) => overlaps(a, box))) continue
          // Keep primary station rings clear, especially London/Paris and Beijing/Shanghai.
          if (
            primary.some((a) => {
              const p = this.projected.get(a)
              return (
                p &&
                a !== c &&
                overlaps(pointRect(p.x, p.y, 6, 6), box) &&
                !used.some((b) => overlaps(pointRect(p.x, p.y, 2, 2), b)) &&
                !key
              )
            })
          )
            continue
          this.callout(c, x, y, left, dy, dx, fs, labelW, l, t, width, height, highlighted)
          visible.add(c)
          used.push(box)
          count++
          found = true
          break
        }
        if (found) break
      }
    }
    for (const [c, el] of this.elements)
      if (!visible.has(c)) {
        el.remove()
        this.elements.delete(c)
      }
  }
}
