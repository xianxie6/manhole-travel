import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  TRIO,
  HEROES,
  byName,
  byId,
  cities,
  regions,
  neighbors,
  distance,
  exits,
  search,
  type Node,
  type Fault
} from '../src/game/network'
import { Travel, STOPS, LOOP, closestFault, closestWell, gap } from '../src/game/travel'
import { newBook, award, unlocked, total, parseSave, Journal, SAVE_KEY } from '../src/game/save'
import { Repair, CRACK } from '../src/game/repair'
import { Layout, Walker, bridgeY } from '../src/game/street'
import { existsSync } from 'node:fs'

test('540 labelled stations · 18 regions · bidirectional ring · all art is local', () => {
  assert.equal(cities.length, 540)
  assert.equal(Object.keys(byName).length, 540)
  assert.equal(Object.keys(byId).length, 540)
  assert.equal(regions.length, 18)
  for (const c of cities) {
    assert.equal(neighbors(neighbors(c)[0])[1], c)
    assert.equal(neighbors(neighbors(c)[1])[0], c)
    assert.equal(new Set(exits(c)).size, 2)
    assert(!exits(c).includes(c))
    assert.equal(byId[c.id], c)
    for (const file of [c.shaft, c.art].filter(Boolean))
      assert(existsSync('public/art/' + file + '.webp'), file)
  }
  assert.equal(new Set(HEROES).size, 18)
  assert.equal(search('Suzhou', -1)[0].name, '苏州')
  assert.equal(search('s08-16', 1)[0].name, '巴黎')
  assert.equal(search('', 15).length, 30)
  assert.equal(search('notacity', -1).length, 0)
})
function ride(t: Travel, boost: boolean, slow = false, steer = 0) {
  let cues = 0
  for (let i = 0; i < 5000 && !t.reached; i++) {
    const dt = [1 / 60, 0.034, 0.008, 0.068, 0.016, 0.02][i % 6]
    const events = t.tick(dt, { boost, steer }, slow)
    cues += events.filter((e) => e === 'arrive' || e === 'select').length
    assert(t.speed <= 24.01)
    assert(Math.abs(t.offset) <= 2.48)
  }
  assert(t.reached)
  assert.equal(t.left, 0)
  assert.equal(cues, 1)
  assert.deepEqual(t.tick(0.03, { boost, steer }, slow), [])
}
for (const a of TRIO)
  for (const b of TRIO) {
    if (a === b) continue
    test(a + ' → ' + b + ' cruise, dash and slow stop exactly once', () => {
      const from = byName[a],
        to = byName[b]
      assert(exits(from).includes(to))
      assert.equal(distance(from, to), distance(to, from))
      const t = Travel.link(from, to),
        fast = Travel.link(from, to),
        safe = Travel.link(from, to)
      ride(t, false)
      ride(fast, true)
      ride(safe, false, true, -1)
      assert.equal(t.destination, to)
      assert(t.elapsed > 19 && t.elapsed < 31)
      assert(t.elapsed > fast.elapsed)
      assert(safe.elapsed > t.elapsed)
    })
  }
test('every station is a playable starting point, all 540 can reach both neighbours', () => {
  for (const c of cities)
    for (const to of neighbors(c)) {
      const t = Travel.link(c, to)
      ride(t, true)
      assert.equal(t.destination, to)
    }
})
test('reversal follows the same route, brake holds, junction waits for direction', () => {
  const sh = byName['上海'],
    su = byName['苏州']
  const t = Travel.link(sh, su)
  for (let i = 0; i < 130; i++) t.tick(0.03, { steer: 0, boost: true }, false)
  assert(t.s > 72 && t.s < 97)
  t.braked = true
  for (let i = 0; i < 30; i++) t.tick(0.03, { steer: 0, boost: false }, false)
  assert.equal(t.speed, 0)
  const pos = t.s
  t.tick(0.5, { steer: 0, boost: true }, false)
  assert.equal(pos, t.s)
  assert(t.reverse())
  assert(!t.reverse())
  ride(t, true)
  assert.equal(t.destination, sh)
  assert.equal(t.s, 0)
  for (const steer of [-1, 0, 1]) {
    const j = Travel.junction(sh)
    ride(j, false, false, steer)
    assert.equal(j.selection, steer)
  }
})
test('local loop is traversable in both directions, with a continuation after every stop', () => {
  for (let i = 0; i < 5; i++) {
    assert(gap(STOPS[i], STOPS[(i + 1) % 5]) > 0)
    for (const n of STOPS) {
      if (n === STOPS[i]) continue
      const t = Travel.local(byName['苏州'], STOPS[i], n)
      assert(t.length <= LOOP / 2)
      ride(t, true)
      assert(t.speed <= 8)
      assert.equal(t.target, n)
    }
  }
  assert.equal(closestFault('A', newBook()), 0)
  assert.equal(closestWell(1), 'B')
})
test('only the best result counts, any two repairs open both exits, city progress stays separate', () => {
  const a = newBook(),
    b = newBook()
  assert.equal(award(a, 0, false).delta, 50)
  assert.equal(award(a, 0, false).delta, 0)
  assert.equal(award(a, 0, true).delta, 10)
  assert.equal(award(a, 0, false).delta, 0)
  assert.equal(total(a), 60)
  assert(!unlocked(a))
  assert(award(a, 2, false).opened)
  assert(unlocked(a))
  assert.equal(total(a), 110)
  assert.equal(total(b), 0)
  for (let f = 0; f < 3; f++) {
    const book = newBook()
    award(book, f as Fault, false)
    award(book, ((f + 1) % 3) as Fault, false)
    assert.equal(total(book), 100)
    assert(unlocked(book))
    for (let i = 0; i < 3; i++) award(book, i as Fault, true)
    assert.equal(total(book), 180)
  }
})
test('storage errors, interrupted job, resume, and invalid save', () => {
  const mem = new Map<string, string>()
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v)
    }
  }
  const j = new Journal(storage)
  const c = byName['杭州']
  j.safe(c, 'B')
  award(j.book(c), 2, true)
  j.commit()
  assert.equal(new Journal(storage).book(c).best[2], 60)
  assert.deepEqual(parseSave(mem.get(SAVE_KEY)!).last, { city: c.id, well: 'B', ground: false })
  assert.equal(parseSave('broken').version, 1)
  assert.deepEqual(
    parseSave('{"version":1,"cities":{"S02-01":{"best":[60,-1,99]}}}').cities['S02-01'].best,
    [60, 0, 0]
  )
  const locked = new Journal({
    getItem() {
      throw Error()
    },
    setItem() {
      throw Error()
    }
  })
  assert(locked.volatile)
  locked.safe(c, 'A')
  assert.equal(locked.stats().visits, 1)
})
test('the sleeve slows after a miss, help never earns 60', () => {
  const m = new Repair(0)
  m.lock()
  m.lock()
  assert(m.helpAvailable)
  m.help()
  assert(m.done && !m.precise)
  const p = new Repair(0)
  p.tick(0.5 / 0.64)
  p.lock()
  assert(p.done && p.precise)
})
test('touch strokes are interpolated; accurate drag, stray strokes and partial retry', () => {
  const m = new Repair(1)
  CRACK.forEach(([x, y], i) => m.trace(x, y, i === 0))
  assert(m.done && m.precise)
  const n = new Repair(1)
  n.trace(...CRACK[0], true)
  n.release()
  CRACK.forEach(([x, y], i) => n.trace(x, y, i === 0))
  assert(n.done && !n.precise)
  const o = new Repair(1)
  o.tick(12.1)
  o.help()
  assert(o.done && !o.precise)
})
test('every elbow layout has a shortest solution; assisted path never earns a perfect', () => {
  for (let i = 0; i < 540; i++) {
    const m = new Repair(2, i)
    assert(!m.firstOpen && !m.secondOpen)
    for (let j = 0; j < 3 && !m.firstOpen; j++) m.rotate(0)
    assert.equal(m.path, 1)
    for (let j = 0; j < 3 && !m.secondOpen; j++) m.rotate(1)
    assert(m.done && m.precise)
    assert.equal(m.turns, m.minimum)
    const n = new Repair(2, i)
    n.tick(12.2)
    n.help()
    n.help()
    assert(n.done && !n.precise)
  }
})
test('every city has two safe lids, a barrier at the edge, and reachable interaction spots', () => {
  for (const c of cities) {
    const l = new Layout(c)
    for (const w of ['A', 'B'] as const) {
      const p = l.wells[w]
      assert(l.legal(p.x, p.z), c.name + w)
      const player = new Walker(l, w)
      assert.equal(player.nearLid, w)
      assert(!l.legal(p.x, -60))
    }
    for (const p of l.sites) assert(l.legal(p.x, p.z))
  }
  assert.equal(bridgeY(-3), 0)
  assert(bridgeY(7) > 2)
})

import { distance2, focusYaw, type V2 } from '../src/game/street'

for (const name of TRIO) {
  test(name + ' · reach both lids along two streets, and follow turn-by-turn directions', () => {
    const l = new Layout(byName[name])
    const { A, B } = l.wells
    const pass = l.canal
      ? [
          { x: 7, z: 10 },
          { x: 7, z: -21 }
        ]
      : [
          { x: -4, z: -20 },
          { x: -20, z: 18 }
        ]
    for (const p of pass) {
      const w = new Walker(l, 'A')
      assert(l.legal(p.x, p.z))
      const to = l.route(A, p),
        back = l.route(p, B)
      assert(to.length > 0 && back.length > 0, JSON.stringify([to, back]))
      for (const target of [...to, ...back]) {
        assert(l.clear(w.pos, target))
        for (let step = 0; step < 2200 && distance2(w.pos, target) > 0.006; step++) {
          w.yaw = focusYaw(w.pos, target)
          w.tick(Math.min(1 / 50, distance2(w.pos, target) / 7.55), 0, 1, true)
          assert(l.legal(w.pos.x, w.pos.z))
        }
        assert(distance2(w.pos, target) < 0.007)
      }
      assert.equal(w.nearLid, 'B')
    }
    for (const well of ['A', 'B'] as const) {
      const w = new Walker(l, well)
      w.find = well === 'A' ? 'B' : 'A'
      const dest = w.find
      for (let i = 0; i < 1750 && w.find; i++) {
        const { yaw, target, route } = w.goal
        assert(route.length > 0)
        w.yaw += yaw
        w.tick(Math.min(1 / 60, Math.max(0.001, distance2(w.pos, target) / 7.55)), 0, 1, true)
      }
      assert(!w.find, JSON.stringify(w.pos))
      assert.equal(w.nearLid, dest)
    }
  })
}

test('unmarked faults pass at cruising speed, booked and guided repairs stop, reversing cancels booking', () => {
  const town = byName.苏州
  for (const choice of ['ask', 'skip', 'fix'] as const) {
    const l = Travel.local(town, 'A', 0)
    for (let i = 0; i < 26; i++) l.tick(0.047, { boost: false, steer: 0 }, false)
    assert(l.offer)
    l.service = choice
    ride(l, false)
    assert.equal(l.passThrough, choice !== 'fix')
    assert.equal(l.speed, choice === 'fix' ? 0 : 8)
    assert.equal(l.nextNode, 'B')
  }
  const directed = Travel.local(town, 'B', 1, true)
  ride(directed, false)
  assert(!directed.passThrough && !directed.speed)
  const reverse = Travel.local(town, 1, 2)
  reverse.service = 'fix'
  reverse.reverse()
  assert.equal(reverse.service, 'ask')
  assert.equal(reverse.nextNode, 'B')
})

test('Paris ratchet can cross ±π; one clockwise turn, taps or help', () => {
  const m = new Repair(0, 42, true)
  for (let i = 0; i <= 64; i++)
    m.turnWheel(142 + 80 * Math.sin((i * Math.PI) / 32), 111 - 80 * Math.cos((i * Math.PI) / 32), i === 0)
  assert(m.done && m.precise)
  const a = new Repair(0, 1, true)
  for (let i = 0; i < 8; i++) a.lock()
  assert(a.done && !a.precise)
  const b = new Repair(0, 1, true)
  b.tick(14)
  b.help()
  assert(b.done && !b.precise)
})
test('Sydney records can only be made near a carving, restoration filters malformed key data', () => {
  const run = Travel.link(byName.悉尼, byName.墨尔本)
  assert.equal(run.carving, -1)
  run.s = 66
  assert.equal(run.carving, 0)
  run.reverse()
  run.s = 201
  assert.equal(run.carving, 1)
  assert.deepEqual(parseSave('{"version":1,"marks":[0,0,1,2,5,-1]}').marks, [0, 1, 2])
})

test('offline import merges high scores, stamps and visited wells while keeping the current checkpoint', () => {
  const mem = new Map<string, string>()
  const obj = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v)
    }
  }
  const a = new Journal(obj),
    b = new Journal(obj)
  const city = byName.上海
  a.safe(city, 'A')
  award(a.book(city), 0, true)
  a.commit()
  b.safe(city, 'B')
  award(b.book(city), 1, false)
  b.commit()
  a.commit()
  assert.equal(total(a.book(city)), 110)
  const other = new Journal()
  other.safe(city, 'B')
  award(other.book(city), 0, false)
  award(other.book(city), 1, true)
  other.data.marks.push(1)
  other.safe(byName.苏州, 'B')
  assert(a.importFile(JSON.stringify(other.data)))
  assert.equal(a.stats().score, 120)
  assert.equal(a.stats().visits, 2)
  assert.equal(a.data.last?.well, 'A')
  assert.deepEqual(a.data.marks, [1])
  assert(!a.importFile('[]'))
  assert(!a.importFile('no'))
  assert.equal(a.stats().score, 120)
})

test('Jiangnan highlights count only the original three cities and cap at 540', () => {
  const j = new Journal()
  for (const name of [...TRIO, '巴黎']) {
    const city = byName[name]
    j.safe(city, 'A')
    for (const i of [0, 1, 2] as const) award(j.book(city), i, true)
  }
  assert.deepEqual(j.trio(), { open: 3, score: 540 })
  assert.equal(j.stats().score, 720)
})
