import * as T from 'three'
import { mesh, random, v, type Obj } from '../kit'
import type { Hardware } from './hardware'

type Source = {
  at: T.Vector3
  velocity: T.Vector3
  power: number
  mist: T.Sprite
}

/** Droplets follow gravity in bench space. Each nozzle has its own pressure, so
 * the leak quits at the point being patched, even when the stroke runs backwards. */
export class Spray {
  private jets: Source[] = []
  private drops: T.InstancedMesh
  private transform = new T.Object3D()
  private wind = v()
  private noise: number[] = []
  private up = v(0, 1, 0)
  private perJet: number
  private t = 0
  constructor(
    private k: Hardware,
    private parent: Obj,
    small: boolean
  ) {
    this.perJet = small ? 24 : 54
    const count = this.perJet * 10
    const mat = k.own(
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec3 tilt,eye;
          void main(){
            mat3 shape=mat3(instanceMatrix);
            vec3 n=normal/vec3(dot(shape[0],shape[0]),dot(shape[1],shape[1]),dot(shape[2],shape[2]));
            tilt=normalize(normalMatrix*shape*n);
            vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
            eye=-p.xyz;
            gl_Position=projectionMatrix*p;
          }`,
        fragmentShader: `
          varying vec3 tilt,eye;
          void main(){
            vec3 n=normalize(tilt),v=normalize(eye);
            float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
            vec3 env=reflect(-v,n);
            float panel=pow(max(0.,1.-abs(env.y-.61)),6.);
            float glow=pow(max(0.,1.-abs(env.x+.64)),8.);
            vec3 color=vec3(.044,.27,.393)+rim*vec3(.43,.93,1.21);
            color+=vec3(1.6,2.,2.3)*panel+vec3(1.7,.81,.31)*glow;
            gl_FragColor=vec4(color,clamp(.31+rim*.5+panel*.73+glow*.6,0.,1.));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
      })
    )
    this.drops = k.own(
      new T.InstancedMesh(k.own(new T.SphereGeometry(1, small ? 5 : 8, small ? 4 : 6)), mat, count)
    )
    this.drops.frustumCulled = false
    this.drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parent.add(this.drops)
    const rand = random(425)
    this.noise = Array.from({ length: count * 6 }, () => rand())
  }
  nozzle(at: T.Vector3, velocity: T.Vector3, size = 40) {
    const mist = this.k.glow(this.parent, '#56d9ff', at.x, at.y, at.z + 5, size, size * 1.34, 0.42)
    const jet = { at, velocity, mist, power: 1 }
    this.jets.push(jet)
    return jet
  }
  update(dt: number, gentle: boolean) {
    this.t += dt * (gentle ? 0.42 : 1)
    const m = this.transform,
      wind = this.wind,
      n = this.noise
    let count = 0
    for (let j = 0; j < this.jets.length; j++) {
      const { at, velocity, mist, power } = this.jets[j]
      mist.visible = power > 0.01
      if (!mist.visible) continue
      mist.position.set(at.x, at.y, at.z + 6)
      const speed = velocity.length()
      for (let i = 0; i < this.perJet; i++) {
        const b = (j * this.perJet + i) * 6
        const life = (this.t * (1.76 + n[b + 2] * 1.05) + n[b]) % 1
        const age = life * (0.29 + 0.14 * n[b + 3])
        const spread = (0.15 + n[b + 2] ** 3 * 0.89) * speed
        wind.set(
          velocity.x + (n[b + 1] - 0.5) * spread,
          velocity.y + (n[b + 4] - 0.5) * spread,
          velocity.z + (n[b + 3] - 0.5) * spread
        )
        wind.multiplyScalar(power * (0.56 + 0.55 * n[b + 5]))
        m.position.copy(at).addScaledVector(wind, age)
        m.position.y -= 420 * age * age
        wind.y -= 840 * age
        m.quaternion.setFromUnitVectors(this.up, wind.normalize())
        const r = (0.43 + n[b + 5] ** 2 * 1.09) * power * (1 - life ** 2)
        if (r < 0.006) continue
        m.scale.set(r, r * (1.2 + 4 * n[b + 2]), r)
        m.updateMatrix()
        this.drops.setMatrixAt(count++, m.matrix)
      }
    }
    this.drops.count = count
    this.drops.visible = !!count
    this.drops.instanceMatrix.needsUpdate = true
  }
}

// A slotted sight glass. The moving white ripples and the water front follow
// the length of the real curved pipe, not the orientation of the screen.
export function water(k: Hardware, parent: Obj, path: T.Vector3[], r: number) {
  const curve = new T.CatmullRomCurve3(path)
  const geo = k.own(new T.TubeGeometry(curve, 32, r, 14))
  const uniforms = { time: { value: 0 }, fill: { value: 0 }, lengthU: { value: curve.getLength() * 0.055 } }
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
    varying vec2 along;
    varying vec3 n;
    void main(){
      along=uv;
      n=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec2 along;
    varying vec3 n;
    uniform float time,fill,lengthU;
    void main(){
      float u=along.x*lengthU-time*1.65;
      float a=along.y*6.283185;
      float phase=u+sin(u*.81+cos(a*3.))*.49;
      float ripples=.5+.5*sin(a*7.8+sin(phase*3.)+sin(phase*11.+cos(a*15.))*.52);
      float bright=pow(abs(sin(phase*1.98+a*2.+sin(a*5.+phase)*.9)),7.);
      float edge=pow(1.-abs(normalize(n).z),2.);
      float water=1.-smoothstep(fill-.018,fill+.001,along.x);
      vec3 c=mix(vec3(.012,.038,.054),vec3(.008,.31,.52)+vec3(.09,.46,.51)*pow(ripples,4.)+vec3(.35,.77,.79)*bright,water);
      c+=vec3(.31,.62,.81)*edge;
      c+=vec3(.2,.25,.28)*pow(max(0.,dot(normalize(n),normalize(vec3(.1,.63,1.)))),28.);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
    })
  )
  mesh(parent, geo, mat)
  return (t: number, fill: number) => {
    uniforms.time.value = t
    uniforms.fill.value = fill
  }
}
