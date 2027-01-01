import * as T from 'three'
import { tau, pi, v, mesh, triangles, group, random, type Kit } from '../kit'
import { colors, grain } from '../wet'
import type { Workshop } from '../chambers'
import { worldVertex } from './assembly'

export function reliefStone(h: Workshop, shade: number, shade2: number, exposure = 1) {
  const { stage, k, fog } = h
  return k.own(
    new T.ShaderMaterial({
      vertexShader: worldVertex,
      side: T.DoubleSide,
      uniforms: {
        stone: { value: stage.sources.bluestone },
        rust: { value: stage.sources.steel },
        mist: { value: fog.color },
        power: { value: exposure },
        sun: { value: new T.Color(shade) },
        shade: { value: new T.Color(shade2) }
      },
      fragmentShader: `
    varying vec3 world,axis,localP;
    varying vec2 st;
    uniform sampler2D stone,rust;
    uniform vec3 sun,shade,mist;uniform float power;
    ${grain}
    void main(){
     vec3 E=cameraPosition-world;
     vec2 uv=vec2(world.x*.95-world.z*.558,world.y+.37*world.x+.581*world.z);
     float clay=noise(uv*2.26)*.32+noise(uv*4.61)*.29+noise(uv*14.3)*.265+noise(uv*36.8)*.125;
     float column=noise(uv*vec2(21.83,2.188));
     float worn=noise(uv*126.7)*.39+.43*noise(uv*87.31)+.18*noise(uv*61.);
     vec3 diffuse=texture2D(stone,uv*.44).rgb;
     float rough=texture2D(rust,uv*.41).r;
     float strata=smoothstep(.167,.793,.41*clay+.237*rough+.312*column+.17*st.x);
     vec3 n=normalize(axis+vec3(worn-.5,clay-.5,column-.5)*.31);
     vec3 eye=normalize(E);
     if(dot(n,eye)<0.)n=-n;
     float rim=pow(max(0.,1.-abs(dot(n,eye))),3.);
     float sunlit=max(0.,dot(n,normalize(vec3(.52,1.,.21))));
     float valley=pow(max(0.,cos(localP.y*1.774)),3.);
     float light=exp(-.331*abs(localP.y-3.49));
     vec3 base=mix(shade,sun,clamp(.36*st.x+.65*strata,.0,1.))*(.22+1.43*diffuse.g+.62*worn);
     base*=.36+sunlit*.347+light*(.51+.63*max(0.,-n.z))+.12*valley;
     base*=.54+.61*st.y;
     base+=sun*pow(light,3.)*(.105+.203*worn+.29*rim);
     base*=.47+worn;
     base+=vec3(.117,.16,.19)*rim*sunlit*.592;
     base*=power*(.6+.42*smoothstep(.056,1.43,world.y));
     gl_FragColor=vec4(mix(base,mist,1.-exp(-.00055*dot(E,E))),1.);
     ${colors}
    }`
    })
  )
}

/** Cut voussoirs. Each keystone has a front chamfer, soffit, rear chamfer,
 * and radially cut end faces. The material uses these UVs for contact shade. */
export function archBlocks(
  k: Kit,
  inner: number,
  outer: number,
  flat: number,
  count: number,
  angle: number,
  seed: number
) {
  const pts: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const rng = random(seed)
  for (let b = 0; b < count; b++) {
    const light = 0.31 + 0.69 * rng()
    const lo = -angle + (b * 2 * angle) / count + 0.0016,
      hi = -angle + ((b + 1) * 2 * angle) / count - 0.0016
    const inR = inner - (b === Math.floor(count * 0.5) ? 0.132 : 0) + rng() * 0.043
    const dz = flat + 0.083 * rng()
    const profile = [
      [outer, -dz],
      [inR + 0.057, -dz],
      [inR, -dz + 0.057],
      [inR, dz - 0.057],
      [inR + 0.057, dz],
      [outer, dz]
    ]
    const pt = (j: number, r: number, z: number) => v(Math.sin(j) * r, Math.cos(j) * r, z)
    for (let j = 1; j < profile.length; j++) {
      const [r0, z0] = profile[j - 1],
        [r1, z1] = profile[j]
      for (let w = 0; w < 3; w++) {
        const base = pts.length / 3
        for (const a of [w, w + 1]) {
          const q = lo + ((hi - lo) * a) / 3
          const edge = a === 0 || a === 3 ? 0.486 : 1
          pts.push(...pt(q, r0, z0).toArray(), ...pt(q, r1, z1).toArray())
          uv.push(light, edge * (j === 2 ? 1.13 : 1), light, edge * (j === 4 ? 1.13 : 1))
        }
        idx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
      }
    }
    for (const side of [lo, hi]) {
      const base = pts.length / 3
      for (const [r, z] of profile) {
        pts.push(...pt(side, r, z).toArray())
        uv.push(0.13, 0.061)
      }
      for (let i = 2; i < profile.length; i++) idx.push(base, base + i - 1, base + i)
    }
  }
  return k.own(triangles(pts, uv, idx))
}

export function colonnade(
  host: Workshop,
  struct: { iron: T.Material; brass: T.Material },
  stone: T.Material,
  sun: boolean,
  school = false
) {
  const { k } = host,
    { iron, brass } = struct
  const parent = new T.Group()
  const arc = archBlocks(k, sun ? 3.766 : 3.944, 4.855, sun ? 0.451 : 0.275, sun ? 23 : 31, pi * 0.5, 138)
  mesh(parent, arc, stone, 0, 3.19)
  for (const s of [-1, 1]) {
    const x = 4.213 * s
    for (let j = 0; j < 6; j++) {
      const pillar = k.box(
        parent,
        stone,
        0.629 + (j % 2) * 0.069,
        0.531,
        sun ? 0.932 : 0.713,
        x,
        0.522 * j + 0.275
      )
      pillar.scale.y -= 0.014
    }
    k.box(parent, brass, 0.873, 0.104, 0.897, x, 2.91)
    k.box(parent, stone, 0.849, 0.23, 0.954, x, 3.119)
    k.box(parent, stone, 0.941, 0.43, 1.079, x, 0.21)
    const spot = group(parent, 3.751 * s, 3.324, 0.187)
    k.box(spot, iron, 0.571, 0.151, 0.479, 0.151 * s, 0.447)
    k.cyl(spot, brass, 0.051, 0.046, 0.517, 0, 0.335, 0, 8)
    k.cyl(spot, iron, 0.121, 0.283, 0.167, 0, 0.16, 0, 8)
    k.cyl(spot, k.lit(school ? 0x73eeff : 0xffbf67, 4.29), 0.187, 0.149, 0.448, 0, -0.133, 0, 8)
    k.cyl(spot, iron, 0.249, 0.079, 0.122, 0, -0.42, 0, 8)
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      k.cyl(spot, iron, 0.016, 0.018, 0.544, 0.194 * Math.sin(a), -0.11, 0.194 * Math.cos(a), 5)
    }
  }
  return parent
}

export function grating(k: Kit, iron: T.Material, brass: T.Material, warm: boolean) {
  const o = new T.Group()
  k.cyl(o, k.mat(0x111719, 0.86, 0.11), 1.159, 1.159, 0.313, 0, 0, -0.066, 32).rotation.x = pi * 0.5
  k.ring(o, iron, 1.149, 0.12, 0, 0, 0.08, 42)
  k.ring(o, brass, 1.263, 0.047, 0, 0, 0.126, 42)
  k.ring(o, k.lit(warm ? 0xff8120 : 0x80dfff, 1.78), 1.031, 0.023, 0, 0, 0.091, 38)
  for (let j = -5; j <= 5; j++) {
    const x = j * 0.198,
      l = Math.sqrt(1.167 - x * x) * 2
    k.cyl(o, iron, 0.041, 0.041, l, x, 0, 0.165, 7)
    k.cyl(o, brass, 0.025, 0.025, l, 0, x, 0.18, 7).rotation.z = pi * 0.5
  }
  for (let j = 0; j < 18; j++) {
    const a = (j * tau) / 18
    k.cyl(o, brass, 0.049, 0.051, 0.102, 1.14 * Math.cos(a), 1.14 * Math.sin(a), 0.219, 6).rotation.x = pi / 2
  }
  return o
}
