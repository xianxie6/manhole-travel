import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Obj = T.Object3D
export type Paint = T.Material | string | number
export const pi = Math.PI,
  tau = pi * 2
export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const color = (c: T.ColorRepresentation) => new T.Color(c)
export function random(seed: number) {
  let s = (seed | 0) >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}
export function group(parent: Obj, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
export type Ctx = CanvasRenderingContext2D
export function drawTex(w: number, h: number, draw: (ctx: Ctx, w: number, h: number) => void, repeat = false) {
  const c = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')! as Ctx
  draw(ctx, w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export function ramp(ctx: Ctx, y: number, h: number, stops: string[]) {
  const g = ctx.createLinearGradient(0, y, 0, h)
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c))
  return g
}
export function mesh<G extends T.BufferGeometry, M extends T.Material>(
  parent: Obj,
  geo: G,
  mat: M,
  x = 0,
  y = 0,
  z = 0
) {
  const m = new T.Mesh(geo, mat)
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
export function glaze(parent: Obj, txt: string, mat: Paint = '#f8c475') {
  parent.name = txt
  return mat
}
export function triangles(p: number[], uv?: number[], idx?: number[], normals?: number[]) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv ?? new Array((p.length / 3) * 2).fill(0), 2))
  if (idx) g.setIndex(idx)
  if (normals) g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  else g.computeVertexNormals()
  return g
}
/** Owns a scene's disposable resources. Shared source bitmaps and HDR lighting live in Stage. */
export class Kit {
  private geom = new Map<string, T.BufferGeometry>()
  private mats = new Map<string, T.Material>()
  private owned = new Set<{ dispose(): void }>()
  private unitUp = v(0, 1, 0)
  own<A extends { dispose(): void }>(asset: A) {
    this.owned.add(asset)
    return asset
  }
  dispose() {
    for (const a of this.owned) a.dispose()
    this.owned.clear()
    this.geom.clear()
    this.mats.clear()
  }
  shape(key: string, create: () => T.BufferGeometry) {
    if (!this.geom.has(key)) this.geom.set(key, this.own(create()))
    return this.geom.get(key)!
  }
  mat(hex: Paint, rough = 0.64, metal = 0, tex?: T.Texture): T.Material {
    if (typeof hex === 'object') return hex
    const key = hex + ':' + rough + ':' + metal + ':' + (tex?.uuid ?? '')
    if (!this.mats.has(key))
      this.mats.set(
        key,
        this.own(
          new T.MeshStandardMaterial({ color: hex, metalness: metal, roughness: rough, map: tex ?? null })
        )
      )
    return this.mats.get(key)!
  }
  lambert(hex: string | number) {
    const key = 'l' + hex
    if (!this.mats.has(key)) this.mats.set(key, this.own(new T.MeshLambertMaterial({ color: hex })))
    return this.mats.get(key)!
  }
  lit(c: string | number, power = 1) {
    const key = 'e' + c + ':' + power
    if (!this.mats.has(key))
      this.mats.set(key, this.own(new T.MeshBasicMaterial({ color: color(c).multiplyScalar(power) })))
    return this.mats.get(key)!
  }
  box(parent: Obj, mat: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0, round = 0) {
    const g = round
      ? this.shape('r' + [w, h, d, round].join(':'), () => new RoundedBoxGeometry(w, h, d, 2, round))
      : this.shape('box', () => new T.BoxGeometry())
    const m = mesh(parent, g, this.mat(mat), x, y, z)
    if (!round) m.scale.set(w, h, d)
    return m
  }
  ball(parent: Obj, mat: Paint, rx: number, ry: number, rz: number, x = 0, y = 0, z = 0, n = 16) {
    const m = mesh(
      parent,
      this.shape('s' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.65))),
      this.mat(mat),
      x,
      y,
      z
    )
    m.scale.set(rx, ry, rz)
    return m
  }
  cyl(parent: Obj, mat: Paint, rt: number, rb: number, h: number, x = 0, y = 0, z = 0, n = 16, open = false) {
    const ratio = rb > 0 ? rt / rb : 0
    const m = mesh(
      parent,
      this.shape('c' + [ratio, n, open].join(':'), () => new T.CylinderGeometry(ratio, 1, 1, n, 1, open)),
      this.mat(mat),
      x,
      y,
      z
    )
    m.scale.set(rb, h, rb)
    return m
  }
  ring(parent: Obj, mat: Paint, r: number, tube: number, x = 0, y = 0, z = 0, n = 32, arc = tau) {
    const m = mesh(
      parent,
      this.shape('t' + [tube / r, n, arc].join(':'), () => new T.TorusGeometry(1, tube / r, 8, n, arc)),
      this.mat(mat),
      x,
      y,
      z
    )
    m.scale.setScalar(r)
    return m
  }
  bar(parent: Obj, mat: Paint, r: number, p1: T.Vector3, p2: T.Vector3, n = 8, r2 = r) {
    const dir = p2.clone().sub(p1)
    const m = this.cyl(parent, mat, r2, r, dir.length(), 0, 0, 0, n)
    m.position.lerpVectors(p1, p2, 0.5)
    m.quaternion.setFromUnitVectors(this.unitUp, dir.normalize())
    return m
  }
  beam(parent: Obj, mat: Paint, w: number, d: number, p1: T.Vector3, p2: T.Vector3) {
    const dir = p2.clone().sub(p1)
    const m = this.box(parent, mat, w, dir.length(), d)
    m.position.lerpVectors(p1, p2, 0.5)
    m.quaternion.setFromUnitVectors(this.unitUp, dir.normalize())
    return m
  }
  tube(parent: Obj, mat: Paint, r: number, path: T.Vector3[], n = 7, steps = 12, loop = false) {
    const curve = new T.CatmullRomCurve3(path, loop)
    return mesh(parent, this.own(new T.TubeGeometry(curve, steps, r, n, loop)), this.mat(mat))
  }
  plane(parent: Obj, mat: Paint, w: number, h: number, x = 0, y = 0, z = 0) {
    const m = mesh(
      parent,
      this.shape('p', () => new T.PlaneGeometry()),
      this.mat(mat),
      x,
      y,
      z
    )
    m.scale.set(w, h, 1)
    return m
  }
  private soft?: T.Texture
  softMap() {
    this.soft ??= this.own(
      drawTex(128, 128, (ctx) => {
        const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
        for (const [t, a] of [
          [0, 1],
          [0.094, 0.84],
          [0.23, 0.45],
          [0.45, 0.16],
          [0.76, 0.033],
          [1, 0]
        ])
          g.addColorStop(t, 'rgba(255,255,255,' + a + ')')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 128, 128)
      })
    )
    return this.soft
  }
  glow(parent: Obj, col: string, x: number, y: number, z: number, w: number, h = w, opacity = 0.7) {
    const key = 'glow' + col + opacity
    if (!this.mats.has(key))
      this.mats.set(
        key,
        this.own(
          new T.SpriteMaterial({
            map: this.softMap(),
            color: col,
            transparent: true,
            blending: T.AdditiveBlending,
            depthWrite: false,
            opacity,
            fog: false
          })
        )
      )
    const s = new T.Sprite(this.mats.get(key) as T.SpriteMaterial)
    parent.add(s)
    s.position.set(x, y, z)
    s.scale.set(w, h, 1)
    return s
  }
  shadow(parent: Obj, w: number, d: number, x = 0, y = 0.01, z = 0, strength = 0.82) {
    const k = 'shadow' + strength
    if (!this.mats.has(k))
      this.mats.set(
        k,
        this.own(
          new T.MeshBasicMaterial({
            map: this.softMap(),
            color: '#080711',
            transparent: true,
            depthWrite: false,
            opacity: strength
          })
        )
      )
    const shadow = this.plane(parent, this.mats.get(k)!, w, d, x, y, z)
    shadow.rotation.x = -pi / 2
    return shadow
  }
  /** Compact the static children of a rigid part; never batch nodes with animated transforms. */
  batch(root: Obj, instance = true) {
    root.updateWorldMatrix(true, true)
    const inv = root.matrixWorld.clone().invert()
    const groups = new Map<string, T.Mesh<T.BufferGeometry, T.Material>[]>()
    root.traverse((node) => {
      if (
        !(node instanceof T.Mesh) ||
        node instanceof T.InstancedMesh ||
        Array.isArray(node.material) ||
        node.material.isShaderMaterial ||
        node.material.transparent
      )
        return
      const key = node.material.uuid + ':' + (instance ? node.geometry.uuid : '')
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(node as T.Mesh<T.BufferGeometry, T.Material>)
    })
    const temp = new T.Matrix4()
    for (const list of groups.values()) {
      if (list.length < 2) continue
      const { geometry, material } = list[0]
      if (instance) {
        const batch = this.own(new T.InstancedMesh(geometry, material, list.length))
        list.forEach((o, i) => {
          batch.setMatrixAt(i, temp.multiplyMatrices(inv, o.matrixWorld))
          o.removeFromParent()
        })
        batch.computeBoundingSphere()
        root.add(batch)
      } else {
        const sources = list.map((o) => {
          // A geometry subclass can rebuild an entire default mesh in clone()
          // before replacing all its attributes. The merge only needs the buffers.
          const geom = o.geometry.index ? o.geometry.toNonIndexed() : new T.BufferGeometry().copy(o.geometry)
          geom.applyMatrix4(temp.multiplyMatrices(inv, o.matrixWorld))
          o.removeFromParent()
          return geom
        })
        const merged = mergeGeometries(sources)
        sources.forEach((source) => source.dispose())
        mesh(root, this.own(merged), material)
      }
    }
  }
}
