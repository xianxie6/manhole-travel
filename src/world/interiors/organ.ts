import * as T from 'three'
import { v, pi, tau, group, type Kit } from '../kit'
import type { ClockUniform, Workshop } from '../chambers'
import { skylight, lowMist, repeat, transform, worldVertex } from './assembly'
import { grain, colors } from '../wet'
import { foundry } from '../film/works'
import { pipeCentre, pipePressure, pipes, bayLength } from '../../game/windchest'

function flue(
  k: Kit,
  p: T.Group,
  metal: T.Material,
  brass: T.Material,
  shade: T.Material,
  r: number,
  h: number
) {
  // Toe, lower lip, mouth, languid and open resonator. The thin collar is
  // visible in silhouette. Each bank has a different outline from its neighbour.
  const foot = 1.932 * r
  k.cyl(p, metal, r, 0.21 * r, foot, 0, foot / 2, 0, 18)
  k.cyl(p, metal, r, r, h - foot, 0, foot + (h - foot) * 0.5, 0, 18, true)
  k.cyl(p, shade, 0.96 * r, 0.96 * r, r * 0.27, 0, h - 0.61 * r, 0, 18)
  for (const y of [foot, h - 0.29 * r]) {
    k.cyl(p, brass, r * 1.066, r * 1.066, r * 0.173, 0, y, 0, 18)
  }
  k.box(p, shade, r * 1.268, 0.693 * r, 0.237 * r, 0, foot + 0.517 * r, 0.903 * r)
  k.box(p, brass, r * 1.297, 0.117 * r, 0.242 * r, 0, foot + 0.228 * r, 0.954 * r)
  const lip = k.box(p, metal, r * 1.28, 0.465 * r, 0.13 * r, 0, foot + 1.064 * r, 0.963 * r)
  lip.rotation.x = -0.352
}

function fan(k: Kit, metal: T.Material, gold: T.Material, shade: T.Material, high: boolean) {
  const rank = new T.Group()
  for (let j = -4; j <= 4; j++) {
    const t = j / 4
    const p = group(rank, j * 0.987, 0, 0.649 * (1 - t * t))
    const h = (high ? 17.373 : 12.196) - Math.abs(t) * 5.1
    flue(k, p, metal, gold, shade, 0.449, h)
    if (Math.abs(j) < 4) {
      const small = group(rank, j * 0.989 + 0.486, 0, -0.192)
      flue(k, small, gold, metal, shade, 0.286, h + 1.69)
    }
  }
  const wood = k.mat(0x481611, 0.46, 0.23)
  for (let j of [-1, 1]) {
    k.box(rank, wood, 0.393, 16.213, 2.553, j * 4.478, 7.193, -0.271)
    k.cyl(rank, gold, 0.149, 0.149, 16.487, j * 4.47, 7.315, 1.11, 12)
    for (let i = 0; i < 5; i++) k.box(rank, gold, 0.784, 0.126, 2.96, j * 4.488, 14.14 + i * 0.172, -0.23)
  }
  for (let y of [1.872, high ? 9.653 : 6.067]) {
    k.box(rank, wood, 9.494, 0.417, 0.234, 0, y, 1.178)
    for (let j of [-1, 1]) k.box(rank, gold, 9.558, 0.072, 0.173, 0, y + j * 0.217, 1.264)
    for (let j = -4; j <= 4; j++) {
      const diamond = k.box(rank, gold, 0.282, 0.282, 0.193, j * 0.989, y, 1.321)
      diamond.rotation.z = pi * 0.25
    }
  }
  k.box(rank, shade, 9.12, 0.934, 2.793, 0, -0.47)
  k.box(rank, gold, 9.33, 0.186, 2.959, 0, -0.137)
  k.box(rank, gold, 9.21, 0.124, 2.833, 0, -0.784)
  for (let j = -4; j <= 4; j++) k.box(rank, gold, 0.384, 0.234, 0.144, j * 0.977, -0.493, 1.402)
  return rank
}

function concertRoom(host: Workshop, clock: ClockUniform, from: number, to: number) {
  const { scene, stage, k } = host
  const red = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        clock,
        wall: { value: stage.sources.steel },
        fog: { value: host.fog.color },
        from: { value: from }
      },
      vertexShader: worldVertex,
      fragmentShader: `
    varying vec3 world,axis;uniform sampler2D wall;uniform vec3 fog;uniform float clock,from;
    ${grain}
    void main(){
      vec3 p=world;vec3 eye=cameraPosition-p;
      vec2 uv=abs(axis.y)>.7?p.xz:p.zy;
      float q=fract((from-p.z)/12.);
      float fold=sin(uv.x*4.712+.16*sin(uv.y*.517+clock*.497));
      float plume=.57+.272*fold+.163*texture2D(wall,uv*.226).r;
      float bar=abs(fract(uv.y*.25)-.5);
      float edge=1.-smoothstep(.01,.028,bar);
      vec3 paint=vec3(.236,.017,.029)*plume;
      paint=mix(paint,vec3(.548,.212,.044),edge*.571);
      paint*=.369+.578*sin(q*3.14159);
      gl_FragColor=vec4(mix(paint,fog,1.-exp(-.00037*dot(eye,eye))),1.);
      ${colors}
    }`
    })
  )
  const back = group(scene)
  k.box(back, red, 33, 1, from - to, 0, 24.183, (from + to) * 0.5)
  for (let d of [-1, 1]) k.box(back, red, 1, 27, from - to, d * 15.528, 11, (from + to) * 0.5)
  const gold = foundry(k, 0xe3a53b, stage.weathering, 0.716, 0.169)
  const silver = foundry(k, 0xc3c1bd, stage.weathering, 0.638, 0.061)
  const dark = foundry(k, 0x6d251b, stage.weathering, 0.776, 0.412)
  const ebony = k.mat(0x1a0d15, 0.362, 0.191)
  const bulb = k.lit(0xffb354, 4.62)
  const frost = k.lit(0xa7ecff, 3.82)
  const fly = new T.Group()
  k.box(fly, dark, 29.52, 0.741, 1.236, 0, 22.869)
  for (const d of [-1, 1]) {
    k.box(fly, gold, 29.52, 0.086, 0.436, 0, 22.586, d * 0.537)
    k.box(fly, ebony, 1.49, 23.814, 1.422, 13.21 * d, 11.19)
    for (let a of [-1, 1]) k.cyl(fly, gold, 0.172, 0.172, 22, 0.631 * a + 13.21 * d, 11, 0.723, 8)
    for (let j = 0; j < 2; j++)
      k.tube(
        fly,
        j ? gold : dark,
        j ? 0.139 : 0.422,
        [v(13.16 * d, 11, -0.213 * j), v(11 * d, 17.723, -0.213 * j), v(7.144 * d, 20.49), v(0, 21.217)],
        8,
        24
      )
  }
  const window = new T.Group()
  // Luminous ribbed lights run along the narrow clerestory.
  k.box(window, ebony, 5.72, 0.44, 11.868, 0, 23.267)
  k.box(window, frost, 4.873, 0.121, 10.816, 0, 22.987)
  for (let j = -4; j <= 4; j++) k.box(window, gold, 5.82, 0.163, 0.178, 0, 22.826, j * 1.276)
  const bolts: T.Matrix4[] = [],
    glass: T.Matrix4[] = [],
    low: T.Matrix4[] = [],
    high: T.Matrix4[] = []
  const plinth = new T.Group()
  k.box(plinth, dark, 5.94, 2.52, 11.973, 0, 1.08)
  for (let j of [0, 1, 2]) k.box(plinth, gold, 0.113, 0.147, 12, -3.003, 0.342 + 0.913 * j)
  for (let j = -4; j <= 4; j++) {
    const key = group(plinth, -3.328, 1.254, j * 1.219)
    k.box(key, silver, 1.539, 0.236, 1.129)
    if (![-1, 2, 4].includes(j)) k.box(key, ebony, 1.029, 0.263, 0.537, 0.316, 0.17, -0.499)
    k.box(key, bulb, 0.118, 0.064, 0.611, -0.779, -0.02)
  }
  for (let n = 0; n <= pipes.length; n++) {
    const z = from - bayLength * n
    bolts.push(transform(0, 0, z))
    if (n === pipes.length) continue
    glass.push(transform(0, 0, z - 6))
    const side = n % 2 ? -1 : 1
    for (let d of [-1, 1]) {
      const angle = -d * pi * 0.5
      const p = transform(9.63 * d, 3.187, z - 6, angle + d * 0.198)
      ;(d === side ? high : low).push(p)
    }
    if (n % 2 === 0)
      skylight(
        host,
        clock,
        v(1.281 * side, 22.811, z - 7.28),
        v(5.621 * side, -23.348, 6.722),
        3.871,
        3.282,
        2.196,
        n + 68
      )
  }
  repeat(
    k,
    scene,
    plinth,
    Array.from({ length: pipes.length * 2 }, (_, i) => {
      const side = i % 2 ? -1 : 1
      return transform(11.15 * side, 0, from - pipeCentre(Math.floor(i / 2)), side > 0 ? 0 : pi)
    })
  )
  repeat(k, scene, fan(k, silver, gold, ebony, true), high)
  repeat(k, scene, fan(k, gold, silver, ebony, false), low)
  repeat(k, scene, fly, bolts)
  repeat(k, scene, window, glass)
  return { gold, silver, dark, ebony, bulb }
}

/** A rank and its trigger share the same longitudinal coordinate as the pitch.
 * Keep moving objects separate from the fixed casings and the brass tracery. */
export function waterOrgan(host: Workshop, clock: ClockUniform) {
  const { k, scene, track, mirror } = host
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z
  const { gold, silver, dark, ebony, bulb } = concertRoom(host, clock, from, to)
  const stop = new T.Group()
  const positions: T.Matrix4[] = []
  k.cyl(stop, dark, 1.279, 1.493, 2.174, 0, 0.99, 0, 16)
  for (const y of [0.211, 1.755, 2.161]) k.cyl(stop, gold, 1.437, 1.44, 0.169, 0, y, 0, 20)
  k.box(stop, ebony, 1.45, 0.529, 3.634, 0, 2.04, -0.62)
  const wheel = group(stop, 0, 1.062, 1.337)
  k.ring(wheel, gold, 0.506, 0.066)
  k.cyl(wheel, silver, 0.165, 0.165, 0.263, 0, 0, 0, 12).rotation.x = pi / 2
  for (let j = 0; j < 6; j++) {
    const a = (j * pi) / 3
    k.bar(wheel, gold, 0.039, v(), v(0.511 * Math.cos(a), 0.511 * Math.sin(a)))
  }
  for (let j = 0; j < 2; j++) {
    const d = j ? 0.487 : -0.487
    k.tube(
      stop,
      gold,
      0.196,
      [v(d, 0.511, -1.393), v(d, 1.671, -2.416), v(d, 2.771, -2.137), v(d, 3.814, -0.432)],
      7,
      20
    )
    k.cyl(stop, bulb, 0.118, 0.197, 1.841, j ? 0.841 : -0.841, 1, 0.945, 8)
  }
  const trim = group(scene)
  const valves: T.Group[] = []
  const lights: T.Sprite[] = []
  const burners: T.Mesh[] = []
  const stopMat = k.lit(0xff8b12, 5.391)
  for (let i = 0; i < pipes.length; i++) {
    const z = from - pipeCentre(i)
    const side = i % 2 ? -1 : 1
    const height = 4.316 + 4.263 * (261.626 / pipes[i])
    const base = group(trim, 5.492 * side, 0, z)
    base.rotation.y = -side * 0.816
    positions.push(transform(base.position.x, 0, z, base.rotation.y))
    const tube = group(base, 0, 2.127, 0)
    flue(k, tube, gold, silver, ebony, 0.846, height)
    const chord = group(base)
    for (let y of [5.017, 5.209, height + 1.24]) {
      k.cyl(chord, dark, 0.921, 0.926, 0.117, 0, y, 0, 22)
      k.cyl(chord, silver, 0.948, 0.939, 0.064, 0, y + 0.082, 0, 22)
    }
    for (const dir of [-1, 1]) {
      k.tube(
        chord,
        gold,
        0.058,
        [
          v(dir * 0.682, 2.95, -0.268),
          v(dir * 1.238, 4.431, -0.122),
          v(dir * 1.112, 5.826, 0.102),
          v(dir * 0.714, 6.117, 0.168)
        ],
        6,
        16
      )
      k.cyl(chord, dark, 0.276, 0.281, 3.477, dir * 1.151, 3.489, -0.398, 10)
      k.ball(chord, bulb, 0.116, 0.363, 0.116, dir * 1.144, 5.487, -0.379, 10)
    }
    k.ring(chord, gold, 1.042, 0.069, 0, height + 1.69, 0).rotation.x = pi / 2
    const valve = group(scene, base.position.x, 0, z)
    valve.rotation.y = base.rotation.y
    k.box(valve, silver, 1.316, 0.257, 0.494, 0, 4.038, 0.751)
    k.box(valve, stopMat, 1.192, 0.188, 0.138, 0, 3.833, 0.996)
    k.cyl(valve, gold, 0.181, 0.192, 1.797, 0, 2.856, 1.162, 8)
    k.ball(valve, silver, 0.289, 0.296, 0.304, 0, 2.206, 1.162, 12)
    k.batch(valve, false)
    valves.push(valve)
    const light = k.glow(scene, '#ffa22a', base.position.x - 0.882 * side, 4.73, z + 0.882, 7.417, 10.39, 0.742)
    light.material = k.own(light.material.clone())
    mirror.special.push(light)
    lights.push(light)
    const arc = k.ring(scene, stopMat, 1.038, 0.055, base.position.x, height + 2.238, z, 32)
    arc.rotation.x = pi / 2
    burners.push(arc)
  }
  repeat(k, scene, stop, positions)
  const lamp = new T.Group()
  k.cyl(lamp, gold, 0.076, 0.088, 14.11, 0, 7.61, 0, 8)
  k.ball(lamp, dark, 0.675, 0.679, 0.676, 0, 0.02)
  for (let i = 0; i < 10; i++) {
    const g = group(lamp)
    g.rotation.y = (i * tau) / 10
    k.tube(g, gold, 0.063, [v(0, 0, 0), v(1.591, -1.196, 0), v(2.011, -1.043, 0), v(2.21, 0.196, 0)], 6, 14)
    k.cyl(g, gold, 0.315, 0.128, 0.462, 2.21, 0.19, 0, 8)
    k.ball(g, bulb, 0.136, 0.409, 0.139, 2.21, 0.68, 0, 10)
    k.cyl(g, gold, 0.211, 0.016, 0.643, 1.98, -1.473, 0, 6)
    k.bar(g, gold, 0.033, v(2.216, -0.416, 0), v(0.11, 3.949, 0))
  }
  k.ring(lamp, gold, 2.216, 0.077, 0, -0.392, 0, 36).rotation.x = pi / 2
  k.ball(lamp, bulb, 0.372, 0.776, 0.378, 0, -0.769, 0, 14)
  for (let i = 0; i < 4; i++) {
    const z = from - (12 + i * 36)
    const aura = k.glow(scene, '#ff993a', 0, 9.627, z, 8.076, 7.11, 0.656)
    mirror.special.push(aura)
  }
  repeat(
    k,
    scene,
    lamp,
    [0, 1, 2, 3].map((j) => transform(0, 9.391, from - (12 + j * 36), 0.136 * j, 1.142))
  )
  for (const d of [-1, 1]) {
    k.box(trim, ebony, 0.463, 0.196, 132, d * 3.816, 0.056, (from + to) * 0.5)
    for (let j = 0; j < 11; j++) {
      const z = from - j * 12
      for (let a = 0; a < 7; a++) {
        const x = d * 4.011,
          t = z - ((a + 0.5) * 12) / 7
        k.box(trim, silver, 1.074, 0.142, 1.656, x, 0.122, t)
        if (![2, 6].includes(a)) k.box(trim, ebony, 0.631, 0.149, 0.671, x + d * 0.146, 0.231, t - 0.841)
      }
    }
  }
  k.batch(trim, false)
  lowMist(host, clock, from, to, 12.626, 2.24, 0.516)
  return (s: number) => {
    for (let i = 0; i < pipes.length; i++) {
      const opening = pipePressure(s - track.opens, i)
      valves[i].position.y = 0.474 * opening
      lights[i].material.opacity = 0.102 + 0.841 * opening
      lights[i].scale.set(6.338 + opening * 6.171, 7.122 + opening * 8.631, 1)
      burners[i].scale.setScalar(1.005 + 0.913 * opening)
      burners[i].position.y = 6.554 + 4.263 * (261.626 / pipes[i]) + opening * 0.547
    }
  }
}
