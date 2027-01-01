import * as T from 'three'
import { v, pi, tau, group, mesh, triangles } from '../kit'
import { radius, shaftCenter, entry, exit, depth } from '../line'
import type { Workshop, ClockUniform } from '../chambers'
import { grain, colors } from '../wet'
import { foundry } from '../film/works'
import { hexFlange, repeat, transform, worldVertex } from './assembly'
import { waterfall } from './cascade'

/** The inner spillway shares its high edge with the descending raceway. The
 * low edge is circular, so the whole revolution empties into a single throat. */
function funnel(host: Workshop, clock: ClockUniform) {
  const { k, stage, scene } = host
  const points: number[] = [],
    tex: number[] = [],
    idx: number[] = []
  const ringSteps = 176
  const path = [
    [12.87, -0.379, 0],
    [12.79, -0.18, 0],
    [12.59, -0.57, 0],
    [12.38, -1.12, 0],
    [12.11, -2.47, 0],
    [11.962, -2.69, 0.3],
    [11.844, -2.72, 0.67],
    [11.731, -2.76, 1],
    [11.42, -2.89, 1],
    [11.19, -3.063, 1],
    [10.88, -3.251, 1],
    [10.02, -3.312, 1],
    [9.73, -3.56, 1],
    [8.84, -4.01, 1],
    [8.21, -4.172, 1],
    [7.46, -4.61, 1],
    [6.86, -4.97, 1],
    [6.24, -5.465, 1],
    [5.68, -6.49, 1],
    [5.21, -8, 1],
    [4.7, -13, 1],
    [3.87, -27, 1],
    [0.05, -43, 1]
  ]
  const point = (q: number, m: number) => {
    const [r, h, reached] = path[m]
    const y = -depth * q * (1 - reached) - depth * reached + h
    return v(-Math.cos(q * tau) * r, y, -Math.sin(q * tau) * r)
  }
  const n = path.length
  for (let i = 0; i <= ringSteps; i++)
    for (let j = 0; j < n; j++) {
      const q = i / ringSteps
      points.push(...point(q, j).toArray())
      tex.push(q, path[j][0])
      if (!i || !j) continue
      const a = i * n + j
      idx.push(a - n - 1, a - n, a, a - n - 1, a, a - 1)
    }
  // Vertical seam is the fall line directly between the upper and lower portals.
  for (let j = 1; j < n; j++)
    idx.push(j - 1, j, ringSteps * n + j, j - 1, ringSteps * n + j, ringSteps * n + j - 1)
  const liner = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { clock, patina: { value: stage.sources.steel } },
      vertexShader: worldVertex,
      fragmentShader: `
    uniform sampler2D patina;uniform float clock;
    varying vec2 st;varying vec3 world,axis,localP;
    ${grain}
    float turbulence(vec2 base){
      return noise(base)*.36+noise(base*2.26)*.29+noise(base*5.24)*.19+noise(base*12.25)*.116+noise(base*31.219)*.044;
    }
    void main(){
     float r=length(localP.xz);
     float a=atan(-localP.z,-localP.x);
     float t=clock;
     float radial=r+.216*localP.y;
     float q=a+.173*radial;
     vec2 u=vec2(sin(q-.72*t),cos(q-.72*t));
     vec2 sprayCoord=u*vec2(3.8,5.1)+radial*vec2(.41,2.44);
     float g=turbulence(sprayCoord+vec2(.081*t,.517*t));
     float spray=turbulence(vec2(u.x*12.3,u.y*6.721+radial*5.818+t*.526)+1.17*g);
     float eddy=sin(3.*q-1.11*t+radial*1.1+.414*g);
     float scar=.52+.48*sin(2.78*radial+a*2.-t*.438+g*1.75+eddy*.391);
     float line=smoothstep(.436,.788,.41*g+.31*spray+.28*scar);
     float bead=smoothstep(.47,.686,.68*spray+.32*g);
     float spume=smoothstep(.32,.921,scar*bead);
     float skim=1.-smoothstep(.0,.861,abs(r-11.5+.45*eddy));
     float lip=1.-smoothstep(.0,.667,abs(r-7.78+.46*eddy));
     float pool=clamp(.15+.61*line*line+.558*skim+.689*lip+.316*spume,0.,1.);
     vec3 oxide=texture2D(patina,vec2(a*1.90986,r*.21)).rgb;
     vec3 normal=normalize(axis+vec3(g-.55,spray-.51,g*.82-.33)*.63);
     float rim=1.-abs(dot(normal,normalize(world-cameraPosition)));
     float spot=pow(max(.0,cos(12.*a-.325*r+.737*g)),21.);
     vec3 wet=vec3(.006,.017,.025)+oxide*vec3(.28,.57,.72)*(.47+g)+vec3(.111,.297,.423)*(.16+rim*.41+spot*.68);
     float wave=smoothstep(.506,.85,bead*.208+g*.45+spray*.33+.169*spume);
     vec3 foam=vec3(.68,.842,.92)*(wave*1.56+.34*spume+.14*spray);
     vec3 p=wet*(.37+.41*g+.39*line)+pool*foam;
     p+=vec3(.41,.652,.941)*spot*rim*(.29+.521*spray);
     p+=vec3(.92,.095,.041)*pow(max(.0,cos(6.*a-1.35)),28.)*(.19+.83*rim)*smoothstep(8.2,12.9,r);
     float barrier=smoothstep(11.61,11.928,r);
     float grout=smoothstep(.481,.5,abs(fract(localP.y*.35)-.5));
     vec3 wall=texture2D(patina,vec2(5.092958*a,localP.y*.18)).rgb*vec3(.28,.47,.612);
     wall+=vec3(.092,.211,.294)*spot;
     wall*=1.-.53*grout;
     p=mix(p,wall,barrier*.88);
     p*=smoothstep(4.83,9.68,r)*.89+.058;
     p*=.042+.958*smoothstep(-42.,-16.,localP.y);
     gl_FragColor=vec4(p,1.);
     ${colors}
    }`
    })
  )
  const sink = mesh(scene, k.own(triangles(points, tex, idx)), liner, shaftCenter.x, 0, shaftCenter.z)
  host.mirror.special.push(sink)
  return point
}

function casing(host: Workshop, clock: ClockUniform) {
  const { stage, k } = host
  return k.own(
    new T.ShaderMaterial({
      uniforms: { clock, mill: { value: stage.sources.steel } },
      vertexShader: worldVertex,
      side: T.BackSide,
      fragmentShader: `
   varying vec3 world,axis;varying vec2 st;
   uniform sampler2D mill;
   uniform float clock;
   ${grain}
   void main(){
    vec3 pos=world-vec3(16.4,0.,-104.);
    float y=pos.y;
    if(abs(world.x)<5.16 && abs(y-(pos.z>0.?3.19:-14.31))<4.97)discard;
    float a=atan(-pos.z,-pos.x);
    float theta=fract(a/6.2831853+1.);
    float stepY=y+17.5*theta;
    float altitude=abs(stepY-3.13);
    vec2 uv=vec2(136.*theta,y);
    vec3 steel=texture2D(mill,uv*vec2(.18,.182)).rgb;
    vec2 panel=abs(fract(uv/vec2(2.83,2.61))-.5);
    float joint=smoothstep(.488,.499,max(panel.x,panel.y));
    float edge=1.-smoothstep(.004,.013,abs(max(panel.x,panel.y)-.479));
    float stain=noise(uv*vec2(37.,.894))*.35+noise(uv*vec2(4.42,.227))*.31+noise(uv*114.)*.34;
    float running=noise(uv*vec2(18.132,3.212)+vec2(0.,clock*.814));
    float sky=pow(max(0.,cos(a*24.+3.14159)),12.);
    float bulb=pow(max(0.,cos(a*12.)),18.)*exp(-altitude*.739);
    vec3 eye=normalize(world-cameraPosition);
    float grazing=1.-abs(dot(normalize(axis),eye));
    vec3 paint=steel*vec3(.41,.53,.695)+vec3(.037,.062,.078);
    paint*=.49+.74*stain;
    paint*=1.-joint*.793;
    paint+=vec3(.062,.131,.153)*edge*(.23+1.09*stain);
    paint+=vec3(.245,.532,.766)*sky*(.077+.83*grazing+.52*pow(stain,3.));
    paint+=vec3(1.33,.033,.017)*bulb*(.39+stain*.629);
    paint+=vec3(.138,.211,.31)*pow(max(.0,running),6.)*(.14+sky+grazing);
    paint*=.28+.684*exp(-altitude*.091);
    gl_FragColor=vec4(paint,1.);
    ${colors}
   }`
    })
  )
}

/** A descending helix around a live spillway. Only the dry supports emit
 * light. The visible drops, throat and red reflections stay fixed in the shaft. */
export function vortex(host: Workshop, clock: ClockUniform) {
  const { k, scene, stage, track } = host
  const wall = group(scene, shaftCenter.x, 0, shaftCenter.z)
  const pipework = group(scene)
  const steel = foundry(k, 0x5f7181, stage.weathering)
  const copper = foundry(k, 0xac8662, stage.weathering)
  const dark = foundry(k, 0x3b4250, stage.weathering)
  const ice = k.lit(0xc9f3ff, 4)
  const red = k.lit(0xff3516, 4.71)
  const gold = k.lit(0xff9e26, 2.87)
  const hazard = k.mat(0xe6ab3f, 0.33, 0.37)
  k.cyl(wall, casing(host, clock), 21.63, 21.63, 71, 0, -8, 0, 128, true)
  const point = funnel(host, clock)
  const warning = new T.Group(),
    placements: T.Matrix4[] = []
  k.box(warning, dark, 1.074, 0.853, 0.192)
  k.box(warning, red, 0.416, 0.453, 0.27, 0, 0.018, 0.19)
  for (const d of [-1, 1]) {
    k.box(warning, steel, 0.78, 0.123, 0.5, 0, 0.279 * d, 0.129)
    for (let i = -1; i <= 1; i++) k.box(warning, dark, 0.027, 0.54, 0.027, 0.136 * i, 0, 0.366)
    k.box(warning, copper, 0.092, 0.837, 0.092, 0.37 * d, 0, 0.147)
  }
  for (let i = 0; i < 48; i++) {
    const q = i / 48,
      a = tau * q,
      x = -Math.cos(a),
      z = -Math.sin(a)
    for (let j = -2; j <= 2; j++) {
      const y = -depth * q + 3.13 + 7.49 * j
      const layer = group(wall, x * 21.28, y, z * 21.28)
      layer.rotation.y = pi * 0.5 - a
      if (
        Math.abs(layer.position.x + radius) < 5.74 &&
        Math.abs(y - (layer.position.z > 0 ? 3.19 : -14.31)) < 7.78
      )
        continue
      k.box(layer, dark, 0.093, 7.45, 0.15, 0, 0, -0.137)
      k.box(layer, steel, 2.857, 0.237, 0.154, 0, 0.82, 0).rotation.z = -0.127
      k.box(layer, copper, 2.85, 0.039, 0.111, 0, 0.764, 0.09).rotation.z = -0.127
      if (j === 0 && i % 4 === 0) {
        placements.push(transform(x * 21.02, y, z * 21.02, pi * 0.5 - a))
        k.glow(wall, '#ff200c', x * 20.48, y, z * 20.48, 4.69, 3.345, 0.99)
      } else if (i % 2 === 1) {
        k.box(layer, dark, 0.57, 2.54, 0.32)
        k.box(layer, ice, 0.329, 2.02, 0.138, 0, 0, 0.157)
        for (const d of [-1, 1]) k.box(layer, steel, 0.63, 0.123, 0.283, 0, 0.888 * d, 0.179)
      }
    }
  }
  repeat(k, wall, warning, placements)
  const intake = new T.Group()
  k.cyl(intake, steel, 1.57, 1.57, 3.87, 0, 0, -1.832, 49, true).rotation.x = pi / 2
  hexFlange(k, intake, steel, copper, 1.57, -0.147, 22)
  k.ring(intake, dark, 1.559, 0.133, 0, 0, 0.089, 48)
  k.cyl(intake, k.mat(0x060d13), 1.57, 1.57, 0.13, 0, 0, -0.468, 32).rotation.x = pi / 2
  const units = []
  for (const q of [0.113, 0.369, 0.652, 0.891]) {
    const a = tau * q,
      x = -Math.cos(a),
      z = -Math.sin(a)
    const y = -depth * q - 1.28
    const end = point(q + 0.065, 14)
    const source = v(11.419 * x, y, 11.419 * z)
    units.push(transform(source.x, y, source.z, 0.5 * pi - a, 0.527))
    waterfall(host, wall, source, end, Math.abs(source.y - end.y) * 0.88, 0.618, clock, Math.round(q * 457))
    for (const d of [-1, 1]) {
      const p = v(12.98 * x - d * 0.963 * z, y - 0.21, 12.98 * z + d * 0.963 * x)
      k.bar(wall, copper, 0.096, p, source, 9)
    }
  }
  repeat(k, wall, intake, units)
  // Stepped service spine where the helix meets the two portals.
  const spine = group(wall, -12.254, -9.83, 0)
  k.box(spine, dark, 0.848, 19.26, 1.18)
  for (const j of [-1, 1]) {
    k.box(spine, steel, 0.93, 19.26, 0.17, 0, 0, 0.578 * j)
    k.cyl(spine, copper, 0.108, 0.108, 19.48, 0.457, 0, 0.443 * j, 9)
    for (let n = 0; n < 6; n++) {
      const ht = n * 3.1 - 8.344
      k.box(spine, copper, 0.86, 0.227, 1.31, 0, ht, 0)
      if (j < 0) {
        k.box(spine, gold, 0.116, 0.171, 0.781, -0.417, ht + 0.266, 0)
        for (let i = 0; i < 7; i++) k.box(spine, steel, 0.119, 0.084, 0.755, 0.491, ht + i * 0.38, 0)
      }
    }
  }
  k.batch(wall)
  // Closed boxed lip; parametric foundations also fill the underside when seen
  // from the opposite side of the shaft. Avoid foreground rail crossings.
  for (let s = track.opens; s < track.closes; s += 2) {
    const a = track.basis(s),
      b = track.basis(s + 2.021)
    for (const dir of [-1, 1]) {
      const x = dir * 3.54
      k.beam(pipework, dark, 0.347, 0.497, a.xy(x, -0.212), b.xy(x, -0.212))
      k.beam(pipework, steel, 0.179, 0.094, a.xy(x, 0.093), b.xy(x, 0.093))
      if (s % 6 === 0) k.beam(pipework, gold, 0.141, 0.086, a.xy(x, 0.153), track.basis(s + 1.291).xy(x, 0.153))
      if (dir < 0 && s % 4 === 0) {
        const p = group(pipework)
        track.put(p, s, -3.649, 0.356)
        p.rotation.order = 'YXZ'
        p.rotation.x = Math.asin(track.dir(s).y)
        k.box(p, steel, 0.143, 0.44, 1.948)
        for (let i = 0; i < 5; i++)
          k.box(p, i % 2 ? dark : hazard, 0.06, 0.335, 0.268, 0.061, 0.013, 0.663 - i * 0.335).rotation.x =
            -0.46
      }
    }
    if (s >= entry - 4 && s <= exit + 3) {
      const bridge = k.box(pipework, dark, 8.65, 0.52, 2.737)
      track.put(bridge, s + 1, -0.735, -0.421)
      bridge.rotation.order = 'YXZ'
      bridge.rotation.x = Math.asin(track.dir(s + 1).y)
    }
  }
  k.batch(pipework)
}
