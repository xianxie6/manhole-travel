import * as T from 'three'
import type { Workshop, ClockUniform } from '../chambers'
import { mesh, v, pi, tau, group, random, triangles } from '../kit'
import { grain, colors } from '../wet'
import { transform, repeat, worldVertex } from './assembly'
import { frond, foliage } from './formations'
import { archBlocks, reliefStone } from './courses'
import { waterfall } from './cascade'

/** Sweep an irregular stem along a spline. Parallel-transport the frame so
 * fibres in the bark and the taper stay continuous round tight bends. */
function branch(
  pts: number[],
  uv: number[],
  idx: number[],
  nodes: T.Vector3[],
  r: number,
  q: number,
  spin: number
) {
  const curve = new T.CatmullRomCurve3(nodes)
  const n = nodes.length * (r > 0.62 ? 3 : r > 0.099 ? 2 : 1)
  const segments = r > 0.34 ? 13 : r > 0.11 ? 8 : 5
  const frame = curve.computeFrenetFrames(n, false)
  const total = curve.getLength()
  for (let i = 0; i <= n; i++) {
    const s = i / n,
      base = curve.getPointAt(s)
    const a = frame.normals[i],
      b = frame.binormals[i]
    for (let j = 0; j <= segments; j++) {
      const k = j / segments,
        rad = k * tau
      const span =
        (r * (1 - s) + q * s) *
        (1 + 0.148 * Math.cos(rad * 4 + spin + s * 7) + 0.115 * Math.sin(rad * 3 - s * 21))
      const p = base
        .clone()
        .addScaledVector(a, Math.cos(rad) * span)
        .addScaledVector(b, Math.sin(rad) * span)
      const id = pts.length / 3
      pts.push(...p.toArray())
      uv.push(k * (r + q) * 2, s * total)
      if (i && j) idx.push(id - segments - 2, id - segments - 1, id, id - segments - 2, id, id - 1)
    }
  }
}
function banyan(host: Workshop, clock: ClockUniform, seed: number) {
  const { k, fog, stage } = host
  const rng = random(seed)
  const bush = new T.Group()
  const trunk = k.own(
    new T.ShaderMaterial({
      uniforms: { air: { value: fog.color }, bark: { value: stage.sources.steel } },
      side: T.DoubleSide,
      vertexShader: worldVertex,
      fragmentShader: `
    varying vec2 st;
    varying vec3 axis,world;
    uniform vec3 air;
    uniform sampler2D bark;
    ${grain}
    void main(){
      vec3 N=normalize(axis);
      vec2 a=st*vec2(21.,.98);
      vec3 E=cameraPosition-world;
      if(dot(N,E)<0.) N=-N;
      float fold=noise(a+4.*noise(.27*st));
      float fibre=.61*noise(a*4.)+.39*noise(a*vec2(8.24,2.961));
      float crack=smoothstep(.041,.43,fold+.26*fibre);
      float grain=texture2D(bark,st*.43).g;
      float coat=noise(world.xy*.73+world.z*.31);
      vec3 wood=mix(vec3(.014,.009,.006),vec3(.266,.137,.056),fold*.56+.28*fibre+.16*grain);
      vec3 moss=mix(vec3(.024,.085,.018),vec3(.271,.471,.06),.8*grain+.3*fibre);
      vec3 albedo=mix(wood,moss,smoothstep(.43,.92,.62*coat+.44*max(.0,N.y)+.26*grain));
      float sky=smoothstep(.167,9.7,world.y);
      float warm=exp(-.49*abs(world.y-3.54));
      float rim=pow(1.-min(1.,abs(dot(N,normalize(E)))),3.);
      float sun=max(.0,dot(N,normalize(vec3(-world.x,17.,3.17))));
      float barkChip=noise(st*vec2(107.13,21.23))*.54+.46*noise(st*vec2(68.4,18.42));
      float knot=.66*fold+.34*fibre;
      float crease=smoothstep(.18,.38,knot);
      float stripe=smoothstep(.23,.67,fold+grain*.13);
      float green=smoothstep(.39,.91,.43*coat+.23*grain+.48*abs(N.y)+.17*barkChip+.33*(1.-smoothstep(.33,2.31,world.y)));
      albedo=mix(albedo,moss*1.13,green);
      albedo*=crack*(.17+.81*sun+.41*sky+.33*warm)*(.22+.46*fibre+.97*barkChip+.32*grain)*(.23+.77*crease)*(.56+.45*stripe);
      albedo+=vec3(.217,.473,.216)*rim*sky*.34+vec3(.319,.173,.023)*warm*.076;
      albedo*=.43+.56*smoothstep(.143,1.316,world.y);
      gl_FragColor=vec4(mix(albedo,air,1.-exp(-.000544*dot(E,E))),1.);
      ${colors}
    }`
    })
  )
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = []
  const lp: number[] = [],
    lu: number[] = [],
    li: number[] = []
  const draw = (nodes: T.Vector3[], r: number, t: number) => branch(pos, uv, idx, nodes, r, t, tau * rng())
  function crown(p: T.Vector3, n: number, scale: number) {
    for (let j = 0; j < n; j++) {
      const a = j * 2.399 + rng() * 0.37,
        r = scale * (0.41 + rng() * 0.592)
      frond(
        lp,
        lu,
        li,
        p,
        v(r * Math.cos(a), r * (rng() * 1.57 - 0.81), r * Math.sin(a)),
        r * (0.119 + 0.13 * rng()),
        a + 1.22
      )
    }
  }
  // Centre of this tree lies on the positive bank. Its deepest buttresses reach
  // the pool but never occupy the navigable bed between the steel rails.
  const path = [
    v(11, 26, -2.2),
    v(9, 16, 1),
    v(6.09, 11, -0.7),
    v(7.11 + rng(), 6.429, 0.76 + 1.23 * rng()),
    v(6.65 + rng(), 3.4, 0.17),
    v(7, -1.97, 0)
  ]
  const tree = new T.CatmullRomCurve3(path)
  draw(path, 1.224, 1.652)
  for (let n = 0; n < 12; n++) {
    const angle = (tau * n) / 12
    const fluted = Array.from({ length: 14 }, (_, i) => {
      const a = angle + i * 0.532
      const p = tree.getPointAt(i / 13)
      return p.add(v(Math.cos(a) * (1.169 + i * 0.031), 0, Math.sin(a) * (1.124 + i * 0.039)))
    })
    draw(fluted, 0.22 + 0.22 * rng(), 0.48 + 0.21 * rng())
    const b = tree.getPointAt(0.61 + rng() * 0.21)
    const z = rng() * 10.774 - 5.387
    const dx = 4.48 + rng() * 4.22
    draw(
      [b, v((dx + b.x) * 0.51, 2.21, z * 0.49), v(dx, 0.664, z * 0.852), v(dx + 0.491, -1.68, z)],
      0.37 + 0.36 * rng(),
      0.134
    )
    crown(v(dx, 0.79, z * 0.85), 11, 0.98)
  }
  const limb = [
    path[2],
    v(3.81, 10, -0.51),
    v(0.95, 10.71, 1.21),
    v(-1.28, 12.24, 0.111),
    v(-4.26, 15.69, -1.11),
    v(-7.13, 21, -1)
  ]
  draw(limb, 0.916, 0.351)
  const bough = new T.CatmullRomCurve3(limb)
  for (let n = 0; n < (stage.low ? 24 : 43); n++) {
    const a = bough.getPointAt(rng() * 0.79)
    const end = a.clone().add(v(rng() * 3.6 - 1.26, rng() * 4.34 - 1.73, rng() * 8.4 - 4.2))
    const mid = a
      .clone()
      .lerp(end, 0.56)
      .add(v(0.42, 0.62, -0.641))
    draw([a, mid, end], 0.129 + 0.136 * rng(), 0.047)
    crown(end, stage.low ? 8 : 13, 1.03 + rng() * 0.863)
    if (n % 2 === 0) {
      const origin = mid.clone().lerp(end, 0.32)
      const minHeight = Math.abs(origin.x) > 4.5 ? 1.85 : 5.24
      const drop = Math.max(0.63, (origin.y - minHeight) * (0.28 + 0.72 * rng()))
      const swing = rng() * tau
      const tips = Array.from({ length: 10 }, (_, i) =>
        origin
          .clone()
          .add(
            v(
              0.16 * (Math.sin(i * 0.72 + swing) - Math.sin(swing)),
              (-drop * i) / 9,
              0.34 * Math.sin(0.741 * i)
            )
          )
      )
      draw(tips, 0.062, 0.015)
      for (let i = 2; i < 10; i++) {
        const a = swing + i * 2.399
        frond(lp, lu, li, tips[i], v(0.381 * Math.cos(a), -0.436, 0.387 * Math.sin(a)), 0.134, a + 1.02)
      }
    }
  }
  mesh(bush, k.own(triangles(pos, uv, idx)), trunk)
  mesh(bush, k.own(triangles(lp, lu, li)), foliage(host, clock))
  return bush
}

/** Remains of an old masonry aqueduct, still carrying the inlet streams. */
export function hangingGarden(host: Workshop, clock: ClockUniform, from: number, to: number) {
  const { k, scene, stage, track, mirror } = host
  const bronze = k.mat(0xa67535, 0.447, 0.673, stage.sources.steel)
  const rubble = reliefStone(host, 0x98734a, 0x362a18, 0.96)
  const stone = k.mat(0x657052, 0.843, 0.031, stage.sources.bluestone)
  const mould = k.mat(0x374631, 0.77, 0.054, stage.sources.bluestone)
  const gold = k.lit(0xffbe51, 5.29),
    amber = k.lit(0xff6d14, 2.33)
  const span = new T.Group()
  const ring = archBlocks(k, 4.316, 5.44, 0.679, 25, pi / 2, 1118)
  mesh(span, ring, rubble, 0, 3.76)
  k.ring(span, bronze, 4.441, 0.097, 0, 3.76, 0.717, 41, pi)
  k.ring(span, bronze, 4.441, 0.097, 0, 3.76, -0.717, 41, pi)
  for (const side of [-1, 1]) {
    const pier = group(span, side * 4.944, 0, 0)
    for (let i = 0; i < 8; i++) {
      const w = 1.57 + (i % 2) * 0.127 - 0.076 * i
      k.box(pier, i === 0 || i > 6 ? mould : stone, w, 0.558, 1.425, 0, 0.547 * i - 0.38)
      if (i % 2 === 0) k.box(pier, bronze, w + 0.063, 0.035, 1.57, 0, 0.547 * i - 0.176)
    }
    k.box(pier, stone, 1.705, 0.416, 2.02, 0, 3.68)
    for (const d of [-1, 1]) {
      const light = group(pier, -side * 0.19, 2.794, 1.029 * d)
      k.box(light, bronze, 0.78, 0.19, 0.854, 0, -0.46)
      k.cyl(light, gold, 0.316, 0.244, 0.767, 0, 0, 0, 8)
      k.cyl(light, bronze, 0.073, 0.516, 0.374, 0, 0.558, 0, 8)
      k.cyl(light, amber, 0.047, 0.13, 0.265, 0, 0.821)
      for (let j = 0; j < 6; j++)
        k.cyl(
          light,
          bronze,
          0.025,
          0.029,
          0.772,
          0.283 * Math.cos((pi * j) / 3),
          0,
          0.283 * Math.sin((pi * j) / 3),
          6
        )
    }
  }
  const spans: T.Matrix4[] = []
  for (let i = 0; i < 3; i++) {
    const z = from - ((i + 0.792) * (from - to)) / 3
    spans.push(transform(0, 0, z))
    for (const side of [-1, 1]) {
      const lamp = k.glow(scene, '#ffb03f', side * 4.746, 2.67, z, 5.3, 5.6, 0.98)
      mirror.special.push(lamp)
    }
  }
  repeat(k, scene, span, spans)
  const trees = [[], []] as T.Matrix4[][]
  for (let n = 0; n < 5; n++) {
    const roll = n + track.art.route
    const left = from - [12.1, 24.55, 43.74, 65.27, 96.18][n]
    const right = from - [7.4, 24.5, 51.16, 82.72, 104.43][n]
    trees[n % 2].push(
      transform(-0.42, -0.21, left, pi - 0.179 * Math.cos(roll), 0.977 + Math.sin(roll) * 0.098)
    )
    trees[(n + 1) % 2].push(
      transform(0.36, -0.11, right, 0.164 * Math.cos(roll * 0.57), 0.977 + Math.sin(n * 2.432) * 0.064)
    )
  }
  for (let i = 0; i < 2; i++) {
    const banyans = repeat(k, scene, banyan(host, clock, i + track.art.route), trees[i])
    if (stage.low) mirror.special.push(...banyans)
  }
  const sluice = new T.Group()
  const run = (from - to) / 3
  const fixings: T.Matrix4[] = []
  k.box(sluice, stone, 4.56, 1.17, 10.76, 0, -0.782, -4.138)
  for (const d of [-1, 1]) {
    k.box(sluice, mould, 0.617, 1.947, 10.86, d * 2.09, -0.09, -4.168)
    k.box(sluice, bronze, 0.457, 0.136, 10.957, d * 2.09, 0.846, -4.169)
    k.box(sluice, mould, 0.617, 8.426, 0.78, d * 1.949, -4.722, -0.44)
    k.box(sluice, amber, 0.181, 0.887, 0.19, d * 2.002, -1.752, 0.022)
  }
  for (let i = 0; i < 3; i++) {
    const d = i === 1 ? -1 : 1
    const z = from - (i + 0.408) * run
    fixings.push(transform(d * 8.012, 8.128, z, -d * pi * 0.5))
    for (let j = -1; j <= 1; j++) {
      waterfall(
        host,
        scene,
        v(d * 7.46, 7.924, z + j * 1.061),
        v(d * (5.193 + 0.296 * j), -0.12, z + j * 1.22),
        7.482,
        0.525 - 0.08 * Math.abs(j),
        clock,
        51 + i * 135 + j
      )
    }
  }
  repeat(k, scene, sluice, fixings)
  banks(host, clock, from, to)
}

// Low vegetation stays rooted in the gravel bars alongside the moving water.
function banks(host: Workshop, clock: ClockUniform, from: number, to: number) {
  const { stage, track, k, scene, mirror } = host
  const rng = random(track.art.route + 11)
  const green = foliage(host, clock)
  const rose = k.mat(0xd95819, 0.49, 0.13)
  rose.side = T.DoubleSide
  const petal = k.mat(0xfb9d24, 0.6, 0.03)
  petal.side = T.DoubleSide
  const plant = new T.Group()
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = []
  const bracts: number[] = [],
    bUV: number[] = [],
    bI: number[] = []
  const flowers: number[] = [],
    fUV: number[] = [],
    fI: number[] = []
  const locations: T.Matrix4[] = []
  const rubble = new T.Group()
  const gravel: T.Matrix4[] = []
  mesh(rubble, k.own(new T.IcosahedronGeometry(1, 1)), reliefStone(host, 0x617644, 0x1d331b, 0.67))
  for (let i = 0; i < (stage.low ? 15 : 23); i++) {
    const p = v(4.26 + 2.451 * rng(), 0.031, 11 * (rng() - 0.5))
    for (let j = 0; j < (stage.low ? 7 : 12); j++) {
      const az = j * 2.41 + i,
        wide = rng() + 0.374
      const growth = v(Math.cos(az) * wide, 0.334 + 1.26 * rng(), Math.sin(az) * wide)
      frond(pos, uv, idx, p, growth, wide * 0.192, az + 1.421, 4)
    }
    if (i % 5 === 0) {
      const stem = v(p.x, p.y + 0.419, p.z)
      for (let j = 0; j < 9; j++) {
        const az = j * 2.399 + i,
          q = (9 - j) * 0.027 + 0.077
        stem.y += 0.074
        const growth = v(Math.cos(az) * q, 0.223, Math.sin(az) * q)
        if (j > 6) frond(flowers, fUV, fI, stem, growth, q * 0.48, az + 0.491, 4)
        else frond(bracts, bUV, bI, stem, growth, q * 0.44, az + 1.29, 4)
      }
    }
  }
  mesh(plant, k.own(triangles(pos, uv, idx)), green)
  mesh(plant, k.own(triangles(bracts, bUV, bI)), rose)
  mesh(plant, k.own(triangles(flowers, fUV, fI)), petal)
  for (const side of [-1, 1]) {
    for (let z = from - 6.4; z > to + 4.7; z -= 9.4 + 3.31 * rng()) {
      locations.push(
        transform(side * (rng() * 0.371 + 0.11), -0.142, z, side === 1 ? 0 : pi, 0.944 + 0.169 * rng())
      )
      for (let i = 0; i < 17; i++) {
        const t = rng()
        const h = (0.21 + 0.62 * rng()) * (0.37 + t)
        const base = v(side * (4.007 + t * 3.28), h * 0.184, z + 9.512 * (rng() - 0.5))
        const q = new T.Quaternion().setFromEuler(new T.Euler(0.312 * rng(), tau * rng(), rng() - 0.61))
        gravel.push(new T.Matrix4().compose(base, q, v(h * 1.23, h * 0.68, h * 1.73)))
      }
    }
  }
  const blooms = repeat(k, scene, plant, locations)
  repeat(k, scene, rubble, gravel)
  if (stage.low) mirror.special.push(...blooms)
}
