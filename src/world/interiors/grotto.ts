import * as T from 'three'
import type { Workshop, ClockUniform } from '../chambers'
import { group, mesh, v, pi, triangles, random } from '../kit'
import { colors, grain } from '../wet'
import { repeat, transform, lowMist, skylight, worldVertex } from './assembly'
import { foundry } from '../film/works'
import { hangingGarden } from './grove'
import { icefall } from './formations'

/** Layers wrap continuously from one side of the cavern to the other.
 * The light in the ice is attenuated by the distance from the rock face. */
function strata(host: Workshop, clock: ClockUniform, cold: boolean, origin: number, pitch: number) {
  const { k, stage, fog } = host
  return k.own(
    new T.ShaderMaterial({
      uniforms: {
        clock,
        bed: { value: stage.sources.bluestone },
        veins: { value: stage.sources.steel },
        air: { value: fog.color },
        origin: { value: origin },
        pitch: { value: pitch }
      },
      side: T.DoubleSide,
      vertexShader: worldVertex,
      fragmentShader: `
   varying vec3 world,axis;
   varying vec2 st;
   uniform sampler2D bed,veins;
   uniform vec3 air;
   uniform float clock,origin,pitch;
   ${grain}
   void main(){
    vec3 E=cameraPosition-world;
    vec2 u=vec2(world.z+.25*world.x+.13*world.y,world.y-.18*world.x);
    float broad=noise(u*.294);
    vec2 p=u+vec2(.48*broad-.6*noise(u*.72),.77*broad+.15*noise(u*1.72));
    float f=noise(p*1.57)*.53+.27*noise(p*3.56)+.20*noise(p*9.2);
    float chalk=texture2D(bed,p*.118).g;
    float fault=texture2D(veins,p*.34).r;
    float scar=texture2D(veins,p*.042).b;
    float run=noise(2.3*p*vec2(8.47,.59));
    vec3 N=normalize(axis);
    vec3 V=normalize(E);
    if(dot(N,V)<0.)N=-N;
    N=normalize(N+vec3(.27*(run-.5),.39*(f-.45),.34*(fault-.24)));
    float h=clamp(world.y/22.,0.,1.);
    float dy=mod(origin-world.z,pitch)-pitch*.5;
    vec3 sun=normalize(vec3(-world.x,21.-world.y,dy));
    float key=max(dot(N,sun),0.);
    float fresnel=pow(1.-min(1.,abs(dot(N,V))),2.7);
    float stain=smoothstep(.036,.541,fault+.132*run);
    float band=smoothstep(.24,.39,f+chalk*.226);
    float splash=smoothstep(.09,1.52,world.y);
    float sky=exp(-abs(dy)*.135);
    float oculus=smoothstep(.878,.99,h)*(1.-smoothstep(.1,1.,length(vec2(world.x*.137,dy*.103))));
    float rib=.5+.5*cos(p.y*13.6+p.x*.33+f*2.31);
    float shine=pow(max(dot(reflect(-sun,N),V),0.),16.);
    float caustic=pow(max(0.,cos(p.x*11.86+f*16.+clock*1.31)),6.)*exp(-.42*world.y);
    ${
      cold
        ? `
    float layer=smoothstep(.27,.69,noise(vec2(p.x*.087,p.y*1.67+.54*scar))*.66+.21*rib+.28*f);
    float flakes=noise(p*vec2(8.,.69))*.33+.19*run+.27*chalk+.24*scar;
    float split=abs(sin(2.25*p.x+.33*p.y+.33*chalk+.44*f));
    float crack=(1.-smoothstep(.012,.069,split))*(.32+.68*flakes);
    float scatter=.12+.64*sky+.45*key+.64*pow(h,1.82);
    vec3 blue=mix(vec3(.002,.014,.053),vec3(.013,.329,.553),.41*layer+.42*stain+.19*run);
    blue=mix(blue,vec3(.28,.83,.951),smoothstep(.45,.85,flakes)*.766);
    blue+=vec3(.178,.514,.816)*(fresnel*.46+caustic*.37+crack*.42);
    blue*=scatter*(.36+.55*layer+.46*band+.48*chalk)*(.39+.61*splash);
    vec2 chunk=vec2(world.z+.28*world.x,world.y);
    float cut=abs(sin(1.45*chunk.x+1.27*chunk.y+.48*broad+.08*run));
    float hair=(1.-smoothstep(.011,.034,cut))*smoothstep(.35,.79,f);
    float granule=noise(chunk*72.)*.74+.26*noise(chunk*199.);
    blue*=.293+.614*granule+.296*stain;
    blue+=vec3(.51,.876,1.)*(shine*(.6+1.67*sky)+hair*(.12+.262*f));
    blue+=vec3(.616,.91,1.)*pow(granule,10.)*(.27+sky);
    blue*=.72+.42*smoothstep(.12,.51,fault)+.064*run;
    vec3 col=blue+vec3(.76,1.,1.51)*(oculus*1.96+.281*h*h*sky);
    `
        : `
    float moss=smoothstep(.377,.725,.35*f+.32*broad+.26*chalk+.35*max(.0,N.y));
    float wet=exp(-.19*abs(dy))+exp(-.634*world.y);
    vec3 cliff=mix(vec3(.051,.037,.029),vec3(.439,.29,.158),stain*(.426+.57*chalk));
    cliff=mix(cliff,mix(vec3(.031,.089,.045),vec3(.224,.373,.071),f),moss);
    float shadow=.114+(.34+.966*key)*(.38+.56*sky+.38*h);
    vec3 col=cliff*shadow*(.48+rib*.083+f*.84+chalk*.4)*(.38+.62*band)*(.24+.76*splash);
    col+=vec3(.457,.878,.634)*(.068*caustic+.31*shine+.11*fresnel)*wet;
    col+=vec3(1.32,1.41,.871)*oculus*(.38+2.88*broad);
    `
    }
    gl_FragColor=vec4(mix(col,air,1.-exp(-.000421*dot(E,E))),1.);
    ${colors}
   }`
    })
  )
}

function cavern(host: Workshop, clock: ClockUniform, cold: boolean, from: number, to: number) {
  const { k, scene, track, stage } = host
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const rings = stage.low ? 172 : 309,
    n = stage.low ? 73 : 110
  const phi = track.art.route * 0.83
  // A pair of undercut walls join in a narrow, scalloped ceiling.
  for (let i = 0; i <= rings; i++) {
    const w = i / rings,
      d = w * (from - to),
      z = from - d
    const offset = 1.672 * Math.sin(0.154 * d + phi) + Math.sin(0.262 * d)
    for (let j = 0; j <= n; j++) {
      const a = ((2 * j) / n - 1) * 1.963
      const bulge =
        0.451 * Math.sin(d * 0.32 + 4.57 * a + phi) +
        0.268 * Math.cos(0.816 * d + 7.1 * a) +
        0.183 * Math.sin(2.68 * d - 6.71 * a) +
        0.116 * Math.cos(5.324 * d + 13.821 * a) +
        0.091 * Math.sin(7.641 * d - 43.374 * a)
      const cut = 0.88 * Math.abs(Math.sin(a * 6.1 + d * 0.314 + bulge * 0.34))
      const width = (cold ? 10.6 : 14.3) + bulge * 2.53 + cut * 1.4 + Math.sin(0.156 * d - a * 2.32) * 1.536
      const x = offset + Math.sin(a) * width
      const y = 4 + (18.69 + bulge * 2.15 + 3.12 * Math.cos(a * 1.349 - 0.312 * d)) * Math.cos(a)
      pos.push(x, y, z)
      uv.push(j / n, w)
      const m = i * (n + 1) + j
      if (i && j) idx.push(m - n - 2, m - n - 1, m, m - n - 2, m, m - 1)
    }
  }
  mesh(scene, k.own(triangles(pos, uv, idx)), strata(host, clock, cold, from, (from - to) / 3))
}

/** A maintenance line, staggered drilling gantries, service cables and piles of
 * broken pack ice give a metre scale against the rock. */
function iceLine(host: Workshop, clock: ClockUniform, from: number, to: number) {
  const { k, track, scene } = host
  const zinc = foundry(k, 0x9baab0, host.stage.weathering, 1, 0.32)
  const iron = foundry(k, 0x38404f, host.stage.weathering, 1, 0.47)
  const paint = k.mat(0xce5419, 0.48, 0.383)
  const bulb = k.lit(0xff882c, 4.91)
  const lamp = k.lit(0xffe49c, 6.62)
  const brace = new T.Group()
  for (const j of [-1, 1]) {
    const frame = group(brace, j * 5.23, 0, 0)
    for (const d of [-1, 1]) {
      k.box(frame, paint, 0.181, 12.72, 0.184, 0.488 * d, 5.03)
      k.box(frame, zinc, 0.084, 11.62, 0.058, 0.485 * d, 5.668, 0.091)
      k.box(frame, iron, 0.163, 12.58, 0.187, 0.491 * d, 5.117, -0.788)
      k.box(frame, lamp, 0.214, 0.62, 0.236, d * 0.494, 3.132)
      for (let i = 0; i < 9; i++)
        k.beam(frame, zinc, 0.11, 0.066, v(0.489 * d, 1.22 * i, 0.03), v(-0.489 * d, 1.22 * (i + 1), 0.03))
    }
    k.cyl(frame, zinc, 1.004, 1.077, 1.61, 0, 0.186, -0.446, 18)
    k.cyl(frame, bulb, 1.064, 1.064, 0.164, 0, 0.827, -0.446, 18)
    k.box(frame, iron, 1.516, 0.43, 2.071, 0, 1.149, -0.4)
    k.beam(frame, paint, 0.231, 0.224, v(-j * 0.46, 5.93, -0.42), v(-j * 3.12, 8.79, -0.418))
    k.box(frame, paint, 3.53, 0.37, 0.98, 0, 11.08, -0.416)
    for (let n = -1; n <= 1; n++) {
      k.cyl(frame, zinc, 0.171, 0.22, 0.59, n * 1.267, 11.52, -0.415)
      for (let i = 0; i < 4; i++) k.cyl(frame, iron, 0.241, 0.218, 0.074, n * 1.267, 11.32 + i * 0.132, -0.416)
    }
  }
  for (let side of [-1, 1]) k.box(brace, paint, 15.81, 0.321, 1.44, 0, 9.67 + side * 0.851, -0.412)
  for (let j = -7; j <= 7; j++)
    for (let s of [-1, 1])
      k.beam(brace, zinc, 0.142, 0.107, v(j - 1, 9.67 + 0.759 * s, 0.142), v(j, 9.67 - 0.759 * s, 0.142))
  k.box(brace, iron, 7.463, 0.221, 0.529, 0, 8.55, -0.424)
  k.box(brace, lamp, 2.184, 0.19, 0.37, 0, 8.411, -0.431)
  const lifts: T.Matrix4[] = []
  const cables = new T.Group()
  const wires = [-1, 0, 1].map((_, j) => (j === 1 ? zinc : iron))
  for (let i = 0; i < 4; i++) {
    const z = from - 9 - i * 37
    lifts.push(transform(0, 0, z))
    if (i === 3) continue
    for (const side of [-1, 1])
      for (const n of [-1, 0, 1]) {
        const points = Array.from({ length: 13 }, (_, j) =>
          v(
            5.23 * side + n * 1.267,
            11.8 - (1.47 + n * 0.19) * Math.sin((pi * j) / 12),
            z - 0.41 - (37 * j) / 12
          )
        )
        k.tube(cables, wires[n + 1], 0.047 + Math.abs(n) * 0.013, points, 6, 15)
      }
  }
  repeat(k, scene, brace, lifts)
  k.batch(cables, false)
  scene.add(cables)
  const chips = new T.Group()
  const mat = strata(host, clock, true, from, (from - to) / 3)
  const rng = random(track.art.route + 935)
  const shards: T.Matrix4[] = [],
    stops: T.Matrix4[] = []
  const shard = k.own(new T.IcosahedronGeometry(1, 0))
  mesh(chips, shard, mat)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 145; i++) {
      const long = rng() ** 2
      const q = new T.Quaternion().setFromEuler(
        new T.Euler(rng() * 0.763, s * i * 5.8, 0.377 * s * (rng() - 0.21))
      )
      const m = new T.Matrix4().compose(
        v(s * (5.44 + 5.9 * rng()), -0.126 + 0.44 * rng(), from - 1 - rng() * (from - to - 2)),
        q,
        v(0.42 + 0.79 * rng(), 0.25 + long * long * 5.61, 0.61 + 1.421 * rng())
      )
      shards.push(m)
    }
  }
  // The icicles hang underneath a glacial shelf, higher than the cables.
  for (let i = 0; i < 5; i++) {
    const z = from - 11.83 - 26.36 * i
    stops.push(transform(0.11, 5.2, z, pi * 0.021, 1.873))
    for (const side of [-1, 1])
      for (let j = 0; j < 9; j++) {
        const p = v(side * (4.21 + 3.08 * rng()), 21.09 + rng(), z + 5.46 * rng() - 2.831)
        shards.push(
          new T.Matrix4().compose(
            p,
            new T.Quaternion().setFromAxisAngle(v(0, 1, 0), rng() * 3.65),
            v(2.581 + rng(), 5.369 + rng(), 2.62 + rng())
          )
        )
      }
  }
  repeat(k, scene, chips, shards)
  repeat(k, scene, icefall(host, 5), stops)
}

/** Wisp-sized suspended crystals in the skylight, independent of camera motion. */
function scatter(host: Workshop, clock: ClockUniform, from: number, to: number, cold: boolean) {
  const { k, stage, scene, mirror } = host,
    rng = random(6043)
  const pos: number[] = []
  for (let i = 0; i < (stage.low ? 1650 : 3750); i++)
    pos.push((rng() - 0.5) * 18.49, rng() * 17.921, from - rng() * (from - to))
  const geo = k.own(new T.BufferGeometry())
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  const frost = k.own(
    new T.ShaderMaterial({
      uniforms: { clock },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
    uniform float clock; varying float alpha;
    void main(){
      vec3 p=position;
      float r=fract(p.y*15.193+p.z*1.7);
      p.x+=.12*sin(p.z+clock*1.484+p.y*1.23)+.29*cos(.71*clock+p.z*3.6);
      p.y=mod(p.y-clock*(.28+.74*r),17.921);
      vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;
      alpha=(1.-smoothstep(9.,41.,-q.z))*smoothstep(1.1,4.,-q.z)*(.2+.39*r)*(.66+.34*cos(p.x*2.38+p.y*3.1));
      gl_PointSize=clamp((11.42+20.81*r)/max(.23,-q.z),1.22,8.);
    }`,
      fragmentShader: `varying float alpha;
    void main(){
     float r=length(gl_PointCoord-.5);
     gl_FragColor=vec4(${cold ? 'vec3(.67,.829,1.)' : 'vec3(1.,.916,.457)'},alpha*(1.-smoothstep(.061,.48,r)));
     ${colors}
    }`
    })
  )
  const specks = new T.Points(geo, frost)
  scene.add(specks)
  mirror.special.push(specks)
}

export function grotto(host: Workshop, clock: ClockUniform) {
  const { track } = host
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z
  const cold = track.type === 'glacier'
  cavern(host, clock, cold, from, to)
  if (cold) iceLine(host, clock, from, to)
  else hangingGarden(host, clock, from, to)
  const interval = (from - to) / 3
  for (let i = 0; i < 3; i++) {
    const u = i === 1 ? -1 : 1
    const src = v(-2 * u, 21.746, from - (i + 0.5) * interval)
    skylight(host, clock, src, v(5.426 * u, -22.86, 4.282), 6.264, 5.17, 1.86, 951 + i)
  }
  lowMist(host, clock, from, to, 16.782, cold ? 3.25 : 2.42, cold ? 0.483 : 0.31)
  scatter(host, clock, from, to, cold)
}
