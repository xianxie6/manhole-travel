import test from 'node:test'
import assert from 'node:assert/strict'
import { byName } from '../src/game/network'
import {
  mergeLetter,
  readLetter,
  ring,
  step,
  retell,
  blankLetter,
  nextBell,
  postmarked,
  inBag,
  bells
} from '../src/game/letter'
import { Walker, Layout, riverside, angleDiff } from '../src/game/street'
import { Journal, parseSave, award, SAVE_KEY } from '../src/game/save'
import { Travel } from '../src/game/travel'

function kiosk() {
  const local = new Map<string, string>()
  const storage = {
    getItem: (key: string) => local.get(key) ?? null,
    setItem: (key: string, value: string) => {
      local.set(key, value)
    }
  }
  const j = new Journal(storage)
  j.safe(byName.苏州, 'A')
  return { j, storage, local }
}

test('pre-mail saves, untrusted flags, locked streets and interrupted arrivals', () => {
  const { j, storage } = kiosk()
  const data = JSON.parse(JSON.stringify(j.data))
  delete data.letter
  assert.deepEqual(parseSave(JSON.stringify(data)).letter, blankLetter())
  for (const corrupt of [null, {}, { chapter: 'hacked' }, { chapter: 0 }, 'bad']) {
    data.letter = corrupt
    assert.deepEqual(parseSave(JSON.stringify(data)).letter, blankLetter())
  }
  assert(!step(j.data.letter, 'landed'))
  assert(step(j.data.letter, 'sealed'))
  j.commit()
  assert(inBag(new Journal(storage).data.letter))
  step(j.data.letter, 'landed')
  j.safe(byName.杭州, 'A')
  assert.equal(new Journal(storage).data.letter.chapter, 'landed')
  data.letter = { chapter: 'signed', bells: 65535 }
  assert.equal(parseSave(JSON.stringify(data)).letter.chapter, 'sealed')
  assert.equal(readLetter(data.letter, true, false).chapter, 'landed')
  assert.equal(readLetter({ chapter: 'reply', bells: -1 }, true, true).bells, 0)
})

test('one real delivery, safe reload at the letter, three distinct chimes, an optional replay', () => {
  const { j, storage, local } = kiosk()
  const m = j.data.letter
  assert(!ring(m, 0))
  step(m, 'sealed')
  j.safe(byName.杭州, 'A')
  const score = j.book(byName.杭州)
  award(score, 0, false)
  award(score, 1, true)
  step(m, 'landed')
  assert(inBag(m))
  step(m, 'reading')
  j.safe(byName.杭州, 'A', true)
  assert(!inBag(m))
  assert.equal(new Journal(storage).data.letter.chapter, 'reading')
  step(m, 'reply')
  assert(!step(m, 'echo'))
  assert(!ring(m, 6))
  assert(ring(m, 2))
  assert(!ring(m, 2))
  assert(!ring(m, 0.5))
  assert.equal(nextBell(m), 'breeze')
  j.commit()
  const other = new Journal(storage)
  ring(other.data.letter, 0)
  other.commit()
  assert.equal(nextBell(other.data.letter), 'ripple')
  assert(ring(m, 1))
  j.commit()
  assert.equal(m.chapter, 'echo')
  assert.equal(parseSave(local.get(SAVE_KEY)!).letter.bells, 7)
  assert(!retell(m))
  assert(step(m, 'signed'))
  j.commit()
  assert(retell(m))
  j.commit()
  other.commit()
  const second = new Journal(storage)
  assert.equal(second.data.letter.chapter, 'waiting')
  assert(postmarked(second.data.letter))
  assert.deepEqual(second.book(byName.杭州).best, [50, 60, 0])
  const stale = readLetter({ chapter: 'signed' }, true, true)
  mergeLetter(m, stale)
  assert.equal(m.trip, 1)
  assert.equal(m.bells, 0)
})

test('every bell order works, duplicates and rings before reading do not count', () => {
  for (const order of [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1]
  ]) {
    const m = readLetter({ chapter: 'reading' }, true, true)
    assert(!ring(m, 2))
    step(m, 'reply')
    for (const n of order) {
      assert(ring(m, n))
      assert(!ring(m, n))
    }
    assert.equal(m.chapter, 'echo')
    assert.equal(m.bells, 7)
  }
})

test('compass from both exits reaches the kitten, all bells and returns from the lake', () => {
  const layout = new Layout(byName.杭州)
  for (const well of ['A', 'B'] as const) {
    const w = new Walker(layout, well)
    w.letter.chapter = 'landed'
    for (const goal of ['white', ...bells, well] as const) {
      w.find = goal
      const pt = goal === 'A' || goal === 'B' ? layout.wells[goal] : riverside[goal]
      assert(layout.legal(pt.x, pt.z))
      for (let frame = 0; w.find && frame < 2400; frame++) {
        const d = angleDiff(w.goal.yaw, 0)
        w.tick(1 / 30, Math.sin(d), Math.cos(d), false)
      }
      assert(w.here(goal), goal + ' from ' + well)
      assert(layout.legal(w.pos.x, w.pos.z))
    }
  }
})

test('the lake passage supports either direction and turning back before delivery', () => {
  const t = Travel.link(byName.苏州, byName.杭州)
  assert(t.silkRoute)
  assert(Travel.link(byName.杭州, byName.苏州).silkRoute)
  assert(!Travel.link(byName.上海, byName.苏州).silkRoute)
  t.s = t.length / 3
  assert(t.reverse())
  assert.equal(t.destination, byName.苏州)
})

test('resuming any partial chime sequence restores a walkable, unobstructed route', () => {
  const layout = new Layout(byName.杭州)
  for (const run of [true, false])
    for (let mask = 0; mask < 7; mask++) {
      const w = new Walker(layout, 'A')
      w.letter = readLetter({ chapter: 'reply', bells: mask }, true, true)
      w.resumeLetter()
      assert(layout.legal(w.pos.x, w.pos.z))
      assert.equal(w.letter.bells, mask)
      let frames = 0
      while (w.letter.chapter === 'reply' && frames++ < 1600) {
        const before = { ...w.companion }
        w.tick(1 / 30, 0, 1, run)
        const cat = w.companion
        assert(Math.abs(before.z - cat.z) < 0.251)
        assert(Number.isFinite(cat.yaw))
        const i = w.site
        if (i >= 0 && bells[i] === nextBell(w.letter)) assert(ring(w.letter, i))
      }
      assert.equal(w.letter.chapter, 'echo', 'failed at mask ' + mask + ' running ' + run)
    }
})

test('a sprint from Hangzhou A can reach the cat before the regular walking animation ends', () => {
  const w = new Walker(new Layout(byName.杭州), 'A')
  w.letter.chapter = 'landed'
  w.pos = { x: -4.381, z: 26.74 }
  for (let i = 0; i < 69 && !w.canHandOver; i++) w.tick(1 / 30, 0, 1, true)
  assert(w.canHandOver)
  assert(w.time < 2)
  w.receiveHere()
  assert(w.layout.legal(w.pos.x, w.pos.z))
  assert(w.canHandOver)
})

test('every chime ends with the companion next to the last bell even if approached backwards', () => {
  const world = new Layout(byName.杭州)
  for (const [i, site] of world.sites.entries()) {
    const w = new Walker(world, 'A')
    w.letter = readLetter({ chapter: 'echo' }, true, true)
    w.shot = 'send'
    w.ringing = i
    w.pos = { x: -2.4, z: site.z - 1.86 }
    for (let frame = 0; frame < 111; frame++) {
      w.accompany(1 / 30)
      w.shotTime += 1 / 30
    }
    assert(Math.abs(w.companion.z - (site.z - 1.32)) < 0.07)
    assert(w.companion.x < -0.869)
  }
})

test('resuming between the two cities reconstructs the final bell, including a reverse-order visit', () => {
  const world = new Layout(byName.杭州)
  for (let last = 0; last < 3; last++) {
    const m = readLetter({ chapter: 'reply', bells: 7 ^ (1 << last) }, true, true)
    assert(ring(m, last))
    const data = readLetter(JSON.parse(JSON.stringify(m)), true, true)
    assert.equal(data.lastBell, last)
    const w = new Walker(world, 'A')
    w.letter = data
    w.resumeLetter()
    assert.equal(w.ringing, last)
    assert(w.layout.legal(w.pos.x, w.pos.z))
    w.shot = 'send'
    w.accompany(0)
    assert(Math.abs(w.companion.z - world.sites[last].z + 1.32) < 0.01)
    assert(step(w.letter, 'signed'))
    assert.equal(w.letter.lastBell, undefined)
    assert(retell(w.letter))
    assert.equal(w.letter.lastBell, undefined)
  }
  assert.equal(readLetter({ chapter: 'echo', lastBell: 111 }, true, true).lastBell, 2)
})
