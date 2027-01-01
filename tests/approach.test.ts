import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { byName, cities } from '../src/game/network'
import { bridges, bridgeHalf, Layout } from '../src/game/street'
import { bridgeClearance, bridgeRange } from '../src/world/architecture/framing'
import { parapets } from '../src/world/architecture/banks'
import { beats, dive, flightPhase } from '../src/atlas/flight/timing'
import { riversideTrack } from '../src/atlas/flight/track'
import { business, buildingType, plaster, sign } from '../src/world/architecture/style'

test('descent cues use one clock, with space for the lid before the drop', () => {
  for (const sequence of [beats, Object.values(dive)]) {
    assert(sequence.every((time, i) => i === 0 || time > sequence[i - 1]))
  }
  assert.deepEqual(beats.map(flightPhase), ['flyover', 'river', 'river', 'river', 'cover', 'shaft'])
  assert.equal(flightPhase(dive.cloud - 0.001), 'flyover')
  assert.equal(flightPhase(dive.unlock - 0.001), 'river')
  assert.equal(flightPhase(dive.drop - 0.001), 'cover')
  assert(dive.drop - dive.open > 0.36)
  assert(dive.finish - dive.under > 0.1)
})
test('riverside lens approaches the same opening continuously and stays inside the shaft', () => {
  assert.deepEqual(riversideTrack(-1), riversideTrack(dive.cloud))
  assert.deepEqual(riversideTrack(99), riversideTrack(dive.finish))
  let prev = riversideTrack(dive.cloud)
  for (let i = 1; i <= 5200; i++) {
    const t = dive.cloud + ((dive.finish - dive.cloud) * i) / 5200
    const pose = riversideTrack(t)
    assert.equal(pose.length, 7)
    assert(pose.every(Number.isFinite))
    const [y, x, z, pitch, yaw, roll, fov] = pose
    assert(y <= prev[0] + 1e-7 && z <= prev[2] + 1e-7)
    assert(
      Math.abs(pitch - prev[3]) < 0.004 && Math.abs(yaw - prev[4]) < 0.004 && Math.abs(roll - prev[5]) < 0.004
    )
    assert(fov > 50 && fov < 90 && Math.abs(fov - prev[6]) < 0.12)
    if (y < 0.25) assert(Math.hypot(x, z) < 0.38)
    prev = pose
  }
  assert(prev[0] < -6 && Math.abs(prev[1]) < 0.05 && Math.abs(prev[2]) < 0.05)
})
test('no velocity discontinuities at the roof, promenade, unlock and shaft cues', () => {
  const dt = 1e-6
  for (const t of [dive.roof, dive.quay, dive.unlock, dive.open, dive.drop, dive.under]) {
    const l = riversideTrack(t - dt),
      c = riversideTrack(t),
      r = riversideTrack(t + dt)
    for (let j = 0; j < c.length; j++) assert(Math.abs((l[j] + r[j] - 2 * c[j]) / dt) < 0.003)
  }
})
test('quay panels terminate at the banks and leave all four crossings open', () => {
  const banks = parapets(true)
  assert.equal(banks.length, bridges.length + 1)
  assert.equal(parapets(false).length, 1)
  for (const { start, step, count } of banks) {
    const end = start + step * count
    assert(step > 2 && step < 2.8)
    assert(bridges.every((z) => start >= z + bridgeHalf + 0.1 || end <= z - bridgeHalf - 0.1))
  }
  const river = new Layout(byName.巴黎)
  for (const z of bridges) {
    for (let i = -3; i <= 17; i += 0.25) assert(river.legal(i, z))
  }
})
test('shoulder camera clears bridge balusters and pulls in before an approach lantern', () => {
  const canal = new Layout(byName.北京)
  const focus = { x: 6.36, y: canal.height(6.36, 10.11) + 0.93, z: 10.11 }
  assert(bridgeClearance(canal, focus, { x: 7.48, y: focus.y - 0.29, z: 13.63 }) > 0.55)
  assert.equal(bridgeClearance(canal, focus, { x: 9.77, y: focus.y + 0.38, z: 10.11 }), 0)
  assert(bridgeRange(canal, { x: -3, z: 10 }, 0, 1, 3.5) < 2.05)
  assert.equal(bridgeRange(canal, { x: 7, z: 10 }, 0, 1, 3.5), 3.5)
  assert.equal(bridgeRange(new Layout(byName.上海), { x: -3, z: 10 }, 0, 1, 3.5), 3.5)
})
test('all stations resolve a facade family, palette, shop signs and the four shop interiors', () => {
  assert.deepEqual(new Set(cities.map(buildingType)), new Set(Object.keys(plaster)))
  assert.equal(buildingType(byName.上海), 'bund')
  assert.equal(buildingType(byName.东京), 'machiya')
  assert.equal(buildingType(byName.巴黎), 'mansard')
  assert.equal(buildingType(byName.纽约), 'loft')
  for (const c of cities) {
    const type = buildingType(c)
    assert(plaster[type].length >= 4, c.name)
    const slots = Array.from({ length: 16 }, (_, i) => business(c, i))
    assert.deepEqual(new Set(slots), new Set([0, 1, 2, 3]), c.name)
    for (const slot of slots) assert(sign(c, slot)?.trim(), c.name)
  }
  for (const map of ['arcade', 'courses', 'rooms', 'courts'])
    assert(statSync('public/art/' + map + '.webp').size > 3000)
})
