import { cities, HEROES, exits, atlasLinks, byName, type City } from '../game/network'

export const RAD = Math.PI / 180
export const GAP = 0.265 // half the angular opening in the exploded view
export const CROWN = Math.cos(GAP)
export const SEAM = Math.sin(GAP)
export const DISTANCE = 4.7
export const primary = HEROES.map((s) => byName[s])
export const wrap = (v: number) => ((((v + 180) % 360) + 360) % 360) - 180
export const limit = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const smooth = (v: number) => {
  const p = limit(v, 0, 1)
  return p * p * (3 - 2 * p)
}
export function lip(lng: number, d: number) {
  return (
    GAP +
    0.032 * Math.sin(3 * lng + d) +
    0.024 * Math.cos(8 * lng - d * 2) +
    0.012 * Math.sin(18 * lng + 3.8 * d) +
    0.006 * Math.cos(34 * lng + d) +
    0.004 * Math.sin(52 * lng + 2.62 * d)
  )
}
export function latitude(phi: number, cut: number, lng = 0) {
  const d = phi >= 0 ? 1 : -1
  return phi + d * lip(lng, d) * cut * (1 - (Math.abs(phi) * 2) / Math.PI)
}
export function onShell(longitude: number, lat: number, cut: number, r = 1) {
  const p = latitude(lat * RAD, cut, longitude * RAD),
    q = longitude * RAD,
    c = Math.cos(p) * r
  return [c * Math.sin(q), Math.sin(p) * r, c * Math.cos(q)] as const
}
export function seed(n: number) {
  let v = n | 0
  return () => {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0
    return v / 4294967296
  }
}
// A great circle, sampled in the station's own unwrapped longitude frame.
// A line crossing the opened equator ends on each rim and continues under it.
export function arc(a: City, b: City) {
  const p = onShell(a.lng, a.lat, 0),
    q = onShell(b.lng, b.lat, 0)
  const omega = Math.acos(limit(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1))
  const steps = limit(Math.ceil(omega * 70), 3, 144)
  const route: { lat: number; lng: number; t: number }[] = []
  let lng = a.lng
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      l = Math.sin((1 - t) * omega),
      h = Math.sin(t * omega)
    const x = p[0] * l + q[0] * h,
      y = p[1] * l + q[1] * h,
      z = p[2] * l + q[2] * h
    lng += wrap(Math.atan2(x, z) / RAD - lng)
    const lat = Math.atan2(y, Math.hypot(x, z)) / RAD
    route.push({ lat, lng, t })
  }
  return route
}
export const routes = (() => {
  const pairs = new Map<string, { a: City; b: City; trunk: boolean; path: ReturnType<typeof arc> }>()
  function add(a: City, b: City, trunk: boolean) {
    const key = [a.i, b.i].sort((x, y) => x - y).join('/')
    if (a === b || pairs.has(key)) return
    pairs.set(key, { a, b, trunk, path: arc(a, b) })
  }
  // These trunk lines are express destinations available on the world map.
  const express = [
    '伦敦 巴黎 莫斯科 北京 上海 东京 温哥华 纽约 伦敦',
    '北京 迪拜 开罗 伦敦',
    '上海 新加坡 悉尼 洛杉矶 温哥华',
    '东京 悉尼',
    '孟买 新加坡',
    '上海 孟买 迪拜',
    '巴黎 里约热内卢 开普敦 开罗',
    '开普敦 孟买',
    '纽约 墨西哥城 洛杉矶',
    '纽约 里约热内卢 布宜诺斯艾利斯 墨西哥城',
    '悉尼 布宜诺斯艾利斯',
    '迪拜 莫斯科',
    '开普敦 悉尼',
    '开罗 孟买'
  ]
  for (const str of express) {
    const line = str.split(' ').map((n) => byName[n])
    line.slice(1).forEach((b, i) => add(line[i], b, true))
  }
  for (const a of cities) for (const b of [...atlasLinks(a), ...exits(a)]) add(a, b, false)
  return [...pairs.values()]
})()
