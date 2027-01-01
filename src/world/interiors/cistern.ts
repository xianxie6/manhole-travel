import * as T from 'three'
import type { ClockUniform, Workshop } from '../chambers'
import { group, v, pi } from '../kit'
import { grain, colors } from '../wet'
import { foundry } from '../film/works'
import { repeat, transform, rail, worldVertex, skylight, lowMist } from './assembly'

function cement(set: Workshop, post: boolean, clock: ClockUniform) {
  const { stage, k, fog } = set
  return k.own(
    new T.ShaderMaterial({
      uniforms: {
        stone: { value: stage.sources.bluestone },
        patina: { value: stage.sources.steel },
        mist: { value: fog.color },
        clock
      },
      defines: post ? { PIER: 1 } : {},
      vertexShader: worldVertex,
      side: T.DoubleSide,
      fragmentShader: `
    varying vec3 world,axis,localP; varying vec2 st;
    uniform vec3 mist;
    uniform sampler2D stone,patina;
    uniform float clock;
    ${grain}
    float joint(float x,float w) {return 1.-smoothstep(w,w*1.44+fwidth(x)*.47,abs(fract(x+.5)-.5));}
    void main(){
     vec3 e=cameraPosition-world;
     float d=length(e);
     float y=world.y;
     #ifdef PIER
      vec2 uv=vec2(st.x*14.15,y);
     #else
      vec2 uv=world.xz+world.yy*vec2(.47,.73);
     #endif
     float course=mod(-world.z-83.+8.25,16.5)-8.25;
     float x=abs(world.x);
     float column=mod(x-8.6+6.75,13.5)-6.75;
     float h=length(vec2(column,course));
     vec3 slate=texture2D(stone,uv*vec2(.212,.165)).rgb;
     vec3 rust=texture2D(patina,uv*vec2(.184,.126)-.15).rgb;
     float grains=noise(uv*117.)*.36+noise(uv*46.62)*.29+noise(uv*17.4)*.35;
     float grime=noise(uv*vec2(12.83,.334))*.39+noise(uv*vec2(35.27,.816))*.24+
          noise(uv*vec2(4.36,.33))*.25+noise(uv*vec2(57.3,1.771))*.12;
     float fray=grime*.62+grains*.38;
     float tint=smoothstep(.24,.86,fray);
     float gray=.039+.189*slate.g+.174*rust.g;
     float sheen=.53+.52*grime+.44*grains;
     float strip=abs(sin(world.z*.0952+1.3));
     vec3 base=vec3(.83,.892,.974)*gray*sheen;
     float seam=joint(uv.y/3.64,.00242);
     float wood=joint(uv.x/1.011,.0074);
     vec2 tile=abs(fract(uv/vec2(.502,.891)+vec2(.221,.5))-.5);
     float ties=1.-smoothstep(.018,.024+fwidth(uv.y)*.53,length(tile*vec2(.502,.87)));
     vec3 p;
     #ifdef PIER
      float rim=pow(clamp(1.-abs(dot(axis,normalize(e))),0.,1.),2.73);
      float wet=1.-smoothstep(1.38,2.65,y+(grime-.5)*.86);
      float drip=smoothstep(.43,.72,fray);
      float cap=1.-smoothstep(14.5,18.,y);
      vec3 normal=normalize(axis+.091*vec3(grains-.5,fray-.5,tint-.5));
      vec3 sky=normalize(vec3(-1.,.7,cos(world.z*.257)));
      float sun=pow(max(0.,dot(normal,sky)),2.);
      float salt=1.-smoothstep(.129,.247,abs(y-2.3+(fray-.5)*.73));
      float side=pow(max(0.,localP.z),5.);
      float amber=side*exp(-.884*abs(y-4.33));
      float dimmer=.78+.17*cos(floor(-world.z/8.25)*4.12);
      p=base*(.46+.61*tint)*(.379+.37*side+sun*(.69+strip))+vec3(.079,.116,.156)*rim*(.17+2.51*sun);
      p*=mix(vec3(1.),vec3(.213,.232,.251),wet);
      p*=1.-drip*.416;
      p+=vec3(.034,.027,.013)*salt*(.21+drip);
      p+=vec3(.17,.224,.243)*wet*rim*pow(grains,2.);
      p+=vec3(1.,.435,.119)*dimmer*amber*(.061+.83*gray+.16*grime)*(.37+drip);
      p+=vec3(1.,.625,.282)*pow(amber,2.37)*.539;
      p+=vec3(.069,.093,.123)*rim*wet*pow(max(0.,sin(uv.x*6.21+y*19.12+clock*1.7+fray)),3.);
      p*=.32+.68*cap;
      p*=1.-.44*wet;
     #else
      float shadow=smoothstep(1.84,4.6,h);
      p=base*(.206+.189*grains+.34*strip)*shadow;
      p*=.52+.36*smoothstep(0.,.84,abs(course));
      p+=vec3(.33,.43,.51)*exp(-.31*pow(abs(abs(course)-7.8),2.)-.14*(x-15.6)*(x-15.6))*.52;
     #endif
     p*=(1.-.58*seam)*(1.-.37*wood)*(1.-.573*ties);
     p*=.68+.56*grains;
     float fog=1.-exp(-.00035*d*d);
     vec3 haze=mist*(.346+.789*exp(-max(0.,world.y)*.178));
     gl_FragColor=vec4(mix(p,mix(haze,mist,smoothstep(30.,67.,d)),fog),1.);
     ${colors}
    }`
    })
  )
}

function stair(set: Workshop, iron: T.Material, brass: T.Material) {
  const { k } = set
  const part = new T.Group()
  for (let level = 0; level < 4; level++) {
    const sign = level % 2 ? -1 : 1
    const unit = group(part, 0, level * 3.53 + 0.41, 0)
    const a = group(unit, 0, 0, 0)
    a.rotation.y = sign > 0 ? 0 : pi
    for (let i = 0; i < 16; i++) {
      k.box(a, iron, 1.34, 0.083, 0.354, 0, i * 0.221, 2.38 - i * 0.32)
      if (i % 3 === 0)
        for (const side of [-1, 1])
          k.cyl(a, brass, 0.031, 0.031, 1.111, side * 0.633, i * 0.221 + 0.547, 2.38 - i * 0.32, 6)
    }
    for (const side of [-1, 1]) {
      k.beam(a, iron, 0.176, 0.153, v(0.62 * side, -0.151, 2.672), v(0.62 * side, 3.43, -2.617))
      k.bar(a, brass, 0.043, v(0.63 * side, 1.01, 2.52), v(0.63 * side, 4.566, -2.63), 7)
    }
    k.box(a, iron, 2.14, 0.22, 1.79, 0, 3.37, -3.448)
    rail(k, a, brass, 1.72, -0.914, 3.456, -3.448)
    rail(k, a, brass, 1.72, 0.914, 3.456, -3.448)
    rail(k, a, brass, 1.82, 0, 3.456, -4.32).rotateY(pi / 2)
    k.cyl(a, k.lit(0xffbe65, 2.71), 0.113, 0.113, 0.21, -0.96, 4.68, -4.13, 8)
  }
  for (const s of [-1, 1])
    for (const j of [-1, 1]) k.box(part, iron, 0.142, 15.51, 0.166, s * 0.94, 7.34, j * 4.12)
  return part
}

/** Sixty-six piers rooted in one continuous reflecting basin. All highlights
 * and the waterline follow the formwork rather than the screen. */
export function hall(set: Workshop, clock: ClockUniform) {
  const { k, scene, track, stage } = set
  const start = track.at(track.opens).z,
    end = track.at(track.closes).z
  const len = start - end,
    mid = (start + end) / 2
  const rock = cement(set, true, clock),
    deck = cement(set, false, clock)
  const iron = foundry(k, 0x5e6366, stage.weathering),
    brass = foundry(k, 0xa48765, stage.weathering)
  const bodies: T.Matrix4[] = [],
    girders: T.Matrix4[] = [],
    stairs: T.Matrix4[] = []
  const pier = new T.Group()
  k.cyl(pier, rock, 2.216, 2.285, 18.99, 0, 9.18, 0, 42, true)
  k.cyl(pier, rock, 2.98, 2.218, 1.58, 0, 17.91, 0, 36, true)
  k.cyl(pier, rock, 2.438, 2.637, 0.49, 0, 0.11, 0, 42, true)
  for (const y of [2.46, 6.71, 12.72, 16.91])
    k.cyl(pier, iron, 2.302 - y * 0.004, 2.302 - y * 0.004, 0.047, 0, y, 0, 36, true)
  for (const x of [-0.17, 0.17]) k.cyl(pier, brass, 0.026, 0.026, 13.63, x, 11.42, 2.247, 7)
  const lamp = group(pier, 0, 4.33, 2.369)
  k.box(lamp, iron, 0.71, 0.83, 0.324, 0, 0, -0.076)
  k.box(lamp, k.lit(0xffdaa1, 4.14), 0.56, 0.55, 0.31, 0, 0, 0.093)
  for (const x of [-1, 0, 1]) k.box(lamp, brass, 0.024, 0.61, 0.027, 0.216 * x, 0, 0.265)
  for (const y of [-1, 1]) k.box(lamp, brass, 0.61, 0.031, 0.031, 0, 0.109 * y, 0.268)
  k.box(lamp, iron, 0.81, 0.12, 0.627, 0, 0.363, 0.01)
  const roof = new T.Group()
  k.box(roof, deck, 86.4, 1.357, 1.74, 0, 18.867, 0)
  const side = new T.Group()
  const slab = new T.Group()
  k.box(slab, deck, 88, 0.53, len + 0.19, 0, 18.922, mid)
  for (const h of [-1, 1]) {
    k.box(slab, deck, 0.96, 19.13, len, 43 * h, 9.1, mid)
    for (let j = 0; j < 3; j++) k.box(slab, deck, 1.432, 0.749, len, (8.6 + 13.5 * j) * h, 18.443, mid)
    k.box(side, iron, 2.13, 0.266, len, h * 16.51, 14.416, mid)
    for (const x of [-0.99, 0.99]) rail(k, side, brass, len, h * 16.51 + x, 14.536, mid)
  }
  // This cluster includes different meshes, including the deck shader. Do not
  // merge its vertex streams with the vertical pier's cylindrical coordinates.
  scene.add(slab)
  for (let i = 0; i < 11; i++) {
    const z = start - 9 - 16.5 * i
    girders.push(transform(0, 0, z))
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const x = s * (8.6 + 13.5 * j)
        bodies.push(transform(x, 0, z, -s * pi * 0.5))
        if (j === 0) k.glow(scene, '#ffa83a', x - s * 2.657, 4.33, z, 3.33, 4.25, 0.83)
      }
      if (i % 3 === (s === 1 ? 2 : 0)) stairs.push(transform(s * 16.41, 0, z))
      k.beam(side, iron, 0.141, 0.187, v(s * 16.583, 14.271, z), v(s * 20.107, 11.337, z))
      k.box(side, iron, 5.64, 0.193, 0.231, s * 18.12, 14.15, z)
    }
    const sign = i % 3 === 2 ? 1 : -1
    const glow = group(side, sign * 13.826, 18.38, z + 7.81)
    glow.rotation.z = sign * 0.52
    k.box(glow, iron, 4.957, 0.286, 6.37)
    k.box(glow, k.lit(0xe4f6ff, 5.66), 4.62, 0.108, 5.99, 0, -0.158)
    for (let n = -3; n <= 3; n++) k.box(glow, iron, 0.051, 0.161, 6.03, n * 0.627, -0.237)
    for (let n = -2; n <= 2; n++) k.box(glow, iron, 4.74, 0.169, 0.097, 0, -0.24, n * 1.214)
    k.glow(scene, '#c1e6ff', sign * 13.72, 17.862, z + 7.81, 9.77, 7.627, 0.93)
    skylight(
      set,
      clock,
      v(sign * 13.826, 17.85, z + 7.81),
      v(-sign * 17.55, -18.7, 1.6),
      5.4,
      2.82,
      i % 3 === 2 ? 0.96 : i % 3 === 1 ? 0.064 : 0.685,
      791 + i
    )
  }
  repeat(k, scene, roof, girders)
  repeat(k, scene, pier, bodies)
  repeat(k, scene, stair(set, iron, brass), stairs)
  k.batch(side)
  scene.add(side)
  lowMist(set, clock, start, end, 41, 2.56, 0.243)
}
