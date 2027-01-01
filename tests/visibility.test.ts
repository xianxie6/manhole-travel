import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { roomBays } from '../src/world/interiors/visibility'

test('Room clipping retains full transforms across a turn and can restore an empty batch', () => {
  // Six rigid bays, in build order rather than distance order.
  const depths = [-133, -3, -45, -243, -88, -171]
  const group = new T.InstancedMesh(new T.BoxGeometry(2, 14, 3), new T.MeshBasicMaterial(), depths.length)
  const scratch = new T.Matrix4()
  depths.forEach((z, i) => {
    const m = new T.Matrix4().makeRotationY(0.173 * i)
    m.setPosition(i + 1, i * 0.7, z)
    group.setMatrixAt(i, m)
  })
  group.computeBoundingSphere()
  const bounds = group.boundingSphere!.clone()
  const full = group.instanceMatrix.array.slice()
  const step = roomBays([group])
  const ids = () =>
    Array.from({ length: group.count }, (_, i) => {
      group.getMatrixAt(i, scratch)
      const source = scratch.elements[12] - 1
      assert.deepEqual(scratch.elements, Array.from(full.slice(16 * source, 16 * (source + 1))))
      return source
    })
  step(0, 1)
  assert.deepEqual(ids(), [0, 1, 2, 3, 4, 5])
  step(0, 1)
  assert.deepEqual(ids(), [1, 2, 4])
  step(-136, 1)
  assert.deepEqual(ids(), [0, 3, 5])
  step(-136, 0)
  assert.deepEqual(ids(), [0, 2, 3, 4, 5])
  step(-136, -1)
  assert.deepEqual(ids(), [0, 2, 4])
  step(-327, 1)
  assert.equal(group.visible, false)
  assert.deepEqual(ids(), [])
  step(-327, -1)
  assert.equal(group.visible, true)
  assert.deepEqual(ids(), [3])
  step(0, 1)
  assert.deepEqual(ids(), [1, 2, 4])
  assert(bounds.equals(group.boundingSphere!))
})

test('Dynamic objects and per-instance colors remain untouched', () => {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 3)
  mesh.setColorAt(0, new T.Color(0xffffff))
  const rotor = new T.Group()
  const update = roomBays([mesh, rotor])
  update(1, 1)
  update(-200, 1)
  assert.equal(mesh.count, 3)
  assert.equal(rotor.visible, true)
})
