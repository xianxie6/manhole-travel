import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { unpack } from '../src/world/film/tailor'
import suit from '../src/data/workwear.json'
import { paperTrip, circuitDuration } from '../src/game/boat'
import { Layout, Walker, bridgeHalf, stair } from '../src/game/street'
import { byName } from '../src/game/network'

test('17 articulated pieces decode with the same vertices, AO and indices as the Blender export', () => {
  const hash = createHash('sha256')
  const parts = new Set<string>()
  for (const [name, part] of Object.entries(suit)) {
    if (part.parent) assert(parts.has(part.parent))
    parts.add(name)
    const vertices = unpack(part.vertices, 16)
    const faces = unpack(part.index, 2)
    assert.equal(vertices.length % 16, 0)
    assert.equal(faces.length % 6, 0)
    for (const i of new Uint16Array(faces.buffer)) assert(i < vertices.length / 16)
    hash.update(vertices).update(faces)
  }
  assert.equal(parts.size, 17)
  assert.equal(hash.digest('hex'), '5ed87fa953e3da23380319fd3dabc9b8a52ab894327eff603bded8cc4bfff5fc')
})

test('each Suzhou repair changes the paper boat and the cat waits for the player', () => {
  const trapped = paperTrip(0, 3, -1)
  assert.equal(trapped.wake, 0)
  assert.equal(trapped.z, paperTrip(1, 4, -1).z)
  assert(paperTrip(1, 4, -1).wake > 0)
  assert(paperTrip(2, 5.81, -1).z > 22)
  assert(paperTrip(2, 15.9, -1).z < 2)
  assert.equal(paperTrip(3, 875, -1).aboard, 0)
  assert(paperTrip(3, 8, 1.21).air > 0.72)
  assert.equal(paperTrip(3, 18, 6).aboard, 1)
  assert.equal(paperTrip(3, 53, 23.3).aboard, 0)
  assert.deepEqual(paperTrip(3, 53, 0), paperTrip(3, 53, circuitDuration))
})

test('the boat crosses twice under the arch in one continuous loop', () => {
  let last = paperTrip(3, 0, 0),
    crossings = 0
  for (let i = 1; i <= 2460; i++) {
    const p = paperTrip(3, i * 0.01, i * 0.01)
    assert(Math.hypot(p.x - last.x, p.z - last.z) < 0.046)
    assert(p.x > 1.4 && p.x < 5.9)
    if ((last.z - 10) * (p.z - 10) < 0) crossings++
    if (Math.abs(p.z - 10) < bridgeHalf) {
      const underside = Math.sqrt(1 - ((p.x - 7) / 7.23) ** 2) * 2.88 - 1.169
      assert(p.y + 0.222 + 1.01 < underside)
    }
    last = p
  }
  assert.equal(crossings, 2)
})

test('following the skiff can be cancelled immediately with either movement or look', () => {
  const w = new Walker(new Layout(byName['苏州']), 'A')
  w.tracking = true
  const start = { ...w.pos }
  w.tick(0.08, 0, 0, false)
  assert.deepEqual(w.pos, start)
  assert.equal(w.tracking, true)
  w.look(0.25, 0)
  assert.equal(w.tracking, false)
  w.tracking = true
  w.tick(0.08, 0, 1, false)
  assert.equal(w.tracking, false)
  assert(w.pos.z < start.z)
})

test('a walker can return to either well from the side lanes or any of the four bridges', () => {
  const town = new Layout(byName['苏州'])
  for (const [x, z] of [
    [-21, 26],
    [-41, 4],
    [39, 5],
    [-19, -20],
    [7, 10],
    [7, -21],
    [7, 44],
    [7, -48]
  ]) {
    let start = { x, z }
    assert(town.legal(x, z))
    for (const well of Object.values(town.wells)) {
      const path = town.route(start, well)
      assert(path.length > 0)
      assert.deepEqual(path.at(-1), well)
      let last = start
      for (const here of path) {
        assert(town.clear(last, here))
        last = here
      }
    }
  }
})

test('the overlook is reachable by stair, not through the sill; the alley remains walkable', () => {
  const town = new Layout(byName['苏州'])
  const w = new Walker(town, 'A')
  const z = (stair.inside + stair.rail) * 0.5
  assert(town.clear({ x: -20, z: 34.21 }, { x: -4.98, z: 34.21 }))
  w.pos = { x: -17.84, z }
  w.yaw = Math.PI * 0.5
  let h = 0
  for (let i = 0; i < 124; i++) {
    w.tick(1 / 60, 0, 1, true)
    const y = town.height(w.pos.x, w.pos.z)
    assert(y >= h && y - h < 0.09)
    h = y
  }
  assert.equal(h, stair.rise)
  assert(w.windowNear && w.pos.x < stair.edge)
  const start = { ...w.pos }
  w.windowView()
  w.look(3.51, -4.3)
  assert(w.atPane && w.pan < 0.6 && w.tilt > -0.6)
  w.tick(0.05, 0, 0, false)
  assert.deepEqual(w.pos, start)
  w.tick(0.05, 0, -1, false)
  assert(!w.atPane)
  assert(!town.clear(w.pos, town.wells.A))
  for (const well of Object.values(town.wells)) {
    const path = town.route(w.pos, well)
    assert(path.length > 2)
    let point = w.pos
    for (const p of path) {
      assert(town.clear(point, p))
      point = p
    }
    assert.deepEqual(point, well)
  }
})

test('all three riverside destinations can be followed by compass, including back down the stairs', () => {
  const town = new Layout(byName['苏州'])
  for (const start of ['A', 'B'] as const) {
    const w = new Walker(town, start)
    for (const mark of ['bay', 'cat', 'arch', 'B', 'bay', 'A'] as const) {
      w.find = mark
      for (let count = 0; count < 850 && w.find; count++) {
        const directions = w.goal
        assert(directions.route.length)
        w.look(directions.yaw, 0)
        w.tick(1 / 23, 0, 1, true)
        assert(town.legal(w.pos.x, w.pos.z))
      }
      assert.equal(w.find, null, mark + ' is reachable from ' + start)
      assert(w.here(mark))
    }
  }
})
