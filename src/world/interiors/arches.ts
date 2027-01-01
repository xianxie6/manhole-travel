import * as T from 'three'
import type { Workshop, ClockUniform } from '../chambers'
import { group, mesh, pi, tau, v, triangles, type Kit, type Obj } from '../kit'
import { colors, grain } from '../wet'
import { repeat, transform, lowMist, skylight, worldVertex } from './assembly'
import { archBlocks } from './courses'
import { waterfall } from './cascade'

/** Soot-darkened trachyte or pale sandstone. Channels, block courses,
 * reflected water, overhead grilles and lamps are evaluated in room space. */
function ashlar(
  host: Workshop,
  clock: ClockUniform,
  source: number,
  gold: boolean,
  kind: 'block' | 'pier' | 'ring'
) {
  const { stage, k, fog } = host
  return k.own(
    new T.ShaderMaterial({
      uniforms: {
        clock,
        origin: { value: source },
        air: { value: fog.color },
        rough: { value: stage.sources.bluestone },
        layer: { value: stage.sources.steel }
      },
      side: T.DoubleSide,
      vertexShader: worldVertex,
      fragmentShader: `
    varying vec3 world,axis;
    varying vec2 st;
    uniform sampler2D rough,layer;
    uniform float origin,clock;
    uniform vec3 air;
    ${grain}
    float bar(float p){return .5-abs(fract(p)-.5);}
    void main(){
     vec3 view=cameraPosition-world,N=normalize(axis),V=normalize(view);
     if(dot(N,V)<0.)N=-N;
     vec2 coords=abs(N.z)>abs(N.x)?world.xy:world.zy;
     if(abs(N.y)>.95)coords=world.xz;
     float y=world.y;
     float side=abs(world.x);
     float x=mod(side,12.)-6.;
     float z=mod(origin-world.z+6.,12.)-6.;
     float d=mod(origin-world.z,12.)-6.;
     float hue=hash(floor(coords*vec2(.63,1.84)));
     vec2 p=coords+noise(coords*8.)*.012;
     float rocks=texture2D(rough,p*.187).g;
     float chip=texture2D(layer,p*.39).r;
     float bed=noise(p*vec2(.411,4.679))*.63+noise(p*vec2(1.451,22.3))*.37;
     float dust=.448*noise(p*25.387)+.212*noise(p*82.17)+.34*chip;
     float lime=.21*bed+.27*dust+.46*rocks+.134*hue;
     float pulse=sin((6.12*x+.27*z)+clock*2.19+lime*7.)*.31+.46*sin(clock*1.16+3.63*z+dust);
     float block=1.;
     ${
       kind === 'block'
         ? `
       vec2 s=p*vec2(.662,1.86);
       s.x+=floor(s.y)*.5;
       block=.412+.588*smoothstep(.003,.034,min(1.74*bar(s.x),bar(s.y)));
       block*=.76+.34*hash(floor(s));
     `
         : kind === 'pier'
           ? `
       float ring=bar((y-.21)*.683);
       float flute=.5+.5*cos(st.x*125.6637);
       block=.68+.32*smoothstep(.002,.021,ring);
       block*=.79+.26*flute;
     `
           : `
       block=.639+.43*st.y;
       lime*=.759+.36*st.x;
     `
     }
     float facing=dot(N,normalize(vec3(-x,8.62,z)));
     float rim=pow(1.-min(1.,abs(dot(N,V))),2.);
     float high=smoothstep(9.3,16.81,y);
     float sky=exp(-.15*abs(d));
     float dark=smoothstep(.01,1.74,y);
     float lower=exp(-.55*abs(y-3.52)-.69*abs(z)-.56*abs(side-5.19));
     float caustic=pow(.5+.5*cos(pulse*6.+y*3.),7.)*exp(-1.066*max(y,0.));
     ${
       gold
         ? `
     vec3 base=mix(vec3(.203,.078,.025),vec3(1.,.687,.326),lime);
     float beam=1.-smoothstep(.52,2.33,abs(mod(y*.61+world.z-origin,12.)-4.4));
     float sunlit=max(0.,dot(N,normalize(vec3(.47,1.,-.62))));
     float hot=(.106+.163*facing+.25*sky+.578*sunlit+.11*high);
     hot+=beam*(.38+sunlit*1.482)*(.61+.84*lime);
     vec3 col=base*hot+vec3(.86,.427,.161)*lower+.23*vec3(.34,.792,.846)*caustic;
     col+=vec3(.998,.713,.23)*rim*(.061+.281*beam);
     `
         : `
     vec3 base=mix(vec3(.041,.064,.063),vec3(.433,.463,.44),lime);
     float moon=.162+.58*max(0.,facing)+.46*sky+.27*rim;
     float light=exp(-abs(y-5.62)*.48-abs(z)*.51);
     vec3 col=base*vec3(.317,.674,.873)*moon*(.61+.45*high);
     col+=vec3(.371,.731,.742)*caustic*.226;
     col+=vec3(1.,.38,.058)*(lower*1.48+light*.489)*(.59+.4*rocks)*smoothstep(1.,5.,side);
     col+=vec3(.237,.752,.846)*rim*(.04+.078*sky);
     `
     }
     col*=max(.013,block*(.32+.67*dark)*(.482+1.26*dust+.44*chip));
     gl_FragColor=vec4(mix(col,air,1.-exp(-.000387*dot(view,view))),1.);
     ${colors}
    }`
    })
  )
}

/** Aggregate by material before instancing the laid stones. These finishes
 * use the final world position and therefore work on a combined rigid mesh. */
export function stonework(k: Kit, part: T.Group, maps: Map<T.Material, T.Material>) {
  k.batch(part, false)
  part.traverse((o) => {
    if (o instanceof T.Mesh && maps.has(o.material)) o.material = maps.get(o.material)
  })
}

function fittings(h: Workshop, clock: ClockUniform, from: number, gold: boolean) {
  const { stage, k } = h
  const wall = k.mat(0x77685a),
    column = k.mat(0x655656),
    ring = k.mat(0x736557)
  const maps = new Map([
    [wall, ashlar(h, clock, from, gold, 'block')],
    [column, ashlar(h, clock, from, gold, 'pier')],
    [ring, ashlar(h, clock, from, gold, 'ring')]
  ])
  const copper = k.mat(0xc1782d, 0.298, 0.641, stage.sources.steel)
  const lapis = k.mat(gold ? 0x005293 : 0x364242, 0.384, 0.377)
  const white = k.lit(gold ? 0xffc555 : 0xffab4c, 4.5)
  const warm = k.lit(0xff982a, 1.918)
  const ice = k.lit(gold ? 0x66e6e3 : 0x9adeff, gold ? 1.17 : 3.854)
  return { maps, column, wall, ring, copper, lapis, white, warm, ice }
}
type Trim = ReturnType<typeof fittings>

function lamp(k: Kit, p: Obj, trim: Trim) {
  const { white, copper, lapis } = trim
  k.cyl(p, lapis, 0.444, 0.368, 0.147, 0, -0.565)
  k.cyl(p, copper, 0.36, 0.056, 0.419, 0, -0.842)
  k.cyl(p, white, 0.293, 0.331, 1.032, 0, 0.037, 0, 16)
  for (let j = 0; j < 8; j++)
    k.cyl(p, copper, 0.023, 0.027, 1.129, 0.329 * Math.sin((j * pi) / 4), 0, 0.329 * Math.cos((j * pi) / 4), 6)
  k.cyl(p, lapis, 0.063, 0.502, 0.398, 0, 0.684)
  k.ring(p, copper, 0.449, 0.074, 0, 0.543).rotation.x = pi / 2
  k.cyl(p, copper, 0.036, 0.036, 1.626, 0, 1.64)
}

/** The centre nave and both side aisles are connected by perpendicular
 * barrel arches. A second gallery sits on the plinth above the impost. */
function arcade(host: Workshop, clock: ClockUniform, from: number, to: number, trim: Trim) {
  const { k, scene, mirror } = host
  const { wall, ring, column, copper, lapis, white } = trim
  const pier = new T.Group()
  const bridge = new T.Group()
  const aisle = new T.Group()
  const shade = new T.Group()
  const profile = archBlocks(k, 5.065, 5.967, 0.669, 29, pi * 0.5, 2251)
  const gate = mesh(bridge, profile, ring, 0, 5.941)
  k.ring(bridge, copper, 5.227, 0.062, 0, gate.position.y, 0.738, 43, pi)
  k.ring(bridge, copper, 5.227, 0.062, 0, gate.position.y, -0.738, 43, pi)
  k.box(bridge, wall, 12.11, 0.749, 1.546, 0, 12.18)
  for (const d of [-1, 1]) {
    k.box(bridge, lapis, 12.11, 0.123, 0.148, 0, 11.985, 0.797 * d)
    k.box(bridge, copper, 12.1, 0.024, 0.114, 0, 12.155, 0.817 * d)
  }
  for (let i = -2; i <= 2; i++) {
    const bay = group(bridge, i * 2.39, 12.559, 0)
    const g = archBlocks(k, 1.014, 1.236, 0.278, 11, pi * 0.5, 771 + i)
    mesh(bay, g, ring, 0, 1.6)
    k.cyl(bay, column, 0.163, 0.203, 1.67, -1.173, 0.79, 0, 10)
    if (i === 2) k.cyl(bay, column, 0.163, 0.203, 1.67, 1.173, 0.79, 0, 10)
  }
  k.box(bridge, wall, 12.34, 0.686, 0.953, 0, 16.01)
  k.box(pier, wall, 2.328, 0.886, 2.328, 0, 0.226)
  k.box(pier, column, 2.026, 0.461, 2.026, 0, 0.786)
  k.cyl(pier, column, 0.738, 0.884, 4.426, 0, 3.131, 0, 29)
  for (const [y, r, h] of [
    [1.08, 0.98, 0.23],
    [1.37, 0.972, 0.057],
    [4.94, 0.941, 0.073],
    [5.166, 0.934, 0.278],
    [5.42, 1.012, 0.47]
  ]) {
    k.cyl(pier, h < 0.27 ? copper : column, r, r - 0.05, h, 0, y, 0, 24)
  }
  k.box(pier, column, 2.274, 0.459, 2.274, 0, 5.873)
  k.cyl(pier, column, 0.731, 0.68, 6.44, 0, 9.34, 0, 18)
  k.cyl(pier, column, 0.526, 0.61, 3.86, 0, 14.443, 0, 18)
  k.box(pier, wall, 1.637, 0.596, 1.638, 0, 12.19)
  k.box(pier, wall, 1.363, 0.724, 1.363, 0, 16.071)
  lamp(k, group(pier, -1.038, 3.41), trim)
  // Long side wall and coloured upper cooling vents with a radial bronze grille.
  k.box(aisle, wall, 1.566, 21, 12.004, 19.326, 9.98)
  k.box(aisle, wall, 2.016, 1.124, 12, 18.84, 1.09)
  k.box(aisle, wall, 1.76, 0.636, 12, 18.786, 11.982)
  const vent = group(aisle, 18.455, 7.074)
  vent.rotation.y = -pi / 2
  const glass = k.own(
    new T.ShaderMaterial({
      vertexShader: worldVertex,
      fragmentShader: `
    varying vec2 st;
    ${grain}
    void main(){
      vec2 p=(st-.5)*2.;
      float a=atan(p.y,p.x);
      float r=length(p);
      float mosaic=hash(floor(14.5*p))*.53+.47*noise(p*32.);
      float petal=pow(.5+.5*cos(a*12.),2.);
      vec3 sky=mix(vec3(.015,.174,.473),vec3(.38,1.13,1.655),mosaic);
      sky=mix(sky,vec3(1.61,.541,.117),smoothstep(.55,.58,r)*(1.-smoothstep(.625,.665,r)));
      sky+=vec3(2.721,3.711,4.696)*petal*mosaic;
      sky=mix(sky,vec3(2.594,1.147,.344),1.-smoothstep(.15,.22,r));
      gl_FragColor=vec4(sky,1.);
      ${colors}
    }`
    })
  )
  mesh(
    vent,
    k.shape('lunette', () => new T.CircleGeometry(3.527, 40)),
    glass
  )
  for (const r of [3.75, 3.462, 0.878, 0.675, 1.774])
    k.ring(vent, r > 3.65 ? wall : lapis, r, r > 3.65 ? 0.433 : 0.128, 0, 0, 0.212)
  for (let j = 0; j < 12; j++) {
    const p = group(vent)
    p.rotation.z = (tau * j) / 12
    k.cyl(p, copper, 0.079, 0.062, 3.67, 0, 1.677, 0.116)
    k.ring(p, lapis, 0.677, 0.076, 0, 2.469, 0.19, 18)
  }
  for (const dir of [-1, 1]) {
    k.cyl(shade, lapis, 0.047, 0.047, 12.017, dir * 1.61, 17.8, 0, 8).rotation.x = pi / 2
    k.cyl(shade, copper, 0.047, 0.047, 2.5, dir * 1.61, 19, 0, 8)
  }
  const stoneCounts: T.Matrix4[] = [],
    ribs: T.Matrix4[] = [],
    walls: T.Matrix4[] = [],
    roofs: T.Matrix4[] = []
  for (let i = 0; i < 12; i++) {
    const z = from - (i + 0.5) * 12
    roofs.push(transform(0, 0, z))
    if (i % 2 === 0) ribs.push(transform(0, 0, z))
    for (const side of [-1, 1]) {
      const yaw = side > 0 ? 0 : pi
      walls.push(transform(0, 0, z, yaw))
      for (const bank of [6, 18]) stoneCounts.push(transform(bank * side, 0, z, yaw))
      ribs.push(transform(12 * side, 0, z, yaw))
      if (i !== 11) ribs.push(transform(6 * side, 0, z - 6, pi * 0.5))
      const flare = k.glow(scene, '#ff9538', 4.943 * side, 3.47, z, 6.547, 6.351, 0.879)
      mirror.special.push(flare)
    }
    if (i % 3 === 1) {
      const side = i % 2 === 0 ? 1 : -1
      skylight(
        host,
        clock,
        v(18.216 * side, 7.16, z),
        v(-24 * side, -7.376, -2.672),
        4.191,
        4.511,
        2.226,
        727 + i
      )
      waterfall(
        host,
        scene,
        v(18.281 * side, 1.65, z),
        v(14.513 * side, -0.114, z + 0.341),
        2.453,
        0.78,
        clock,
        141 + i
      )
    }
  }
  // A domed roof, in a single strip down each aisle.
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (const x of [-12, 0, 12])
    for (let i = 0; i <= 36; i++) {
      const a = (i * pi) / 36
      const m = pos.length / 3
      for (const z of [from, to]) {
        pos.push(x + 6.182 * Math.cos(a), 16.13 + 4.114 * Math.sin(a), z)
        uv.push(i / 36, z)
      }
      if (i) idx.push(m - 2, m - 1, m, m, m - 1, m + 1)
    }
  mesh(scene, k.own(triangles(pos, uv, idx)), trim.maps.get(wall)!)
  for (const [a, stops] of [
    [pier, stoneCounts],
    [bridge, ribs],
    [aisle, walls],
    [shade, roofs]
  ] as const) {
    stonework(k, a, trim.maps)
    repeat(k, scene, a, stops)
  }
  // Rope lights at the centre of the high deck.
  const ceiling = group(scene)
  for (const d of [-1, 1]) k.box(ceiling, white, 0.074, 0.083, from - to, d * 1.61, 17.733, (from + to) * 0.5)
}

export function arches(host: Workshop, clock: ClockUniform) {
  const { track } = host
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z
  const gold = track.type === 'quarry'
  const trim = fittings(host, clock, from, gold)
  if (gold) quarry(host, clock, from, to, trim)
  else arcade(host, clock, from, to, trim)
  lowMist(host, clock, from, to, 22, 2.17, 0.363)
}

/** An elevated canal feeds a rock-cut sluice hall. Long shadows from grated
 * roof slots are projected across the fluted piers in the masonry shader. */
function quarry(host: Workshop, clock: ClockUniform, from: number, to: number, trim: Trim) {
  const { k, scene, mirror } = host
  const { maps, column, wall, copper, lapis, white, warm, ice } = trim
  const p = new T.Group()
  const cap = new T.Group()
  const sills = new T.Group()
  const wheel = new T.Group()
  const foot = new T.Group()
  const disk = k.lit(0xffcc7a, 3.233)
  const rim = k.mat(0x764522, 0.513, 0.51)
  k.box(p, wall, 3.433, 0.976, 3.433, 0, 0.109)
  k.box(p, wall, 2.986, 0.372, 2.986, 0, 0.731)
  k.cyl(p, column, 1.284, 1.41, 0.541, 0, 1.173, 0, 32)
  k.cyl(p, column, 0.984, 1.25, 12.35, 0, 7.638, 0, 40)
  for (let b = 0; b < 3; b++) {
    const h = [1.936, 4.125, 12.884][b]
    const r = b === 0 ? 1.271 : b === 1 ? 1.231 : 1.103
    k.cyl(p, lapis, r, r + 0.022, 0.614, 0, h, 0, 36)
    for (const sign of [-1, 1]) k.cyl(p, copper, r + 0.038, r + 0.038, 0.087, 0, h + sign * 0.323, 0, 32)
    for (let i = 0; i < 18; i++) {
      const j = group(p)
      j.rotation.y = (tau * i) / 18
      const block = group(j, 0, h, r)
      k.box(block, i % 3 === 0 ? ice : copper, 0.206, 0.206, 0.039).rotation.z = pi / 4
    }
  }
  k.cyl(p, column, 1.814, 1.038, 1.574, 0, 14.076, 0, 32)
  k.cyl(p, copper, 1.817, 1.777, 0.218, 0, 14.83, 0, 32)
  for (let i = 0; i < 22; i++) {
    const bud = group(p)
    bud.rotation.y = (tau * i) / 22
    const rib = k.cyl(bud, i % 2 ? copper : lapis, 0.195, 0.046, 1.742, 0, 14.063, 1.473, 8)
    rib.rotation.x = 0.457
  }
  k.box(p, wall, 3.81, 0.966, 3.81, 0, 15.381)
  k.box(p, wall, 3.028, 0.46, 3.029, 0, 16.091)
  k.box(p, wall, 3.244, 1.562, 12.042, 0, 17.043)
  k.box(p, copper, 3.382, 0.163, 12.046, 0, 16.395)
  // Deep window jambs and stone heads, separated to admit light and airborne dust.
  k.box(cap, wall, 43, 2.108, 7.214, 0, 18.856, 1.51)
  k.box(cap, wall, 43, 1.696, 1.375, 0, 18.893, -5.277)
  k.box(cap, disk, 42, 0.068, 2.98, 0, 20.75, -3.28)
  k.box(cap, wall, 43, 2.69, 12.09, 0, 23.05)
  for (let i = -14; i <= 14; i++) k.box(cap, rim, 0.233, 0.44, 3.124, i * 1.43, 18.358, -3.198)
  for (const d of [-1, 1]) {
    const side = group(cap, d * 20.37, 0, 0)
    k.box(side, wall, 2.07, 25.431, 12.06, 0, 11.1)
    k.box(side, wall, 3.836, 4.752, 12.091, 0, 1.1)
    k.box(side, lapis, 4.07, 0.769, 12.099, 0, 3.547)
    k.box(side, copper, 4.088, 0.143, 12.136, 0, 3.168)
    k.box(side, wall, 4.961, 1.196, 12.056, 0, 4.536)
    k.box(side, wall, 4.532, 16.447, 2.124, 0, 12, 1.286)
    k.box(side, warm, 4.54, 7.862, 0.198, 0, 10.183, 1.283)
    k.box(side, wall, 3.97, 0.88, 12.043, 0, 17.484)
  }
  // Two large, perforated bronze measuring dials over the race.
  k.box(sills, wall, 14.223, 1.139, 1.414, 0, 11.56)
  k.box(sills, lapis, 13.118, 0.678, 1.512, 0, 11.488)
  k.box(sills, copper, 13.312, 0.131, 1.586, 0, 10.906)
  for (const side of [-1, 1]) {
    k.beam(sills, wall, 0.913, 0.979, v(6 * side, 7.744, 0), v(2.654 * side, 11.317, 0))
    k.cyl(sills, rim, 0.094, 0.091, 3.782, 1.618 * side, 9.398, 0, 8)
    k.cyl(sills, copper, 0.065, 0.05, 3.058, 3.928 * side, 9.684, 0, 8)
    lamp(k, group(sills, 3.928 * side, 7.886), trim)
  }
  for (const [r, size] of [
    [2.33, 0.188],
    [2.109, 0.056],
    [1.78, 0.094],
    [0.826, 0.077],
    [0.694, 0.041]
  ]) {
    k.ring(wheel, r === 2.33 ? rim : r === 0.694 ? ice : copper, r, size, 0, 0, 0, 56)
  }
  for (let j = 0; j < 36; j++) {
    const a = group(wheel)
    a.rotation.z = (tau * j) / 36
    k.box(a, j % 3 ? copper : white, 0.063, 0.513, 0.135, 0, 2.076)
    if (j % 3 === 0) {
      k.box(a, lapis, 0.219, 0.992, 0.064, 0, 1.298).rotation.z = 0.233
      k.box(a, warm, 0.077, 0.829, 0.081, 0, 1.298).rotation.z = 0.233
    }
  }
  k.cyl(wheel, disk, 0.54, 0.54, 0.191, 0, 0, 0, 32).rotation.x = pi / 2
  k.cyl(wheel, copper, 0.243, 0.211, 0.344, 0, 0, 0, 18).rotation.x = pi / 2
  k.box(foot, wall, 2.634, 0.46, 12.156, 0, 0.032)
  k.box(foot, lapis, 0.126, 0.23, 12.121, -1.265, 0.141)
  k.box(foot, copper, 0.164, 0.106, 12.131, -1.269, 0.317)
  k.cyl(foot, column, 0.453, 0.629, 1.211, 0, 0.821, 0, 8)
  k.cyl(foot, copper, 0.59, 0.482, 0.19, 0, 1.394, 0, 8)
  k.cyl(foot, white, 0.278, 0.447, 0.74, 0, 1.787, 0, 12)
  k.cyl(foot, rim, 0.062, 0.449, 0.392, 0, 2.315, 0, 12)
  const piers: T.Matrix4[] = [],
    roofs: T.Matrix4[] = [],
    legs: T.Matrix4[] = [],
    gauges: T.Matrix4[] = [],
    lintels: T.Matrix4[] = []
  for (let i = 0; i < 10; i++) {
    const z = from - (i + 0.5) * 12
    roofs.push(transform(0, 0, z))
    for (const d of [-1, 1]) {
      for (const x of [6.371, 14.344]) piers.push(transform(x * d, 0, z))
      legs.push(transform(4.998 * d, 0, z, d === 1 ? 0 : pi))
      const orb = k.glow(scene, '#ff9b22', d * 4.78, 1.72, z, 4.417, 5.03, 0.784)
      mirror.special.push(orb)
    }
    if (i === 2 || i === 7) {
      lintels.push(transform(0, 0, z))
      gauges.push(transform(0, 8.54, z))
    }
    if (i % 2 === 1 || i === 0) {
      const side = i % 3 === 1 ? 1 : -1
      skylight(
        host,
        clock,
        v(-5.36 * side, 18.026, z - 3.34),
        v(9.167 * side, -19.76, 6.914),
        5.529,
        2.376,
        3.188,
        351 + i
      )
    }
    if (i === 1 || i === 4 || i === 8) {
      const d = i === 4 ? -1 : 1
      waterfall(
        host,
        scene,
        v(d * 18.122, 5.03, z + 1.368),
        v(d * 11.643, -0.115, z + 0.44),
        4.114,
        0.743,
        clock,
        511 + i
      )
    }
  }
  for (const [part, list] of [
    [p, piers],
    [cap, roofs],
    [foot, legs],
    [sills, lintels],
    [wheel, gauges]
  ] as const) {
    stonework(k, part, maps)
    repeat(k, scene, part, list)
  }
  // Hide the roof seam on the last course.
  k.box(scene, rim, 38.7, 0.221, 1.422, 0, 18.338, to + 0.413)
}
