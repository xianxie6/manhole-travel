import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, InstancedBufferGeometry, ShaderMaterial, PerspectiveCamera, Scene } from 'three'
import { Kit, v } from '../src/world/kit'
import { courierFace } from '../src/world/film/courier-face'
import { combAt } from '../src/world/film/pile'
import { orbit } from '../src/world/film/bright-eyes'
import { headroom } from '../src/world/film/cap-fit'
import { trimShadow } from '../src/world/film/cast'

test('the short pile is combed away from both eyelids, lips, nose and cap', () => {
  const dir = v(),
    normal = v(1, 0, 0)
  for (const side of [-1, 1]) {
    for (const [x, y, z] of [
      [0.316, orbit.y, orbit.z * side],
      [0.362, -0.143, 0.02 * side],
      [0.387, -0.064, 0],
      [0, 0.153, 0.342 * side]
    ]) {
      dir.set(3, 3, 3)
      assert.equal(combAt(x, y, z, normal, dir, orbit), 0)
      assert.equal(dir.length(), 0)
    }
    assert(combAt(0.283, -0.108, 0.279 * side, normal, dir, orbit) > 0.78)
    assert(dir.z * side > 0 && dir.dot(normal) > 0)
    assert(dir.length() < 0.013)
  }
})

test('only a sufficiently large multisampled view draws the extra tips, in a single mesh', () => {
  const k = new Kit(),
    head = new Group(),
    scene = new Scene(),
    camera = new PerspectiveCamera()
  try {
    courierFace(k, head, {}, false)
    const pile = head.getObjectByName('Fine pile') as Mesh<InstancedBufferGeometry, ShaderMaterial>
    const base = head.getObjectByName('Sable') as Mesh
    assert.equal(pile.parent, base)
    const g = pile.geometry,
      mat = pile.material
    assert.equal(g.attributes.position, base.geometry.attributes.position)
    assert.equal(g.attributes.color, base.geometry.attributes.color)
    assert(g.index!.count < base.geometry.index!.count)
    assert(mat.depthWrite && !mat.transparent && mat.alphaToCoverage)
    const skip: Mesh[] = []
    trimShadow(head, skip)
    assert(skip.includes(pile) && !pile.castShadow)
    assert.equal(skip.filter((item) => item.userData.pile).length, 1)
    const whiskers = head.getObjectByName('Whisker fan') as Mesh
    assert(whiskers && whiskers.material && !whiskers.castShadow)
    const p = v(),
      d = v()
    const { position, groom } = g.attributes
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i)
      d.fromBufferAttribute(groom, i)
      assert(d.length() < 0.013)
      if (groom.getW(i) > 0) {
        p.add(d)
        assert(headroom(p.x, p.y, p.z) > 0, 'tips must stay clear of moving hat')
      } else assert.equal(d.length(), 0)
    }
    // Re-use the same mesh through a portrait, single-sampled mirror,
    // mobile pass and a camera cut. An old layer count must never leak.
    camera.projectionMatrix.identity()
    pile.modelViewMatrix.makeTranslation(0, 0, -0.42)
    const pass = (height: number, samples: number, ratio = 1) => {
      const fake = { getPixelRatio: () => ratio, getRenderTarget: () => (height ? { height, samples } : null) }
      mat.onBeforeRender(fake as never, scene, camera, g, pile, new Group())
      return g.instanceCount
    }
    const visibility = mat.uniforms.visibility.value
    assert.equal(pass(700, 4), 4)
    assert.deepEqual(visibility.toArray(), [1, 1])
    assert.equal(pass(700, 0), 0)
    assert.equal(pass(700, 1), 0)
    assert.equal(pass(0, 4), 0)
    assert.deepEqual(visibility.toArray(), [0, 0])
    assert.equal(pass(193, 4), 0)
    assert.equal(pass(331, 2), 3)
    assert(visibility.x > 0 && visibility.x < 1 && visibility.y === 0)
    assert.equal(pass(500, 2), 4)
    assert(visibility.x === 1 && visibility.y > 0 && visibility.y < 1)
    assert.equal(pass(446, 2, 2), 0, 'a high-DPI wide shot keeps the brushed base and outer strands only')
    assert.equal(pass(610, 2, 2), 3)
    assert.equal(pass(981, 2, 2), 4)
    pile.modelViewMatrix.makeTranslation(0, 0, -4.2)
    assert.equal(pass(700, 4), 0)
  } finally {
    k.dispose()
  }
})
