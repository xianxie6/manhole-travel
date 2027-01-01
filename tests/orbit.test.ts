import { test } from 'node:test'
import assert from 'node:assert/strict'
import { express, onLine } from '../src/atlas/connections'
import { primary, routes, arc, wrap, onShell, lip, RAD } from '../src/atlas/geo'
import { cities, exits, atlasLinks, byName } from '../src/game/network'

test('Each of the 540 stops is wired, with no duplicate tubes or stale endpoints', () => {
  assert.equal(primary.length, 18)
  const distinct = new Set<string>()
  const key = (a: string, b: string) => [a, b].sort().join('|')
  for (const { a, b, path } of routes) {
    assert.notEqual(a, b)
    assert(path.length > 2)
    assert(!distinct.has(key(a.id, b.id)))
    distinct.add(key(a.id, b.id))
    const last = path[path.length - 1]
    assert(Math.abs(path[0].lat - a.lat) < 1e-6 && Math.abs(wrap(path[0].lng - a.lng)) < 1e-6)
    assert(Math.abs(last.lat - b.lat) < 1e-6 && Math.abs(wrap(last.lng - b.lng)) < 1e-6)
    for (const v of path) {
      assert(Number.isFinite(v.lng) && Number.isFinite(v.lat))
      assert(Math.abs(v.lat) <= 90.001)
    }
  }
  for (const city of cities)
    for (const near of exits(city)) assert(distinct.has(key(city.id, near.id)), city.id + ' to ' + near.id)
  // The first 584 connections include all legacy express and story links.
  const original = new Set(routes.filter((r) => r.trunk).map((r) => key(r.a.id, r.b.id)))
  for (const city of cities) for (const d of atlasLinks(city)) original.add(key(city.id, d.id))
  assert.equal(original.size, 584)
  for (const route of original) assert(distinct.has(route), route)
  assert.equal(distinct.size, 1008)
  assert.equal(routes.filter((a) => a.trunk).length, 32)
})

test('The Pacific crossing stays short at the antimeridian in both directions', () => {
  const a = byName['东京'],
    b = byName['温哥华']
  for (const path of [arc(a, b), arc(b, a)]) {
    assert(path.some((p) => Math.abs(p.lng) > 180))
    assert(path.some((p) => Math.abs(p.lng) < 180))
    for (let i = 1; i < path.length; i++) assert(Math.abs(path[i].lng - path[i - 1].lng) < 5)
  }
})

test('Projected stations stay on their own unbroken hemisphere throughout the opening', () => {
  for (const open of [0, 0.04, 0.5, 0.9, 1]) {
    for (const c of cities) {
      const [x, y, z] = onShell(c.lng, c.lat, open)
      assert(Math.abs(Math.hypot(x, y, z) - 1) < 1e-10)
      assert.equal(Math.sign(c.lat), Math.sign(y))
      assert(Math.abs(y) >= Math.sin(lip(c.lng * RAD, Math.sign(c.lat)) * open))
      assert(Math.abs(wrap(Math.atan2(x, z) / RAD - c.lng)) < 1e-6)
      if (!open) assert(Math.abs(Math.asin(y) / RAD - c.lat) < 1e-6)
    }
  }
  assert(Math.abs(lip(Math.PI, 1) - lip(-Math.PI, 1)) < 1e-10)
})

test('The 32 express lines can be selected, including where they wrap', () => {
  for (const r of express) {
    const sample = r.path.some(
      (p, i) => i > 0 && i < r.path.length - 1 && onLine(wrap(p.lng), p.lat, 0.02) === r
    )
    assert(sample, r.a.name + ' - ' + r.b.name)
  }
  for (const longitude of [-180, 180]) {
    const crossing = express.find((r) => r.a.name === '东京' && r.b.name === '温哥华')!
    const i = crossing.path.findIndex((p) => p.lng >= 180)
    assert(i > 0)
    const a = crossing.path[i - 1],
      b = crossing.path[i]
    assert.equal(onLine(longitude, a.lat + ((b.lat - a.lat) * (180 - a.lng)) / (b.lng - a.lng), 0.02), crossing)
  }
  assert.equal(onLine(330, 55, 1), undefined)
})
