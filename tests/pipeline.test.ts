import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { Kit, v } from '../src/world/kit'
import { Line } from '../src/world/line'
import { byName } from '../src/game/network'
import { Travel } from '../src/game/travel'
import { baySet, transform } from '../src/world/interiors/assembly'
import { seep, daylight } from '../src/world/film/daylight'
import { spill } from '../src/world/film/works'
import { plant } from '../src/world/film/service'
import type { Tunnel } from '../src/world/tunnel'

function rig(ride: Travel, low = false, gentle = false) {
  const k = new Kit()
  return {
    ride,
    k,
    track: new Line(ride),
    scene: new T.Scene(),
    mirror: { special: [], params: { now: { value: 0 } } },
    stage: { low, settings: { gentle }, mole: { root: new T.Group() }, weathering: k.own(new T.Texture()) }
  } as unknown as Tunnel
}
const ride = () => Travel.link(byName['上海'], byName['苏州'])

test('The weathering channels are stored as lossless, square, unconverted data', () => {
  const file = readFileSync('public/art/weathering.webp')
  assert.equal(file.toString('ascii', 8, 16), 'WEBPVP8L')
  assert.equal(file[20], 47)
  const flags = file.readUInt32LE(21)
  assert.equal((flags & 16383) + 1, 768)
  assert.equal(((flags >>> 14) & 16383) + 1, 768)
})

test('Instanced fittings retain their world anchors after culling, a U-turn and a seek', () => {
  for (const low of [false, true]) {
    const host = rig(ride(), low)
    const { k, scene } = host
    const fixture = new T.Group()
    k.cyl(fixture, 0xccaabb, 0.1, 0.1, 0.12, 0, 0, 0, 6)
    const posts = [0, 6, 12, 24, 42, 54, 66, 84]
    const refresh = baySet(
      host,
      fixture,
      posts.map((s) => ({ s, m: transform(s, 0, 0) })),
      48,
      false
    )
    const parts = scene.children[0] as T.InstancedMesh
    assert(host.mirror.special.includes(parts))
    const matrix = new T.Matrix4()
    for (const [s, h, turn] of [
      [0, 1, 0],
      [39, 1, 0],
      [39, -1, 0.28],
      [39, -1, 0],
      [85, -1, 0],
      [180, -1, 0],
      [0, 1, 0]
    ]) {
      host.ride.turn = turn
      refresh(s, h)
      const visible = posts.filter((m) => {
        const d = (m - s) * h
        const distance = 48 * (low ? 0.66 : 1)
        return (d > -14 && d < distance) || (turn > 0 && Math.abs(d) < distance)
      })
      assert.equal(parts.count, visible.length)
      assert.equal(parts.visible, !!visible.length)
      visible.forEach((post, i) => {
        parts.getMatrixAt(i, matrix)
        assert.equal(matrix.elements[12], post)
      })
    }
    k.dispose()
  }
})

test('A spill, its impact sheet and its spray track the same gate on either side of a bend', () => {
  for (const low of [false, true]) {
    const host = rig(ride(), low)
    for (const x of [-1.65, 1.65]) {
      const gate = { kind: 'jet' as const, s: 135.3, x }
      const { p, foam } = spill(host, gate)
      const ground = host.track.basis(gate.s).xy(x, 0.026)
      assert(foam.getWorldPosition(v()).distanceTo(ground) < 1e-5)
      assert.equal(foam.parent, p)
      assert.equal(foam.children.length, 2)
      p.material.uniforms.time.value = 1.127
      p.traverse((o) => {
        if (o instanceof T.Mesh) {
          assert.equal(o.material.uniforms.time.value, 1.127)
          assert.equal(o.material.uniforms.rider.value, host.stage.mole.root.position)
        }
      })
      host.scene.remove(p)
      assert.equal(host.scene.getObjectById(foam.id), undefined)
    }
    host.k.dispose()
  }
})

test('Grate drips and impact rings share a repeatable local point and clock', () => {
  const k = new Kit(),
    room = new T.Group(),
    time = { value: 2.83 }
  const ray = daylight(k, room, time, 3.44, 0.65, 1.62, new T.Vector2(0.51, 0.12), false)
  const a = seep(k, room, time, 3.45, 0.627, 117, 710),
    b = seep(k, room, time, 3.45, 0.627, 117, 710)
  assert.equal(ray.material.uniforms.clock, a.material.uniforms.clock)
  const drops = a.geometry.getAttribute('drip')
  assert.deepEqual(drops.array, b.geometry.getAttribute('drip').array)
  assert.equal(drops.count, 117)
  for (let i = 0; i < drops.count; i++) {
    const r = Math.hypot(drops.getX(i), drops.getY(i))
    assert(r <= 0.627 && r >= 0.627 * 0.874)
  }
  const refs = [ray.geometry, ray.material, a.geometry, a.material, b.geometry, b.material]
  let disposed = 0
  refs.forEach((res) =>
    res.addEventListener('dispose', () => {
      disposed++
    })
  )
  k.dispose()
  assert.equal(disposed, refs.length)
})

test('Service assemblies stay out of the lane and turn off vapour in low and gentle modes', () => {
  for (const [low, gentle] of [
    [false, false],
    [true, false],
    [false, true]
  ]) {
    const host = rig(ride(), low, gentle)
    const { k, scene, track } = host
    const refresh = plant(host, {
      iron: k.mat(0x524f48),
      brass: k.mat(0x985b32),
      zinc: k.mat(0x999897),
      black: k.mat(0x181818)
    })
    const steam = scene.children.filter((o) => o instanceof T.Mesh && o.geometry.getAttribute('vent'))
    assert.equal(steam.length, low || gentle ? 0 : 1)
    for (const [s, h] of [
      [0, 1],
      [97, 1],
      [104, -1],
      [220, -1],
      [363, 1]
    ]) {
      refresh(s, h)
      const m = new T.Matrix4(),
        point = v(),
        lateral = v()
      let count = 0
      for (const o of scene.children) {
        if (!(o instanceof T.InstancedMesh) || !o.visible) continue
        const pos = o.geometry.getAttribute('position')
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m)
          assert(m.elements.every(Number.isFinite))
          const origin = v().setFromMatrixPosition(m)
          let at = s,
            closest = Infinity
          // The Shanghai intercity curve has a strictly decreasing Z.
          for (let d = s - 85; d < s + 85; d += 0.25) {
            const test = track.at(d).distanceToSquared(origin)
            if (test < closest) {
              at = d
              closest = test
            }
          }
          const f = track.basis(at)
          for (let j = 0; j < pos.count; j += 11) {
            point.fromBufferAttribute(pos, j).applyMatrix4(m)
            assert(Number.isFinite(point.y))
            if (point.y - f.p.y > 2.89) continue
            assert(
              Math.abs(lateral.copy(point).sub(f.p).dot(f.right)) > 2.85,
              'hardware intrudes into the road'
            )
            count++
          }
        }
      }
      assert(count > 8)
    }
    k.dispose()
  }
})
