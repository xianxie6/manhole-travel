import * as T from 'three'
import { group, mesh, random, tau, v, triangles, type Kit } from '../kit'
import { Carpentry, BARK, STONE, MOSS } from './carpentry'
import type { Layout } from '../../game/street'
import { colors } from '../wet'

const { sin, cos, max } = Math
// Double-sided, bent leaves. Each tip carries a separate distance to the nearest twig.
function leafMaterial(k: Kit, light: T.Texture, wind: { value: number }, lake: boolean) {
  return k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { lamp: { value: light }, wind },
      vertexShader: `
    attribute vec4 blade;
    varying vec3 glow;
    uniform sampler2D lamp;
    uniform float wind;
    void main(){
      vec3 p=(modelMatrix*vec4(position,1.)).xyz;
      vec3 n=normalize(mat3(modelMatrix)*normal);
      float x=sin(wind*1.39+p.x*.67+p.y*1.26+p.z*.86);
      float sway=blade.w*(.116*x+.023*sin(2.32*wind+4.9*p.y+.71*p.z));
      p.xz+=vec2(sway,.46*sway);
      ${
        lake
          ? `
      // The wet tips overhang the water, the promenade side is pruned
      // above eye height. The short flowers keep their ground-level profile.
      float path=1.-smoothstep(-1.86,-.09,p.x);
      p.y+=path*max(0.,2.945-p.y)*.956*smoothstep(.183,.681,blade.w);
      `
          : ''
      }
      vec3 tint=texture2D(lamp,p.xz/128.+.5).xyz;
      float reach=1.-smoothstep(1.,4.2,p.y);
      vec3 sun=normalize(vec3(-.47,.78,-.16));
      float bright=abs(dot(sun,n));
      vec3 eye=cameraPosition-p;
      float wax=pow(abs(dot(normalize(normalize(eye)+sun),n)),18.);
      vec3 base=blade.rgb;
      glow=base*(vec3(.26,.36,.523)+bright*vec3(.38,.56,.95)+tint*tint*reach*vec3(1.434,.79,.562));
      glow+=vec3(.162,.209,.237)*wax;
      float low=smoothstep(2.,6.,p.y);
      glow+=vec3(.71,.413,.074)*pow(bright,6.)*(1.-low)*(.19+.63*tint.r);
      glow=mix(glow,vec3(.061,.119,.155),1.-exp(-.00019*dot(eye,eye)));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
      fragmentShader: `
    varying vec3 glow;
    void main(){
      gl_FragColor=vec4(glow,1.);
      ${colors}
    }`
    })
  )
}
type Vec = T.Vector3
const up = v(0, 1, 0)
class Foliage {
  data: number[] = []
  vertices: number[] = []
  index: number[] = []
  leaf(p: Vec, tip: Vec, axis: Vec, width: number, col: T.Color, rate: number, curl = 0.22) {
    const i = this.vertices.length / 3
    const mid = p.clone().lerp(tip, 0.398)
    mid.y += curl * width
    const a = mid.clone().addScaledVector(axis, width),
      b = mid.clone().addScaledVector(axis, -width)
    this.vertices.push(...p.toArray(), ...a.toArray(), ...tip.toArray(), ...b.toArray())
    for (const [bright, motion] of [
      [0.34, 0.78],
      [0.83, 0.94],
      [1.33, 1.19],
      [1, 0.94]
    ]) {
      this.data.push(col.r * bright, col.g * bright, col.b * bright, rate * motion)
    }
    this.index.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  finish(k: Kit) {
    const geo = k.own(triangles(this.vertices, undefined, this.index))
    geo.setAttribute('blade', new T.Float32BufferAttribute(this.data, 4))
    geo.computeBoundingSphere()
    geo.boundingSphere!.radius += 0.3
    return geo
  }
}

function willow(c: Carpentry, mat: T.Material, seed: number, far = false) {
  const k = c.k,
    p = new T.Group(),
    rng = random(seed)
  const bark = c.paint(0x39291b, BARK),
    green = c.paint(0x3a4220, MOSS)
  const wood = group(p)
  const leaves = new Foliage()
  const lance = [0x2d4b23, 0x454a16, 0x6e711f, 0x323c17, 0x3d5224, 0x647120, 0x2b4520, 0x6d7634, 0x8b902c].map(
    (col) => new T.Color(col)
  )
  const stem = v(0.38, 3.2, 0.264)
  const trunk = new T.CatmullRomCurve3([
    v(0, -0.13, 0),
    v(-0.072, 0.389, 0.041),
    v(0.016, 1.296, 0.045),
    v(0.297, 2.158, 0.183),
    stem,
    v(0.75, 4.16, 0.13),
    v(0.74, 5.09, 0.2)
  ])
  const points = trunk.getPoints(far ? 6 : 16)
  const r = (i: number) => 0.239 * (1 - i / (points.length + 0.53)) + 0.058 + 0.062 * max(0, 1 - i / 2)
  for (let i = 1; i < points.length; i++) k.bar(wood, bark, r(i - 1), points[i - 1], points[i], 10, r(i))
  if (!far)
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14
      let prev = v(cos(a) * 0.418, 0, sin(a) * 0.389)
      const count = i % 2 === 0 ? points.length : 4 + Math.floor(rng() * 8)
      for (let j = 1; j < count; j++) {
        const b = a + 0.18 * j
        const next = points[j].clone().add(v(cos(b) * r(j) * 0.91, 0, sin(b) * r(j) * 0.91))
        k.bar(wood, i % 3 === 0 ? green : bark, 0.038 * (1 - j / 22), prev, next, 5, 0.034 * (1 - j / 22))
        prev = next
      }
    }
  // Splitting boughs and irregular strings of hanging, lance-shaped leaves.
  for (let i = 0; i < 13; i++) {
    const a = i * 2.399 + 0.42 * rng()
    const start = trunk.getPoint(0.38 + 0.52 * (i / 13))
    const d = 1.74 + 1.47 * rng()
    const end = v(d * cos(a), 4.52 + 2.164 * (i / 13) + rng() * 0.53, d * sin(a))
    const mid = start
      .clone()
      .lerp(end, 0.48)
      .add(v(0.36 * rng() - 0.18, 0.42, 0.31 * rng() - 0.2))
    const twig = c.paint(0x30241b, BARK)
    k.bar(wood, bark, 0.106, start, mid, 7, 0.069)
    k.bar(wood, twig, 0.072, mid, end, 6, 0.031)
    for (let j = 0; j < 5; j++) {
      const b = a + (j - 2) * 0.374 + 0.24 * rng()
      const fork = mid.clone().lerp(end, 0.18 + 0.193 * j)
      const reach = 0.65 + 0.868 * rng()
      const q = fork.clone().add(v(reach * cos(b), 0.36 + rng() * 0.48, reach * sin(b)))
      k.bar(wood, twig, 0.032, fork, q, 4, 0.013)
      const count = far ? 3 : 6
      for (let h = 0; h < count; h++) {
        const spray = q
          .clone()
          .lerp(fork, rng() * 0.71)
          .add(v((rng() - 0.5) * 0.61, rng() * 0.296, (rng() - 0.5) * 0.69))
        const water = spray.x > -0.3
        const drop = Math.min(
          spray.y - (water ? 1.34 : 2.63),
          (0.459 + 0.55 * rng()) * (2.36 + cos(b * 0.61) * 0.403 + rng() * 1.25)
        )
        const n = far ? 8 : Math.ceil(11.5 * drop)
        const arc = 0.12 + 0.18 * rng(),
          w = 0.091 + 0.23 * rng()
        let prev = spray
        const colour = lance[Math.floor(rng() * lance.length)]
        for (let m = 1; m <= n; m++) {
          const u = m / n,
            drift = sin(u * 1.79)
          const dx = 0.064 * sin(u * 6.1 + a)
          const f = spray
            .clone()
            .add(v(cos(b) * arc * drift + dx, -drop * u, sin(b) * arc * drift + 0.047 * cos(u * 5 + a)))
          const angle = m * 2.399 + b + h
          const end = f
            .clone()
            .add(v(cos(angle) * w, -(0.197 + 0.241 * rng()) * (far ? 1.44 : 1), sin(angle) * w))
          const width = (far ? 0.069 : 0.031) * (0.56 + 0.766 * rng())
          leaves.leaf(prev, end, v(-sin(angle), 0, cos(angle)), width, colour, 0.17 + 0.81 * u)
          if (m % 3 === 0 && !far)
            leaves.leaf(prev.clone().lerp(spray, 0.18), f, v(0.71, 0.19, 0.3), 0.011, lance[1], 0.39 * u)
          prev = f
        }
      }
    }
  }
  c.pack(wood)
  mesh(p, leaves.finish(k), mat)
  return p
}

function hydrangea(c: Carpentry, mat: T.Material, seed: number) {
  const k = c.k,
    p = new T.Group(),
    rng = random(seed)
  const container = c.paint(0x837e74, STONE)
  const rim = c.paint(0xb2a99a, STONE)
  k.box(p, container, 1.17, 0.626, 1.535, 0, 0.303, 0)
  k.box(p, rim, 1.186, 0.078, 1.55, 0, 0.5, 0)
  k.box(p, c.paint(0x273416, MOSS), 1.099, 0.042, 1.46, 0, 0.613, 0)
  const leaves = new Foliage()
  const stems = [0x31591f, 0x203a13, 0x446622, 0x65721c, 0x2c3b14].map((x) => new T.Color(x))
  const blossoms = [0xa8b4fc, 0x6c78be, 0x867cc8, 0xb5a3ee, 0xa5beff, 0xc494ab].map((x) => new T.Color(x))
  for (let i = 0; i < 19; i++) {
    const x = (rng() - 0.5) * 0.894,
      z = (rng() - 0.5) * 1.25
    const base = v(x, 0.6, z),
      top = v(x * 1.286, 0.852 + 0.47 * rng(), z * 1.163)
    k.bar(p, c.paint(0x394a16, MOSS), 0.015, base, top, 4)
    for (let j = 0; j < 17; j++) {
      const u = j / 17,
        a = j * 2.399 + i * 1.557
      const start = base.clone().lerp(top, u)
      const w = 0.151 + 0.173 * rng()
      const end = start.clone().add(v(w * cos(a), 0.188 * u - 0.134 * rng(), w * sin(a)))
      leaves.leaf(
        start,
        end,
        v(-sin(a), 0.31 * rng() - 0.152, cos(a)),
        w * 0.306,
        stems[Math.floor(rng() * 5)],
        0.056,
        1.09
      )
    }
    if (i % 5 === 0) continue
    const rad = 0.088 + 0.103 * rng()
    for (let j = 0; j < 64; j++) {
      const a = j * 2.399,
        vertical = 1 - j / 47
      const radial = Math.sqrt(1 - vertical ** 2)
      const dir = v(cos(a) * radial, vertical, sin(a) * radial)
      const tang = dir.clone().cross(up).normalize()
      if (j === 0) tang.set(1, 0, 0)
      const bit = dir.clone().cross(tang)
      const start = top.clone().addScaledVector(dir, rad * (0.764 + 0.296 * rng()))
      const col = blossoms[Math.floor(rng() * blossoms.length)]
      for (let h = 0; h < 4; h++) {
        const az = a + (h * tau) / 4
        const end = start
          .clone()
          .addScaledVector(tang, 0.043 * cos(az))
          .addScaledVector(bit, 0.043 * sin(az))
          .addScaledVector(dir, 0.016)
        leaves.leaf(
          start,
          end,
          tang.clone().multiplyScalar(sin(az)).addScaledVector(bit, -cos(az)),
          0.024,
          col,
          0.06,
          0.06
        )
      }
    }
  }
  c.pack(p)
  mesh(p, leaves.finish(k), mat)
  return p
}

export function gardens(c: Carpentry, parent: T.Group, l: Layout) {
  const wind = { value: 0 }
  const mat = leafMaterial(c.k, c.pools, wind, l.city.name === '杭州')
  const close = willow(c, mat, 40),
    far = willow(c, mat, 40, true)
  const bed = hydrangea(c, mat, 437)
  const trees: T.Group[] = [],
    pots: T.Group[] = []
  const rng = random(204)
  function plant(x: number, z: number, angle: number, scale: number) {
    const g = group(parent, x, 0, z)
    g.rotation.y = angle
    g.scale.setScalar(scale)
    g.add(close.clone(), far.clone())
    trees.push(g)
  }
  for (const d of l.decor) {
    plant(d.x, d.z, d.x === -0.96 ? 0 : rng() * tau, d.x === -0.96 ? 1.07 : 0.872 + 0.271 * rng())
  }
  for (const shop of l.markets) {
    const box = bed.clone()
    box.position.set(shop.front + 0.75 * shop.side, 0, shop.z + 3)
    box.rotation.y = shop.side === -1 ? Math.PI : 0
    parent.add(box)
    pots.push(box)
  }
  for (let i = 0; i < 18; i++) {
    const z = i % 2 ? 64 : -64
    const x = -53 + (i >> 1) * 13
    if (l.lake && x > -1) continue
    plant(x, z, tau * rng(), 0.87 + rng() * 0.58)
  }
  return (pos: T.Vector3, t: number) => {
    wind.value = t
    for (const tree of trees) {
      const distance = tree.position.distanceToSquared(pos)
      tree.visible = distance < 72 ** 2
      tree.children[0].visible = distance < 21 ** 2
      tree.children[1].visible = !tree.children[0].visible
    }
    for (const pot of pots) pot.visible = pot.position.distanceToSquared(pos) < 43 ** 2
  }
}
