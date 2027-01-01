import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, ShaderMaterial, Vector3 } from 'three'
import { Kit } from '../src/world/kit'
import { courierFace, faceField } from '../src/world/film/courier-face'
import { expression, openEyeTime, orbit } from '../src/world/film/bright-eyes'
import { bindSatchel, costume } from '../src/world/film/tailor'

test('the live and close-up heads have one sealed muzzle and continuous skin under both closing eyes', () => {
  // The close-up adds a neck behind the head. It must not change the face.
  for (const macro of [true, false]) {
    for (const sign of [-1, 1]) {
      // A lens conforms to the cheek and shuts over the skin. Test
      // the entire eyelid, including the inner corner by the nose.
      for (let i = -7; i <= 7; i++)
        for (let j = -7; j <= 7; j++) {
          if (i * i + j * j > 49) continue
          const y = orbit.y + (orbit.ry * i) / 7,
            z = sign * (orbit.z + (orbit.rx * j) / 7)
          let lo = 0.156,
            hi = 0.386
          assert(faceField(lo, y, z, macro) < 0)
          assert(faceField(hi, y, z, macro) > 0)
          for (let k = 0; k < 16; k++) {
            const x = (lo + hi) / 2
            if (faceField(x, y, z, macro) < 0) lo = x
            else hi = x
          }
          assert(lo > 0.232 && hi < 0.361)
          assert(Math.abs(faceField(lo, y, z, !macro)) < 0.00001)
        }
      assert(faceField(0.211, -0.022, 0.149 * sign, macro) < 0)
      assert(faceField(0.125, -0.087, 0.332 * sign, macro) < 0)
      assert(faceField(0.31, -0.124, 0.065 * sign, macro) < 0)
    }
    assert(faceField(0.39, -0.071, 0, macro) < 0)
    assert(faceField(0.414, -0.071, 0, macro) > 0)
    for (let j = 0; j <= 32; j++) {
      const z = j * 0.0025
      for (let i = 0; i <= 10; i++) {
        const y = -0.13 - i * 0.008
        assert(faceField(0.273, y, z, macro) < 0)
        assert(Math.abs(faceField(0.299, y, z, true) - faceField(0.299, y, z, false)) < 1e-5)
      }
    }
  }
})
test('the eyes track an object in world coordinates even under rotated parents and return on a blink', () => {
  const k = new Kit()
  try {
    const world = new Group(),
      head = new Group()
    world.add(head)
    world.position.set(6, -1.8, 53)
    world.rotation.set(-0.1, -1.62, 0.3)
    world.scale.setScalar(1.63)
    head.rotation.y = 0.61
    const face = courierFace(k, head, {}, false)
    const eyes = head.getObjectsByProperty('name', 'Amber iris') as Mesh[]
    assert.equal(eyes.length, 2)
    const gaze = () => eyes.map((e) => (e.material as ShaderMaterial).uniforms.glance.value.clone())
    const look = (up: number, z: number) => {
      const target = head.localToWorld(new Vector3(1.28, up, z))
      const copy = target.clone()
      face.attend(target, 1, 0.084)
      assert(target.equals(copy))
      return gaze()
    }
    face.emote(1.04)
    const first = look(0.5, 0.383),
      second = look(-0.49, -0.41)
    for (let j = 0; j < 2; j++) {
      assert(second[j].x - first[j].x > 0.3)
      assert(first[j].y - second[j].y > 0.39)
      assert(Math.abs(first[j].z) < 0.0001)
    }
    assert(Math.abs(first[0].x - second[0].x - (first[1].x - second[1].x)) < 1e-6)
    face.emote(2.34)
    for (const g of look(0.41, 0.2)) assert.equal(g.z, 1)
    face.emote(2.56)
    assert(gaze().every((g) => g.z === 0))
  } finally {
    k.dispose()
  }
})
test('photographs sample an open eye near the shutter, including between two fast blinks', () => {
  for (let i = 0; i < 2520; i++) {
    const t = i / 120,
      exposure = openEyeTime(t)
    assert(Math.abs(exposure - t) <= 0.125)
    assert(expression(exposure).blink <= 0.025)
    if (expression(t).blink <= 0.025) assert.equal(exposure, t)
  }
})
test('gaze, breath and blink change continuously during a full greeting and sprint', () => {
  for (const effort of [0, 0.3, 1]) {
    let last = expression(0, effort),
      blinks = 0
    for (let i = 1; i <= 1800; i++) {
      const f = expression(i / 120, effort)
      assert(Object.values(f).every(Number.isFinite))
      assert(f.blink >= 0 && f.blink <= 1 && f.sniff >= 0 && f.sniff <= 1)
      assert(Math.abs(f.x) < 0.14 && Math.abs(f.y) < 0.1)
      assert(f.squint > 0.1 && f.squint < 1)
      assert(Math.abs(f.blink - last.blink) < 0.2)
      assert(Math.abs(f.x - last.x) < 0.01)
      if (f.blink > 0.99 && last.blink <= 0.99) blinks++
      last = f
    }
    assert(blinks >= 4 && blinks < 8)
  }
})
test('each satchel tab stays attached when moving from the hip to the back and resets without drift', () => {
  const k = new Kit()
  try {
    const rig = costume(k, new Group())
    const patch = rig.spine.children[0] as Mesh
    const { tab, position, normal } = patch.geometry.attributes
    const bind = bindSatchel(rig)
    const rest = position.array.slice()
    for (const [x, y, z, turn] of [
      [0.229, -0.147, 0.041, 1.954],
      [0.161, -0.092, 0.158, 0.774],
      [0.036, -0.097, 0.161, 0.044],
      [0.295, -0.218, -0.116, 2.521]
    ]) {
      rig.bag.position.set(x, y, z)
      rig.bag.rotation.set(0.099, turn, 0.11)
      bind()
      for (let side = 1; side <= 2; side++) {
        const anchor = new Vector3(side === 1 ? 0.15 : -0.15, 0.211, 0.074).applyMatrix4(rig.bag.matrix)
        let hits = 0
        for (let j = 0; j < position.count; j++) {
          if (tab.getX(j) === 0) {
            assert(position.getX(j) === rest[j * 3])
            continue
          }
          if (tab.getX(j) !== side || tab.getY(j) < 254) continue
          const pt = new Vector3().fromBufferAttribute(position, j).multiply(patch.scale)
          assert(pt.distanceTo(anchor) < 0.043)
          assert(new Vector3().fromBufferAttribute(normal, j).length() > 0.96)
          hits++
        }
        assert(hits >= 4)
      }
    }
    const initial = position.array.slice()
    rig.bag.position.x += 0.2
    bind()
    assert.notDeepEqual(initial, position.array)
    rig.bag.position.x = 0.295
    bind()
    assert.deepEqual(initial, position.array)
  } finally {
    k.dispose()
  }
})
test('a slimmer jacket leaves wheel, wrist and shoe contacts in joint coordinates', () => {
  const kit = new Kit()
  try {
    const rig = costume(kit, new Group())
    const torso = rig.spine.children[0] as Mesh
    assert(torso.scale.x < 0.95 && torso.scale.z < 0.95)
    assert.equal(rig.spine.scale.x, 1)
    for (const s of ['L', 'R']) {
      const arm = rig['sleeve.' + s],
        palm = rig['palm.' + s],
        boot = rig['boot.' + s],
        wheels = rig['truck.' + s]
      assert(Math.abs(arm.position.x) < 0.215)
      assert.equal(palm.parent?.parent, arm)
      assert.equal(wheels.parent, boot)
      assert.equal(boot.scale.y, 1)
      assert.equal(boot.children[0].scale.x, wheels.children[0].scale.x)
      assert.equal(palm.scale.y, 1)
    }
  } finally {
    kit.dispose()
  }
})
