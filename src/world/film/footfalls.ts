import * as T from 'three'
import { v, tau, random, type Kit } from '../kit'
import { colors } from '../wet'

/** Four recent steps remain at the impact point on the street. The same events
 * drive expanding ripples in rain.js and ballistic spray above the paving. */
export class Footfalls {
  readonly contacts = Array.from({ length: 7 }, () => v(0, 99, 0))
  readonly drops: T.Points
  private clock = { value: 0 }
  private phase = [false, false]
  private next = 0
  constructor(k: Kit) {
    const rng = random(927)
    const positions: number[] = [],
      timing: number[] = []
    for (let i = 0; i < 4; i++) {
      this.contacts[3 + i].y = -100
      for (let j = 0; j < 55; j++) {
        const a = rng() * tau,
          velocity = 0.19 + 0.78 * rng()
        positions.push(Math.cos(a) * velocity, 0.14 + 1.13 * rng(), Math.sin(a) * velocity)
        timing.push(i, rng(), rng())
      }
    }
    const g = k.own(new T.BufferGeometry())
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('pulse', new T.Float32BufferAttribute(timing, 3))
    const spray = k.own(
      new T.ShaderMaterial({
        uniforms: { now: this.clock, spots: { value: this.contacts.slice(3) } },
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        vertexShader: `
      uniform vec3 spots[4];
      uniform float now;
      attribute vec3 pulse;
      varying float shine;
      void main(){
        vec3 hit=spots[int(pulse.x)];
        float t=now-hit.y-.042*pulse.y;
        vec3 p=vec3(hit.x,.011,hit.z)+position*t;
        p.xz+=.079*normalize(position.xz);
        p.y-=4.84*t*t;
        vec4 q=modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp((4.+pulse.z*10.)/max(1.,-q.z),1.,8.);
        gl_Position=t<0.||p.y<.008?vec4(1.,1.,-2.,1.):projectionMatrix*q;
        shine=.29+1.98*pulse.y;
      }`,
        fragmentShader: `
      varying float shine;
      void main(){
        vec2 d=gl_PointCoord-.5;
        gl_FragColor=vec4(mix(vec3(.561,.776,1.),vec3(1.411,.851,.368),step(1.76,shine)),shine*exp(-dot(d,d)*16.));
        ${colors}
      }`
      })
    )
    this.drops = new T.Points(g, spray)
    this.drops.frustumCulled = false
  }
  update(t: number, cat: T.Vector3, feet: T.Vector3[], walk: boolean, speed: number) {
    this.clock.value = t
    this.contacts[2].copy(cat)
    for (let i = 0; i < 2; i++) {
      const pt = this.contacts[i]
      if (walk) pt.copy(feet[i])
      else pt.set(0, 99, 0)
      const plant = pt.y < 0.023
      if (plant && !this.phase[i] && speed > 0.49) {
        this.contacts[3 + this.next].set(pt.x, t, pt.z)
        this.next = (this.next + 1) % 4
      }
      this.phase[i] = plant
    }
    this.drops.visible = walk
  }
}
