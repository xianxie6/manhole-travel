import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, InstancedBufferGeometry, Matrix4, Mesh, Quaternion } from 'three'
import { Kit, v } from '../src/world/kit'
import { courierFace, faceField } from '../src/world/film/courier-face'
import {
  brimRatio,
  capPosition,
  capScale,
  capRotation,
  crownBase,
  crownRise,
  peakDepth,
  peakDrop
} from '../src/world/film/cap-fit'
import { portraitGrips } from '../src/world/film/grips'
import { costume } from '../src/world/film/tailor'

const seats = [undefined, 0, 0.25, 0.5, 0.75, 1].map((lift) =>
  new Matrix4().compose(capPosition, new Quaternion().setFromEuler(capRotation(lift)), capScale)
)

test('the temples and the combed fur stay inside the cap through the salute', () => {
  for (const macro of [false, true]) {
    const k = new Kit(),
      head = new Group()
    try {
      courierFace(k, head, {}, macro)
      const skin = head.getObjectByName('Sable') as Mesh
      const fur = (skin.children[0] as Mesh<InstancedBufferGeometry>).geometry
      const { root, normal0, direction, weights } = fur.attributes
      const points = skin.geometry.attributes.position
      assert(fur.instanceCount > 20000)
      const p = v(),
        q = v(),
        n = v(),
        d = v(),
        base = v()
      for (const seat of macro ? seats.slice(0, 1) : seats) {
        const inverse = seat.clone().invert()
        let checked = 0,
          outer = 0
        const check = (width: number) => {
          const { x, y, z } = q.copy(p).applyMatrix4(inverse)
          const r = Math.hypot(x, z / brimRatio)
          if (r < 0.2) return
          const h = y - crownBase - (crownRise * x) / r
          if (h > -0.055 && h < 0.063) {
            outer = Math.max(outer, r + width)
            checked++
          }
        }
        for (let i = 0; i < points.count; i++) {
          p.fromBufferAttribute(points, i)
          check(0)
        }
        for (let i = 0; i < fur.instanceCount; i++) {
          base.fromBufferAttribute(root, i)
          if (base.y < -0.18) continue
          d.fromBufferAttribute(direction, i)
          n.fromBufferAttribute(normal0, i)
          const length = d.length()
          // Match the arched ribbon in the strand vertex shader.
          for (const t of [0, 0.5, 1]) {
            p.copy(base)
              .addScaledVector(d, t)
              .addScaledVector(n, length * (0.21 * t * (1 - t) - 0.009))
            check(weights.getX(i) * (1 - 0.95 * t ** 1.3))
          }
        }
        assert(checked > 1000)
        assert(outer < 0.344, 'hair crosses the inside of the rolled brim at ' + outer)
      }
    } finally {
      k.dispose()
    }
  }
})

test('the thumbs on the Blender work gloves face the body and point forward on opposite hands', () => {
  const k = new Kit()
  try {
    const parts = costume(k, new Group())
    for (const sign of [-1, 1]) {
      const palm = parts[sign === 1 ? 'palm.R' : 'palm.L']
      const pos = (palm.children[0] as Mesh).geometry.attributes.position
      // Isolate the thumb beyond the front knuckle, below the cuff.
      let inside = 0,
        outside = 0
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) > -0.065 || pos.getZ(i) > -0.101) continue
        if (pos.getX(i) * sign < -0.04) inside++
        if (pos.getX(i) * sign > 0.04) outside++
      }
      assert(inside > 20 && outside === 0, 'reversed thumb on ' + palm.name + ' ' + inside + '/' + outside)
    }
  } finally {
    k.dispose()
  }
})

test('curled fingers and thumb straddle the envelope, and the other glove clears the lip and temples', () => {
  const k = new Kit(),
    arms = [new Group(), new Group()]
  try {
    const grips = portraitGrips(
      k,
      arms.map((effector) => ({ effector }))
    )
    const p = v(),
      q = v(),
      a = v(),
      b = v(),
      c = v()
    const tipping = seats.slice(1)
    for (const [i, grip] of grips.entries()) {
      const anchor = arms[i]
      anchor.position.copy(grip.wrist)
      anchor.scale.setScalar(1 / grip.localScale)
      anchor.updateMatrixWorld(true)
      const glove = anchor.getObjectByName('Suede ' + grip.side) as Mesh
      const pos = glove.geometry.attributes.position,
        idx = glove.geometry.index!
      let front = 1,
        back = 1,
        clearance = 1,
        skin = 1
      const sample = () => {
        const { x, y, z } = p.applyMatrix4(glove.matrixWorld)
        if (grip.side === 'L') {
          const gap = Math.max(Math.abs(x) - 0.18, Math.abs(y) - 0.108, Math.abs(z) - 0.0046)
          clearance = Math.min(clearance, gap)
          if (x < 0.17 && Math.abs(y) < 0.107) {
            if (z > 0) front = Math.min(front, gap)
            else back = Math.min(back, gap)
          }
          return
        }
        const r = Math.hypot(x, z / brimRatio),
          f = x / r
        const h = y - crownBase - crownRise * f
        const brim = Math.max(r - 0.379 - peakDepth * f ** 4, Math.abs(h + peakDrop * f ** 3 + 0.0415) - 0.0125)
        const band = Math.max(r - 0.363, -0.03 - h)
        clearance = Math.min(clearance, band, brim)
        for (const seat of tipping) {
          q.copy(p).applyMatrix4(seat)
          skin = Math.min(skin, faceField(q.x, q.y, q.z))
        }
      }
      for (let j = 0; j < pos.count; j++) {
        p.fromBufferAttribute(pos, j)
        sample()
      }
      // A paper edge can cut through a triangle even if all three
      // vertices are on the outside. Include the interior too.
      for (let j = 0; j < idx.count; j += 3) {
        a.fromBufferAttribute(pos, idx.getX(j))
        b.fromBufferAttribute(pos, idx.getX(j + 1))
        c.fromBufferAttribute(pos, idx.getX(j + 2))
        p.copy(a)
          .add(b)
          .add(c)
          .multiplyScalar(1 / 3)
        sample()
      }
      assert(clearance >= 0 && clearance < 0.003, grip.side + ' prop clearance ' + clearance)
      if (grip.side === 'L') assert(front < 0.004 && back < 0.004, 'loose pinch ' + front + '/' + back)
      else assert(skin > 0.004, 'fingers crossing temple at ' + skin)
    }
  } finally {
    k.dispose()
  }
})
