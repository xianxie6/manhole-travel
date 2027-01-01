import * as T from 'three'
import { Kit, v, group, mesh } from '../kit'
import { weather, showers } from './rain'
import { materials } from './details'
import { makeMole } from './mole'
import { bindMotion } from './coat-motion'
import { makeKitten } from './kitten'
import { winterCoat } from './snow'
import { lid } from './iron'
import { ease, useGeometry } from './sculpt'

export function finish(k, prepared) {
  const m = materials(k, prepared)
  weather(m.iron, 149, 1.22)
  weather(m.yellow, 141, 0.085, true)
  weather(m.leather, 293, 0.241)
  return m
}

export function trimShadow(root, skip) {
  const hair = []
  root.traverse((o) => {
    if (!o.isMesh) return
    if (o.userData.pile) {
      skip.push(o)
      return
    }
    if (o.userData.fibre) {
      hair.push(o)
      skip.push(o)
      return
    }
    const g = o.geometry
    if (!g.boundingSphere) g.computeBoundingSphere()
    const radius = g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z)
    if (
      radius < 0.108 ||
      o.material.isMeshBasicMaterial ||
      g.attributes.position.count < 80 ||
      o.material.transparent
    )
      o.castShadow = false
    if (radius < 0.084 || o.material.isMeshBasicMaterial || o.material.transparent) skip.push(o)
  })
  return hair
}

export function thin(fibres, ratio) {
  for (const f of fibres) f.geometry.instanceCount = Math.floor(f.userData.fibre * ratio)
}

// The stage keeps these expensive meshes between the first and second visits.
// Lights and the quay live in the level and can be disposed independently.
export class Cast {
  k = new Kit()
  lights = { keyLight: { value: 1 }, amber: { value: v() }, cool: { value: v() } }
  root = new T.Group()
  atWell = group(this.root)
  cat = group(this.root)
  skip = []
  constructor(mats, bank) {
    useGeometry(this.k, bank)
    const { k, lights, root, atWell, cat, skip } = this
    this.rain = showers(k, root)
    this.raise = makeMole(k, atWell, mats, { ...lights, inWell: { value: 1 } })
    this.kitten = makeKitten(k, cat, mats, lights)
    this.coat = winterCoat(k, this.kitten)
    this.cover = lid(k, root, mats)
    this.contact = group(cat)
    k.shadow(this.contact, 1.36, 1.03, 1.471, 0.005, 0.238, 0.88)
    k.shadow(this.contact, 0.65, 0.47, 1.33, 0.008, 0.367, 1)
    k.shadow(this.contact, 0.75, 0.39, 1.422, 0.009, 0.074, 1)
    this.circle = k.shadow(root, 2.38, 1.93, 0.049, 0.003, 0.029, 0.91)
    skip.push(this.contact, this.circle, this.cover.rain)
    this.fibres = trimShadow(atWell, skip)
    this.fur = trimShadow(cat, skip)
    const { parent, body } = this.kitten
    this.cat.remove(parent)
    this.pivot = group(cat, 1.599, 0, 0.181)
    this.pivot.add(parent)
    parent.position.sub(this.pivot.position)
    this.pivot.attach(this.contact)
    this.pace = pawCycle(body, k)
    this.contact.attach(pawShadows(k, parent, this.pace))
    this.restore()
  }
  restore() {
    this.pivot.rotation.set(0, 0, 0)
    this.pivot.scale.setScalar(1)
    this.pivot.position.set(1.599, 0, 0.181)
    this.cat.visible = true
    this.pace.set(0, 0)
    this.atWell.visible = true
    this.cover.lift.visible = true
    this.contact.visible = true
    this.kitten.tail.rotation.set(0, 0, 0)
  }
  dispose() {
    this.root.removeFromParent()
    this.k.dispose()
  }
}

// A diagonal gait with the paw planted during its support phase. Deform the skin,
// shadow and strand roots in the same space so the coat stays attached to the legs.
const gait = `
  uniform vec2 pawMotion;
  vec3 legBend(vec3 p){
    float front=1.-smoothstep(.666,.764,p.x);
    float weight=(1.-smoothstep(.075,.283,p.y)) * smoothstep(.012,.081,abs(p.z));
    float phase=pawMotion.x + (p.z<0.?3.141593:0.) + front*3.141593;
    float lift=max(0.,cos(phase));
    float push=sin(phase);
    float stepSize=pawMotion.y;
    float crouch=(1.-smoothstep(.071,.292,p.y));
    p.x+=weight*stepSize*(-.196*push + front*(p.z<0.?-.145:.056));
    p.y+=weight*stepSize*(.131*lift+.02*lift*lift) + (1.-crouch)*(.109+.039*front+.026*sin(phase*2.))*stepSize;
    return p;
  }
`
function pawCycle(body, k) {
  return bindMotion(k, body, 'soft-ginger', 'pawMotion', 'legBend', gait)
}

// All four soft contact patches in a single draw. Evaluate the paw anchor
// with the same stride as the toes. A lifted foot gets a wider, fainter shadow.
function pawShadows(k, parent, stride) {
  const g = k.own(new T.BufferGeometry()),
    p = [],
    uv = [],
    index = []
  for (const [x, z] of [
    [0.243, 0.135],
    [0.476, -0.135],
    [0.866, 0.13],
    [0.866, -0.13]
  ]) {
    const a = p.length / 3
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        p.push(x, 0, z)
        uv.push(i, j)
      }
    index.push(a, a + 1, a + 3, a, a + 3, a + 2)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: { pawMotion: { value: stride } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader:
        gait +
        `
      varying vec2 offset;
      varying float strength;
      void main(){
        vec3 toe=legBend(position);
        offset=uv;
        strength=exp(-toe.y*18.);
        toe.xz+=uv*vec2(.208,.139)*(1.+toe.y*1.42);
        toe.y=.005;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(toe,1.);
      }`,
      fragmentShader: `
      varying vec2 offset;
      varying float strength;
      void main(){
        float d=dot(offset,offset);
        float a=(.55*exp(-d*6.39)+.31*exp(-d*3.47))*(1.-smoothstep(.51,1.,d));
        gl_FragColor=vec4(.011,.009,.019,a*strength);
        #include <colorspace_fragment>
      }`
    })
  )
  const shade = mesh(parent, g, mat)
  shade.name = 'Paw contacts'
  shade.frustumCulled = false
  return shade
}

export function blinkTurn(cat, t, wave, pace, turn) {
  const { head, tail } = cat
  head.rotation.y += turn
  head.position.y += (0.173 + 0.014 * Math.sin(wave * 2)) * pace
  head.position.z += 0.143 * pace
  head.position.x += 0.068 * pace
  tail.position.y = 0.37 + 0.111 * pace
  head.rotation.z -= pace * 0.095
  head.rotation.z -= 0.168 * ease(0.68, 1.33, Math.abs(turn))
  tail.rotation.z = 0.24 * pace + 0.07 * Math.cos(t * 1.88)
  tail.rotation.x = 0.35 * Math.sin(t * 2.175) - 1.073 * pace
}
