import * as T from 'three'
import { type Kit, type Obj, triangles, v } from '../kit'

type Shape = 'panel' | 'leaf' | 'bud' | 'stem' | 'loaf' | 'cup' | 'clock'
const make: Record<Shape, () => T.BufferGeometry> = {
  panel: () => new T.BoxGeometry(),
  clock: () => new T.CylinderGeometry(0.5, 0.5, 1, 18),
  stem: () => new T.CylinderGeometry(0.5, 0.5, 1, 6),
  cup: () => new T.CylinderGeometry(0.5, 0.366, 1, 12),
  bud: () => new T.IcosahedronGeometry(0.5, 0),
  loaf: () => new T.SphereGeometry(0.5, 9, 6),
  // Narrow folded leaves. The centre vein rises above the two wings.
  leaf: () =>
    triangles(
      [
        0, 0, 0, -0.391, 0.284, 0, 0.391, 0.284, 0, 0, 0.513, 0.18, -0.438, 0.621, -0.05, 0.438, 0.621, -0.05,
        0, 1, -0.199
      ],
      undefined,
      [0, 3, 1, 0, 2, 3, 1, 3, 4, 2, 5, 3, 4, 3, 6, 3, 5, 6]
    )
}

/** Per-instance colours keep the flowers, spines and painted signs down to
 * one draw per shape. Coordinates are relative to the static street root. */
export class Fixtures {
  private groups = new Map<Shape, { model: T.Matrix4; paint: T.Color }[]>()
  private r = new T.Euler()
  private q = new T.Quaternion()
  private at = v()
  private dimensions = v()
  private root = new T.Matrix4()
  private local = new T.Matrix4()
  constructor(
    private kit: Kit,
    private group: Obj
  ) {
    group.updateWorldMatrix(true, false)
    this.root.copy(group.matrixWorld).invert()
  }
  mount(p: Obj) {
    p.updateWorldMatrix(true, false)
    this.local.multiplyMatrices(this.root, p.matrixWorld)
  }
  put(
    shape: Shape,
    c: number,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    pitch = 0,
    yaw = 0,
    roll = 0
  ) {
    const model = new T.Matrix4()
      .compose(
        this.at.set(x, y, z),
        this.q.setFromEuler(this.r.set(pitch, yaw, roll, 'YXZ')),
        this.dimensions.set(w, h, d)
      )
      .premultiply(this.local)
    const arr = this.groups.get(shape) ?? []
    arr.push({ model, paint: new T.Color(c) })
    this.groups.set(shape, arr)
  }
  finish() {
    const solid = this.kit.own(new T.MeshLambertMaterial())
    const foliage = this.kit.own(new T.MeshLambertMaterial({ side: T.DoubleSide }))
    for (const [shape, parts] of this.groups) {
      const geo = this.kit.shape('fixture:' + shape, make[shape])
      const batch = this.kit.own(new T.InstancedMesh(geo, shape === 'leaf' ? foliage : solid, parts.length))
      parts.forEach(({ model, paint }, i) => {
        batch.setMatrixAt(i, model)
        batch.setColorAt(i, paint)
      })
      batch.computeBoundingSphere()
      this.group.add(batch)
    }
    this.groups.clear()
  }
}
