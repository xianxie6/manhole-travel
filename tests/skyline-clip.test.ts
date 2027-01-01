import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { skylineClip } from '../src/atlas/flight/visibility'

test('skyline clip preserves matching transforms and colours across main, shadow and reflection lenses', () => {
  const scene = new T.Scene()
  const parent = new T.Group()
  parent.position.x = 14
  const geo = new T.BoxGeometry(1, 1, 1)
  const material = new T.MeshBasicMaterial()
  const mesh = new T.InstancedMesh(geo, material, 80)
  mesh.userData.stock = true
  parent.add(mesh)
  scene.add(parent)
  for (let j = 0; j < 80; j++) {
    const m = new T.Matrix4().makeRotationY(j * 0.163)
    m.setPosition(-14 + (j % 4), ((j / 4) | 0) % 2 ? 8 : -8, -3 - j * 1.541)
    mesh.setMatrixAt(j, m)
    mesh.setColorAt(j, new T.Color(j / 80, 0.25, 1 - j / 80))
  }
  const initial = mesh.instanceMatrix.array.slice(),
    colors = mesh.instanceColor!.array.slice()
  const clip = skylineClip(scene)
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 190)
  function see(y: number) {
    camera.position.set(0, y, 0)
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    clip(camera)
    const visible = []
    for (let j = 0; j < mesh.count; j++) {
      const id = Math.round(mesh.instanceColor!.array[j * 3] * 80)
      assert.deepEqual(
        mesh.instanceMatrix.array.slice(j * 16, j * 16 + 16),
        initial.slice(id * 16, id * 16 + 16)
      )
      assert.deepEqual(mesh.instanceColor!.array.slice(j * 3, j * 3 + 3), colors.slice(id * 3, id * 3 + 3))
      visible.push(id)
    }
    return visible
  }
  const dry = see(8)
  assert.equal(dry.length, 40)
  assert.equal(see(0).length, 0)
  const wet = see(-8)
  assert.equal(new Set([...dry, ...wet]).size, 80)
  assert.deepEqual(see(8), dry)
  assert.deepEqual(see(-8), wet)
  parent.position.x += 40
  assert.equal(see(-8).length, 0)
  parent.position.x -= 40
  camera.top = 14
  camera.bottom = -14
  camera.updateProjectionMatrix()
  assert.deepEqual(
    see(0),
    Array.from({ length: 80 }, (_, i) => i)
  )
  assert.deepEqual(mesh.instanceMatrix.array, initial)
  assert.deepEqual(mesh.instanceColor!.array, colors)
  mesh.dispose()
  material.dispose()
  geo.dispose()
})
