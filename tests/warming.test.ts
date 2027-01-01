import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Kit, group, mesh } from '../src/world/kit'
import { Carpentry } from '../src/world/film/carpentry'

test('rigid pieces retain all vertex data without rebuilding the source shape', () => {
  const k = new Kit()
  const root = new T.Group()
  class Box extends RoundedBoxGeometry {
    override clone(): this {
      throw Error('unnecessary reconstruction')
    }
  }
  const geom = k.own(new Box(1.3, 0.91, 2.4, 2, 0.12))
  const material = k.mat(0x736d6a)
  const originals = [
    mesh(root, geom, material, -0.63, 1.02, -2.34),
    mesh(root, geom, material, 0.82, 0.15, 1.72)
  ]
  originals[1].rotation.y = 0.84
  const expected = originals.map((m) => {
    m.updateMatrix()
    return new T.BufferGeometry().copy(geom).applyMatrix4(m.matrix)
  })
  k.batch(root, false)
  assert.equal(root.children.length, 1)
  const out = root.children[0] as T.Mesh
  for (const key of ['position', 'normal', 'uv']) {
    const reference = expected.flatMap((g) => Array.from(g.getAttribute(key).array))
    assert.deepEqual(Array.from(out.geometry.getAttribute(key).array), reference)
  }
  expected.forEach((g) => g.dispose())
  k.dispose()
})

test('building batches preserve local normals, paint and index order under nonuniform scale', () => {
  const k = new Kit()
  // Only the geometry packer is under test. Avoid constructing material maps or the WebGL stage.
  const c = Object.assign(Object.create(Carpentry.prototype), {
    k,
    mat: k.own(new T.ShaderMaterial())
  }) as Carpentry
  const scene = new T.Group()
  const g = group(scene, 9, 0.12, -3)
  g.rotation.y = 0.456
  const mat = k.own(new T.MeshBasicMaterial({ color: 0xe3720e }))
  mat.userData.finish = [8, 1.73]
  const a = mesh(g, k.own(new T.BoxGeometry()), mat, 0.72, 1, -2)
  const b = mesh(g, k.own(a.geometry.toNonIndexed()), mat, -1, 0.3, 5)
  a.scale.set(0.83, 1, 1.34)
  a.rotation.set(0.15, 0.335, -0.155)
  b.rotation.z = -0.72
  scene.updateMatrixWorld()
  const ref: Record<string, number[]> = { position: [], normal: [], pigment: [], finish: [] }
  const index: number[] = []
  for (const m of [a, b]) {
    const mat4 = g.matrixWorld.clone().invert().multiply(m.matrixWorld)
    const normal = new T.Matrix3().getNormalMatrix(mat4)
    const attrs = m.geometry.attributes
    const base = ref.position.length / 3
    for (let j = 0; j < attrs.position.count; j++) {
      const v = new T.Vector3()
      ref.position.push(...v.fromBufferAttribute(attrs.position, j).applyMatrix4(mat4).toArray())
      ref.normal.push(...v.fromBufferAttribute(attrs.normal, j).applyNormalMatrix(normal).toArray())
      ref.pigment.push(...mat.color.toArray())
      ref.finish.push(...mat.userData.finish)
    }
    const ids = m.geometry.index
    if (ids) for (const i of ids.array) index.push(base + i)
    else for (let i = 0; i < attrs.position.count; i++) index.push(base + i)
  }
  const out = c.pack(g).geometry
  for (const [name, values] of Object.entries(ref)) {
    assert.deepEqual(out.getAttribute(name).array, Float32Array.from(values))
  }
  assert.deepEqual(Array.from(out.getIndex()!.array), index)
  k.dispose()
})
