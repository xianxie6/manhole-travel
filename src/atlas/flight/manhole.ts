import * as T from 'three'
import {
  Kit,
  Stock,
  Beacons,
  group,
  v,
  tau,
  random,
  surface,
  smooth,
  triangles,
  type NumberField,
  type SceneMaps
} from './construction'
import { ironwork, hatch } from './iron'
import { Mirror, passage } from './river'
import { autumn } from './foliage'
import { dusk } from './aerial'
import { dive } from './timing'

export const center = v(1.82, 0, 0)
export const heading = 1.115
const paving =
  dusk +
  `
uniform mat4 projection;
uniform sampler2D reflected;
uniform float lampView;
void main(){
  vec2 p=pos.xz-vec2(1.82,.0);
  float radius=length(p);
  if(radius<.922)discard;
  vec3 eye=normalize(cameraPosition-pos);
  float dist=distance(pos,cameraPosition);
  vec3 stoneRGB=texture2D(stone,(p.yx+.629)/4.8).rgb;
  vec3 grit=texture2D(basalt,p*1.92).rgb;
  float h=luma(stoneRGB);
  float rain=noise21(p*1.11)*.69+noise21(p*6.1)*.16+.19*grit.r+.134*noise21(p*16.);
  float lantern=1.-smoothstep(.42,1.41,length(p-vec2(.18,-1.7)));
  rain+=lantern*.42;
  float wet=smoothstep(.389,.662,rain);
  float seam=smoothstep(.068,.33,h);
  vec2 cell=p*1.31;
  vec2 seed=floor(cell);
  vec2 f=fract(cell)-.3-.33*vec2(hash21(seed),hash21(seed+91.5));
  float age=fract(time*.885+hash21(seed-23.));
  float drop=length(f)-age*.29;
  float wave=cos(drop*179.)*(1.-smoothstep(0.,.079,abs(drop)))*(1.-age)*.0031;
  float ht=(h-.38)*(.014-.0131*wet)+.0036*grit.g*(1.-.91*wet)+wave*wet;
  vec3 n=emboss(pos,vec3(0,1,0),ht,.826);
  vec3 r=reflect(-eye,n);
  float fres=pow(1.-max(0.,dot(eye,n)),2.);
  vec3 base=stoneRGB*vec3(.338,.364,.424)*(.85+grit.g);
  vec4 coord=projection*vec4(pos,1.);
  vec2 uv=coord.xy/coord.w*.5+.5;
  float pool=smoothstep(.27,.591,noise21(p*.4));
  vec3 reflection=texture2D(reflected,clamp(uv+n.xz*(.27-.19*wet),.002,.998)).rgb;
  float polished=.12+.581*wet+.171*lantern+fres*.31;
  vec3 c=base*(.99-.57*wet)+reflection*lampView*seam*polished*(.95-.29*pool);
  float sun=visibility(pos,vec3(0.,1.,0.));
  c*=mix(vec3(.61,.711,.831),vec3(1.),sun);
  float light=0.;
  float i=floor((pos.z+13.89)/21.);
  vec3 lamp=vec3(3.372,1.504,21.*i-3.39);
  vec3 ray=normalize(lamp-pos);
  float a=distance(lamp,pos);
  float glint=max(.0,dot(r,ray));
  light+=(pow(glint,197.)*.54+pow(glint,33.)*.33+1./(a*a+2.)*2.7);
  light+=pow(max(0.,dot(r,normalize(vec3(.41,.77,-.5)))),38.)*.67;
  float close=1.-smoothstep(.05,12.,dist);
  c+=vec3(.958,.443,.107)*(light*(.33+.49*wet)*(.34+grit.g)*seam);
  c+=vec3(.263,.376,.53)*max(.0,r.x)*(.13+wet*.17)*close*seam;
  c+=vec3(.92,.34,.044)*.27*exp(-abs(radius-1.)*9.1);
  c*=smoothstep(.892,1.127,radius);
  c*=1.-.78*(1.-smoothstep(.27,.937,length(p-vec2(.442,1.18))));
  c*=.54+.46*smoothstep(2.18,3.22,6.-pos.x);
  c+=vec3(.721,.411,.176)*pow(max(0.,dot(r,normalize(vec3(-.21,.67,-.77)))),33.)*.39*seam;
  c=mix(c,stoneRGB*vec3(.277,.316,.417)+vec3(.627,.34,.12)*max(.0,1.-a*.108),smoothstep(17.,83.,dist));
  float walkway=mod(pos.z+6.99,15.)-7.5;
  float s=length(vec2(pos.x+7.96,walkway));
  c+=vec3(.537,.314,.111)*exp(-s*.38)*(.89+grit.g);
  vec2 planter=vec2(abs(pos.x-1.97)-.428,abs(mod(pos.z-.21,15.)-7.5)-1.41);
  float bed=(1.-smoothstep(.0,.52,length(max(vec2(0.),planter))))*smoothstep(4.,5.5,abs(pos.z));
  vec2 bench=vec2(abs(pos.x+7.46)-.34,abs(mod(pos.z+1.72,15.)-7.5)-1.11);
  float shade=exp(-length(max(bench,vec2(0.)))*2.4);
  c*=(1.-.52*bed-.39*shade)*(1.-.62*exp(-s*3.5));
  c+=vec3(1.,.632,.337)*sun*(.031+.135*pow(max(0.,dot(r, keyAxis)),18.))*(.27+wet)*seam;
  float tactile=abs(pos.x+5.65);
  c+=vec3(.134,.086,.032)*(1.-smoothstep(.323,.381,tactile))*step(.431,fract(pos.z*3.028));
  gl_FragColor=vec4(air(c)*vec3(.87,.852,.928),1.);
}`

const masonry = `
void main(){
 float depth=-pos.y;
 vec2 q=st*vec2(1.,5.62);
 vec3 tile=texture2D(stone,q).rgb;
 float grit=texture2D(basalt,q*2.73).b;
 float moisture=noise21(st*vec2(112.,1.522));
 vec3 n=emboss(pos,-N,tile.r*.03+.003*grit,.682);
 vec3 r=reflect(normalize(pos-cameraPosition),n);
 float a=6.2831853*st.x;
 float diff=length(vec2(sin(a)+.346,cos(a)+.781));
 float nearY=mod(depth+.31,2.51)-1.255;
 float lamp=1./(.051+diff*diff+nearY*nearY);
 float glint=pow(max(.0,dot(r,normalize(vec3(.391,.907,-.25)))),6.);
 vec3 c=tile*vec3(.368,.425,.512)*(.273+1.83*exp(-depth*1.82))*(.571+1.2*grit);
 c+=vec3(.449,.561,.766)*glint*moisture*.43;
 c+=vec3(.973,.502,.122)*(.026+tile.r*.16)*lamp*(.36+grit+moisture*.41);
 float seep=smoothstep(.519,.717,moisture+.068*grit);
 c+=vec3(.106,.164,.214)*seep*pow(max(.0,r.y),8.);
 c*=.96-.31*seep;
 c*=.65+.35*smoothstep(0.,.046,abs(fract(5.*st.y)-.5));
 c=mix(c,vec3(.018,.027,.044),smoothstep(4.6,19.,depth)*.946);
 gl_FragColor=vec4(c,1.);
}`

function shaft(
  k: Kit,
  parent: T.Group,
  maps: SceneMaps,
  time: NumberField,
  metal: T.Material,
  lights: Beacons
) {
  const b = new Stock(k, metal)
  const wall = surface(k, maps, time, masonry, {}, { side: T.BackSide })
  const brick = new T.Mesh(k.own(new T.CylinderGeometry(0.863, 0.863, 25, 96, 1, true)), wall)
  brick.position.y = -12.5
  parent.add(brick)
  b.bar(0x140d0a, 0.87, v(0, -24, 0), v(0, -23, 0), 24)
  for (const s of [-1, 1]) {
    b.bar(0x4f463e, 0.027, v(-0.701, -0.089, s * 0.219), v(-0.701, -23, s * 0.219), 12)
    for (let i = 0; i < 21; i++) {
      const p = v(-0.704, -0.146 - i * 1.116, s * 0.219)
      b.bar(0x75644c, 0.038, p, v(-0.826, p.y, p.z))
    }
  }
  for (let i = 0; i < 69; i++) {
    const y = -0.199 - i * 0.334
    b.bar(0x706255, 0.023, v(-0.695, y, -0.22), v(-0.695, y, 0.22), 9)
  }
  for (let i = 0; i < 9; i++) {
    const y = -0.945 - i * 2.51
    const p = v(-0.271, y, -0.713)
    const off = (x: number, a: number, z: number) => p.clone().add(v(x, a, z))
    b.collar(
      0x493f34,
      v(0, y - 0.88, 0),
      v(0, 1, 0),
      1,
      [
        [0.872, 0],
        [0.819, 0],
        [0.81, -0.041],
        [0.82, -0.065],
        [0.87, -0.065],
        [0.87, 0]
      ],
      64
    )
    b.bar(0x76523a, 0.024, off(0, -1.332, -0.098), off(0, i === 0 ? 0.893 : 1.179, -0.098))
    b.bar(0xffb14e, 0.061, off(0, -0.102, 0), off(0, 0.102, 0), 12)
    for (const side of [-1, 1]) {
      b.bar(0x57412b, 0.091, off(0, side * 0.102, 0), off(0, side * 0.136, 0), 12)
      b.bar(0x513923, 0.077, off(0, side * 0.039, 0), off(0, side * 0.047, 0), 12)
    }
    for (let l = 0; l < 6; l++) {
      const a = (tau * l) / 6
      const x = 0.071 * Math.sin(a),
        z = 0.071 * Math.cos(a)
      b.bar(0x563e2b, 0.005, off(x, -0.122, z), off(x, 0.123, z), 5)
    }
    lights.add(off(0.047, 0.0, 0.096), 1.12, 0xff943b, 0.93)
  }
  b.bake(parent)
  // Capillary runoff along the rim. Each bead falls from a fixed weep
  // hole and accelerates under gravity before disappearing in the shaft.
  const rnd = random(773)
  const geo = k.own(new T.InstancedBufferGeometry())
  const quad = new T.PlaneGeometry()
  geo.setAttribute('position', quad.getAttribute('position'))
  geo.setIndex(quad.getIndex())
  const beads: number[] = []
  for (let j = 0; j < 103; j++) {
    const a = ((j % 21) * tau) / 21 + rnd() * 0.018
    const r = 0.783 - 0.102 * rnd()
    beads.push(r * Math.cos(a), r * Math.sin(a), rnd(), rnd())
  }
  geo.setAttribute('drip', new T.InstancedBufferAttribute(Float32Array.from(beads), 4))
  geo.instanceCount = beads.length / 4
  const mat = k.own(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { time },
      vertexShader: `
      attribute vec4 drip;
      uniform float time;
      varying float gain;
      varying vec2 screen;
      void main(){
        float u=fract(drip.z+time*.61);
        float y=u*u*13.174;
        vec4 p=modelViewMatrix*vec4(drip.x,-.106-y,drip.y,1.);
        p.xy+=position.xy*vec2(.006+.013*drip.w,.016+u*.218);
        float flicker=.52+.42*sin(u*27.+drip.w*12.);
        gain=flicker*(.214+.661*drip.w)*(1.-smoothstep(1.4,8.,y));
        screen=position.xy;
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      varying float gain;
      varying vec2 screen;
      void main(){
        float a=exp(-dot(screen,screen)*13.);
        gl_FragColor=vec4(vec3(.781,.81,.846)*a*gain,1.);
      }`
    })
  )
  const spray = new T.Mesh(geo, mat)
  spray.frustumCulled = false
  parent.add(spray)
}

function rail(k: Kit, parent: T.Object3D, metal: T.Material, lights: Beacons) {
  const b = new Stock(k, metal)
  const x = 3.372
  for (const y of [0.263, 0.615, 0.992])
    b.bar(0x413731, y > 0.842 ? 0.048 : 0.022, v(x, y, -176), v(x, y, 245), 10)
  for (let i = -84; i <= 116; i++) {
    const z = 2.1 * i - 3.39
    const tall = i % 10 === 0
    b.bar(0x52463b, tall ? 0.063 : 0.036, v(x, 0, z), v(x, tall ? 1.295 : 1.027, z), 10)
    for (const [r, y, h] of [
      [0.119, 0.03, 0.11],
      [0.081, 0.14, 0.27],
      [0.062, 0.928, 1.04]
    ]) {
      b.bar(0x564537, r, v(x, y, z), v(x, h, z), 12)
    }
    if (tall) {
      for (const y of [0.323, 0.389, 1.039, 1.204]) b.bar(0x654935, 0.092, v(x, y, z), v(x, y + 0.038, z), 14)
      b.bar(0x46362a, 0.196, v(x, 1.246, z), v(x, 1.324, z), 10)
      b.bar(0xffbc63, 0.168, v(x, 1.324, z), v(x, 1.696, z), 10)
      b.bar(0x604831, 0.239, v(x, 1.696, z), v(x, 1.761, z), 10)
      b.ball(0x594432, v(x, 1.788, z), 0.183, 0.196, 0.183, 10)
      for (let l = 0; l < 6; l++) {
        const a = (tau * l) / 6
        b.bar(
          0x624533,
          0.011,
          v(x + Math.sin(a) * 0.18, 1.32, z + Math.cos(a) * 0.18),
          v(x + Math.sin(a) * 0.19, 1.7, z + Math.cos(a) * 0.19),
          5
        )
      }
      lights.add(v(x - 0.166, 1.492, z), 6.5, 0xffad4f, 1.38)
      lights.add(v(x + 0.149, 1.492, z), 6.5, 0xffbc56, 0.88)
    }
    for (let j = 1; j <= 3; j++) b.bar(0x513e32, 0.016, v(x, 0.239, z + j * 0.525), v(x, 1, z + j * 0.525), 6)
  }
  b.bake(parent)
}

function planeLeaves(k: Kit, parent: T.Group, metal: T.Material) {
  const rnd = random(6173)
  const b = new Stock(k, metal)
  const coords = [0, 0.024, 0],
    uv = [0.5, 0.5],
    index: number[] = []
  const xy = [
    [-0.015, 0.417],
    [-0.25, 0.35],
    [-0.193, 0.197],
    [-0.494, 0.094],
    [-0.375, 0.006],
    [-0.44, -0.156],
    [-0.206, -0.108],
    [-0.15, -0.271],
    [-0.1, -0.219],
    [0, -0.482],
    [0.111, -0.256],
    [0.19, -0.305],
    [0.229, -0.107],
    [0.46, -0.189],
    [0.39, 0.015],
    [0.52, 0.096],
    [0.171, 0.173],
    [0.267, 0.373],
    [0.026, 0.364],
    [0.01, 0.61],
    [-0.021, 0.61]
  ]
  for (const [i, [x, y]] of xy.entries()) {
    coords.push(x, rnd() * 0.106, y)
    uv.push(0.5 + x, 0.5 + y)
    index.push(0, 1 + ((i + 1) % xy.length), i + 1)
  }
  const leaf = k.own(triangles(coords, uv, index))
  for (let i = 0; i < 42; i++) {
    const r = 1.121 + rnd() ** 1.18 * 3.32,
      angle = rnd() * tau,
      size = 0.087 + rnd() ** 1.3 * 0.139
    const p = v(r * Math.cos(angle), 0.003, r * Math.sin(angle))
    if (p.z < -1.38 || (p.x > 0.796 && p.z > -0.8 && p.z < 0.7)) continue
    const a = tau * rnd()
    b.put(leaf, metal, 0x211f19, p, v(size * 1.14, 0.001, size * 1.13), a)
    b.put(
      leaf,
      metal,
      [0xc67e28, 0x874d1b, 0xd69638, 0xb66f16][i % 4],
      p.clone().setY(0.007),
      v(size, size, size),
      a
    )
  }
  b.bake(parent)
}

export function manhole(k: Kit, scene: T.Scene, maps: SceneMaps, time: NumberField, mirror: Mirror) {
  const lampView = { value: 0 }
  const mat = surface(k, maps, time, paving, { ...mirror.dry, lampView })
  const stone = new T.Mesh(k.own(new T.PlaneGeometry(21, 440)), mat)
  stone.rotation.x = -Math.PI / 2
  stone.position.set(-7, 0, 38)
  scene.add(stone)
  const iron = surface(k, maps, time, ironwork)
  const ground = group(scene, center.x)
  ground.rotation.y = -heading - 0.116
  const lamps = new Beacons(),
    cages = new Beacons()
  rail(k, scene, iron, lamps)
  lamps.bake(k, scene)
  shaft(k, ground, maps, time, iron, cages)
  planeLeaves(k, ground, autumn(k, maps, time))
  const lid = hatch(k, ground, maps, time, iron, cages)
  cages.bake(k, ground)
  const focus = { value: 1 }
  const target = surface(
    k,
    maps,
    time,
    `
    uniform float intensity;
    void main(){
      float d=2.*length(st-.5);
      float w=exp(-abs(d-.491)*48.)*1.89+exp(-abs(d-.51)*8.)*.56+exp(-d*3.)*.78+exp(-d*d*67.)*1.67;
      gl_FragColor=vec4(vec3(1.42,.721,.123)*w*intensity*.925,1.);
    }`,
    { intensity: focus },
    { transparent: true, depthWrite: false, blending: T.AdditiveBlending }
  )
  const marker = new T.Mesh(k.own(new T.PlaneGeometry(1, 1)), target)
  marker.position.copy(center)
  marker.renderOrder = 7
  scene.add(marker)
  return {
    reflect(r: T.WebGLRenderer, c: T.PerspectiveCamera) {
      const y = c.position.y
      if (y < 0.5) return
      lampView.value = 1 - smooth(y, 8, 16)
      stone.visible = false
      ground.visible = false
      marker.visible = false
      try {
        mirror.draw(r, c, scene)
        if (lampView.value > 0) mirror.draw(r, c, scene, true)
      } finally {
        ground.visible = true
        marker.visible = true
        stone.visible = true
      }
    },
    update(t: number, c: T.PerspectiveCamera) {
      mirror.uniforms.passage.value = passage(t)
      const swing = smooth(t, dive.unlock, dive.open)
      lid.rotation.z = -2.123 * swing - 0.028 * Math.sin(swing * 2.995)
      focus.value = (0.087 + 0.497 * (1 - smooth(t, 2.26, 3.17))) * (1 - smooth(t, 3.5, 3.864))
      marker.quaternion.copy(c.quaternion)
      const d = c.position.distanceTo(center)
      marker.scale.setScalar(Math.max(1.02, d * 0.0473))
      marker.position.copy(center).lerp(c.position, 0.085)
    }
  }
}
