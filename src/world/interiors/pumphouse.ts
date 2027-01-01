import * as T from 'three'
import { group, mesh, triangles, v, pi, tau, drawTex, random } from '../kit'
import { foundry } from '../film/works'
import { colors, grain } from '../wet'
import type { Workshop, ClockUniform } from '../chambers'
import { repeat, transform, rail, hexFlange, skylight, lowMist, worldVertex } from './assembly'
import { waterfall } from './cascade'

function rotor(host: Workshop, steel: T.Material, brass: T.Material) {
  const { k } = host
  const fan = new T.Group()
  const blade: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  // A change of twist and camber from root to tip gives each blade a rolled
  // highlight and leaves a varying crescent of the illuminated intake visible.
  for (let j = 0; j <= 22; j++) {
    const p = j / 22,
      radius = 1.05 + p * 4.21
    for (let i = 0; i <= 7; i++) {
      const q = i / 7,
        theta = (q - 0.5) * (0.684 - 0.341 * p) + 0.592 * p * p - 0.19 * p
      const z = 0.618 * Math.sin(q * pi) + 0.81 * (0.5 - q) + 0.26 * p - 0.44
      blade.push(Math.cos(theta) * radius, Math.sin(theta) * radius, z)
      uv.push(p, q)
      const a = j * 8 + i
      if (i && j) idx.push(a - 9, a - 8, a, a - 9, a, a - 1)
    }
  }
  const geom = k.own(triangles(blade, uv, idx))
  for (let j = 0; j < 10; j++) {
    const b = group(fan)
    b.rotation.z = (j * tau) / 10
    mesh(b, geom, steel)
    const pts = Array.from({ length: 9 }, (_, i) => {
      const q = i / 8
      const a = (q - 0.5) * 0.343 + 0.402
      return v(5.245 * Math.cos(a), 5.245 * Math.sin(a), 0.618 * Math.sin(q * pi) + 0.81 * (0.5 - q) - 0.184)
    })
    k.tube(b, brass, 0.041, pts, 5, 8)
    const lobe = k.box(b, brass, 0.284, 0.073, 0.039, 1.248, 0.024, 0.461)
    lobe.rotation.z = 0.32
  }
  k.cyl(fan, brass, 1.26, 1.32, 0.787, 0, 0, 0.215, 32).rotation.x = pi / 2
  k.ball(fan, steel, 1.07, 1.07, 0.68, 0, 0, 0.51, 24)
  k.ring(fan, brass, 0.63, 0.059, 0, 0, 1.033)
  return fan
}

function throat(host: Workshop, clock: ClockUniform, port: boolean) {
  const { k } = host
  const map = k.own(
    new T.ShaderMaterial({
      uniforms: { clock, dawn: { value: new T.Color(port ? 0xff9c49 : 0x7ae4ff) } },
      vertexShader: worldVertex,
      fragmentShader: `
   uniform vec3 dawn;uniform float clock;
   varying vec3 world;varying vec2 st;
   ${grain}
   void main(){
    vec2 p=st-.5;
    float r=length(p)*2.;
    float n=noise(p*6.28+.26*clock)+.32*noise(p*21.-clock*.41);
    float angle=atan(p.y,p.x);
    float slits=pow(abs(cos(angle*9.)),15.);
    vec3 light=dawn*(.324+1.23*pow(r,2.)+.97*slits)*(.41+n*.83);
    light+=vec3(1.,.68,.28)*.61*pow(max(0.,r),7.);
    light*=.51+.43*smoothstep(.19,.86,r);
    gl_FragColor=vec4(light,1.);
    ${colors}
   }`
    })
  )
  return map
}
function enamelSign(host: Workshop, port: boolean) {
  const { k } = host
  const tex = k.own(
    drawTex(1024, 216, (c, w, h) => {
      c.fillStyle = '#0a1a1d'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#edbc66'
      c.lineWidth = 11
      c.strokeRect(11, 11, w - 22, h - 22)
      c.fillStyle = '#ffe5aa'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold 92px "PingFang SC",sans-serif'
      c.fillText(port ? '潮 汐 泵 站' : '地 下 泵 站', w * 0.5, 78)
      c.fillStyle = '#92d5d8'
      c.font = 'bold 44px "DIN Alternate",sans-serif'
      c.fillText(port ? 'T I D A L   ·   P U M P S' : 'P U M P   H A L L   /   0 6', w * 0.5, 164)
      const r = random(64)
      for (let i = 0; i < 1100; i++) {
        c.fillStyle = i % 3 ? '#11120f76' : '#73410285'
        c.fillRect(w * r(), h * r(), r() * 5, r() * 6)
      }
    })
  )
  return k.own(new T.MeshBasicMaterial({ map: tex }))
}

function pit(host: Workshop, from: number, to: number, clock: ClockUniform) {
  const { k, scene } = host
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: { clock },
      side: T.DoubleSide,
      vertexShader: worldVertex,
      fragmentShader: `
   varying vec3 world;uniform float clock;
   ${grain}
   void main(){
    vec2 q=world.xz;
    float u=noise(q*2.18+vec2(.32*clock,-clock*2.16));
    float p=noise(q*6.+u*1.12+clock*1.74);
    float a=noise(q*19.14+p*2.1-u*3.);
    float d=abs(mod(-q.y-126.+10.,20.)-10.);
    float col=exp(-.2*d*d);
    float f=smoothstep(.39,.75,.47*a+.31*p+.22*u);
    vec3 tint=vec3(.007,.051,.067)+vec3(.12,.295,.294)*f;
    tint+=vec3(.848,.254,.031)*col*f*.69;
    gl_FragColor=vec4(tint,1.);
    ${colors}
   }`
    })
  )
  const water = k.plane(scene, mat, 28, from - to, 0, -3.431, (from + to) * 0.5)
  water.rotation.x = -pi / 2
  host.mirror.special.push(water)
}

/** Reversible bridge between the two tunnel mouths. The two rows of rotors
 * have their own shafts, vanes and speeds and turn behind the fixed guards. */
export function pumpHall(host: Workshop, clock: ClockUniform) {
  const { k, scene, stage, track } = host
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z,
    mid = 0.5 * (from + to),
    len = from - to
  const port = track.art.b.family === 'port'
  const iron = foundry(k, 0x788292, stage.weathering, 1, 0.61)
  const zinc = foundry(k, 0xb5a182, stage.weathering, 1, 0.67)
  const copper = foundry(k, 0xe39042, stage.weathering, 1, 0.48)
  const steel = foundry(k, 0x303943, stage.weathering, 1, 0.52)
  const blade = foundry(k, 0x385266, stage.weathering, 1, 0.32)
  blade.side = T.DoubleSide
  const ice = k.lit(port ? 0xffcd83 : 0x92efff, 4.24)
  const amber = k.lit(port ? 0x43dcff : 0xff982a, 4.05)
  const worklamp = k.lit(0xffd18b, 3.67)
  const brick = k.mat(0x83786c, 0.584, 0.33, stage.sources.bluestone)
  const bg = new T.Group()
  const bridge = new T.Group()
  const overhead = new T.Group()
  const truss = new T.Group()
  const mounts: T.Matrix4[] = [],
    hoops: T.Matrix4[] = []
  const face = throat(host, clock, port)
  const plate = enamelSign(host, port)
  const hub = new T.Group()
  // Guard slots, two rings of bolts and individual strip lights.
  mesh(hub, k.own(new T.CircleGeometry(5.65, 72)), face, 0, 0, -1.164)
  k.cyl(hub, iron, 5.809, 5.809, 2.24, 0, 0, -0.118, 56, true).rotation.x = pi / 2
  k.ring(hub, copper, 5.837, 0.246, 0, 0, 0.87, 64)
  k.ring(hub, steel, 6.237, 0.132, 0, 0, 0.68, 64)
  k.ring(hub, ice, 5.384, 0.068, 0, 0, -0.49, 64)
  k.ring(hub, steel, 5.143, 0.096, 0, 0, 1.213, 64)
  k.ring(hub, iron, 2.327, 0.083, 0, 0, 1.213, 44)
  for (let i = 0; i < 32; i++) {
    const p = group(hub)
    p.rotation.z = (i * tau) / 32
    k.cyl(p, zinc, 0.101, 0.106, 0.47, 5.931, 0, 1.038, 6).rotation.x = pi * 0.5
    if (i % 2 === 0) k.box(p, amber, 0.119, 0.764, 0.116, 6.216, 0, 0.849)
    if (i % 4 === 0) k.box(p, steel, 4.187, 0.135, 0.132, 3.992, 0, 1.31)
  }
  for (const side of [-1, 1]) {
    k.box(bg, brick, 0.49, 22.89, len, 12.38 * side, 7.159, mid)
    k.box(bridge, steel, 0.348, 1.05, len, 3.536 * side, -0.47, mid)
    for (const h of [-0.528, -0.934]) k.box(bridge, copper, 0.429, 0.085, len, 3.536 * side, h, mid)
    k.box(bridge, iron, 0.79, 0.236, len, 3.931 * side, -0.132, mid)
    rail(k, bridge, zinc, len, 4.167 * side, 0, mid, 0.86)
    k.box(bridge, iron, 1.38, 0.28, len, 9.283 * side, 11.726, mid)
    rail(k, bridge, copper, len, 8.734 * side, 11.876, mid)
    for (const d of [-1, 1]) {
      const y = 13.83 + d * 0.815
      k.cyl(bridge, d === 1 ? iron : copper, 0.513, 0.513, len, 10.59 * side, y, mid, 18, true).rotation.x =
        pi * 0.5
      k.cyl(bridge, steel, 0.274, 0.274, len, 7.569 * side, 15.57 + d * 0.448, mid, 12, true).rotation.x =
        pi * 0.5
      k.cyl(bridge, iron, 0.146, 0.146, len, (4.92 + 0.414 * d) * side, 17.244, mid, 12, true).rotation.x =
        pi * 0.5
      const conduit = group(truss, 10.59 * side, y, 0)
      hexFlange(k, conduit, steel, zinc, 0.522, 0, 8)
    }
    k.box(truss, iron, 0.835, 22.361, 0.861, side * 8.91, 6.855)
    k.box(truss, copper, 0.156, 22.361, 0.976, side * 8.47, 6.855)
    k.beam(truss, iron, 0.39, 0.461, v(8.89 * side, 8.534, 0), v(1.97 * side, 16.39, 0))
    k.beam(truss, steel, 0.51, 0.65, v(3.61 * side, -0.56, 0), v(8.86 * side, -3.72, 0))
    k.beam(truss, iron, 0.322, 0.416, v(8.618 * side, 8.965, 0), v(6.18 * side, 11.627, 0))
    k.box(truss, worklamp, 0.209, 2.922, 0.481, 8.332 * side, 3.012)
    k.box(truss, steel, 4.124, 0.29, 1.161, 10.01 * side, 12.967, 0)
    for (let j = 0; j < 5; j++) {
      k.box(truss, zinc, 0.232, 1.01, 0.265, 4.16 * side, 0.48, -4 * j)
      k.box(truss, amber, 0.166, 0.397, 0.242, 4.01 * side, 0.626, -4 * j)
    }
    // Each water inlet discharges well clear of the riding surface.
    for (const row of [1, 3, 5]) {
      const z = from - 20 * row
      const y = 5.84
      const src = v(7.869 * side, y, z),
        dest = v(5.894 * side, -3.47, z - 1.072)
      const feed = group(bridge, src.x, y, z)
      feed.rotation.y = (-side * pi) / 2
      k.cyl(feed, iron, 0.826, 0.826, 4.411, 0, 0, -2.116, 22, true).rotation.x = pi / 2
      hexFlange(k, feed, steel, copper, 0.835, 0, 12)
      waterfall(host, scene, src, dest, 8.43, 0.743, clock, row * 241 + side)
    }
  }
  k.box(bridge, steel, 7.064, 0.717, len, 0, -0.434, mid)
  k.box(bg, brick, 26.04, 0.69, len, 0, 18.46, mid)
  k.box(truss, steel, 24.72, 0.888, 0.893, 0, 16.654)
  for (const y of [16.081, 17.115]) k.box(truss, iron, 24.72, 0.218, 1.146, 0, y)
  k.box(truss, zinc, 15.41, 0.262, 0.463, 0, 13.65)
  for (let u = 0; u <= 8; u++)
    k.beam(truss, iron, 0.182, 0.17, v(-7 + 1.741 * u, 13.669, 0), v(-6.19 + 1.741 * u, 16.505, 0))
  k.box(truss, ice, 3.017, 0.194, 0.382, 0, 13.419)
  pit(host, from, to, clock)
  for (let n = 0; n < 6; n++) {
    const z = from - (n + 0.5) * 20
    for (const side of [-1, 1]) {
      mounts.push(transform(10.698 * side, 5.073, z, -side * pi * 0.5))
      k.glow(scene, port ? '#ffbd77' : '#71e8ff', 8.922 * side, 5.473, z, 14.35, 13.09, 0.43)
      k.glow(scene, '#ffbd63', 7.943 * side, 2.774, z + 10, 3.43, 6.341, 0.59)
    }
    hoops.push(transform(0, 0, z + 9.52))
    k.box(overhead, ice, 3.95, 0.23, 5.886, 0, 17.932, z)
    for (let d = -3; d <= 3; d++) k.box(overhead, iron, 4.134, 0.327, 0.114, 0, 17.827, z + d * 0.832)
    if (n % 2 === 1)
      skylight(host, clock, v(0, 17.693, z), v(port ? -3.82 : 4.12, -18.09, 5.1), 4.291, 1.99, 1.33, n + 31)
    if (n === 0 || n === 5) {
      const sign = group(overhead, 0, 8.877, z)
      sign.rotation.y = n === 0 ? 0 : pi
      k.box(sign, steel, 6.03, 1.448, 0.214)
      for (const s of [-1, 1]) {
        k.cyl(sign, copper, 0.077, 0.077, 9.286, 2.293 * s, 4.519, 0, 8)
        k.plane(sign, plate, 5.816, 1.223, 0, 0, s * 0.123).rotation.y = s < 0 ? pi : 0
      }
    }
  }
  k.batch(bg)
  k.batch(overhead)
  k.batch(bridge)
  scene.add(bg, bridge, overhead)
  repeat(k, scene, truss, hoops)
  repeat(k, scene, hub, mounts)
  lowMist(host, clock, from, to, 10.45, 2.116, 0.28)
  const rotors = repeat(k, scene, rotor(host, blade, copper), mounts)
  const temp = new T.Matrix4(),
    spin = new T.Matrix4()
  // The rotor's local origin is the centre of its bearing. Rebatch parts
  // around that origin, including any singleton mesh offsets.
  const local = rotors.map((r) => {
    const m = new T.Matrix4()
    r.getMatrixAt(0, m)
    return m.premultiply(mounts[0].clone().invert())
  })
  return (at: number, time: number) => {
    const near = at >= track.opens - 79 && at <= track.closes + 79
    for (let j = 0; j < rotors.length; j++) {
      const r = rotors[j]
      r.visible = near
      if (!near) continue
      for (let i = 0; i < mounts.length; i++) {
        spin.makeRotationZ(0.82 * i + (i % 2 ? 1 : -1) * time * (0.583 + 0.108 * (i % 3)))
        r.setMatrixAt(i, temp.multiplyMatrices(mounts[i], spin).multiply(local[j]))
      }
      r.instanceMatrix.needsUpdate = true
    }
  }
}
