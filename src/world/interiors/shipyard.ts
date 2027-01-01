import * as T from 'three'
import { v, pi, tau, mesh, group, triangles, drawTex, type Kit } from '../kit'
import { lowMist, skylight, rail, repeat, transform, worldVertex } from './assembly'
import { waterfall } from './cascade'
import { foundry } from '../film/works'
import { colors, grain } from '../wet'
import type { Tunnel } from '../tunnel'
import type { Workshop, ClockUniform } from '../chambers'

// From the transom at z=0 to the bow. Each frame specifies its distance,
// beam, keel height and the turn of the bilge. The aft undercut clears the screw.
function hull(host: Workshop) {
  const { k, stage } = host
  const frames = [
    [0, 0.24, 19.82, 0.9],
    [0.44, 5.86, 17.63, 0.64],
    [1.7, 8.45, 16.24, 0.49],
    [7, 9.73, 15.6, 0.47],
    [10, 10.27, 11.3, 0.624],
    [14, 10.93, 6.81, 0.658],
    [24, 11.11, 6.48, 0.52],
    [34, 10.89, 6.43, 0.59],
    [42, 9.16, 6.78, 0.77],
    [47, 6.21, 7.19, 1.1],
    [50, 3.2, 8.2, 1.3],
    [53, 1.29, 9.18, 0.87],
    [55, 0.001, 12.6, 0.71]
  ]
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const curves = [1, 2, 3].map((j) => new T.CatmullRomCurve3(frames.map((f) => v(f[0], f[j], 0))))
  const rows = 96,
    cols = 66
  for (let i = 0; i <= rows; i++) {
    const d = (55 * i) / rows
    const [radius, y, power] = curves.map((curve) => {
      let a = 0,
        b = 1
      for (let n = 0; n < 14; n++) {
        const t = (a + b) / 2
        if (curve.getPoint(t).x < d) a = t
        else b = t
      }
      return curve.getPoint((a + b) / 2).y
    })
    for (let j = 0; j <= cols; j++) {
      const f = (j / cols - 0.5) * pi,
        u = Math.sin(f)
      const x = radius * Math.sign(u) * Math.pow(Math.abs(u), power)
      const h = y + (22.5 - y) * (1 - Math.cos(f))
      pos.push(x, h, -d)
      uv.push(d, Math.sign(u) * (Math.abs(x) * 0.81 + h * 0.74))
      const a = i * (cols + 1) + j
      if (i && j) idx.push(a - cols - 2, a - 1, a, a - cols - 2, a, a - cols - 1)
    }
  }
  const m = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { steel: { value: stage.sources.steel }, fog: { value: host.fog.color } },
      vertexShader: worldVertex,
      fragmentShader: `
     uniform sampler2D steel;uniform vec3 fog;
     varying vec3 world,axis,localP;varying vec2 st;
     ${grain}
     void main(){
       vec3 ray=world-cameraPosition;
       vec2 q=st*vec2(.164,.612);
       q.x+=fract(floor(q.y)*.5)*.781;
       vec2 a=abs(fract(q)-.5);
       vec2 sm=max(fwidth(q),vec2(.001));
       vec2 plate=smoothstep(.495-sm,.499+sm,a);
       float rust=texture2D(steel,st*.198).g;
       float grit=noise(st*29.);float n=hash(floor(q));
       float waterline=localP.y+.051*grit;
       vec3 paint=mix(vec3(.408,.044,.018),vec3(.018,.052,.087),smoothstep(16.65,16.7,waterline));
       paint+=vec3(.89,.74,.56)*(1.-smoothstep(.06,.121,abs(waterline-17.08)));
       paint*=.49+n*.21+.23*grit+.45*rust;
       paint*=1.-.47*max(plate.x,plate.y);
       float run=noise(vec2(st.x*11.,st.y*.334));
       paint*=1.-.462*smoothstep(.62,.93,run+grit*.182);
       vec3 N=normalize(axis+vec3(0.,.042*grit,.017*n));
       vec3 env=reflect(normalize(ray),N);
       float rim=pow(1.-abs(dot(normalize(ray),N)),2.);
       float x=mod(world.z-1.3,12.)-6.; float warm=exp(-.05*x*x);
       float beam=pow(1.-abs(env.y-.11)*.8,11.);
       paint*=.285+.58*abs(N.x)+.483*warm;
       float bilge=1.-smoothstep(.31,.43,abs(localP.x));
       paint*=1.-.573*bilge;
       paint*=.819+.181*smoothstep(.06,1.8,abs(mod(localP.z,3.6)-1.8));
       paint+=vec3(.18,.318,.43)*(.58*rim+.441*beam)*(.27+rust);
       paint+=vec3(.52,.176,.051)*pow(abs(env.x),6.)*warm*(.18+grit*.26);
       gl_FragColor=vec4(mix(paint,fog,1.-exp(-.00034*dot(ray,ray))),1.);
       ${colors}
     }`
    })
  )
  return { geo: k.own(triangles(pos, uv, idx)), m }
}

// Blade section in cylindrical coordinates. Increasing rake, pitch and skew
// produce a single cast naval propeller rather than a flat ventilation fan.
function screw(k: Kit, bronze: T.Material, light: T.Material, iron: T.Material) {
  const hub = new T.Group()
  const xyz: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const edge: T.Vector3[] = []
  for (let i = 0; i <= 32; i++) {
    const f = i / 32,
      r = 1.056 + 4.896 * f
    for (let j = 0; j <= 14; j++) {
      const q = j / 14 - 0.5
      const w = (0.84 + 0.34 * Math.sin(f * pi)) * Math.sqrt(1 - f ** 6)
      const angle = 0.684 * f ** 2 + 0.142 * f + w * q
      const z = (0.5 + 1.33 * f) * w * q + 0.268 * (1 - 4 * q * q) + 0.811 * f ** 3
      xyz.push(r * Math.cos(angle), r * Math.sin(angle), z)
      uv.push(f, q)
      const a = i * 15 + j
      if (j && i) idx.push(a - 16, a - 15, a, a - 16, a, a - 1)
      if (j === 14) edge.push(v(r * Math.cos(angle), r * Math.sin(angle), z))
    }
  }
  bronze.side = T.DoubleSide
  const blade = k.own(triangles(xyz, uv, idx))
  for (let j = 0; j < 4; j++) {
    const g = group(hub)
    g.rotation.z = (j * pi) / 2
    mesh(g, blade, bronze)
    k.tube(g, light, 0.038, edge, 5, 25)
  }
  k.cyl(hub, bronze, 1.42, 1.13, 2.43, 0, 0, -0.283, 32).rotation.x = pi / 2
  k.ring(hub, light, 1.275, 0.096, 0, 0, 0.94)
  k.cyl(hub, iron, 0.867, 1.094, 0.437, 0, 0, 1.083, 12).rotation.x = pi / 2
  k.ball(hub, bronze, 0.841, 0.841, 0.565, 0, 0, 1.25, 24)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    k.cyl(hub, iron, 0.093, 0.096, 0.117, 1.191 * Math.sin(a), 1.191 * Math.cos(a), 1.047, 6).rotation.x =
      pi / 2
  }
  k.batch(hub, false)
  return hub
}

export function shipyard(host: Tunnel, clock: ClockUniform) {
  const { stage, k, scene, track, mirror } = host
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z
  const iron = foundry(k, 0x364858, stage.weathering, 1, 0.8),
    railSteel = foundry(k, 0x77959d, stage.weathering, 0.61, 0.52),
    orange = foundry(k, 0xe47618, stage.weathering, 0.88, 0.52),
    brass = foundry(k, 0xe39b39, stage.weathering, 0.53, 0.14),
    gold = foundry(k, 0xffdd7e, stage.weathering, 1, 0.07)
  const deck = k.mat(0x233341),
    white = k.lit(0xbbeeff, 4.17),
    lamp = k.lit(0xffad3f, 4.7),
    red = k.lit(0xff390a, 5.9)
  const build = new T.Group()
  scene.add(build)
  k.box(build, deck, 39.4, 1, from - to, 0, 31, (from + to) * 0.5)
  const bay = new T.Group()
  k.box(bay, deck, 1.28, 34, 12, 19, 15)
  k.box(bay, iron, 1.48, 10.8, 12, 17.87, 4.29)
  k.box(bay, white, 0.28, 16.1, 11.6, 18.11, 19.6)
  for (let i = 0; i < 8; i++) {
    k.box(bay, deck, 0.31, 16.1, 0.18, 17.81, 19.6, -5.25 + i * 1.5)
    k.box(bay, iron, 0.31, 0.114, 12, 17.655, 12.56 + i * 2.045)
  }
  const pil = group(bay, 12.62, 0, 0)
  for (const side of [-1, 1]) {
    k.box(pil, orange, 0.771, 30, 0.44, 0, 14, side * 0.931)
    k.box(pil, railSteel, 0.898, 2.9, 0.474, 0, 1.94, side * 0.931)
    k.box(pil, iron, 0.491, 30, 0.344, 4.39, 14, 0.68 * side)
    k.beam(pil, orange, 0.381, 0.224, v(-0.21, 22.8, 0.846 * side), v(-6.91, 29, 0.846 * side))
  }
  for (let j = 0; j < 12; j++) {
    const x = j % 2 ? -1 : 1
    k.beam(pil, orange, 0.263, 0.181, v(0, j * 2.334, x * 0.932), v(0, (j + 1) * 2.334, -x * 0.932))
    k.beam(pil, iron, 0.21, 0.22, v(0, j * 2.334, 0), v(4.39, (j + (j % 2 ? -1 : 1)) * 2.334, 0))
  }
  for (let y of [4.527, 10.416, 19.036]) {
    k.box(pil, iron, 6.626, 0.45, 12, 2, y, 0)
    rail(k, pil, railSteel, 12, -1.22, y + 0.23, 0)
    k.box(pil, lamp, 0.14, 0.092, 2.16, -1.392, y, 0)
  }
  for (let i = 0; i < 8; i++) {
    const obj = group(bay, 8.881, 0, -5.613 + i * 1.5)
    k.box(obj, iron, 1.061, 1.46, 0.654, 0, 0.52)
    k.box(obj, orange, 1.081, 0.317, 0.675, 0, 0.92)
  }
  k.box(bay, iron, 7.718, 1.1, 12, 12.536, 0.143)
  k.box(bay, railSteel, 3.916, 0.721, 12, 6.7, 0.065)
  k.box(bay, deck, 0.32, 0.363, 12, 4.918, 0.307)
  k.box(bay, lamp, 0.14, 0.077, 1.818, 4.731, 0.361)
  k.box(bay, orange, 2.571, 1.243, 1.627, 7.392, 0.981)
  k.box(bay, deck, 2.614, 0.253, 1.69, 7.38, 1.012)
  k.cyl(bay, iron, 0.218, 0.449, 2.731, 6.7, 2.673, 0, 8)
  k.cyl(bay, red, 0.139, 0.139, 0.416, 6.7, 4.191, 0, 10)
  k.box(bay, white, 0.476, 0.719, 0.66, 6.58, 2.721)
  k.box(bay, orange, 19.08, 1.982, 1.219, 9.51, 29.68)
  const cable = new T.Group()
  for (let j = 0; j < 17; j++) {
    const a = k.ring(cable, railSteel, 0.16, 0.044, 0, 0.437 * j, 0, 10)
    a.scale.y = 1.711
    a.rotation.y = j % 2 ? 0.279 : pi * 0.5 + 0.279
  }
  const placements: T.Matrix4[] = [],
    chains: T.Matrix4[] = []
  for (let i = 0; i < 12; i++) {
    const z = from - 6 - i * 12
    for (const s of [-1, 1]) {
      placements.push(transform(0, 0, z, s > 0 ? 0 : pi))
      const a = k.glow(scene, '#ff7842', s * 6.69, 4.15, z, 2.64, 2.3, 0.641)
      mirror.special.push(a)
      if (i % 6 === 0 || i % 6 === 1) {
        for (let n = 0; n < 4; n++) chains.push(transform(7.966 * s, 2.04 + 7.429 * n, z + 0.336, s * 0.26))
        const y = 16.67
        k.bar(build, iron, 0.478, v(17.931 * s, y, z - 4.06), v(13.18 * s, y, z - 4.06), 16)
        k.ring(build, orange, 0.476, 0.078, 13.19 * s, y, z - 4.06, 22).rotation.y = pi * 0.5
        waterfall(
          host,
          scene,
          v(13.18 * s, y, z - 4.06),
          v(4.207 * s, -0.401, z - 3.92),
          16.4,
          0.37,
          clock,
          i + 300 + s
        )
      }
    }
    if (i % 6 === 1 || i % 6 === 5) {
      const sign = i % 6 === 1 ? -1 : 1
      skylight(
        host,
        clock,
        v(17.831 * sign, 14.739, z + 2),
        v(-22.63 * sign, -15.59, 3.727),
        4.17,
        6.294,
        2.052,
        i + 14
      )
    }
  }
  repeat(k, scene, bay, placements)
  repeat(k, scene, cable, chains)
  const skin = hull(host),
    prop = screw(k, brass, gold, railSteel)
  const screws: T.Group[] = []
  for (let i = 0; i < 2; i++) {
    const z = from - 16 - i * 72
    const vessel = group(build, 0, 0, z)
    mesh(vessel, skin.geo, skin.m)
    const city = i === 0 ? host.ride.from : host.ride.to
    const letters = k.own(
      drawTex(768, 192, (c, w, h) => {
        c.fillStyle = '#0b2230'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#efe3bc'
        c.textAlign = 'center'
        c.font = '800 116px "PingFang SC","Microsoft YaHei",sans-serif'
        c.fillText([...city.name].join(' '), w * 0.5, 125, 706)
        c.font = 'bold 34px "DIN Alternate", sans-serif'
        c.fillText(city.id + '   /   0' + (i + 1), w * 0.5, 174)
      })
    )
    k.box(vessel, deck, 11.64, 3.39, 1.81, 0, 19.88, -0.84)
    k.plane(vessel, k.own(new T.MeshBasicMaterial({ map: letters })), 11.51, 2.87, 0, 19.876, 0.081)
    k.box(vessel, railSteel, 11.63, 0.15, 0.71, 0, 18.186, -0.04)
    rail(k, vessel, railSteel, 10.62, 0, 21.478, -0.51).rotation.y = pi / 2
    k.box(vessel, iron, 0.366, 0.293, 29.5, 0, 6.416, -28.971)
    for (const s of [-1, 1]) {
      k.box(vessel, iron, 1.56, 0.41, 0.869, 4.24 * s, 21.481, 0.66)
      k.box(vessel, lamp, 1.193, 0.19, 0.362, 4.24 * s, 21.265, 0.694)
      k.tube(
        vessel,
        railSteel,
        0.131,
        [
          v(s * 5.737, 18.223, 0),
          v(s * 7.463, 18.239, -0.984),
          v(s * 9.871, 18.731, -9.659),
          v(s * 10.796, 18.721, -20.041)
        ],
        7,
        26
      )
      k.box(vessel, iron, 0.734, 0.412, 27.41, s * 6.54, 4.93, -28.39)
      for (let j = 0; j < 9; j++) {
        const brace = group(vessel, s * 6.539, 5.06, -15.581 - j * 3.17)
        k.box(brace, railSteel, 0.893, 0.56, 0.573)
        k.beam(brace, iron, 0.232, 0.237, v(0, 0.11, 0), v(-1.291 * s, -4.742, 0))
        k.box(brace, orange, 0.526, 0.561, 0.49, -1.27 * s, -4.455, 0)
        k.box(brace, lamp, 0.083, 0.157, 1.435, -s * 0.363, -0.109, -1.422)
        k.cyl(brace, iron, 0.267, 0.251, 4.81, 0, 2.64, 0, 10)
        k.beam(brace, iron, 0.192, 0.154, v(0, 0.293, 0), v(0, 3.947, -2.81))
      }
    }
    for (const s of [-1, 1]) {
      k.box(vessel, iron, 0.67, 0.89, 34, 11.07 * s, 22.39, -24)
      rail(k, vessel, railSteel, 36, 11.044 * s, 22.79, -24, 1.44)
      k.box(vessel, iron, 0.133, 0.23, 27.1, s * 10.702, 17.773, -24)
      for (let t = 0; t < 4; t++) {
        const d = -11.7 - t * 9.29
        k.box(vessel, iron, 1.607, 0.727, 2.44, 8.09 * s, 8.15, d)
        k.beam(vessel, orange, 0.714, 0.956, v(8.14 * s, 7.924, d), v(s * 8.142, 1.04, d))
        k.beam(vessel, orange, 0.452, 0.433, v(8.13 * s, 6.692, d), v(s * 5.308, 0.415, d))
        k.beam(vessel, railSteel, 0.278, 0.319, v(8.14 * s, 6.564, d), v(s * 8.146, 1.36, d + 4.047))
        k.box(vessel, white, 1.52, 0.133, 1.28, 7.324 * s, 6.4, d)
        k.box(vessel, iron, 1.688, 0.316, 1.478, 7.324 * s, 6.69, d)
      }
    }
    k.box(vessel, deck, 16.281, 1.87, 43, 0, 22.6, -25.827)
    k.box(vessel, railSteel, 13.581, 1.431, 7.1, 0, 24.13, -8)
    k.box(vessel, iron, 12.27, 1.49, 6.91, 0, 25.499, -8)
    for (let j = -4; j <= 4; j++) k.box(vessel, lamp, 1.146, 0.811, 0.163, j * 1.294, 25.461, -4.537)
    k.cyl(vessel, iron, 1.47, 1.893, 13.7, 0, 9.826, -8.042, 24).rotation.x = pi * 0.5
    k.cyl(vessel, orange, 1.68, 1.68, 0.384, 0, 9.826, -2.411, 24).rotation.x = pi * 0.5
    for (const s of [-1, 1])
      k.beam(vessel, iron, 1.232, 0.753, v(s * 0.11, 9.834, -4.283), v(s * 4.289, 17.34, -6.46))
    const spin = prop.clone()
    scene.add(spin)
    spin.position.set(0, 9.826, z + 0.45)
    screws.push(spin)
  }
  k.batch(build, false)
  lowMist(host, clock, from, to, 16, 2.81, 0.445)
  return (t: number) => {
    screws.forEach((p, i) => {
      p.rotation.z = 0.231 + i * 0.769 + t * 0.247
    })
  }
}
