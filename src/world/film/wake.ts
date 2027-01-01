import * as T from 'three'
import { v, mesh, random, type Kit } from '../kit'
import type { Tunnel } from '../tunnel'
import { clamp } from '../../game/travel'
import { colors, grain } from '../wet'

const Z = v(0, 0, 1)
const timeSamples = 17
const particles = `
attribute vec4 seed;
attribute vec3 prop;
uniform float clock,velocity,slip,wind,slow,dry,basin;
uniform vec3 wheelL[17], wheelR[17], fingers[17];
uniform vec3 flank, ahead;
varying vec3 glow;
varying float alpha;
varying vec2 coord;
varying float streak;
vec3 lookup(int part,float t){
 float p=min(t*16.,15.999);
 int i=int(p);
 float q=fract(p);
 if(part==0) return mix(wheelL[i],wheelL[i+1],q);
 if(part==1) return mix(wheelR[i],wheelR[i+1],q);
 return mix(fingers[i],fingers[i+1],q);
}
void main(){
 float u=position.x;
 float f=seed.x;
 int source=int(prop.x);
 bool water=source==2 || prop.y<.48+.47*basin;
 float duration=water?.329:.228;
 float phase=fract(clock/duration+f);
 float life=phase*duration;
 vec3 p=lookup(source,life/.36);
 float floorY=lookup(0,life/.36).y;
 float high=water?(source==2?4.66:2.96):3.73;
 float vy=(.035+high*pow(seed.y,4.))*(.5+.5*slip)+basin*(.19+seed.y*.55);
 if(prop.z>.94) vy+=1.45*seed.z;
 float across=(seed.z*2.-1.)*(water?2.86:2.45) + (source==0?-.37:.23);
 across+=basin*(source==0?-1.:1.)*(1.01+2.67*seed.z);
 vec3 move=across*flank+ahead*(seed.w*.43+.07)*velocity;
 move.y+=vy;
 p+=move*life;
 p.y+=.008-life*life*5.62;
 float shine=clamp(1.-phase*phase,.0,1.);
 vec3 tangent=move-vec3(0.,11.24*life,0.)-ahead*velocity;
 float len=(water?.00182:.00411)*(.6+seed.z)*(.58+.48*slip);
 float big=smoothstep(.991,1.,prop.z);
 vec3 crossV=normalize(cross(tangent,cameraPosition-p)+vec3(.00001));
 float width=(.00092+.00311*pow(seed.y,1.87)+.006*big)*(water?1.08:.73);
 width*=1.+basin*1.548;
 float actual=length(p-cameraPosition);
 float close=1.-smoothstep(.12,1.01,actual);
 width*=1.+close*.73;
 if(water)len*=(1.-.82*big)*(1.+.145*basin);
 vec3 tip=p+tangent*len*u*slow+crossV*position.y*width;
 gl_Position=projectionMatrix*viewMatrix*vec4(tip,1.);
 coord=position.xy;
 streak=water?.0:1.;
 float power=mix(.41,2.71,pow(seed.w,2.09));
 glow=water?mix(vec3(.45,.76,1.),vec3(1.,.77,.51),prop.y)*power:vec3(2.29,.493,.031)*power;
 alpha=shine*slip*mix(.87,.31,close);
 if(source==2)alpha*=wind;
 alpha*=smoothstep(-.015,.009,p.y-floorY-ahead.y*(seed.w*.43+.07)*velocity*life);
 if(water) {glow=mix(glow,vec3(.44,.738,1.032)*power,basin);glow=mix(glow,vec3(.8,.41,.138),dry); alpha*=1.-dry*.77;}
 alpha*=smoothstep(.15,.37,actual);
}`
const bead = `
 varying vec3 glow;
 varying float alpha,streak;
 varying vec2 coord;
 void main(){
   float r=length(coord);
   float rim=abs(r-.724);
   float bead=(1.-smoothstep(.58,1.,r))*(.186+.75*exp(-17.*rim)+1.42*exp(-5.6*length(coord-vec2(.19,-.39))));
   float hot=pow(max(0.,1.-abs(coord.y)),1.9)*max(0.,1.-abs(coord.x)*.93);
   float a=mix(bead,hot,streak)*alpha*(1.08-streak*.415);
   gl_FragColor=vec4(glow,a);
   ${colors}
 }`
// Integrate illuminated dust through the traveller's headlamp beam in
// projector space. A single closed hull also works when looking back.
const cone = `
varying vec3 eye,exitPoint;
void main(){
  exitPoint=position;
  eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const dust = `
varying vec3 eye,exitPoint;
uniform float clock;
${grain}
void main(){
 vec3 ray=exitPoint-eye;
 float reach=length(ray);
 ray/=max(.001,reach);
 float speed=dot(ray.xy,ray.xy)+.00001;
 float centre=clamp(-dot(eye.xy,ray.xy)/speed,.0,reach);
 float dz=clamp((eye.z+centre*ray.z)/2.21,.0,1.);
 float width=mix(.099,.507,dz);
 float begin=max(.0,centre-width*inversesqrt(speed));
 float stop=min(reach,centre+width*inversesqrt(speed));
 float density=.0;
 for(int i=0;i<9;i++){
   vec3 p=eye+ray*mix(begin,stop,(float(i)+.5)/9.);
   float u=clamp(p.z/2.21,.0,1.);
   vec2 q=p.xy/mix(.082,.474,u);
   float crossSection=dot(q,q);
   float core=exp(-crossSection*5.3)+.19*exp(-crossSection*1.65);
   float fade=(1.-smoothstep(.42,.987,crossSection))*(1.-u)*(1.-u);
   density+=core*fade*smoothstep(-.044,.061,p.z)/(.209+u);
 }
 vec2 uv=vec2(eye.y+centre*ray.y,dz);
 float motes=.853+.274*noise(uv*vec2(17.,9.)+vec2(clock*.28,clock*.973));
 float light=density/9.*motes*clamp((stop-begin)/width,.0,2.76);
 gl_FragColor=vec4(1.687,.717,.177,min(.86,light*.397));
 ${colors}
}`

/** Each sample is a world-space tyre position. Old spray follows the actual track
 * through bends, never a screen-space swipe. The glove only throws water near contact. */
export class Wake {
  private history: T.Vector3[][] = Array.from({ length: 3 }, () =>
    Array.from({ length: timeSamples }, () => v())
  )
  private prior: { at: number; points: T.Vector3[] }[] = []
  private ribbon: T.Mesh
  private dust: T.Mesh
  private column: T.Group
  private uniforms
  private lastS = -90
  private time = 0
  constructor(
    private host: Tunnel,
    clock: { value: number }
  ) {
    const { k, scene, mirror } = host
    const [wheelL, wheelR, fingers] = this.history
    const uniforms = (this.uniforms = {
      wheelL: { value: wheelL },
      wheelR: { value: wheelR },
      fingers: { value: fingers },
      clock,
      dry: { value: 0 },
      basin: { value: 0 },
      flank: { value: v() },
      ahead: { value: v() },
      velocity: { value: 0 },
      slip: { value: 0 },
      wind: { value: 0 },
      slow: { value: 1 }
    })
    const rand = random(6112)
    const count = 4780
    const geo = k.own(new T.InstancedBufferGeometry())
    geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, -1, 1, 0, 1, -1, 0, 1, 1, 0], 3))
    geo.setIndex([0, 1, 2, 2, 1, 3])
    const seeds = [],
      traits = []
    for (let i = 0; i < count; i++) {
      const part = i % 3
      seeds.push(rand(), rand(), rand(), rand())
      traits.push(part, rand(), rand())
    }
    geo.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
    geo.setAttribute('prop', new T.InstancedBufferAttribute(new Float32Array(traits), 3))
    geo.instanceCount = count
    const mat = k.own(
      new T.ShaderMaterial({
        vertexShader: particles,
        fragmentShader: bead,
        uniforms,
        depthWrite: false,
        transparent: true,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        forceSinglePass: true
      })
    )
    this.dust = mesh(scene, geo, mat)
    this.dust.renderOrder = 5
    this.dust.frustumCulled = false
    this.ribbon = skids(k, scene)
    mirror.special.push(this.dust, this.ribbon)
    const lamp = (this.column = new T.Group())
    scene.add(lamp)
    const beam = k.own(
      new T.ShaderMaterial({
        vertexShader: cone,
        fragmentShader: dust,
        uniforms: { clock: host.stage.settings.gentle ? { value: 0 } : clock },
        depthWrite: false,
        transparent: true,
        side: T.BackSide,
        blending: T.AdditiveBlending
      })
    )
    const volume = k.own(new T.CylinderGeometry(0.096, 0.51, 2.21, 32))
    volume.rotateX(-Math.PI / 2).translate(0, 0, 1.105)
    mesh(lamp, volume, beam)
    k.glow(lamp, '#ffab37', 0, 0, 0.027, 0.569, 0.569, 0.847)
    k.glow(lamp, '#fff0ae', 0, 0, 0.011, 0.198, 0.198, 0.96)
  }
  update(t: number) {
    const { ride, stage, track } = this.host,
      { mole } = stage
    const { speed, s, heading } = ride,
      u = this.uniforms
    const active = clamp(speed / 14, 0, 1)
    const frame = track.basis(s)
    const forward = frame.forward.multiplyScalar(heading)
    const right = frame.right.multiplyScalar(heading)
    this.column.position.copy(mole.projector)
    this.column.quaternion.setFromUnitVectors(Z, mole.beam)
    this.column.scale.z = 0.69 + 0.184 * active
    // Seek, restart or U-turn resets old positions.
    if (t <= this.time || t - this.time > 0.144 || Math.abs(this.lastS - s) > 8 || !active)
      this.prior.length = 0
    const points = mole.contact.map((q) => q.clone())
    // Each old wheel point lives on its own tread, including the submerged London spiral.
    for (const q of points.slice(0, 2))
      q.y =
        frame.p.y +
        0.002 +
        (forward.y * ((q.x - frame.p.x) * forward.x + (q.z - frame.p.z) * forward.z)) /
          (1 - forward.y * forward.y)
    this.prior.unshift({ at: t, points })
    if (this.prior.length > 62) this.prior.length = 62
    while (this.prior.length > 2 && this.prior.at(-2)!.at < t - 0.379) this.prior.pop()
    this.lastS = s
    this.time = t
    let ptr = 1
    for (let i = 0; i < timeSamples; i++) {
      const age = (i * 0.36) / (timeSamples - 1)
      while (ptr < this.prior.length && this.prior[ptr].at > t - age) ptr++
      const a = this.prior[ptr - 1],
        b = this.prior[ptr]
      for (let j = 0; j < 3; j++) {
        const p = this.history[j][i]
        p.copy(a.points[j])
        if (!b) p.addScaledVector(forward, (t - age - a.at) * speed)
        else p.lerp(b.points[j], clamp((a.at + age - t) / Math.max(0.00001, a.at - b.at), 0, 1))
      }
    }
    u.velocity.value = speed
    u.slip.value = (0.64 + 0.36 * active) * active * (stage.settings.gentle ? 0.53 : 1) * (1 + ride.skid * 1.15)
    u.flank.value.copy(right)
    u.ahead.value.copy(forward)
    u.dry.value = 1 - this.host.wetness
    const basin = (u.basin.value = track.basin
      ? track.daylight(s) * (track.type === 'hall' ? 1 : 0.51)
      : ride.rapid
        ? 0.75
        : ride.calm
          ? 0.25
          : 0)
    u.wind.value = 1 - clamp((mole.contact[2].y - frame.p.y - 0.034) * 13, 0, 1)
    u.slow.value = stage.settings.gentle ? 0.47 : 1
    this.ribbon.visible = this.dust.visible = active > 0.09
    if (!this.ribbon.visible) return
    const geom = this.ribbon.geometry
    const pos = geom.attributes.position
    for (let strand = 0; strand < 12; strand++) {
      const path = this.history[strand % 2]
      const side = strand % 4 < 2 ? 1 : -1
      const i0 = Math.floor(strand / 4)
      for (let j = 0; j < 33; j++) {
        const z = j / 32,
          q = z * (0.388 - i0 * 0.064) * (timeSamples - 1)
        const p = path[Math.floor(q)].clone().lerp(path[Math.floor(q) + 1], q % 1)
        const wave = sinus(t, j, strand)
        const across = side * (0.083 + 0.01 * i0 + 0.083 * z * wave) + 0.16 * z * z * wave
        p.addScaledVector(right, across)
        const width = (i0 === 0 ? 0.075 : i0 === 1 ? 0.013 : 0.006) * (0.78 + 0.345 * wave)
        p.y += (track.type === 'vortex' ? 0.031 : 0.008) + 0.005 * i0 + Math.abs(0.029 * z * wave)
        const a = p.clone().addScaledVector(right, -width),
          b = p.addScaledVector(right, width)
        pos.setXYZ(66 * strand + j * 2, a.x, a.y, a.z)
        pos.setXYZ(66 * strand + j * 2 + 1, b.x, b.y, b.z)
      }
    }
    pos.needsUpdate = true
    const m = this.ribbon.material as T.ShaderMaterial
    m.uniforms.intensity.value = u.slip.value * (1 - 0.856 * basin)
  }
}
function sinus(t: number, j: number, k: number) {
  return Math.sin(t * 9 + k * 13 + j * 0.29) * 0.72 + Math.sin(j * 0.16 - k * 19 - t * 3.4) * 0.37
}
function skids(k: Kit, scene: T.Scene) {
  const geo = k.own(new T.BufferGeometry()),
    uv = [],
    idx = []
  for (let i = 0; i < 12; i++) {
    for (let a = 0; a < 33; a++) {
      uv.push(-1, a / 32, 1, a / 32)
      const offset = 66 * i + a * 2
      if (a !== 32) idx.push(offset, offset + 1, offset + 2, offset + 1, offset + 3, offset + 2)
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(uv.length * 1.5), 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  const streak = mesh(
    scene,
    geo,
    k.own(
      new T.ShaderMaterial({
        side: T.DoubleSide,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        forceSinglePass: true,
        uniforms: { intensity: { value: 0 } },
        vertexShader:
          'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `
    varying vec2 st; uniform float intensity;
    void main(){
      float centre=pow(max(.0,1.-abs(st.x)),1.71);
      float hot=centre*pow(clamp(1.-st.y,0.,1.),1.62)*intensity;
      gl_FragColor=vec4(3.,.53+centre*.25,.033,hot);
      ${colors}
    }`
      })
    )
  )
  streak.frustumCulled = false
  return streak
}
