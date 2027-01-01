import { estimate, type City } from '../game/network'
import { icon } from '../ui/controls'
import { limit, primary, routes, wrap } from './geo'

export type Pair = { a: City; b: City }
export const express = routes.filter((r) => r.trunk)

// In the equirectangular view one degree on each axis takes the same number
// of pixels. Unwrap the cursor in the frame of each sample, even at ±180°.
export function onLine(lng: number, lat: number, range: number): Pair | undefined {
  if (Math.abs(lng) > 180 || Math.abs(lat) > 90) return
  let closest: Pair | undefined
  let best = range * range
  for (const r of express) {
    const path = r.path
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i]
      if (lat < Math.min(p.lat, q.lat) - range || lat > Math.max(p.lat, q.lat) + range) continue
      const dx = q.lng - p.lng,
        dy = q.lat - p.lat
      const x = wrap(lng - p.lng),
        y = lat - p.lat
      const t = limit((x * dx + y * dy) / Math.max(1e-12, dx * dx + dy * dy), 0, 1)
      const d = (x - dx * t) ** 2 + (y - dy * t) ** 2
      if (d < best) {
        closest = r
        best = d
      }
    }
  }
  return closest
}
export function ticket({ a, b }: Pair) {
  const endpoint = (c: City) =>
    `<button class="or-end" data-act="choose:${c.id}"><small>${c.id}</small><b>${c.name}</b></button>`
  return `<div class="or-stops">
  ${endpoint(a)}<button class="or-reverse" data-act="lens:reverse" aria-label="交换起点终点" title="交换起点终点">
    <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 9H22l-5-5M24 17H4l5 5"/></svg>
  </button>${endpoint(b)}
  </div>
  <button class="or-run" data-act="express">${icon('play')}沿管道出发<small>约 ${estimate(a, b)} 秒</small></button>
  <button class="otool or-cancel" data-act="lens:clear" aria-label="取消选择" title="取消选择">${icon('close')}</button>`
}

// Give the shortest links and dense interchanges a full-sized keyboard and
// touch target. Filtering by hub makes that hub the departure automatically.
export function lineDirectory(root: HTMLElement, select: (line: Pair) => void) {
  if (root.querySelector('dialog[open]')) return
  const modal = document.createElement('dialog')
  modal.className = 'or-directory'
  modal.setAttribute('aria-labelledby', 'or-lines-title')
  modal.innerHTML = `<header>
  <h2 id="or-lines-title">全球干线</h2>
  <select aria-label="按出发站筛选"><option value="">全部主站</option>
    ${primary.map((c) => `<option value="${c.id}">${c.name}出发</option>`).join('')}
  </select>
  <button class="otool" aria-label="关闭干线列表">${icon('close')}</button>
 </header><div class="or-departures"></div>`
  const filter = modal.querySelector('select')!
  const list = modal.querySelector<HTMLElement>('.or-departures')!
  const trigger = root.querySelector<HTMLElement>('[data-act="lens:lines"]')
  const refresh = () => {
    list.replaceChildren()
    express.forEach((line, i) => {
      if (filter.value && ![line.a.id, line.b.id].includes(filter.value)) return
      const { a, b } = line.b.id === filter.value ? { a: line.b, b: line.a } : line
      const btn = document.createElement('button')
      btn.dataset.route = String(i)
      btn.setAttribute('aria-label', a.name + '到' + b.name)
      btn.innerHTML = `<small>${String(i + 1).padStart(2, '0')}</small><span>${a.name}</span>${icon('right')}<span>${b.name}</span><time>约 ${estimate(a, b)} 秒</time>`
      btn.onclick = () => {
        modal.close()
        select({ a, b })
        root.querySelector<HTMLElement>('.or-run')?.focus({ preventScroll: true })
      }
      list.append(btn)
    })
    list.scrollTop = 0
  }
  filter.onchange = refresh
  refresh()
  modal.querySelector('button')!.onclick = () => modal.close()
  modal.addEventListener('click', (e) => {
    if (e.target !== modal) return
    const box = modal.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      modal.close()
  })
  modal.addEventListener('close', () => {
    modal.remove()
    if (!root.classList.contains('line-chosen')) trigger?.focus({ preventScroll: true })
  })
  // Keep wheel and keyboard events local, including native Escape handling.
  modal.addEventListener('wheel', (e) => e.stopPropagation())
  modal.addEventListener('keydown', (e) => e.stopPropagation())
  root.append(modal)
  modal.showModal()
}
