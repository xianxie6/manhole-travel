import * as T from 'three'
import { mesh, tau, v } from '../kit'
import { brush, c, ease } from './sculpt'
import { velvetSkin } from './velvet'

// A continuous sweep around the bent elbow. The rings and the fur are
// carried by the very same moving frames, down to the rim of the glove.
export function sleeve(k, root, chain, onRight, lights) {
  for (const node of [chain.upper, chain.lower]) for (const o of node.children) if (o.isMesh) o.visible = false
  const rows = 28,
    sides = 32,
    length = 0.469
  const positions = [],
    colors = [],
    indices = []
  const shade = c(0x613929)
  for (let j = 0; j <= rows; j++) {
    const t = j / rows
    const radius = 0.106 + 0.01 * Math.sin(t * Math.PI) - 0.03 * ease(0.55, 1, t)
    for (let i = 0; i < sides; i++) {
      const a = (i * tau) / sides
      positions.push(Math.cos(a) * radius, length * t, Math.sin(a) * radius)
      shade
        .clone()
        .multiplyScalar(0.79 + 0.21 * ease(0, 0.29, t) - 0.11 * ease(0.9, 1, t))
        .toArray(colors, colors.length)
      if (j) {
        const n = (j - 1) * sides + i,
          next = (j - 1) * sides + ((i + 1) % sides)
        indices.push(n, n + sides, next, n + sides, next + sides, next)
      }
    }
  }
  const g = k.own(new T.BufferGeometry())
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const skin = mesh(root, g, k.own(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })))
  skin.name = onRight ? 'Salute arm' : 'Letter arm'
  skin.frustumCulled = false
  skin.receiveShadow = skin.castShadow = true
  velvetSkin(skin, lights, true)
  const coat = brush(
    k,
    skin,
    12500,
    onRight ? 381 : 382,
    (x, y, z, d) => {
      const f = 1 - ease(0.868, 0.978, y / length)
      if (f < 0.04) return
      d.set(-z * 0.7, 1, x * 0.7)
      return [0.0285 * f, 0.00102, 0.886, 0.42, 0.212, true]
    },
    lights
  )
  coat.material.defines = { SABLE: 1 }
  const frames = new Float32Array((rows + 1) * 12)
  const base = Array.from({ length: rows + 1 }, (_, j) => j / rows)
  function follow(pos, normal, fibre) {
    const ref = pos.array
    const knots = new Float32Array(ref.length / 3)
    for (let i = 0; i < knots.length; i++) knots[i] = Math.min(rows - 0.0001, (ref[i * 3 + 1] * rows) / length)
    return [pos, normal, fibre].filter(Boolean).map((attr, p) => {
      attr.setUsage(T.DynamicDrawUsage)
      const data = attr.array,
        initial = data.slice()
      return () => {
        for (let i = 0, j = 0; i < knots.length; i++, j += 3) {
          const t = knots[i],
            m = Math.floor(t),
            s = t - m,
            a = 12 * m
          const x = initial[j],
            y = p ? initial[j + 1] : 0,
            z = initial[j + 2]
          for (let h = 0; h < 3; h++) {
            const b = a + 4 * h
            const left = frames[b] * x + frames[b + 1] * y + frames[b + 2] * z + (p ? 0 : frames[b + 3])
            const right =
              frames[b + 12] * x + frames[b + 13] * y + frames[b + 14] * z + (p ? 0 : frames[b + 15])
            data[j + h] = left + (right - left) * s
          }
        }
        attr.needsUpdate = true
      }
    })
  }
  const { position, normal } = g.attributes
  const hair = coat.geometry.attributes
  const update = [...follow(position, normal), ...follow(hair.root, hair.normal0, hair.direction)]
  const path = new T.CubicBezierCurve3(),
    tangent = v(),
    side = v(),
    out = v(),
    center = v(),
    perp = v()
  return (start, elbow, wrist, axis, pct) => {
    path.v0.copy(start)
    path.v0.x *= 0.693
    path.v0.y += 0.009
    path.v1.lerpVectors(start, elbow, 0.667)
    path.v1.y -= onRight ? 0.082 : 0.008
    path.v1.z += onRight ? 0.048 : 0.055
    path.v2.copy(elbow)
    path.v2.x += onRight ? 0.064 : -0.046
    path.v2.y -= onRight ? 0.031 : 0.024
    path.v3.copy(wrist).addScaledVector(axis, 0.009)
    perp.subVectors(path.v2, start).cross(side.subVectors(wrist, start)).normalize()
    for (let i = 0; i <= rows; i++) {
      path.getPoint(base[i], center)
      path.getTangent(base[i], tangent)
      side.crossVectors(tangent, perp).normalize()
      out.crossVectors(side, tangent)
      const o = i * 12
      for (let d = 0; d < 3; d++) {
        const n = o + 4 * d
        frames[n] = side.getComponent(d)
        frames[n + 1] = tangent.getComponent(d)
        frames[n + 2] = out.getComponent(d)
        frames[n + 3] = center.getComponent(d)
      }
    }
    for (const step of update) step()
    coat.geometry.instanceCount = Math.floor(coat.userData.fibre * pct)
  }
}
