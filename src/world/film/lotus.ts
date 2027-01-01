import * as T from 'three'
import { mesh, random, tau, triangles, type Kit } from '../kit'
import { colors, grain } from '../wet'
import { towerPoint } from './tower'
const { sin, cos, pow } = Math
class Patch {
  pos: number[] = []
  faces: number[] = []
  tint: number[] = []
  uv: number[] = []
  add(x: number, y: number, z: number, u: number, v: number, col: T.Color) {
    const n = this.pos.length / 3
    this.pos.push(x, y, z)
    this.uv.push(u, v)
    col.toArray(this.tint, 3 * n)
    return n
  }
  quad(n: number, r: number) {
    this.faces.push(n, n - 1, n - r, n - 1, n - r - 1, n - r)
  }
  done(k: Kit) {
    const geo = k.own(triangles(this.pos, this.uv, this.faces))
    geo.setAttribute('pigment', new T.Float32BufferAttribute(this.tint, 3))
    return geo
  }
}

const material = (k: Kit, wind: { value: number }) =>
  k.own(
    new T.ShaderMaterial({
      uniforms: { clock: wind },
      side: T.DoubleSide,
      vertexShader: `
    uniform float clock;
    attribute vec3 pigment;
    varying vec3 ink,p,N;
    varying vec2 coord;
    void main(){
      vec3 q=(modelMatrix*vec4(position,1.)).xyz;
      float wave=sin(q.x*1.13+clock*1.82+q.z*.81);
      q.x+=.024*wave;
      q.y+=.023*wave+.023*sin(q.z*2.19+clock*1.68);
      coord=uv;
      ink=pigment;
      p=q;
      N=normalize(mat3(modelMatrix)*normal);
      gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
    }`,
      fragmentShader: `
    varying vec3 ink,p,N;
    varying vec2 coord;
    ${grain}
    void main(){
      vec3 eye=normalize(cameraPosition-p);
      vec3 sun=normalize(vec3(.81,.32,-.569));
      vec3 n=normalize(N);
      float edge=1.-abs(dot(eye,n));
      float strip=sin(59.*coord.x+noise(coord*3.)*4.);
      float fac=(.64+.31*noise(p.xz*32.+p.y*7.1)+.15*noise(p.xz*118.)+.097*strip);
      float lit=abs(dot(n,sun));
      float gloss=pow(abs(dot(normalize(eye+sun),n)),34.);
      float warm=pow(max(0.,-dot(sun,eye)),2.2);
      vec3 shade=vec3(.451,.617,.815)+vec3(1.27,.729,.234)*lit;
      vec3 light=ink*shade*fac+gloss*vec3(.551,.413,.275);
      light+=pow(max(.0,edge),2.)*vec3(.251,.164,.067)*(.36+warm);
      float d=distance(cameraPosition,p);
      light=mix(light,vec3(.118,.218,.199)+vec3(.44,.149,.057)*warm,1.-exp(-.000067*d*d));
      gl_FragColor=vec4(light,1.);
      ${colors}
    }`
    })
  )

function flower(patch: Patch, x: number, y: number, z: number, r: number, seed: number) {
  const white = seed > 0.7
  const root = new T.Color(0xffd168)
  const middle = new T.Color(white ? 0xffffed : 0xffe3db)
  const edge = new T.Color(white ? 0xffdecd : 0xe85775)
  for (let petal = 0; petal < 17; petal++) {
    const a = 2.39996 * petal,
      loosen = petal / 17
    const radius = r * (0.21 + 0.87 * loosen)
    for (let i = 0; i <= 6; i++) {
      const t = i / 6
      const len = radius * (0.11 + 0.97 * t)
      const color = middle
        .clone()
        .lerp(edge, t * t)
        .lerp(root, 0.68 * (1 - t) ** 4)
      for (let j = 0; j <= 4; j++) {
        const u = j * 0.5 - 1
        const spread = radius * 0.32 * pow(Math.max(0, sin(t * 3.14159)), 0.68) * u
        const height = r * ((1 - loosen) * 1.14 * t + 0.382 * t * t + 0.13 * u * u * sin(3.14 * t))
        const n = patch.add(
          x + sin(a) * len + cos(a) * spread,
          y + height,
          z + cos(a) * len - sin(a) * spread,
          t * 0.181,
          u,
          color
        )
        if (i && j) patch.quad(n, 5)
      }
    }
  }
}
function clusters(p: Patch, x: number, z: number, rng: () => number) {
  const pigments = [0x16523f, 0x28745d, 0x638a3b, 0x497031, 0x254534, 0x678237, 0x36603e]
  for (let i = 0; i < 69; i++) {
    const a = tau * rng(),
      r = 0.256 + rng() * 0.321
    const px = x + sin(a) * rng() * 2.11,
      pz = z + cos(a) * rng() * 4.21
    if (px < 0.29) continue
    const y = -0.444 + rng() ** 3 * 0.37
    const base = new T.Color(pigments[i % pigments.length])
    const spin = tau * rng()
    for (let j = 0; j <= 24; j++) {
      const q = spin + 0.253 * j
      const w = 1 + 0.14 * sin(3 * q + px) + 0.03 * cos(q * 7 - pz)
      for (let n = 0; n <= 3; n++) {
        const f = n / 3
        const h = y + f * f * r * (0.12 + 0.147 * sin(q * 5 + px) + 0.222 * cos(q + spin))
        const index = p.add(
          px + r * sin(q) * w * f,
          h,
          pz + r * cos(q) * w * f,
          q * 1.219,
          f,
          base.clone().multiplyScalar(1.25 - 0.252 * f + (j % 2) * 0.169)
        )
        if (n && j) p.quad(index, 4)
      }
    }
    if (i % 5 === 0) {
      const high = y + 0.211 + rng() * 0.366
      for (let j = 0; j <= 5; j++) {
        const a = (j * tau) / 5
        const x0 = px + sin(a) * 0.009,
          z0 = pz + cos(a) * 0.009
        p.add(x0, -0.511, z0, 0.56, 0, base)
        const index = p.add(x0, high, z0, 0.56, 1, base)
        if (j) p.quad(index, 2)
      }
      flower(p, px, high, pz, 0.17 + 0.061 * rng(), rng())
    }
  }
}

/** Tiny facets around the distant tree line break up the skyline in the telephoto view. */
function* treeline(k: Kit, root: T.Group, mat: T.Material) {
  const p = new Patch(),
    rng = random(334)
  const pigment = [0x27482b, 0x2f492b, 0x405a39, 0x385534, 0x223a2e, 0x984c19, 0x853619]
  for (let i = 0; i < 230; i++) {
    if (i && i % 80 === 0) yield
    const a = i * 2.4
    const r = 8 + rng() * 6.4
    const X = towerPoint.x + sin(a) * r,
      Z = towerPoint.z + cos(a) * r
    const y0 = 0.8 + rng() ** 1.55 * 4.41
    const color = new T.Color(pigment[i % 7])
    for (let j = 0; j < 230; j++) {
      const s = rng() * tau,
        d = rng() * 2.4
      const x = X + d * sin(s),
        z = Z + d * cos(s)
      const y = y0 + 0.95 - d * d * 0.194 + rng() * 0.471
      const tint = color.clone().multiplyScalar(0.7 + rng() * 0.87)
      const f = 0.071 + 0.134 * rng()
      const u = p.add(x - f, y, z - f, 0, 0, tint)
      p.add(x + f, y - 0.103, z - f, 0, 1, tint)
      p.add(x, y + 1.83 * f, z + f, 1, 1, tint)
      p.faces.push(u, u + 1, u + 2)
    }
  }
  yield
  mesh(root, p.done(k), mat)
}
export function* lotus(k: Kit, root: T.Group) {
  const clock = { value: 0 }
  const mat = material(k, clock)
  const rng = random(391)
  const beds: { z: number; m: T.Mesh }[] = []
  const positions = [
    [-54, 1.9],
    [-47, 2.4],
    [-27, 2.3],
    [-19, 1.46],
    [-9.3, 2.17],
    [-4, 2.71],
    [1.1, 2.47],
    [9, 1.91],
    [14.6, 2.3],
    [19.8, 2.2],
    [28, 2.67],
    [40, 2.67],
    [53, 2.71]
  ]
  for (const [z, x] of positions) {
    const patch = new Patch()
    clusters(patch, x, z, rng)
    beds.push({ z, m: mesh(root, patch.done(k), mat) })
    if (beds.length % 2 === 0) yield
  }
  yield
  yield* treeline(k, root, mat)
  return (eye: T.Vector3, t: number) => {
    clock.value = t
    for (const { m, z } of beds) m.visible = Math.abs(z - eye.z) < 31
  }
}
