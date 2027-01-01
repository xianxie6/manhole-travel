import { test } from 'node:test'
import { Travel } from '../src/game/travel'
import { byName } from '../src/game/network'
import assert from 'node:assert/strict'
import type { Sound } from '../src/game/audio'
import { Repair, CRACK } from '../src/game/repair'
import { useTool, repairKey, guideTool, finishTool } from '../src/game/tools'

test('Approach centres the rider only at a booked stop, in both directions', () => {
  for (const reverse of [false, true])
    for (const steer of [-1, 1])
      for (const booked of [true, false]) {
        const t = Travel.local(byName.苏州, reverse ? 0 : 'A', reverse ? 'A' : 0)
        t.offset = 1.55
        if (reverse) {
          t.s = t.length
          t.reverse()
        }
        t.service = booked ? 'fix' : 'skip'
        for (let i = 0; i < 1000 && !t.reached; i++)
          t.tick(i % 2 ? 0.021 : 0.037, { boost: false, steer }, false)
        assert.ok(t.reached)
        if (booked) {
          assert.equal(Math.abs(t.offset), 0)
          assert.equal(t.lateral, 0)
        } else assert.ok(Math.abs(t.offset) > 1.55)
      }
})
function soundLog() {
  const sounds: Sound[] = []
  return {
    sounds,
    cue(name: Sound) {
      sounds.push(name)
    }
  }
}
test('The collar accepts a single strike, without a second miss on pointer move', () => {
  const m = new Repair(0)
  const s = soundLog()
  guideTool(m, 18, 64, true, s)
  for (let i = 0; i < 6; i++) guideTool(m, i, 64, false, s)
  assert.equal(m.misses, 1)
  assert.deepEqual(s.sounds, ['miss'])
  m.tick(0.5 / 0.38)
  assert.ok(m.central)
  guideTool(m, 250, 80, true, s)
  assert.equal(m.precise, true)
  finishTool(m, s)
  assert.deepEqual(s.sounds, ['miss', 'latch'])
})
test('The crack seals from either end, with one sound per newly sealed point', () => {
  for (const points of [CRACK, [...CRACK].reverse()]) {
    const m = new Repair(1),
      s = soundLog()
    points.forEach(([x, y], i) => {
      guideTool(m, x, y, i === 0, s)
      guideTool(m, x, y, false, s)
    })
    assert.ok(m.done && m.precise)
    assert.deepEqual(s.sounds, Array(CRACK.length).fill('solder'))
  }
})
test('Changing tools does not let the old buttons change the active station', () => {
  for (const m of [new Repair(0), new Repair(1), new Repair(2), new Repair(0, 4, true)]) {
    const s = soundLog()
    const state = JSON.stringify(m)
    if (m.kind !== 2) useTool(m, 'elbow:1', s)
    if (m.kind !== 1) useTool(m, 'patch', s)
    if (m.kind !== 0) useTool(m, 'lock', s)
    useTool(m, 'elbow:5', s)
    useTool(m, 'assist', s)
    assert.equal(JSON.stringify(m), state)
    assert.deepEqual(s.sounds, [])
  }
})
test('Keyboard repairs support the full sequence, reserving precision for the continuous stroke', () => {
  const m = new Repair(1),
    s = soundLog()
  const cmd = repairKey(m, 'Space')
  assert.ok(cmd)
  for (let i = 0; i < 9; i++) useTool(m, cmd, s)
  assert.equal(m.done, true)
  assert.equal(m.precise, false)
  assert.equal(m.covered.size, 9)
  const b = new Repair(2, 4)
  assert.equal(repairKey(b, 'KeyE'), undefined)
  for (const code of ['Digit1', 'Digit1', 'Digit2']) useTool(b, repairKey(b, code)!, s)
  assert.ok(b.precise && b.done)
  assert.equal(b.turns, b.minimum)
  const gate = new Repair(0, 0, true)
  for (let j = 0; j < 8; j++) useTool(gate, repairKey(gate, 'KeyE')!, s)
  assert.ok(gate.done && !gate.precise)
  assert.equal(gate.degrees, 360)
})
test('Partial repairs survive an interrupted stroke, then finish at ordinary credit', () => {
  const m = new Repair(1),
    s = soundLog()
  CRACK.slice(0, 3).forEach(([x, y], i) => guideTool(m, x, y, i === 0, s))
  m.release()
  guideTool(m, ...CRACK[5], false, s)
  assert.deepEqual([...m.covered], [0, 1, 2])
  CRACK.slice(3).forEach(([x, y], i) => guideTool(m, x, y, i === 0, s))
  assert.equal(m.done, true)
  assert.equal(m.precise, false)
})
test('One clockwise rotation across the top yields the precise gate repair', () => {
  const m = new Repair(0, 0, true),
    s = soundLog()
  for (let i = 0; i <= 72; i++) {
    const a = (i * Math.PI) / 36
    guideTool(m, 142 + 83 * Math.sin(a), 111 - 83 * Math.cos(a), i === 0, s)
  }
  assert.ok(m.precise && m.done)
  assert.equal(s.sounds.length, 12)
  finishTool(m, s)
  assert.deepEqual(s.sounds.slice(-2), ['latch', 'water'])
})

test('Leak gain follows actual seals, connections and the Paris ratchet, including help', () => {
  const seals = new Repair(1)
  for (const [i, [x, y]] of CRACK.entries()) {
    const before = seals.leakLevel
    seals.trace(x, y, i === 0)
    assert.ok(seals.leakLevel < before)
    assert.ok(seals.leakLevel >= 0)
  }
  const bends = new Repair(2, 4)
  bends.rotate(0)
  assert.equal(bends.leakLevel, 1)
  bends.rotate(0)
  assert.equal(bends.leakLevel, 0.5)
  bends.rotate(1)
  const wheel = new Repair(0, 4, true)
  for (let i = 0; i < 4; i++) wheel.lock()
  assert.equal(wheel.leakLevel, 0.5)
  wheel.tick(12)
  wheel.help()
  const collar = new Repair(0)
  collar.tick(12)
  collar.help()
  for (const task of [wheel, collar, bends, seals]) {
    assert.equal(task.done, true)
    assert.equal(task.leakLevel, 0)
  }
})

// The bent pipes turn clockwise. Their model-space outlets line up after
// three and one quarter turns, respectively. Check the meshes' convention
// independently of Repair.path, including a full rotation through zero.
test('Both elbows stop at their actual outlet angle for all nine starting orientations', () => {
  const seen = new Set<string>()
  for (let seed = 0; seed < 9; seed++) {
    const repair = new Repair(2, seed)
    const [a, b] = repair.rotations
    seen.add(a + ',' + b)
    assert.notEqual(a, 3)
    assert.notEqual(b, 1)
    const turnsA = (3 - a + 4) % 4
    const turnsB = (1 - b + 4) % 4
    assert.equal(repair.minimum, turnsA + turnsB)
    for (let j = 0; j < turnsA; j++) {
      assert.equal(repair.path, 0)
      repair.rotate(0)
    }
    assert.equal(repair.rotations[0] % 4, 3)
    for (let j = 0; j < turnsB; j++) {
      assert.equal(repair.path, 1)
      assert.equal(repair.done, false)
      repair.rotate(1)
    }
    assert.equal(repair.rotations[1] % 4, 1)
    assert.equal(repair.path, 2)
    assert.ok(repair.done && repair.precise)
    assert.equal(repair.leakLevel, 0)
  }
  assert.equal(seen.size, 9)
})
