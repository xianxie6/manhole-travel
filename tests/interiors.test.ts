import { test } from 'node:test'
import assert from 'node:assert/strict'
import { byName, cities, exits } from '../src/game/network'
import { Travel, CARVINGS, STOPS, adjacent } from '../src/game/travel'
import { tours } from '../src/game/tours'
import { acoustics } from '../src/game/acoustics'
import { artDirection, region, regions } from '../src/world/film/regions'
import { Line, entry, exit, depth } from '../src/world/line'
import { existsSync, readFileSync } from 'node:fs'

const trip = (a: string, b: string) => Travel.link(byName[a], byName[b])

test('Each station maps to an interior, both exits and both directions of its local ring', () => {
  const families = new Set<string>()
  const chambers = new Map<string, number>()
  let links = 0
  for (const city of cities) {
    const style = region(city)
    assert(style)
    families.add(style.family)
    const fork = Travel.junction(city)
    assert.equal(artDirection(fork).chamber, 'standard')
    for (const stop of STOPS)
      for (const dir of [1, -1]) {
        const t = Travel.local(city, stop, adjacent(stop, dir))
        const art = artDirection(t)
        assert.equal(art.chamber, 'standard')
        assert.equal(art.a, style)
        assert.equal(art.b, style)
        assert.equal(t.markers.length, 0)
      }
    for (const dest of exits(city)) {
      const t = Travel.link(city, dest)
      assert(t.length > 310)
      const art = artDirection(t)
      assert.equal(art.reach(0), style)
      assert.equal(art.reach(t.length), region(dest))
      assert.equal(art.route, artDirection(Travel.link(city, dest)).route)
      chambers.set(art.chamber, (chambers.get(art.chamber) ?? 0) + 1)
      links++
    }
  }
  assert.equal(cities.length, 540)
  assert.equal(links, 1080)
  assert.deepEqual([...families].sort(), Object.keys(regions).sort())
  assert.deepEqual([...chambers.keys()].sort(), [
    'arcade',
    'gallery',
    'glacier',
    'grove',
    'hall',
    'lock',
    'oculus',
    'organ',
    'pump',
    'quarry',
    'shipyard',
    'standard',
    'vortex'
  ])
})

test('Tour selectors lead to distinct live chambers and their covers exist at release resolution', () => {
  assert.equal(tours.length, 18)
  assert.equal(new Set(tours.map((t) => t.key)).size, tours.length)
  const counts = new Map<string, string>()
  for (const tour of tours) {
    assert(tour.from)
    const path = 'public/art/tour-' + tour.key + '.webp'
    assert(existsSync(path))
    const data = readFileSync(path)
    assert.equal(data.toString('ascii', 8, 12), 'WEBP')
    assert(data.length > 14000)
    if (tour.key === 'split') {
      assert.deepEqual(
        Travel.junction(tour.from, undefined, tour.branches).branches.map((c) => c.name),
        ['利马', '蒙得维的亚']
      )
      continue
    }
    assert(tour.to)
    const t = Travel.link(tour.from, tour.to)
    const line = new Line(t)
    if (line.type !== 'standard') counts.set(tour.key, line.type)
  }
  assert.deepEqual(Object.fromEntries(counts), {
    arcade: 'arcade',
    scout: 'gallery',
    frost: 'glacier',
    fronds: 'grove',
    reservoir: 'hall',
    lock: 'lock',
    pump: 'pump',
    shipyard: 'shipyard',
    organ: 'organ',
    oculus: 'oculus',
    quarry: 'quarry',
    vortex: 'vortex'
  })
})

test('The full set of default lines has finite tangents and continuous water level at each opening', () => {
  let total = 0
  for (const c of cities)
    for (const d of exits(c)) {
      const t = Travel.link(c, d)
      const line = new Line(t)
      const points = [0, t.length, ...t.markers.map((m) => m.s)]
      if (line.type !== 'standard') {
        assert(line.opens > 0 && line.closes < t.length)
        assert.equal(line.opens % 2, 0)
        assert.equal(line.closes % 2, 0)
        assert(!line.inside(line.opens))
        assert(!line.inside(line.closes))
        assert.equal(line.daylight(line.opens), 0)
        assert.equal(line.daylight(line.closes), 0)
        assert.equal(line.daylight(line.opens + 16), 1)
        for (const s of [line.opens, line.closes]) {
          assert(Math.abs(line.at(s).x) < 0.004)
          assert(line.dir(s).z < -0.997)
          points.push(s - 0.04, s, s + 0.04)
        }
      }
      for (const s of points) {
        const basis = line.basis(s)
        assert(Number.isFinite(basis.p.lengthSq()))
        assert(Math.abs(basis.right.dot(basis.forward)) < 1e-7)
        assert(Math.abs(basis.right.lengthSq() - 1) < 1e-6)
        assert(Math.abs(basis.xy(2.48, 0).distanceTo(basis.p) - 2.48) < 0.0001)
        assert(Math.abs(line.at(s - 0.03).distanceTo(line.at(s + 0.03)) - 0.06) < 0.004)
        if (line.type !== 'vortex') assert.equal(basis.p.y, 0)
      }
      total++
    }
  assert.equal(total, 1080)
})

test('Descending helix has an unbroken grade and changes direction without teleporting', () => {
  const t = trip('伦敦', '巴黎')
  const line = new Line(t)
  assert.equal(line.type, 'vortex')
  const a = line.at(entry),
    b = line.at(exit)
  assert(Math.abs(a.y - b.y - depth) < 0.05)
  for (let s = entry + 1; s < exit - 1; s += 0.5) {
    assert(line.dir(s).y < 0)
    assert(line.dir(s - 0.5).dot(line.dir(s + 0.5)) > 0.97)
  }
  t.s = 147
  const sound = acoustics(t, line)
  const pos = line.at(t.s)
  assert(t.reverse())
  assert.deepEqual(line.at(t.s), pos)
  const back = acoustics(t, line)
  assert.equal(back.pan, -sound.pan)
  assert.equal(back.wash, sound.wash)
})

test('The water-town runs, personal itineraries and city-specific objectives keep precedence', () => {
  for (const [a, b] of [
    ['上海', '苏州'],
    ['苏州', '杭州'],
    ['杭州', '苏州'],
    ['苏州', '上海']
  ]) {
    const l = new Line(trip(a, b))
    assert(l.art.legacy)
    assert.equal(l.glass(120), a === '杭州' || b === '杭州')
  }
  for (const name of ['悉尼', '马拉喀什', '蒙特利尔'])
    for (const other of ['伦敦', '雄安', '春日部', '上海', '曼谷', '温哥华']) {
      for (const t of [trip(name, other), trip(other, name)]) {
        const l = new Line(t)
        assert.equal(l.type, 'standard')
        if (t.stone) {
          for (const [index, s] of CARVINGS.entries()) {
            t.s = s - 3
            assert.equal(t.carving, index)
            assert(!l.inside(s))
          }
        }
      }
    }
})

test('Spatial mix fades at the room ends, follows each water wheel, and stays bounded at speed', () => {
  for (const tour of tours) {
    if (!tour.to) continue
    const t = Travel.link(tour.from, tour.to)
    const l = new Line(t)
    t.speed = 24
    for (let s = 0; s < t.length; s += 0.48) {
      t.s = s
      t.offset = 2.48 * Math.sin(0.19 * s)
      const mix = acoustics(t, l)
      assert(Object.values(mix).every(Number.isFinite))
      assert(Math.abs(mix.pan) < 1)
      assert(mix.echo <= 1 && mix.echo >= 0)
      if (!l.inside(s)) {
        assert.equal(mix.echo, 0)
        assert.equal(mix.wash, 0)
      }
    }
    if (l.type === 'lock') {
      t.offset = 0
      t.s = l.opens + 9.128
      const a = acoustics(t, l)
      assert(a.pan > 0)
      t.s += 24
      assert(acoustics(t, l).pan < 0)
    }
  }
})

// Check the audio and light triggers independently of frame rate, direction,
// a stop on a valve and early exits past either jamb.
test('The organ triggers eleven distinct attacks per pass, with the score reversed on return', () => {
  const t = trip('维也纳', '萨尔茨堡'),
    l = new Line(t)
  assert.equal(l.type, 'organ')
  const sweeps = (sign: number, step: number) => {
    const onset: number[] = []
    let last = -1
    t.heading = sign
    for (let pos = 0; pos < l.closes - l.opens + 10; pos += step) {
      t.s = sign === 1 ? l.opens - 5 + pos : l.closes + 5 - pos
      const mix = acoustics(t, l)
      if (mix.pipe >= 0 && mix.pipe !== last) onset.push(mix.pipe)
      if (mix.pipe >= 0) assert(mix.gallery > 0)
      last = mix.pipe
    }
    return onset
  }
  for (const step of [0.066, 0.317, 0.73, 1.14]) {
    const ids = Array.from({ length: 11 }, (_, i) => i)
    assert.deepEqual(sweeps(1, step), ids)
    assert.deepEqual(sweeps(-1, step), ids.reverse())
  }
  assert.equal(new Line(trip('萨尔茨堡', '维也纳')).type, 'organ')
})

test('A known coastal, city, alpine, canal or lake route cannot borrow its old shared central chamber', () => {
  const examples = [
    ['杭州', '上海', 'oculus'],
    ['日内瓦', '洛桑', 'oculus'],
    ['武汉', '长沙', 'oculus'],
    ['青岛', '烟台', 'shipyard'],
    ['汉堡', '柏林', 'shipyard'],
    ['上海', '杭州', 'pump'],
    ['北京', '天津', 'lock'],
    ['哈尔滨', '长春', 'glacier'],
    ['曼谷', '清迈', 'grove'],
    ['巴黎', '里昂', 'arcade'],
    ['开罗', '吉萨', 'quarry']
  ]
  for (const [a, b, expected] of examples) assert.equal(new Line(trip(a, b)).type, expected)
  const sizes = new Map<string, number>()
  for (const c of cities) {
    const f = region(c).family
    sizes.set(f, (sizes.get(f) ?? 0) + 1)
  }
  assert.equal(sizes.size, 8)
  assert.equal(
    [...sizes.values()].reduce((s, n) => s + n, 0),
    540
  )
})
