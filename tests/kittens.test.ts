import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, ShaderMaterial, InstancedBufferGeometry, Vector3 } from 'three'
import { Kit, v } from '../src/world/kit'
import { catField, makeKitten } from '../src/world/film/kitten'
import { catOrbit } from '../src/world/film/cat-lids'
import { kittenBlink } from '../src/world/film/cat-face'
import { winterCoat } from '../src/world/film/snow'
import { recordGeometry, useGeometry } from '../src/world/film/sculpt'
import { trimShadow, thin } from '../src/world/film/cast'
import { subjectFor } from '../src/world/film/portrait'

test('The entire eye stays on a continuous skin. Blink timing and light do not depend on frame rate', () => {
  const { z, h, w, r } = catOrbit
  for (const side of [-1, 1])
    for (let i = -10; i <= 10; i++)
      for (let j = -10; j <= 10; j++) {
        const y = h + i * 0.1 * r,
          lateral = side * (z + j * 0.1 * w)
        // The lens solver brackets the skin in this interval, even in the
        // two lower corners on the muzzle pads.
        assert(catField(-0.32, y, lateral) > 0)
        assert(catField(-0.064, y, lateral) < 0)
      }
  let openCount = 0
  for (let i = -672; i < 1300; i++) {
    const t = i / 120,
      b = kittenBlink(t)
    assert(b >= 0 && b <= 1)
    assert(Math.abs(b - kittenBlink(t + 5.16)) < 1e-10)
    if (b > 0.03) assert(kittenBlink(t + 0.343) <= 0.03, 'export found another closed pose')
    else openCount++
  }
  assert(openCount > 1700 && openCount < 1960)
  assert.deepEqual(['orange', 'white', 'bad', 'toString', null].map(subjectFor), [
    'orange',
    'white',
    'courier',
    'courier',
    'courier'
  ])
})

test('The street cat looks at a world target after being scaled and turned. The muzzle and whiskers stay attached', () => {
  const k = new Kit(),
    root = new Group()
  try {
    const { parent, head, features, play } = makeKitten(k, root, {}, {})
    root.position.set(7.6, 0.04, 18)
    root.rotation.y = -2.3
    parent.scale.setScalar(1.42)
    const eyes = head.getObjectsByProperty('name', 'Kitten lens') as Mesh[]
    assert.equal(eyes.length, 2)
    for (const eye of eyes) {
      const point = eye.geometry.attributes.position
      for (let i = 0; i < point.count; i++) {
        assert(Math.abs(catField(point.getX(i), point.getY(i), point.getZ(i))) < 0.00001)
      }
    }
    const looks = () => eyes.map((o) => (o.material as ShaderMaterial).uniforms.look.value.clone())
    const smile = head.getObjectByName('Kitten smile') as Mesh
    const nose = head.getObjectByName('Petal nose') as Mesh
    assert(head.getObjectByName('Moustache'))
    play(1.15, 0.71)
    const left = head.localToWorld(v(-0.88, -0.43, -0.67))
    const hold = left.clone()
    features.attend(left, 1, -0.14)
    const start = looks()
    assert(left.equals(hold))
    const joy = smile.morphTargetInfluences![0]
    features.attend(head.localToWorld(v(-0.88, 0.51, 0.67)), 1, 0.18)
    const end = looks()
    for (const i of [0, 1]) {
      assert(end[i].x - start[i].x > 0.423)
      assert(end[i].y - start[i].y > 0.348)
    }
    assert(smile.morphTargetInfluences![0] > joy)
    features.attend(head.localToWorld(v(-0.91, 0.3, 0.62)), 1, 0.2, 1)
    assert(looks().every((q) => q.z === 1))
    for (let i = 0; i <= 350; i++) {
      play(i / 30, Math.sin(i / 30) * 0.5 + 0.5)
      const [a, b] = looks()
      assert.equal(a.z, b.z)
      assert(Math.abs(a.y - b.y) < 1e-8)
      assert(Math.abs(a.x - b.x) < 0.18)
      assert(Math.abs(nose.parent!.position.y + 0.056) < 0.002)
      assert(Math.abs(nose.parent!.position.x + 0.259) < 0.017)
    }
  } finally {
    k.dispose()
  }
})

test('A Worker transfer preserves a continuous groom. Snow is reversible and never dyes the muzzle, iris glints or whiskers', () => {
  const k = new Kit(),
    source = new Kit(),
    root = new Group()
  try {
    const bank = recordGeometry(source)
    makeKitten(source, new Group(), {}, {})
    assert.equal(bank.size, 6)
    useGeometry(k, bank)
    const kitten = makeKitten(k, root, {}, {})
    assert.equal(bank.size, 0)
    const coat = winterCoat(k, kitten)
    const fibres = trimShadow(root, []) as Mesh<InstancedBufferGeometry, ShaderMaterial>[]
    assert.equal(fibres.length, 3)
    const p = kitten.face.geometry.attributes.color
    const initial = p.array.slice()
    const fur = kitten.face.children.find((o) => o.userData.fibre) as Mesh<
      InstancedBufferGeometry,
      ShaderMaterial
    >
    const hairs = fur.geometry.attributes.fiber
    const straws = hairs.array.slice()
    const untouched = (
      kitten.head.getObjectByName('Petal nose') as Mesh
    ).geometry.attributes.color.array.slice()
    const blink = kitten.features.lids
    assert.equal(kitten.features.snow.value, 0)
    for (let i = 0; i < 3; i++) {
      coat.switch(true)
      assert(coat.neck.visible)
      assert.equal(kitten.features.snow.value, 1)
      assert.notDeepEqual(initial, p.array)
      assert.notDeepEqual(straws, hairs.array)
      assert.equal(fur.material.uniforms.fitted.value, 1)
      coat.switch(false)
      assert(!coat.neck.visible)
      assert.deepEqual(initial, p.array)
      assert.deepEqual(straws, hairs.array)
      assert.deepEqual(
        untouched,
        (kitten.head.getObjectByName('Petal nose') as Mesh).geometry.attributes.color.array
      )
      assert.equal(kitten.features.lids, blink)
    }
    const shader = () => ({
      uniforms: {} as Record<string, { value: unknown }>,
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <opaque_fragment>'
    })
    for (const m of [kitten.face.material, kitten.face.customDepthMaterial]) {
      const sh = shader()
      m.onBeforeCompile(sh)
      assert(sh.vertexShader.includes('earBend(position)'))
      assert.equal(sh.uniforms.earMotion.value, fur.material.uniforms.earMotion.value)
      assert.equal(sh.uniforms.lidsK.value, blink)
      assert.equal(fur.material.uniforms.lidsK.value, blink)
      assert(sh.vertexShader.includes('lidsK.z'))
    }
    assert(fur.material.vertexShader.includes('earBend(root)'))
    assert(fur.material.vertexShader.includes('toNeck'))
    kitten.play(0.38, 1)
    const u = fur.material.uniforms.earMotion.value.clone()
    kitten.play(2.602, 1)
    assert(fur.material.uniforms.earMotion.value.distanceTo(u) > 0.077)
    const tip = new Vector3()
    let count = 0
    for (const mesh of fibres) {
      count += mesh.userData.fibre
      for (let i = 0; i < mesh.userData.fibre; i++) {
        const length = tip.fromBufferAttribute(mesh.geometry.attributes.direction, i).length()
        assert(Number.isFinite(length) && length > 0 && length < 0.201)
      }
    }
    assert(count > 143000)
    thin(fibres, 0.58)
    assert(fibres.every((h) => h.geometry.instanceCount === Math.floor(h.userData.fibre * 0.58)))
    thin(fibres, 1)
    assert(fibres.every((h) => h.geometry.instanceCount === h.userData.fibre))
  } finally {
    k.dispose()
    source.dispose()
  }
})
