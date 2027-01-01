import test from 'node:test'
import { readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { cities, byName, byId, search, exits, start, localName } from '../src/game/network'
import areas from '../src/data/areas.json'
import { Travel } from '../src/game/travel'
import { Journal, newBook, parseSave } from '../src/game/save'
import { Layout, Walker } from '../src/game/street'
import { routes, wrap } from '../src/atlas/geo'
import { atlas, departure } from '../src/atlas/menu'
import { choiceSet, results, plot } from '../src/ui/atlas'
import { branch, dock, header, ringMap } from '../src/ui/play'

const mexico = byId['S14-01']

test('Mexico City keeps its map, photo, main and side well IDs', () => {
  assert.equal(mexico, byName.墨西哥城)
  assert.equal(mexico.en, 'Mexico City')
  assert.deepEqual([mexico.lat, mexico.lng], [19.42847, -99.12766])
  assert.deepEqual(mexico.lids, { A: '金顶井', B: '彩巷井' })
  assert.equal(mexico.art, 'S14-01')
  assert.equal(search('México City', -1)[0], mexico)
  assert.equal(search('s1401', 0)[0], mexico)
  assert.deepEqual(exits(mexico), [byName.普埃布拉, byName.瓜纳华托])
})

test('540 exact Chinese names, English names and IDs rank first without cross-field matches', () => {
  const unique = new Set<string>()
  for (const [i, city] of cities.entries()) {
    const pad = (n: number) => String(n).padStart(2, '0')
    assert.equal(city.id, 'S' + pad(Math.floor(i / 30) + 1) + '-' + pad(1 + (i % 30)))
    assert.equal(city.region, Math.floor(i / 30))
    assert.equal(byId[city.id], byName[city.name])
    assert(Math.abs(city.lat) <= 90 && Math.abs(city.lng) <= 180)
    const pin = city.lat + ',' + city.lng
    assert(!unique.has(pin), city.id)
    unique.add(pin)
    for (const q of [city.name, city.en, city.id.toLowerCase()]) {
      const matches = search(q, -1)
      assert.equal(matches[0], city, city.id + ' ' + q)
      assert.equal(new Set(matches).size, matches.length)
    }
  }
  assert(!search('Fes', -1).includes(byName.累西腓))
  assert(search('柏林', -1).includes(byName.都柏林))
})

test('directory, selector, plot, saved location and both street wells carry the same station', (t) => {
  const tripArtwork = Object.fromEntries(
    readdirSync('public/art').map((file) => [file.replace(/\.webp$/, ''), file])
  )
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { tripArtwork } })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'window')
  })
  const j = new Journal()
  const catalogue = results(j, -1, '')
  const book = newBook()
  for (const c of cities) {
    const choices = choiceSet(c)
    assert(choices.includes(c))
    assert.equal(new Set(choices).size, 3)
    assert(catalogue.includes('data-act="choose:' + c.id + '"><i></i><span><strong>' + c.name + '</strong>'))
    const pick = departure(choices, c, j)
    assert(pick.includes(c.id + '　/　'))
    assert(pick.includes('>' + c.name + '</h1>'))
    assert(pick.includes('data-act="pick:' + c.id + '" class="choice selected'))
    const from = c === start ? mexico : start
    const target = plot(c, from, j, true)
    assert(target.includes('data-act="plot:' + c.id + '"'))
    assert(target.includes('url(' + (c.art || c.shaft) + '.webp)'))
    const layout = new Layout(c)
    for (const well of ['A', 'B'] as const) {
      const visit = new Journal()
      visit.safe(c, well)
      const restored = parseSave(JSON.stringify(visit.data))
      assert.deepEqual(restored.last, { city: c.id, well, ground: false })
      assert(atlas(visit).includes(c.name + ' · ' + localName(c, well)))
      assert(header(c, book, 'dock').includes('>' + c.name + '</span>'))
      const body = dock(c, well, book, false)
      assert(body.includes(localName(c, well)))
      if (well === 'A') for (const other of exits(c)) assert(body.includes('data-act="ride:' + other.id + '"'))
      assert(ringMap(c, well, visit, 'dock').includes(c.id))
      const w = new Walker(layout, well)
      assert.equal(w.layout.city, c)
      assert.equal(w.well, well)
      const leg = Travel.local(c, well, well === 'A' ? 'B' : 'A')
      assert.equal(leg.origin, c)
      assert.equal(leg.destination, c)
      assert(leg.reverse())
      assert.equal(leg.target, well)
    }
  }
})

test('map paths, fork signage and all 291060 possible directed trips preserve both endpoints', () => {
  for (const r of routes) {
    for (const [p, c] of [
      [r.path[0], r.a],
      [r.path.at(-1)!, r.b]
    ] as const) {
      assert(Math.abs(wrap(p.lng - c.lng)) < 1e-6)
      assert(Math.abs(p.lat - c.lat) < 1e-6)
    }
  }
  let checked = 0
  for (const c of cities) {
    const junction = Travel.junction(c)
    for (const dest of junction.branches) assert(branch(junction).includes('data-act="ride:' + dest.id + '"'))
    for (const d of cities) {
      if (c === d) continue
      const t = Travel.link(c, d)
      assert.equal(t.origin, c)
      assert.equal(t.destination, d)
      assert.equal(exits(c, d)[0], d)
      assert(t.reverse())
      assert.equal(t.origin, d)
      assert.equal(t.destination, c)
      checked++
    }
  }
  assert.equal(checked, 540 * 539)
})

test('a future marker cannot redirect a signed exit already in view', () => {
  const j = new Journal()
  j.safe(mexico, 'A')
  const fork = Travel.junction(mexico)
  j.data.waypoint = byName.巴黎.id
  const next = Travel.junction(mexico, byId[j.data.waypoint])
  assert.equal(fork.branches[0], byName.普埃布拉)
  assert.equal(next.branches[0], byName.巴黎)
  assert(branch(fork).includes('普埃布拉'))
  assert(branch(next).includes('巴黎'))
  j.safe(byName.巴黎, 'A')
  assert.equal(j.data.waypoint, undefined)
})
test('every station owns its country, main-well signs and both real directions', () => {
  const indexed = Object.values(areas).flatMap((a) => a.ids)
  assert.deepEqual(indexed.sort(), cities.map((c) => c.id).sort())
  assert.equal(Object.keys(areas).length, 159)
  const special = [byName.苏州, byName.杭州]
  for (const c of cities) {
    const group = areas[c.area as keyof typeof areas]
    assert(group.ids.includes(c.id), c.id)
    assert.equal(c.country, group.name, c.id)
    const pair = exits(c)
    assert.equal(new Set([c, ...pair]).size, 3, c.name)
    assert.equal(pair.filter((d) => d.area === c.area).length, Math.min(2, group.ids.length - 1), c.name)
    if (c.area !== 'CN') assert(!pair.some((d) => special.includes(d)), c.name)
    assert.deepEqual(Travel.junction(c).branches, pair)
    const body = dock(c, 'A', newBook(), false, undefined, false, true)
    assert(body.includes('<b>' + c.country + '</b>'), c.name)
    for (const d of pair) {
      assert(body.includes('data-act="sign:' + d.id + '"'), c.name)
      assert(body.includes('data-act="ride:' + d.id + '"'), c.name)
      if (c.area !== d.area) assert(body.includes('跨境 · ' + d.country), c.name)
    }
    assert(!dock(c, 'B', newBook(), false, undefined, false, true).includes('data-act="sign:'), c.name)
  }
  assert.deepEqual(
    exits(byName.洛杉矶).map((c) => c.name),
    ['圣迭戈', '长滩']
  )
  assert.deepEqual(
    exits(byName.巴马科).map((c) => c.name),
    ['瓦加杜古', '科纳克里']
  )
  assert.deepEqual(exits(start), special)
})

test('a pinned destination follows a ride, never an unrelated globe entry, including old saves', () => {
  const origin = byName.上海,
    next = byName.苏州
  let value = JSON.stringify({
    version: 1,
    last: { city: origin.id, well: 'A' },
    cities: { [origin.id]: { ...newBook(), best: [60, 60, 0] } },
    waypoint: next.id
  })
  const storage = {
    getItem: () => value,
    setItem: (_key: string, raw: string) => {
      value = raw
    }
  }
  let journal = new Journal(storage)
  assert.equal(journal.waypointAt(origin), next)
  journal.safe(mexico, 'A')
  journal = new Journal(storage)
  assert.equal(journal.waypointAt(mexico), undefined)
  assert.equal(journal.waypointAt(origin), next)
  assert.deepEqual(journal.book(origin).best, [60, 60, 0])
  journal.pin(mexico, byName.巴黎)
  journal.safe(byName.普埃布拉, 'A', false, mexico)
  journal = new Journal(storage)
  assert.equal(journal.waypointAt(byName.普埃布拉), byName.巴黎)
  assert.equal(journal.waypointAt(mexico), undefined)
  journal.safe(byName.巴黎, 'A', false, byName.普埃布拉)
  assert.equal(journal.data.waypoint, undefined)
  assert.equal(journal.data.waypointFrom, undefined)
})
