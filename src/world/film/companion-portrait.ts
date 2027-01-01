import * as T from 'three'
import { group, v, Kit } from '../kit'
import { makeKitten } from './kitten'
import { winterCoat } from './snow'
import { bindMotion } from './coat-motion'
import { kittenBlink } from './cat-face'
import { ease } from './sculpt'

// A separate sitter using the street groom and facial controls. Never
// reparent the cat in the paused city, or dye its shared colour arrays.
export class CompanionPortrait {
  readonly root: T.Group
  private readonly actor
  private readonly coat
  private readonly paw
  private readonly hairs: T.Mesh<T.InstancedBufferGeometry>[] = []
  private readonly target = v()
  private pad!: T.Group
  private readonly forward = v()
  private readonly look = v()
  private static readonly light = {
    amber: { value: v(2.1, 3.7, -2.63) },
    cool: { value: v(-2.87, 2.26, 1.49) },
    keyLight: { value: 1 }
  }

  constructor(k: Kit, scene: T.Scene) {
    this.root = group(scene)
    const cat = (this.actor = makeKitten(k, this.root, {}, CompanionPortrait.light))
    this.coat = winterCoat(k, cat)
    this.paw = bindMotion(
      k,
      cat.body,
      'studio-paw',
      'answer',
      'tuck',
      `
      uniform vec2 answer;
      vec3 tuck(vec3 p){
        float front=1.-smoothstep(.45,.635,p.x);
        float nearLeg=smoothstep(.024,.113,p.z);
        float joint=(1.-smoothstep(.122,.311,p.y))*front*nearLeg;
        float turn=answer.x*joint;
        vec2 d=p.xy-vec2(.387,.196);
        float a=-turn*.54;
        p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*d-d;
        p.y+=.042*turn;
        p.z+=.022*turn;
        return p;
      }
    `
    )
    cat.parent.position.set(-0.446, 0.0002, 0)
    cat.parent.rotation.set(0, 0, 0)
    cat.parent.traverse((obj: T.Object3D) => {
      if (obj.userData.fibre) this.hairs.push(obj as T.Mesh<T.InstancedBufferGeometry>)
    })
    k.shadow(cat.parent, 1.367, 0.767, 0.527, 0.004, 0, 0.681)
    k.shadow(cat.parent, 0.78, 0.59, 0.114, 0.006, 0, 0.365)
    for (const [x, z] of [
      [0.243, 0.135],
      [0.476, -0.135],
      [0.866, 0.13],
      [0.866, -0.13]
    ]) {
      const contact = group(cat.parent, x, 0, z)
      if (x === 0.243) this.pad = contact
      k.shadow(contact, 0.45, 0.309, 0, 0.007, 0, 1)
      k.shadow(contact, 0.25, 0.169, 0, 0.004, 0, 0.914)
    }
  }

  pose(
    t: number,
    white: boolean,
    angle: number,
    camera: T.PerspectiveCamera,
    zoom: number,
    stimulus: T.Vector3,
    amount: number,
    printing: boolean,
    low: boolean,
    elapsed: number
  ) {
    if (printing && kittenBlink(t) > 0.03) t += 0.343
    this.coat.switch(white)
    const { actor, root } = this
    const rub = ease(0.013, 0.257, elapsed) * (1 - ease(0.42, 0.89, elapsed))
    const blink = printing ? 0 : ease(0.077, 0.239, elapsed) * (1 - ease(0.451, 0.678, elapsed))
    this.paw.set(rub, 0)
    this.pad.scale.setScalar(1 - 0.684 * rub)
    root.visible = true
    root.rotation.y = angle - Math.PI * 0.5 - 0.528
    root.scale.setScalar(1.424)
    for (const hair of this.hairs)
      hair.geometry.instanceCount = Math.floor(hair.userData.fibre * (low ? 0.58 : 1))
    actor.play(t, 1)
    this.coat.sway(t, 0)
    const head = actor.head
    // The ears lead, then the eyes settle on the lens. Keep the neck
    // bounded when orbiting behind the sitter to inspect the back or tail.
    const frontal = 0.5 + 0.5 * Math.cos(angle)
    const curious = 0.5 + 0.5 * Math.sin(1.85 * t + 0.32)
    head.position.y += 0.059 + 0.023 * curious + 0.011 * rub
    head.rotation.y +=
      (white ? 0.18 : 0.16) * frontal + 0.057 * rub + 0.056 * Math.sin(t * 1.91) - 0.219 * amount * stimulus.x
    head.rotation.z -= 0.1 + 0.042 * curious + 0.095 * rub + 0.117 * amount * stimulus.y
    head.rotation.x +=
      0.113 * Math.sin(1.31 * t + (white ? 0.996 : 0.21)) +
      0.121 * amount * stimulus.x +
      (white ? -0.19 : 0.191) * rub
    actor.tail.rotation.x = 0.356 * Math.sin(1.79 * t + 0.8) - 0.196 + 0.258 * rub
    actor.tail.rotation.z = 0.186 + 0.087 * Math.sin(2.45 * t - 0.2)
    const close = ease(1, 1.856, zoom)
    head.localToWorld(this.forward.set(-0.135, 0, 0))
    actor.parent.localToWorld(this.target.set(-0.091, 0.471, 0.029))
    this.target.lerp(this.forward, 0.261)
    this.target.x *= close
    this.target.z *= close
    this.target.y = 0.743 + close * (this.target.y - 0.695)
    camera.lookAt(this.target)
    this.look
      .set(4.12 * stimulus.x, 3.1 * stimulus.y, 0)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    actor.features.attend(
      this.look,
      0.819 * frontal,
      (white ? 0.107 : 0.038) + 0.086 * amount + 0.193 * rub,
      blink
    )
    return camera.position.distanceTo(this.forward) - 0.07
  }
}
