import * as T from 'three'
import { v, pi, tau, mesh, triangles, random } from '../kit'
import { colors, grain } from '../wet'
import { worldVertex } from './assembly'
import type { ClockUniform, Workshop } from '../chambers'

/** Sandstone and ice have real side relief, not just a normal-map change. */
export function roughRadius(s: number, a: number, seed: number, amplitude: number) {
  const relief =
    0.34 * Math.sin(2.62 * s + a * 5.32 + seed) +
    0.33 * Math.cos(s * 0.866 + a * 12.119 + seed * 0.173) +
    0.19 * Math.sin(2.583 * s + a * 16.385) +
    0.116 * Math.cos(6.335 * s - a * 36.819) +
    0.074 * Math.cos(9.264 * s + a * 52.923)
  return (
    4.72 +
    amplitude *
      (relief - 0.091) *
      Math.min(1, Math.max(0, (Math.abs(a) - 0.22) * 5.4)) *
      Math.min(1, Math.max(0, (2.3 - Math.abs(a)) * 3.98))
  )
}

export function rubble(host: Workshop, stone: T.Material, seed: number) {
  const { k } = host,
    rng = random(153 + seed * 1061)
  const part = new T.Group()
  const points: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const pebble = new T.IcosahedronGeometry(1, 1)
  const raw = pebble.attributes.position
  for (let j = 0; j < 78; j++) {
    const r = 0.073 + 0.538 * Math.pow(rng(), 2.72),
      x = (rng() < 0.5 ? -1 : 1) * (3.412 + 0.456 * rng() + r * 0.3),
      z = (rng() - 0.5) * 12
    const h = 0.433 + 1.061 * rng(),
      id = 0.113 + 0.749 * rng(),
      stoneShade = 0.55 + rng() * 0.37
    const w = 1.16 + rng()
    for (let i = 0; i < raw.count; i++) {
      const px = raw.getX(i),
        py = raw.getY(i),
        pz = raw.getZ(i)
      const span = r * (0.87 + 0.29 * Math.cos(px * 3.17 - py * 2.55 + pz * 1.372 + id * 82))
      idx.push(points.length / 3)
      points.push(x + px * span, py * h * span + 0.21 * r, z + w * pz * span)
      uv.push(id, stoneShade + 0.39 * py)
    }
  }
  pebble.dispose()
  mesh(part, k.own(triangles(points, uv, idx)), stone)
  return part
}

export function icefall(host: Workshop, seed: number) {
  const { k, fog } = host,
    rng = random(51401 + seed * 841)
  const m = k.own(
    new T.ShaderMaterial({
      uniforms: { mist: { value: fog.color } },
      vertexShader: worldVertex,
      side: T.DoubleSide,
      fragmentShader: `
     varying vec2 st; varying vec3 axis,world;
     uniform vec3 mist;
     ${grain}
     void main(){
      vec3 E=cameraPosition-world;
      float f=noise(world.xy*14.2+world.z*.731);
      vec3 n=normalize(axis+vec3(.03,-.06,.096)*f);
      vec3 reflected=reflect(normalize(-E),n);
      float spec=pow(max(0.,reflected.y),4.);
      float edge=pow(1.-min(1.,abs(dot(n,normalize(E)))),2.);
      float streak=pow(abs(sin(reflected.x*5.46+reflected.z*2.5)),8.);
      vec3 tint=mix(vec3(.024,.089,.151),vec3(.339,.722,.879),st.y);
      tint+=vec3(.241,.752,1.08)*(edge*.429+spec*1.08+.41*streak);
      float ground=smoothstep(.5,.98,st.y);
      tint+=vec3(.34,.415,.51)*ground;
      tint*=.74+.536*f;
      gl_FragColor=vec4(mix(tint,mist,1.-exp(-.00072*dot(E,E))),1.);
      ${colors}
     }`
    })
  )
  const group0 = new T.Group()
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (let i = 0; i < 112; i++) {
    const side = rng() < 0.5 ? -1 : 1
    const x = side * (1.84 + rng() * 2.04),
      z = 2.761 * (rng() - 0.5)
    const y = 3.19 + Math.sqrt(4.7 ** 2 - x * x) + 0.37
    const len = 0.831 + rng() ** 2 * (0.67 + 0.44 * Math.abs(x))
    const radius = 0.056 + 0.066 * len
    const shift = rng() * 0.136 - 0.068,
      turn = tau * rng()
    for (let j = 0; j < 4; j++) {
      const h = j / 3
      for (let w = 0; w <= 6; w++) {
        const a = turn + (tau * w) / 6
        const r = radius * (0.014 + h ** 0.86 * 0.98 + 0.035 * rng())
        const n = pos.length / 3
        pos.push(x + r * Math.sin(a) + (1 - h) * shift, y - len * (1 - h), z + r * Math.cos(a))
        uv.push(w / 6, h)
        if (j && w) idx.push(n - 8, n - 7, n, n - 8, n, n - 1)
      }
    }
  }
  mesh(group0, k.own(triangles(pos, uv, idx)), m)
  return group0
}

export function foliage(host: Workshop, clock: ClockUniform) {
  return host.k.own(
    new T.ShaderMaterial({
      uniforms: { clock, mist: { value: host.fog.color } },
      side: T.DoubleSide,
      vertexShader:
        'uniform float clock;\n' +
        worldVertex.replace(
          'world=p.xyz;',
          'p.x+=uv.y*.046*sin(clock*1.68+p.z*.8+p.y*.83);p.z+=uv.y*.034*cos(clock*1.21+p.x*1.23);world=p.xyz;'
        ),
      fragmentShader: `
  varying vec3 world,axis;
  uniform vec3 mist;
  varying vec2 st;
  ${grain}
  void main(){
   float wash=noise(world.xz*19.16+world.y*3.87);
   float face=.5+.5*axis.y;
   vec3 E=cameraPosition-world;
   float rim=1.-abs(dot(normalize(E),axis));
   float vein=1.-smoothstep(.011,.118,abs(st.x-.5));
   float leaf=pow(max(0.,cos(st.y*43.-abs(st.x-.5)*8.)),12.);
   float sky=clamp(world.y*.19-.12,.18,1.);
   vec3 col=mix(vec3(.004,.029,.017),vec3(.187,.417,.089),face*.53*wash+.22*st.y);
   col+=vec3(.089,.147,.058)*(vein+.51*leaf);
   col+=vec3(.316,.491,.174)*pow(rim,2.)*sky;
   col*=.287+1.27*sky;
   gl_FragColor=vec4(mix(col,mist,1.-exp(-.000664*dot(E,E))),1.);
   ${colors}
  }`
    })
  )
}

export function frond(
  pos: number[],
  uv: number[],
  idx: number[],
  start: T.Vector3,
  dir: T.Vector3,
  radius: number,
  angle: number,
  slices = 6
) {
  const normal = v(Math.cos(angle), 0.3, Math.sin(angle)).normalize()
  const edge = normal.cross(dir).normalize()
  for (let j = 0; j <= slices; j++) {
    const q = j / slices
    const offset = start.clone().addScaledVector(dir, q)
    offset.y += 0.49 * dir.length() * q * (1 - q)
    for (let i = 0; i < 3; i++) {
      const width = radius * Math.pow(Math.sin(Math.PI * q), 0.86)
      const p = offset.clone().addScaledVector(edge, width * (i - 1))
      p.y += i === 1 ? 0.13 * width : -0.32 * width
      const n = pos.length / 3
      pos.push(...p.toArray())
      uv.push(0.5 * i, q)
      if (i && j) idx.push(n - 4, n - 3, n, n - 4, n, n - 1)
    }
  }
}

/** Fern rosettes are folded along their midrib. Long vines remain anchored
 * above the gallery as their tips sway in the air displaced by the skater. */
export function roots(host: Workshop, clock: ClockUniform, seed: number) {
  const { k } = host,
    rng = random(661 + seed * 33)
  const tree = new T.Group()
  const leaf = foliage(host, clock),
    stem = k.mat(0x354626, 0.728)
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (const s of [-1, 1]) {
    for (let i = 0; i < 22; i++) {
      const x = s * (1.02 + 2.823 * rng()),
        z = (rng() - 0.49) * 5.32
      const y = 3.19 + Math.sqrt(4.61 ** 2 - x * x)
      const drop = 0.76 + rng() * 1.95 + Math.abs(x) * 0.353
      const spin = tau * rng()
      const points = Array.from({ length: 9 }, (_, j) =>
        v(
          x + 0.14 * Math.cos(spin + j * 0.4) + s * j * 0.047,
          y + 0.3 - (drop * j) / 8,
          z + 0.29 * Math.cos(j * 0.52)
        )
      )
      k.tube(tree, stem, 0.012 + rng() * 0.031, points, 5, 10)
      for (let j = 1; j < 9; j++)
        for (const d of [-1, 1]) {
          const a = spin + 0.63 * j + (d > 0 ? pi : 0)
          const l = 0.19 + 0.323 * rng()
          frond(
            pos,
            uv,
            idx,
            points[j],
            v(l * Math.cos(a), -(0.17 + 0.68 * rng()) * l, l * Math.sin(a)),
            l * 0.31,
            a + 0.29
          )
        }
    }
    for (let i = 0; i < 36; i++) {
      const p = v(s * (3.277 + rng() * 0.39), -0.01, (rng() - 0.5) * 11.83)
      for (let j = 0; j < 13; j++) {
        const a = rng() * tau,
          r = 0.16 + rng() * 0.451
        frond(pos, uv, idx, p, v(r * Math.cos(a), 0.025 + 0.614 * rng(), r * Math.sin(a)), r * 0.146, a + 1.47)
      }
    }
  }
  mesh(tree, k.own(triangles(pos, uv, idx)), leaf)
  return tree
}
