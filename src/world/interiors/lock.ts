import * as T from 'three'
import type { Workshop, ClockUniform } from '../chambers'
import { group, v, pi, tau, type Obj } from '../kit'
import { colors, grain } from '../wet'
import { repeat, transform, lowMist, skylight, worldVertex } from './assembly'
import { stonework } from './arches'
import { foundry } from '../film/works'
import { waterfall } from './cascade'

function timber(host: Workshop, clock: ClockUniform, red: boolean) {
  const { k, stage, fog } = host
  return k.own(
    new T.ShaderMaterial({
      uniforms: {
        clock,
        steel: { value: stage.sources.steel },
        stone: { value: stage.sources.bluestone },
        air: { value: fog.color },
        red: { value: red ? 1 : 0 }
      },
      vertexShader: worldVertex,
      side: T.DoubleSide,
      fragmentShader: `
     uniform float clock,red;
     uniform vec3 air;
     uniform sampler2D steel,stone;
     varying vec3 world,axis;
     varying vec2 st;
     ${grain}
     void main(){
       vec3 E=cameraPosition-world;
       vec3 V=normalize(E);
       vec3 normal=normalize(axis);
       if(dot(normal,V)<0.)normal=-normal;
       float timber=noise(st*vec2(35.57,3.104)+.27*noise(st*23.));
       float crack=.53*noise(st*vec2(67.9,11.43))+.47*noise(st*vec2(155.35,27.08));
       float scar=texture2D(steel,st*vec2(2.41,6.54)).r;
       float sap=texture2D(stone,st*vec2(1.14,2.11)).r;
       float knot=smoothstep(.107,.391,crack*.41+timber*.39+scar*.32);
       float h=world.y;
       float patio=exp(-.44*abs(h-4.12));
       float wet=exp(-.683*max(h-.41,.0));
       float pool=abs(cos(h*9.93+2.94*sin(world.x+clock)+world.z*1.79+timber));
       float shine=pow(1.-min(1.,abs(dot(normal,V))),2.3);
       float flame=.5+.5*cos(world.z*.75+world.x*.431);
       float lamp=patio*(.23+.82*flame);
       float sky=.181+max(0.,dot(normal,normalize(vec3(.64,1.,-.32))));
       vec3 base=mix(vec3(.23,.064,.013),vec3(.44,.041,.013),red);
       float fade=.43+.96*crack+.37*sap;
       vec3 hue=base*fade*(.257+.321*sky+.66*lamp)*(.29+.73*timber);
       hue+=vec3(.72,.34,.046)*(.26+.68*shine)*(.16+.46*lamp)*(.46+scar);
       hue=hue*knot*mix(.37,1.,smoothstep(.14,.94,h));
       hue+=vec3(.036,.389,.37)*wet*pow(pool,7.)*(.053+.49*shine);
       hue+=vec3(.311,.768,.876)*shine*sky*(.035+.16*scar);
       gl_FragColor=vec4(mix(hue,air,1.-exp(-.000524*dot(E,E))),1.);
       ${colors}
     }`
    })
  )
}

function fittings(h: Workshop, clock: ClockUniform) {
  const { k, stage, track } = h
  const old = k.mat(0x432311)
  const lacquer = k.mat(0x703017)
  const metal = foundry(k, 0xab643b, stage.weathering, 1, 0.59)
  const brass = foundry(k, 0xe4ac6c, stage.weathering, 1, 0.41)
  const wraps = k.mat(0x37302e, 0.44, 0.61)
  const plaster = k.mat(0x9c8057, 0.71, 0.22, stage.sources.bluestone)
  const roof = k.mat(0x263945, 0.678, 0.282, stage.sources.bluestone)
  const lantern = k.lit(track.art.b.family === 'lake' ? 0x94ffde : 0xff4b13, 2.52)
  const lit = k.lit(0xffaf47, 4.13),
    screen = k.lit(0xffa74a, 1.477)
  const skylit = k.lit(0xa8f6ff, 3.01)
  const maps = new Map<T.Material, T.Material>([
    [old, timber(h, clock, false)],
    [lacquer, timber(h, clock, true)]
  ])
  return { old, lacquer, metal, brass, wraps, plaster, roof, lantern, lit, screen, skylit, maps }
}
type Trim = ReturnType<typeof fittings>

function lamp(h: Workshop, trim: Trim, p: Obj) {
  const { k } = h
  const { lantern, lit, wraps, brass } = trim
  k.cyl(p, wraps, 0.036, 0.03, 1.144, 0, 1.126, 0, 8)
  k.ball(p, lantern, 0.453, 0.623, 0.453, 0, 0, 0, 19)
  for (const j of [-1, 1]) {
    k.cyl(p, wraps, 0.312, 0.31, 0.116, 0, j * 0.536, 0, 12)
    k.cyl(p, brass, 0.323, 0.313, 0.051, 0, j * 0.586, 0, 16)
  }
  k.cyl(p, lit, 0.054, 0.109, 0.417, 0, -0.827, 0, 9)
  for (let j = 0; j < 7; j++) {
    const a = (tau * j) / 7
    const stem = Array.from({ length: 8 }, (_, i) =>
      v(
        0.461 * Math.sin((i * pi) / 7) * Math.cos(a),
        0.628 * Math.cos((i * pi) / 7),
        0.461 * Math.sin((i * pi) / 7) * Math.sin(a)
      )
    )
    k.tube(p, wraps, 0.014, stem, 4, 8)
  }
}

/** Traditional wooden overshot wheel. The axle, mortises and bearing piers
 * stay fixed. Only the flared buckets, hoop and spoke ring rotate. */
function bucketWheel(h: Workshop, trim: Trim) {
  const { k } = h
  const { old, lacquer, metal, wraps, brass } = trim
  const wheel = new T.Group()
  k.cyl(wheel, wraps, 0.643, 0.667, 2.71, 0, 0, 0, 24).rotation.x = pi / 2
  for (const side of [-1, 1]) {
    const m = group(wheel, 0, 0, side * 0.798)
    for (const [r, d] of [
      [5.66, 0.122],
      [5.079, 0.147],
      [1.19, 0.138],
      [1.479, 0.082]
    ]) {
      k.ring(m, r > 2 ? metal : brass, r, d, 0, 0, 0, 48)
    }
    k.cyl(m, lacquer, 0.912, 0.913, 0.416, 0, 0, side * 0.127, 24).rotation.x = pi / 2
    for (let j = 0; j < 24; j++) {
      const p = group(m)
      p.rotation.z = (tau * j) / 24
      k.box(p, old, 0.181, 5.064, 0.172, 0, 3.089)
      k.cyl(p, brass, 0.094, 0.099, 0.374, 0, 5.371, 0, 7).rotation.x = pi / 2
      k.box(p, j % 3 === 0 ? brass : old, 0.366, 0.291, 0.239, 0, 4.851)
      if (j % 2 === 0) {
        k.beam(p, lacquer, 0.113, 0.154, v(0, 1.372, 0.034), v(-1.25, 4.873, 0.017))
        k.cyl(p, wraps, 0.063, 0.06, 0.39, 0, 0.719, 0, 6).rotation.x = pi / 2
      }
      if (side === 1) {
        const q = group(p, 0, 5.532, -0.798)
        q.rotation.z = 0.231
        k.box(q, old, 0.092, 0.866, 1.786)
        k.box(q, lacquer, 0.556, 0.103, 1.828, 0.22, 0.351)
        k.box(q, brass, 0.058, 0.104, 1.91, 0.49, 0.351)
      }
    }
  }
  stonework(k, wheel, trim.maps)
  return wheel
}

// Roof tiles curl upwards along the eaves. A lit lattice marks the service
// gallery, recessed far enough behind the machinery that workers can pass.
function scaffolding(h: Workshop, trim: Trim) {
  const { k } = h
  const { roof, old, lacquer, brass, metal, screen, plaster, wraps } = trim
  const wall = new T.Group(),
    bent = new T.Group()
  k.box(wall, roof, 0.79, 25.234, 12.11, 17.837, 10.778)
  for (const y of [1.146, 10.634]) {
    const storey = group(wall, 0, y)
    k.box(storey, plaster, 1.37, 6.766, 12.103, 15.896, 3.43)
    k.box(storey, old, 6.47, 0.417, 12.01, 13.651)
    k.box(storey, metal, 6.49, 0.104, 12.01, 13.615, -0.22)
    for (let j = 0; j < 3; j++) {
      const z = j * 4 - 4
      k.box(storey, screen, 0.201, 3.474, 2.855, 15.126, 3.268, z)
      k.box(storey, old, 0.211, 3.74, 0.134, 14.916, 3.234, z)
      for (let n = -3; n <= 3; n++) {
        k.box(storey, old, 0.25, 3.496, 0.059, 14.961, 3.266, z + n * 0.426)
        k.box(storey, old, 0.263, 0.081, 2.983, 14.951, 3.266 + n * 0.521, z)
      }
      k.cyl(storey, lacquer, 0.217, 0.236, 7.651, 11.16, 3.578, z - 1.91)
      for (const y0 of [0.26, 5.119, 6.411]) k.cyl(storey, brass, 0.28, 0.28, 0.146, 11.16, y0, z - 1.91)
      lamp(h, trim, group(storey, 10.187, 4.141, z - 1.788))
      k.beam(storey, old, 0.157, 0.213, v(11.164, 4.929, z - 1.897), v(9.447, 6.197, z - 1.897))
    }
    for (let i = 0; i <= 12; i++) k.box(storey, lacquer, 0.077, 1.21, 0.098, 10.519, 0.672, i - 6)
    for (const y0 of [0.385, 1.178]) k.box(storey, old, 0.131, 0.105, 12.042, 10.511, y0)
    const profile = [v(9.176, 6.329, 0), v(11.321, 6.469, 0), v(15.321, 7.971, 0), v(17.86, 9.54, 0)]
    for (let i = 0; i < 3; i++) {
      k.beam(storey, roof, 0.211, 12.055, profile[i], profile[i + 1])
    }
    for (let j = -16; j <= 16; j++) {
      const path = profile.map((pt) => pt.clone().add(v(0, 0.117, j * 0.37)))
      k.tube(storey, roof, 0.104, path, 5, 8)
      k.bar(storey, brass, 0.071, v(9.038, 6.315, j * 0.37), v(9.313, 6.327, j * 0.37), 7)
    }
    k.box(storey, lacquer, 0.45, 0.246, 12.03, 9.649, 6.221)
  }
  k.box(wall, roof, 16.47, 1.073, 12.032, 11.03, 20.461)
  for (const side of [-1, 1]) {
    const p = group(bent, 5.063 * side, 0, 0)
    k.box(p, plaster, 1.247, 1.464, 1.429, 0, 0.354)
    k.cyl(p, lacquer, 0.34, 0.452, 10.839, 0, 5.74, 0, 16)
    for (const y of [1.163, 1.447, 3.726, 6.141, 7.33, 8.688, 10.216])
      k.cyl(p, brass, 0.466, 0.467, 0.136, 0, y, 0, 16)
    k.cyl(p, wraps, 0.476, 0.482, 1.303, 0, 5.41, 0, 16)
    k.box(p, old, 3.387, 0.372, 0.576, 0, 6.221)
    k.beam(p, old, 0.234, 0.316, v(0, 4.721, 0), v(-side * 1.418, 6.244, 0))
    lamp(h, trim, group(p, -side * 1.184, 4.421, 0))
    for (let j = 0; j < 4; j++) {
      k.box(p, lacquer, 1.133 + 0.511 * j, 0.268, 0.731, -side * 0.211 * j, 7.66 + 0.349 * j, -0.089)
      k.box(p, brass, 0.274, 0.171, 0.816, -side * (0.467 + 0.458 * j), 7.67 + 0.349 * j, -0.089)
    }
    k.beam(p, lacquer, 0.328, 0.313, v(-side * 1.882, 9.172, 0), v(-side * 3.571, 10.718, 0))
  }
  for (const y of [9.118, 10.835]) {
    k.box(bent, old, 13.468, 0.49, 0.788, 0, y)
    k.box(bent, brass, 13.493, 0.051, 0.823, 0, y - 0.162)
  }
  for (let j = -3; j <= 3; j++) {
    k.box(bent, lacquer, 0.26, 1.637, 0.342, j * 1.747, 9.841)
    const grill = group(bent, j * 1.747, 9.92)
    k.ring(grill, metal, 0.557, 0.046, 0, 0, 0, 8)
    k.ring(grill, brass, 0.244, 0.039, 0, 0, 0, 12)
  }
  for (const part of [wall, bent]) stonework(k, part, trim.maps)
  return { wall, bent }
}

export function millHouse(host: Workshop, clock: ClockUniform) {
  const { track, k, scene, mirror } = host
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z
  const trim = fittings(host, clock)
  const wheel = bucketWheel(host, trim),
    bays = scaffolding(host, trim)
  const { old, metal, brass, skylit, plaster } = trim
  const outer: T.Matrix4[] = [],
    gates: T.Matrix4[] = [],
    stacks: T.Matrix4[] = []
  const roof = group(scene)
  k.box(roof, skylit, 5.851, 0.194, from - to, 0, 21.325, (from + to) * 0.5)
  for (let i = 0; i < 8; i++) {
    const z = from - (i + 0.5) * 12
    for (const d of [-1, 1]) outer.push(transform(0, 0, z, d > 0 ? 0 : pi))
    for (let j = -2; j <= 2; j++) k.box(roof, old, 7.229, 0.266, 0.367, 0, 20.077, z + j * 2.394)
    if (i % 2 === 1) {
      gates.push(transform(0, 0, z + 4.383))
      for (const side of [-1, 1]) {
        const glow = k.glow(
          scene,
          track.art.b.family === 'lake' ? '#8affec' : '#ff7138',
          side * 3.953,
          4.521,
          z + 4.383,
          5.274,
          4.83,
          0.71
        )
        mirror.special.push(glow)
      }
    }
  }
  stonework(k, roof, trim.maps)
  repeat(k, scene, bays.wall, outer)
  repeat(k, scene, bays.bent, gates)
  const mount = new T.Group()
  k.cyl(mount, brass, 0.431, 0.431, 6.99, 0, 0, -0.521, 14).rotation.x = pi * 0.5
  for (const d of [-1, 1]) {
    const frame = group(mount, 0, 0, d * 1.749)
    k.box(frame, old, 1.106, 1.168, 0.436)
    k.cyl(frame, metal, 0.721, 0.723, 0.678, 0, 0, 0, 24).rotation.x = pi * 0.5
    for (const j of [-1, 1]) {
      k.beam(frame, old, 0.537, 0.537, v(0, -0.244, 0), v(j * 2.476, -5.322, 0))
      k.box(frame, plaster, 1.32, 1.276, 1.271, j * 2.324, -5.239)
      k.box(frame, brass, 1.34, 0.103, 1.286, j * 2.324, -4.671)
    }
    k.box(frame, metal, 3.369, 0.244, 0.524, 0, -2.491)
  }
  k.box(mount, old, 1.687, 0.524, 6.879, -4.359, 5.977, -3.304)
  for (const d of [-1, 1]) k.box(mount, metal, 0.156, 0.72, 6.9, -4.351 + 0.796 * d, 6.52, -3.304)
  stonework(k, mount, trim.maps)
  const wheels: T.Group[] = []
  for (let i = 0; i < 4; i++) {
    const z = from - (i * 24 + 9.128),
      side = i % 2 ? -1 : 1
    const hub = group(scene, side * 7.832, 5.453, z)
    hub.rotation.y = -side * 1.339
    stacks.push(transform(hub.position.x, hub.position.y, z, hub.rotation.y))
    const obj = wheel.clone()
    hub.add(obj)
    wheels.push(obj)
    const offset = side > 0 ? -4.359 : 4.359
    const a = v(-4.359, 6.162, 0.027)
      .applyAxisAngle(v(0, 1, 0), hub.rotation.y)
      .add(hub.position)
    const b = v(offset * 1.083, -5.603, 1.06)
      .applyAxisAngle(v(0, 1, 0), hub.rotation.y)
      .add(hub.position)
    b.z = z - 5.421 * side
    waterfall(host, scene, a, b, 6.23, 0.456, clock, 609 + i)
    skylight(
      host,
      clock,
      v(-1.126 * side, 20.182, z + 1.413),
      v(3.36 * side, -20.87, 4.876),
      4.125,
      3.618,
      2.211,
      123 + i
    )
  }
  repeat(k, scene, mount, stacks)
  lowMist(host, clock, from, to, 14, 2.613, 0.477)
  return (time: number) => {
    for (let j = 0; j < wheels.length; j++) wheels[j].rotation.z = time * (0.497 + 0.032 * j) + j * 1.91
  }
}
