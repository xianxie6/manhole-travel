import { avenue, flowerBeds } from './linden'
import { span, boulevard } from './traffic'
import { trim, frontage, cupola } from './heritage'
import { esplanade, roofline, clockface } from './promenade'
import * as T from 'three'
import {
  Kit,
  Stock,
  Beacons,
  v,
  tau,
  random,
  triangles,
  surface,
  type NumberField,
  type SceneMaps
} from './construction'
import { east, west, dusk } from './aerial'
import { branches } from './foliage'

const park =
  dusk +
  `
void main(){
  vec3 n=normalize(N);
  vec2 q=pos.xz+pos.y;
  vec3 leaf=texture2D(basalt,q*.327).rgb;
  float a=.44+leaf.g*1.2;
  vec3 c=C*(.236+.43*max(0.,dot(n,keyAxis))+.228*n.y+.037*n.x)*a;
  c+=vec3(.997,.62,.222)*pow(max(0.,dot(n,normalize(vec3(.52,-.14,.91)))),5.)*a*.274;
  gl_FragColor=vec4(air(c),1.);
}`
const street =
  dusk +
  `
void main(){
 vec2 uv=pos.xz*.053;
 vec3 t=texture2D(basalt,uv).rgb;
 float d=abs(pos.x+30.);
 float sun=visibility(pos,vec3(0.,1.,0.));
 float width=max(.01,fwidth(d))*.44;
 float w=mod(d,3.94);
 float path=1.-smoothstep(.14,.43,abs(abs(w-1.92)-.76));
 float wet=clamp(.17+.76*t.r+path*.16,.0,.95);
 vec3 c=t*.219+vec3(.096,.115,.168)*(.59+.41*sun);
 c*=1.-.13*path;
 float divider=1.-smoothstep(.042,.084+width,abs(d-.156));
 c+=divider*vec3(.418,.301,.098)*(.593+.64*t.r);
 float dashed=1.-smoothstep(.012,.084+width,min(w,3.94-w));
 float stripe=step(.56,fract((pos.z+12.)*.105));
 c+=dashed*stripe*vec3(.252,.223,.187)*step(.4,d)*(1.-smoothstep(.26,1.74,width));
 float s=length(vec2(d-11.,(fract(pos.z/29.+.5)-.5)*29.));
 c+=vec3(.42,.229,.106)*exp(-.142*s);
 float zebra=step(.56,fract(pos.x*.72))*step(.936,fract(pos.z/96.));
 c+=zebra*.19;
 vec3 eye=normalize(pos-cameraPosition);
 vec3 r=reflect(eye,normalize(vec3(.017*(t.g-.33),1.,.03*(t.b-.31))));
 c+=wet*vec3(.071,.089,.114)*pow(1.-max(.0,-eye.y),2.);
 c+=vec3(.946,.711,.373)*pow(max(.0,dot(r,keyAxis)),83.)*.427*wet;
 c*=vec3(.683,.712,.821)+sun*vec3(.423,.324,.2);
 gl_FragColor=vec4(air(c),1.);
}`

export function embankment(
  k: Kit,
  scene: T.Scene,
  maps: SceneMaps,
  time: NumberField,
  bulbs: Beacons,
  body: T.Material
) {
  const rnd = random(31548)
  const b = new Stock(k, body)
  const trimKit = trim(b, maps, time)
  const { facade, carved } = trimKit
  const foliage = surface(k, maps, time, park)
  const plant = branches(k, b, maps, time)
  const curb = surface(
    k,
    maps,
    time,
    dusk +
      `
  void main(){
    vec3 n=normalize(N);
    float grain=triPlanar(basalt,pos*.921,n).g;
    float cut=abs(fract((pos.z+.26)*.957)-.5);
    float seam=smoothstep(.002,.021,cut);
    vec3 p=emboss(pos,n,.006*seam+.009*grain,.67);
    vec3 r=reflect(normalize(pos-cameraPosition),p);
    float wet=pow(max(.0,dot(r,normalize(vec3(.16,.71,-.68)))),9.);
    vec3 c=C*(.51+.81*grain)*(.51+.29*p.y+.14*abs(p.z));
    c+=vec3(.56,.684,.872)*(.116*max(0.,r.y)+.2*wet);
    c+=vec3(.624,.343,.18)*exp(-length(vec2(pos.z+3.39,pos.x-3.35))*.97);
    gl_FragColor=vec4(air(c*(.22+.78*seam)),1.);
  }`
  )
  const asphalt = surface(k, maps, time, street)
  const land = surface(
    k,
    maps,
    time,
    dusk +
      `
  uniform sampler2D district;
  void main(){
   if(length(pos.xz-vec2(1.82,0.))<1.)discard;
   vec3 c=texture2D(basalt,pos.xz*.015).rgb;
   float n=noise21(pos.xz*.042);
   vec2 uv=mat2(.982,.19,-.19,.982)*pos.xz*.0021;
   vec3 aerial=texture2D(district,uv).rgb;
   c=vec3(.036,.058,.086)*(.63+.61*n)+aerial*vec3(.751,.811,.892);
   float bank=smoothstep(12.,102.,abs(pos.x));
   c*=.734+.266*bank;
   // Pools of light follow the gaps between city blocks and the bend
   // of the Pudong bank. Far offices get the same light in the reflection.
   float dz=min(0.,pos.z+156.);
   float east=431.55+dz*dz*.000207+46.*sin(.0027*pos.z);
   float x=pos.x-east;
   c*=.61+.39*smoothstep(0.,30.,abs(x));
   float quay=exp(-abs(x-26.)*.129);
   float path=abs(fract(pos.z/25.+.04)-.5);
   float pool=(.32+.68*exp(-path*path*23.))*exp(-abs(x-24.)*.082);
   c+=vec3(.857,.423,.092)*pool;
   c+=vec3(1.,.772,.345)*quay*exp(-abs(fract(pos.z*.125)-.5)*13.);
   vec2 roads=abs(fract(vec2(x,pos.z)/vec2(85.,84.)+.19)-.5);
   float fine=exp(-min(roads.x,roads.y)*32.)*step(2.,x)*.45;
   c+=vec3(.673,.294,.101)*fine*(.36+.93*n);
   gl_FragColor=vec4(air(c),1.);
  }`,
    { district: { value: maps.courts ?? maps.basalt } }
  )
  for (const s of [-1, 1]) {
    const coords: number[] = [],
      idx: number[] = []
    for (let j = 0; j <= 155; j++) {
      const z = -2876 + 25 * j,
        x = (s < 0 ? west : east)(z)
      const a = coords.length / 3
      coords.push(x, -0.107, z, x + 1982 * s, -0.12, z)
      if (j) {
        if (s < 0) idx.push(a - 2, a - 1, a + 1, a + 1, a, a - 2)
        else idx.push(a - 2, a, a + 1, a + 1, a - 1, a - 2)
      }
      const dx = (s < 0 ? west : east)(z + 25)
      const q = v(x, -1.58, z),
        e = v(dx, -1.58, z + 25)
      b.beam(0x4c4c50, 0.43, 2.92, q, e)
      if (s < 0 && z > -186 && z < 268) {
        b.beam(0x565453, 0.637, 0.196, q.clone().setY(0.015), e.clone().setY(0.015), curb)
        b.beam(0x676260, 0.673, 0.047, q.clone().setY(0.134), e.clone().setY(0.134), curb)
      } else b.beam(0x8a8273, 0.51, 0.39, q.clone().setY(0.015), e.clone().setY(0.015))
      if (s > 0 || z < -175 || z > 243) {
        const t = v(x + s, 6, z)
        b.bar(0x464555, 0.171, v(x + s, 0, z), t, 5)
        b.ball(0xffda8a, t, 0.35, 0.63, 0.35, 6)
        bulbs.add(t, 14, 0xffa454, 1.07)
      }
      if (s > 0) {
        b.beam(0x817469, 18, 0.39, v(x + 8, 0.026, z), v(dx + 8, 0.026, z + 25))
        for (let i = 0; i < 4; i++) {
          const h = 3 + 3.1 * rnd()
          b.ball(0x526045, v(x + 13 + rnd() * 4, 4, z + 6 * i), h, h, h, 6, foliage)
        }
        const walk = (d: number, y: number) => v(x + ((dx - x) * d) / 25 + 0.28, y, z + d)
        b.beam(0xf0a051, 0.63, 0.72, walk(0, -0.51), walk(25, -0.51))
        bulbs.add(v(x + 1, 0.4, z + 10), 13, 0xffae61, 1.08)
        if (z > -1610 && z < 570) {
          for (let n = 0; n < 3; n++) {
            const p = walk(4 + 8 * n, 1.82)
            bulbs.add(p, 21.1, 0xff9637, 0.89 + 0.33 * Math.cos(z))
            bulbs.add(p.clone().add(v(18.2, 4.96, 2)), 23, 0xffb548, 1.05)
          }
          if (z % 7 === 0 || z % 7 === -2) {
            const p = walk(11, 4.93).add(v(34, 0, 0))
            b.box(0x494451, 16, 10, 22, p)
            b.box(0xffaa58, 16.4, 1.61, 22.5, p.clone().add(v(0, 2.1, 0)))
            b.box(0x686362, 17, 0.93, 23.4, p.clone().add(v(0, 4.83, 0)))
          }
        }
      }
    }
    scene.add(new T.Mesh(k.own(triangles(coords, undefined, idx)), land))
  }
  b.box(0x4d5762, 25, 0.11, 1400, v(-30, -0.026, 71), 0, asphalt)
  for (let l = -15; l < 23; l++) {
    const z = 29 * l
    for (const s of [-1, 1]) {
      b.bar(0x45464d, 0.112, v(-30 + s * 11, 0, z), v(-30 + s * 11, 8, z), 5)
      b.bar(0x45464d, 0.101, v(-30 + s * 11, 8, z), v(-30 + s * 8, 8, z), 5)
      bulbs.add(v(-30 + s * 8, 7.81, z), 14.83, 0xffad47, 1.43)
    }
  }
  span(b, bulbs)
  avenue(b, plant, foliage)
  flowerBeds(b, plant)
  esplanade(b, bulbs, foliage, curb)
  const gold = 0xffc26c
  for (let i = -14; i <= 11; i++) {
    const z = i * 57 - 35
    const clock = i === -1,
      dome = i === 2
    const w = clock || dome ? 55 : 38 + 12 * rnd(),
      h = clock ? 29 : dome ? 25 : 18 + rnd() * 18
    const x = -47 - w * 0.5
    const d = 46 + rnd() * 7
    frontage(b, bulbs, trimKit, x, z, w, d, h, i)
    roofline(b, bulbs, x, z, w, d, h, i, curb, carved, facade, foliage)
    if (dome) {
      const p = (y: number) => v(x + 6, h + y, z)
      b.bar(0xb7976f, 19, p(0), p(8), 32, carved)
      b.ball(0x597766, p(8), 17.8, 13, 17.8, 48, carved)
      // The camera passes within a few metres of the lantern. Each rib
      // follows the copper dome rather than relying on a roof texture.
      for (const [y, r, dh] of [
        [7.8, 19.98, 1.31],
        [9.14, 18.15, 0.57],
        [18.66, 9.76, 0.48],
        [20.47, 5.92, 0.97],
        [23.85, 4.94, 0.62]
      ]) {
        b.bar(0xc1a989, r, p(y), p(y + dh), 40, carved)
        b.bar(0x645548, r + 0.12, p(y), p(y + 0.28), 40, carved)
      }
      for (let j = 0; j < 18; j++) {
        const u = (tau * j) / 18
        const at = (y: number, r: number) => p(y).add(v(Math.sin(u) * r, 0, Math.cos(u) * r))
        const rib = (t: number) => at(8 + 13.24 * Math.sin(t), 17.96 * Math.cos(t))
        for (let q = 0; q < 9; q++) b.bar(0xb38958, 0.231, rib(0.151 * q), rib(0.151 * (q + 1)), 6, carved)
        for (let m = 1; m < 11; m++) {
          const rad = 17.847 * Math.cos(m * 0.098)
          const y = 8.126 + 13.073 * Math.sin(m * 0.098)
          const hi = u + tau / 18
          const mid = u + tau / 36
          const on = (angle: number) => p(y).add(v(rad * Math.sin(angle), 0, rad * Math.cos(angle)))
          b.bar(0x5d7361, 0.085, on(u), on(mid), 5, carved)
          b.bar(0x5d7361, 0.085, on(mid), on(hi), 5, carved)
        }
        b.bar(0x705538, 0.493, at(20, 4.1), at(24, 4.1), 6)
        b.bar(0x453b35, 0.741, at(1, 18.31), at(7.75, 18.31), 6)
        b.box(0xffbd62, 1.21, 2, 0.66, at(5.56, 18.97), u)
      }
      for (const side of [-1, 1]) {
        const a = p(0).add(v(19, 0, side * 21))
        b.box(0xbaa387, 5.555, 3.503, 5.772, a.clone().setY(h + 1.765), 0, carved)
        cupola(b, carved, a.clone().setY(h + 0.391), 0.59, true)
        bulbs.add(a.clone().setY(h + 7.681), 6.511, 0xffbb53, 0.647)
      }
      b.bar(0xbf8850, 3.72, p(20), p(25), 18, carved)
      b.ball(0x577060, p(25), 4.45, 3.46, 4.45, 24, carved)
      // Rolled copper finial above the lantern. A thin lightning rod
      // continues through the ball instead of a flat-ended cylinder.
      b.collar(
        0xad844a,
        p(28.1),
        v(0, 1, 0),
        1,
        [
          [1.31, 0],
          [1.29, 0.25],
          [0.827, 0.437],
          [0.79, 0.759],
          [0.54, 1.125],
          [0.373, 3.36],
          [0.698, 3.55],
          [0.691, 3.843],
          [0.416, 4.128],
          [0.194, 5.31]
        ],
        16,
        carved
      )
      b.ball(0xb18e52, p(32.819), 0.8, 0.855, 0.8, 12, carved)
      b.bar(0x574d42, 0.082, p(33.227), p(36.14), 6)
      b.bar(0x47392e, 0.066, p(34.289).add(v(-1.327, 0, 0)), p(34.289).add(v(1.35, 0, 0)), 6)
      for (let j = 0; j < 18; j++) {
        const u = (tau * j) / 18
        const pt = p(8).add(v(Math.sin(u) * 18, 0, Math.cos(u) * 18))
        bulbs.add(pt, 23, 0xfda743, 0.84)
        b.bar(0xe6c398, 0.931, pt.clone().setY(h + 1), pt)
      }
      bulbs.add(p(24), 26, 0xffa44d, 0.83)
    } else if (clock) {
      const p = (y: number) => v(-57, y, z)
      b.box(0xc6a77c, 19, 54, 18, p(27), 0, facade)
      b.box(0xb18655, 15, 14, 15, p(61))
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          b.box(0xe6c598, 1.61, 15.32, 1.61, p(59.87).add(v(7.472 * x, 0, 7.472 * y)))
          b.box(0x805839, 1.83, 0.68, 1.82, p(64.823).add(v(7.472 * x, 0, 7.472 * y)))
        }
      for (const y of [34, 46, 53, 66]) {
        b.box(0xdbb283, 21, 1.3, 20, p(y))
        for (const side of [-1, 1]) {
          bulbs.add(p(y + 0.71).add(v(10.55, 0, side * 9)), 17, 0xffae54, 0.91)
        }
      }
      for (let a = 0; a < 4; a++) {
        const q = (tau * a) / 4
        const f = (r: number) => p(60).add(v(r * Math.cos(q), 0, r * Math.sin(q)))
        const hand = (u: number, d: number) =>
          f(8.2).add(v(Math.sin(q) * d * Math.cos(u), Math.sin(u) * d, -Math.cos(q) * d * Math.cos(u)))
        b.bar(0x382b22, 5.5, f(7.453), f(7.87), 48)
        b.bar(0xffdfa1, 4.85, f(7.87), f(8.13), 48)
        clockface(b, hand)
        b.bar(0x100d08, 0.215, f(8.2), hand(2.25, 3.9), 5)
        b.bar(0x100d08, 0.275, f(8.2), hand(0.82, 2.57), 5)
      }
      b.box(0x907155, 18.1, 0.91, 18.1, p(67.53), 0, carved)
      b.box(0x544945, 16.9, 1.09, 16.9, p(68.3), 0, carved)
      b.bar(0x776654, 6.9, p(67), p(73), 8, carved)
      for (let i = 0; i < 16; i++) {
        const angle = (tau * i) / 16
        const q = (y: number) => p(y).add(v(6.994 * Math.sin(angle), 0, 6.994 * Math.cos(angle)))
        b.bar(0xe3c29a, 0.528, q(68.82), q(73.79), 8, carved)
        bulbs.add(q(70.42), 5.16, 0xe99744, 0.62)
      }
      b.bar(0xab9078, 7.67, p(73.4), p(74.68), 8, carved)
      b.ball(0x566c64, p(74.91), 6.67, 3.28, 6.67, 12, carved)
      b.bar(gold, 0.814, p(77.977), p(78.42))
      b.bar(0xd2b575, 0.17, p(75), p(87))
      bulbs.add(p(78.6), 9, 0xffb433, 0.69)
    }
  }
  b.bake(scene)
  return boulevard(k, scene, maps, time, body)
}
