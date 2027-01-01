import * as T from 'three'
import { Kit, group, v, pi } from './kit'
import type { RepairPose } from './maintenance/inspection'
import { clamp, lerp } from '../game/travel'
import { sleeve } from './film/bent-sleeve'
import { portraitGrips, paperScale } from './film/grips'
import { capRotation } from './film/cap-fit'
import { envelope } from './film/pouch'
import { neckerchief } from './film/neckerchief'
import { bindSatchel, costume } from './film/tailor'
import { makeHead, makeSleeve } from './film/mole'
import { useGeometry, brush, ease } from './film/sculpt'
import { trimShadow, thin, type finish } from './film/cast'

const { sin, cos, max, min, sqrt, abs, atan2 } = Math
const down = v(0, -1, 0)
const unit = (x: number) => clamp(x, 0, 1)
type Chain = { upper: T.Group; lower: T.Group; effector: T.Group; a: number; b: number }

/** Rigid joints from the Blender outfit. The muzzle, helmet, eyes and grooming
 * use the same model as the close-up, with a shorter neck under the collar. */
export class Mole {
  private k = new Kit()
  root = new T.Group()
  private rig = costume(this.k, this.root)
  private hips = this.rig.hips
  private torso = this.rig.spine
  private bag = this.rig.bag
  private drape = bindSatchel(this.rig)
  private wheelPower = ((this.hips.children[0] as T.Mesh).material as T.Material).userData.power
  private scarf = neckerchief(this.k, this.torso)
  private post = envelope(this.k, this.bag)
  private skull = group(this.torso, 0, 0.563, -0.063)
  private light = { inWell: { value: 0 }, keyLight: { value: 1 }, amber: { value: v() }, cool: { value: v() } }
  private face
  arms: T.Group[] = []
  private sleeves: Chain[] = []
  private grips?: ReturnType<typeof portraitGrips>
  private posingArms?: ReturnType<typeof sleeve>[]
  private legs: Chain[] = []
  private rollers: T.Group[] = []
  private fibres
  private sparks: T.Sprite[] = []
  private aimLamp = new T.Group()
  readonly skip: T.Object3D[] = []
  readonly contact = [v(), v(), v()]
  readonly projector = v()
  readonly beam = v()
  readonly lean = v()
  private worldInverse = new T.Matrix4()
  private worldQuaternion = new T.Quaternion()
  private quality = 1
  private pattern?: Map<string, unknown>
  // Reuse the worker's immutable arrays for the optional portrait, not the pose.
  duplicate(materials: ReturnType<typeof finish>) {
    return new Mole(materials, this.pattern && new Map(this.pattern))
  }

  constructor(mats: ReturnType<typeof finish>, geometry?: Map<string, unknown>) {
    const { k, rig } = this
    if (geometry) this.pattern = new Map(geometry)
    useGeometry(k, geometry)
    this.post.position.set(-0.012, 0.311, 0.082)
    this.post.scale.setScalar(0.85)
    this.post.rotation.set(0.07, -0.08, 0.158)
    this.post.visible = false
    this.face = makeHead(k, this.skull, mats, this.light, false)
    this.face.head.rotation.y = pi * 0.5
    this.face.cap.add(this.aimLamp)
    this.aimLamp.position.set(0.414, 0.105, 0)
    this.face.head.traverse((o) => {
      if (
        o instanceof T.Mesh &&
        !o.userData.fibre &&
        !o.userData.pile &&
        !(o.material as T.Material).transparent
      )
        o.receiveShadow = o.castShadow = true
    })
    for (const side of ['L', 'R']) {
      const arm = rig['sleeve.' + side]
      this.arms.push(arm)
      const fuzz = brush(
        k,
        arm.children[0],
        8500,
        side === 'L' ? 842 : 843,
        (_x: number, _y: number, z: number, dir: T.Vector3) => {
          dir.set(0.06, -1, z * 1.22)
          return [0.021, 0.00104, 0.957, 0.25, 0.18, true]
        },
        this.light
      )
      fuzz.material.defines = { SABLE: 1 }
      const limb = { upper: arm, lower: rig['arm.' + side], effector: rig['palm.' + side], a: 0.214, b: 0.179 }
      const leg = {
        upper: rig['thigh.' + side],
        lower: rig['shin.' + side],
        effector: rig['boot.' + side],
        a: 0.211,
        b: 0.181
      }
      this.sleeves.push(limb)
      this.legs.push(leg)
      const wheels = rig['truck.' + side]
      this.rollers.push(wheels)
      for (const s of [-1, 1]) {
        const glow = k.glow(wheels, '#ff8e12', 0.112 * s, -0.083, -0.044, 0.46, 0.21, 0.71)
        this.sparks.push(glow)
        this.skip.push(glow)
      }
      makeSleeve(k, limb.lower, side, this.light)
    }
    this.fibres = trimShadow(this.root, this.skip)
    this.idle(0)
  }
  setQuality(lite: boolean) {
    const f = lite ? 0.57 : 1
    if (f !== this.quality) {
      thin(this.fibres, f)
      this.quality = f
    }
  }
  carry(show: boolean) {
    this.post.visible = show
  }
  eyeLine() {
    return this.face.head.localToWorld(v(0.297, -0.012, 0))
  }
  attend(point: T.Vector3, weight = 1, joy = 0) {
    this.face.attend(point, weight, joy)
  }
  /** Kneel, look down and offer the sealed flap on the right palm. */
  offer(t: number, u: number, reach: number) {
    this.walk(t, 0, 0)
    const breath = 0.008 * sin(t * 2.22)
    this.hips.position.set(-0.032 * u, 0.53 + breath - 0.193 * u, 0.008)
    this.hips.rotation.set(-0.08 * u, 0.137 * u, 0)
    this.torso.rotation.set(-0.133 - 0.47 * u, 0.138 * u, -0.032 * u)
    this.bag.position.set(0.229 - 0.068 * u, -0.147 + 0.055 * u, 0.041 + 0.117 * u)
    this.bag.rotation.set(0.079 + 0.44 * u, 1.954 - 1.18 * u, 0.09 + 0.141 * u)
    this.place(
      this.skull,
      -0.218 - 0.111 * u - 0.129 * reach + breath,
      -0.061 - 0.09 * u,
      0.052 * sin(t * 2.1) - 0.053 * (u - reach)
    )
    const [left, right] = this.sleeves
    this.solve(left, v(-0.312, 0.48 - 0.232 * u, -0.091 - 0.13 * u), v(-1, 0.3, 1), 0.15)
    this.place(left.effector, 0.12, -0.09, 0.165)
    this.solve(
      right,
      v(0.294 - 0.155 * reach, 0.704 - 0.33 * u + breath, -0.326 - 0.267 * reach),
      v(0.93, -1, 0.48),
      0.11
    )
    this.place(right.effector, 1.26 + 0.34 * reach, -0.053, 1.38)
    for (const i of [0, 1]) {
      const leg = this.legs[i]
      this.solve(leg, v(i ? 0.195 : -0.205, 0.146, (i ? -0.21 : 0.18) * u), v(i ? 0.43 : -0.48, 0, -1), 0.12)
      this.place(leg.effector, 0, i ? -0.174 : 0.14, 0)
    }
    this.complete(t, false, 0, 0, -0.116 * reach)
    return right.effector.localToWorld(v(-0.069, -0.124, 0.041))
  }
  private prepare() {
    this.light.inWell.value = 0
    this.face.head.scale.setScalar(1.178)
    this.root.updateWorldMatrix(true, false)
    this.worldInverse.copy(this.root.matrixWorld).invert()
    this.root.getWorldQuaternion(this.worldQuaternion)
  }
  private toLocal(o: T.Object3D, p = v()) {
    o.updateWorldMatrix(true, false)
    return p.applyMatrix4(o.matrixWorld).applyMatrix4(this.worldInverse)
  }
  private orient(node: T.Object3D, q: T.Quaternion) {
    const parent = node.parent!.getWorldQuaternion(new T.Quaternion())
    node.quaternion.copy(parent.invert()).multiply(this.worldQuaternion).multiply(q)
  }
  private place(node: T.Object3D, x: number, y: number, z: number) {
    this.orient(node, new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ')))
  }
  // Two-link IK with a preferred bend direction. Keep the boots flat on the water.
  private solve(seg: Chain, end: T.Vector3, pole: T.Vector3, stretch = 0.012, planted = false) {
    const { upper, lower, effector, a, b } = seg
    const start = this.toLocal(upper)
    const dir = end.clone().sub(start)
    // During a hard push, shorten the horizontal stroke before the two bones
    // run out of reach. Clamping the full vector would lift the back wheels.
    if (planted) {
      const reach = (a + b) * (1 + stretch) - 0.0007
      const spread = Math.hypot(dir.x, dir.z)
      const radius = sqrt(max(0, reach * reach - dir.y * dir.y))
      if (spread > 0 && spread > radius - 0.022) {
        const blend = max(0, 0.022 - abs(radius - spread))
        const k = max(0, min(radius, spread) - (blend * blend) / 0.088) / spread
        dir.x *= k
        dir.z *= k
      }
    }
    const length = max(0.0001, dir.length())
    dir.normalize()
    const scale = clamp((length + 0.0007) / (a + b), 1, 1 + stretch)
    lower.position.y = -a * scale
    effector.position.y = -b * scale
    const d = clamp(length, 0.039, (a + b) * scale - 0.0001)
    const slide = (d * d + (a * a - b * b) * scale * scale) / (2 * d)
    const joint = dir.clone().multiplyScalar(slide)
    const h = sqrt(max(0, a * a * scale * scale - slide * slide))
    const elbow = pole.addScaledVector(dir, -pole.dot(dir)).normalize()
    joint.addScaledVector(elbow, h)
    this.orient(upper, new T.Quaternion().setFromUnitVectors(down, joint.clone().normalize()))
    this.orient(
      lower,
      new T.Quaternion().setFromUnitVectors(down, dir.multiplyScalar(d).sub(joint).normalize())
    )
  }
  // Fit two segments to an authored bend and end point. Scale only the
  // garment meshes so the glove or boot can keep its own orientation.
  private bendChain(chain: Chain, bend: T.Vector3, tip: T.Vector3) {
    const fore = tip.clone().sub(bend)
    const upper = bend.clone().sub(this.toLocal(chain.upper))
    const a = upper.length(),
      b = fore.length()
    chain.lower.position.y = -a
    chain.effector.position.y = -b
    for (const part of chain.upper.children) if (part instanceof T.Mesh) part.scale.y = a / chain.a
    for (const part of chain.lower.children) if (part instanceof T.Mesh) part.scale.y = b / chain.b
    this.orient(chain.upper, new T.Quaternion().setFromUnitVectors(down, upper.normalize()))
    this.orient(chain.lower, new T.Quaternion().setFromUnitVectors(down, fore.normalize()))
  }
  private complete(t: number, racing: boolean, wind = 0, tilt = 0, attention = 0) {
    // The solver can stretch a reach up to 26%. Advance the soft forearm
    // to the wrist too, without scaling the glove or its children.
    if (!this.posingArms) {
      for (const { lower, effector, b } of this.sleeves) {
        for (const part of lower.children) {
          if (part instanceof T.Mesh) part.scale.y = -effector.position.y / b
        }
      }
    }
    this.drape()
    this.scarf.animate(t, wind, tilt)
    this.face.emote(t, racing ? wind : 0.22, -0.06 * tilt, attention)
    this.aimLamp.updateWorldMatrix(true, false)
    this.projector.setFromMatrixPosition(this.aimLamp.matrixWorld)
    this.beam.set(1, 0.024, 0).transformDirection(this.aimLamp.matrixWorld)
    this.light.amber.value.set(1.64, 1.49, racing ? -0.76 : 0.91).applyMatrix4(this.root.matrixWorld)
    this.light.cool.value.set(-1.31, 2.23, -1.13).applyMatrix4(this.root.matrixWorld)
    this.wheelPower.value = racing ? 0.28 + 0.72 * wind : 0
    this.sparks.forEach((o) => {
      o.visible = racing
      o.material.opacity = 0.33 + 0.38 * wind
    })
    for (const [i, s] of this.legs.entries()) {
      s.effector.updateWorldMatrix(true, false)
      this.contact[i].set(0, racing ? -0.278 : -0.146, racing ? 0.08 : 0).applyMatrix4(s.effector.matrixWorld)
    }
    const glove = this.sleeves[1].effector
    glove.updateWorldMatrix(true, false)
    this.contact[2].set(-0.012, -0.204, 0.058).applyMatrix4(glove.matrixWorld)
  }
  idle(t: number) {
    this.walk(t, 0, 0)
  }
  listen(t: number, lift: number) {
    this.prepare()
    this.place(
      this.skull,
      0.184 * lift - 0.133 * (1 - lift) + 0.032 * sin(t * 1.87),
      0.18 - 0.483 * lift,
      -0.087 + 0.046 * sin(t * 2.34)
    )
    this.complete(t, false)
  }
  walk(t: number, phase: number, velocity: number) {
    const pace = unit(velocity / 2.08)
    const sprint = unit((velocity - 2.45) / 3.17)
    const wave = sin(phase) * pace
    const level = 0.528 - 0.042 * pace - 0.017 * wave * wave + 0.014 * sprint * cos(2 * phase)
    this.prepare()
    this.hips.position.set(0.016 * wave, level + 0.006 * (1 - pace) * sin(t * 2.74), 0)
    this.hips.rotation.set(0, 0.092 * wave, 0.044 * wave)
    this.torso.rotation.set(-0.091 - 0.081 * pace - 0.211 * sprint, -0.175 * wave, -0.076 * wave, 'YXZ')
    this.skull.position.set(0, 0.598 + 0.008 * cos(t * 2.09), -0.043)
    this.place(
      this.skull,
      0.016 + 0.026 * sin(t * 2.02) - 0.058 * pace,
      -0.41 - 0.31 * cos(t * 1.15) - 0.084 * wave,
      0.04 * sin(t * 1.976)
    )
    this.bag.position.set(0.229, -0.147, 0.041)
    this.bag.rotation.set(0.079 + 0.069 * abs(wave), 1.954 + 0.093 * wave, 0.09 + 0.086 * wave)
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      const lift = max(0, s * cos(phase)) * pace
      const step = wave * s
      const swing = step * (0.228 + 0.073 * sprint)
      const tilt = lift * (0.31 + 0.54 * sprint) * max(0, 0.58 - 0.73 * step)
      const end = v(s * (0.146 + 0.019 * pace), 0.146 + lift * (0.14 + 0.079 * sprint) + 0.084 * tilt, -swing)
      const leg = this.legs[i]
      this.solve(leg, end, v(s * 0.12, 0, -1), 0.089)
      this.place(leg.effector, tilt, -0.081 * s, -0.028 * lift * s)
      this.rollers[i].visible = false
      const limb = this.sleeves[i]
      limb.lower.position.y = -limb.a
      limb.effector.position.y = -limb.b
      limb.upper.rotation.set(
        -0.086 - step * (0.633 + 0.39 * sprint),
        -0.052 * s,
        s * (0.387 + 0.082 * pace + 0.029 * sin(t * 3.2)),
        'ZXY'
      )
      limb.lower.rotation.set(0.268 + 0.19 * pace + 0.314 * sprint + 0.094 * step, 0, -s * 0.123)
      limb.effector.rotation.set(0.136 + 0.059 * step, -s * 0.088, s * 0.061)
    }
    this.complete(t, false, 0.318 * pace + 0.255 * sprint, 0.16 * wave)
  }
  /** The stopped courier checks the pressure, pivots on both skates and waves.
   * Keep the left arm on the bag side and swing the right wrist around the cheek. */
  acknowledgeRepair(t: number, { turn, wave, lift, nod }: RepairPose) {
    this.prepare()
    const swivel = ease(0.08, 1, turn)
    const hips = -2.29 * swivel
    const chest = hips - 0.46 * turn
    const up = v(0, 1, 0)
    const swing = sin(t * 9.8 - 0.58)
    const bounce = 0.012 * sin(t * 4.1) + wave * (0.011 + 0.008 * swing) + 0.026 * lift - 0.034 * nod
    this.hips.position.set(0.036 * sin(pi * turn), 0.655 + bounce - 0.047 * sin(pi * turn), 0)
    this.hips.rotation.set(-0.014, hips, 0.018 * wave, 'YXZ')
    this.torso.rotation.set(
      -0.063 + 0.052 * turn + 0.08 * lift - 0.095 * nod,
      chest - hips,
      -0.026 * turn,
      'YXZ'
    )
    this.skull.position.set(0, 0.591 + 0.027 * turn, -0.042)
    this.place(
      this.skull,
      0.112 - 0.153 * turn + 0.018 * cos(t * 2.58) + 0.344 * lift - 0.215 * nod,
      lerp(-1.034, -2.878 + 0.038 * sin(t * 1.57), ease(0, 0.91, turn)) - 0.204 * lift,
      turn * (0.077 + 0.025 * cos(t * 2.67)) - 0.068 * wave
    )
    this.bag.rotation.set(-0.016, 0.399 - 0.14 * turn, -0.098)
    this.bag.position.set(0.125, -0.071, 0.192)
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      const leg = this.legs[i]
      const foot = v(side * (0.151 + 0.016 * swivel), 0.278, -side * (0.014 + 0.026 * swivel)).applyAxisAngle(
        up,
        hips
      )
      foot.x += this.hips.position.x
      this.solve(leg, foot, v(0.42 * side, 0.12, -1).applyAxisAngle(up, hips), 0.221, true)
      this.place(leg.effector, 0, hips - side * (0.051 + 0.11 * swivel), 0)
      this.rollers[i].visible = true
      const sleeve = this.sleeves[i]
      const start = this.toLocal(sleeve.upper)
      const palm = start
        .clone()
        .add(
          v(side * (0.133 + 0.146 * lift), -0.335 + 0.138 * lift, -0.058 - 0.063 * lift).applyAxisAngle(
            up,
            chest
          )
        )
      const pole = v(side * 0.79, -0.29, 0.22).applyAxisAngle(up, chest)
      if (i) {
        const reach = ease(0, 0.72, wave)
        palm.x -= 0.257 * reach + 0.016 * swing * wave
        palm.y += 0.38 * wave
        palm.z += 0.017 * reach + 0.041 * wave
        pole.lerp(v(-0.4, -1, 0.17), reach)
      }
      this.solve(sleeve, palm, pole, 0.125)
      const wrist = new T.Quaternion().setFromEuler(
        new T.Euler(-0.08 - 0.15 * lift, chest, side * (-0.18 + 0.91 * lift), 'YXZ')
      )
      if (i)
        wrist.slerp(
          new T.Quaternion().setFromEuler(new T.Euler(-0.17, 1.36, -2.78 + 0.236 * swing, 'ZXY')),
          wave
        )
      this.orient(sleeve.effector, wrist)
    }
    this.complete(t, true, 0, 0, 0.11 * turn)
    // Persist the expression before attend() steers the pupils for this lens.
    this.face.emote(
      t,
      0.09,
      0.138 - 0.064 * turn,
      0.109 - 0.052 * turn,
      0.224 * turn + 0.088 * wave + 0.034 * lift
    )
  }
  skate(t: number, speed: number, lean: number, brake: boolean, look?: number, turn = 0, greet = 0) {
    const speedFactor = unit(speed / 11)
    const boost = unit((speed - 12) / 11)
    const push = sin(t * 4.15) * speedFactor
    const roll = clamp(lean * 0.34 + 0.058 * push, -0.376, 0.376)
    const dive = unit(speedFactor * 0.47 + boost * 0.53) * (brake ? 0.76 : 1)
    this.prepare()
    this.lean.set(0.051 * push + 0.081 * roll, 0.655 - 0.106 * dive + 0.015 * sin(t * 5.1), -0.092 * dive)
    this.lean.x += 0.024 * turn
    this.lean.y += 0.016 * greet * sin(t * 8.3)
    this.hips.position.copy(this.lean)
    this.hips.rotation.set(
      -0.11 * dive,
      -0.116 * dive + 0.13 * push - 0.792 * turn,
      -0.086 * dive + 0.034 * turn
    )
    this.torso.rotation.set(
      -0.063 - 0.55 * dive + (brake ? 0.27 : 0),
      -0.246 * dive - 0.065 * push - 0.925 * turn,
      -0.284 * dive - roll * 0.62 - 0.086 * turn,
      'ZXY'
    )
    this.skull.position.set(0.033 * dive, 0.591, -0.042 - 0.049 * dive)
    this.place(
      this.skull,
      -0.045 * dive + 0.029 * sin(t * 2.36) + (look === undefined ? 0 : 0.118 - 0.144 * turn),
      lerp(look ?? -0.57 - 0.721 * dive - 0.102 * lean + 0.054 * push, -2.87 + 0.056 * sin(t * 2.16), turn),
      -0.12 * dive - 0.27 * roll + turn * (0.12 + 0.052 * cos(t * 3.52))
    )
    this.bag.rotation.set(
      -0.016 + 0.216 * dive,
      0.399 + 0.063 * push - 0.355 * dive,
      -0.098 * dive + 0.022 * push
    )
    this.bag.position.set(0.125 - 0.089 * dive, -0.071 - 0.026 * dive, 0.192 - 0.031 * dive)
    const sweep = lerp(0.011, 0.251, dive) + 0.031 * push
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      const foot = v(
        this.lean.x + s * (0.144 + 0.112 * dive - 0.08 * push * s) + 0.073 * roll,
        0.278,
        -s * (s > 0 ? sweep * 1.22 : sweep)
      )
      const leg = this.legs[i]
      this.solve(leg, foot, v(0.42 * s + 0.74 * turn, 0.12, -1), 0.221, true)
      this.place(
        leg.effector,
        0,
        -s * (0.051 + 0.068 * dive) - 0.114 * push - (i === 0 ? 0.31 : 0) * dive - (i ? 0.4 : 0.14) * turn,
        0
      )
      this.rollers[i].visible = true
      const sleeve = this.sleeves[i]
      const start = this.toLocal(sleeve.upper)
      if (look !== undefined) {
        // Keep the skates in place as the upper body leads the glance back.
        // The wrist moves outside the cheek before the glove opens.
        const wave = sin(10.4 * t - 0.7)
        const palm = start.clone().add(v(s * (0.147 - 0.146 * turn), -0.34, 0.036 + 0.166 * turn))
        const pole = v(s * 0.81, -0.09, 0.17)
        if (i) {
          palm.x -= 0.298 * greet + 0.093 * turn
          palm.y += greet * (0.406 + 0.014 * wave)
          palm.z -= 0.076 * greet
          pole.set(0.89 * greet, -1, 0.87)
        } else {
          palm.x += 0.231 * turn
          palm.z -= 0.32 * turn
        }
        this.solve(sleeve, palm, pole, 0.144)
        if (i) {
          const q = new T.Euler(
            -0.06 * greet,
            1.41 * greet,
            (-2.45 + 0.323 * wave) * greet - 0.12 * turn,
            'ZXY'
          )
          this.orient(sleeve.effector, new T.Quaternion().setFromEuler(q))
        } else this.place(sleeve.effector, -0.053, -0.461 * turn, -0.275 + 0.41 * turn)
      } else if (i === 0) {
        const hand = start
          .clone()
          .add(v(-0.147 - 0.238 * dive, -0.34 + 0.467 * dive + 0.038 * push, 0.086 + 0.123 * dive))
        this.solve(sleeve, hand, v(-0.4, 0.56, 1), 0.231)
        this.place(sleeve.effector, -0.384 * dive, -0.432 * dive, -0.31 - 1.11 * dive - 0.09 * push)
      } else {
        const h = start.y - 0.36
        const hand = start
          .clone()
          .add(
            v(
              0.115 + 0.101 * dive + 0.016 * push,
              lerp(-0.34, 0.182 - start.y, unit((dive - 0.21) * 1.43)),
              0.018 + 0.009 * dive
            )
          )
        hand.y = max(0.196, min(h + 0.091, hand.y))
        this.solve(sleeve, hand, v(0.87, 0, 1), 0.26)
        const wrist = this.toLocal(sleeve.effector)
        const pitch = clamp(atan2(0.175 * dive, wrist.y), 0, 1.08)
        this.place(sleeve.effector, pitch, -0.14 + 0.67 * dive, 0.19 * dive)
      }
    }
    this.complete(t, true, 0.66 * speedFactor + 0.34 * boost, lean, -0.024 * turn)
    if (look !== undefined) {
      this.face.emote(
        t,
        0.14,
        -0.181 * look * (1 - turn) + 0.103 * turn,
        0.117 * (1 - turn) + 0.058 * turn,
        0.292 * turn,
        0.88
      )
    }
  }
  // At the access ladder, hold the rail with one glove and offer the other
  // to a dragonfly. Return the animated fingertip as its landing point.
  ladder(t: number, reach: number) {
    this.walk(t, 0, 0)
    const stretch = 0.008 * sin(t * 2.73)
    this.hips.position.set(-0.037, 0.566 + stretch, -0.033)
    this.hips.rotation.set(0.098, -0.247, -0.044)
    this.torso.rotation.set(0.074, -0.318, 0.082)
    this.skull.position.set(0, 0.58, -0.042)
    this.place(
      this.skull,
      0.294 + 0.012 * sin(t * 3.14) + 0.129 * reach,
      -1.115 - 0.134 * reach,
      -0.063 * cos(t * 1.612)
    )
    const [left, right] = this.sleeves
    this.solve(left, v(-0.347, 0.984, -0.318), v(-0.85, -1, -0.02), 0.27)
    this.place(left.effector, 1.679, -0.099, 0.22)
    const palm = v(0.565 + 0.057 * reach, 1.046 + 0.191 * reach + stretch, -0.118 - 0.039 * reach)
    this.solve(right, palm, v(0.413, -1, 0.46), 0.154)
    this.place(right.effector, 1.379, -0.143, 1.006 + 0.692 * reach)
    this.solve(this.legs[0], v(-0.168, 0.343, -0.311), v(-0.82, 0.4, -1), 0.122)
    this.solve(this.legs[1], v(0.178, 0.082, -0.273), v(0.76, 0, -1), 0.32)
    this.place(this.legs[0].effector, -0.033, 0.082, -0.025)
    this.place(this.legs[1].effector, -0.045, -0.052, 0.032)
    this.complete(t, false, 0.08, 0, 0.127 * reach)
    return right.effector.localToWorld(v(0.012, -0.176, -0.067))
  }
  peek(t: number, look: number, lift: number, lidAngle: number, hinge: number) {
    this.idle(t)
    this.light.inWell.value = 1
    this.hips.position.set(-0.042, 0.533 + 0.007 * sin(t * 2.4), -0.048)
    this.torso.rotation.set(-0.092, 0.238, 0)
    this.skull.position.y = 0.566
    this.place(
      this.skull,
      0.067 + 0.039 * sin(t * 2.5),
      0.377 + look * 0.783,
      0.099 * sin(t * 2.61) - 0.096 * lift
    )
    // Hold the moving iron from underneath. The other arm reaches beyond
    // the cheek and settles, fingers first, on the near side of the ring.
    const [left, right] = this.sleeves
    const floor = -this.root.position.y
    // As the wrist tips, the leading knuckle recedes from the lid normal.
    // Add the 36 mm of cast iron to its projected reach.
    const offset = 0.036 + 0.2128 - 0.0225 * lidAngle ** 2 - 0.002 * lidAngle ** 4
    const lead = 0.203
    const x = 0.75 - lead * cos(lidAngle) - offset * sin(lidAngle)
    const y = floor + hinge + lead * sin(lidAngle) - offset * cos(lidAngle)
    this.solve(right, v(x, y, -0.23), v(1, -0.52, -0.123), 0.165)
    this.place(right.effector, 0.079, 0, pi - 0.396 * lidAngle)
    const rest = unit((lift - 0.36) * 1.563)
    this.solve(left, v(-0.501, 0.966 + 0.046 * rest, -0.391 * rest), v(-1, -1, 0.147), 0.186)
    this.place(left.effector, 1.472, 0.714, 0.04)
    left.effector.rotateY(-pi * 0.5)
    this.face.head.scale.setScalar(1.038)
    this.complete(t, false, 0, 0, 0.031)
    this.face.emote(t, 0.09, -0.221 * look, 0.083 + 0.071 * lift, 0.194 * lift)
  }
  /** Keeps the same skates, gloves and facial controls as the live character.
   * A second pose in the photo booth cannot change the trip or the post in the bag. */
  portrait(t: number, note: T.Group, viewer: T.Vector3, attention = 0, sinceTap = 10, printing = false) {
    this.prepare()
    const beat = t % 10.5
    const nod = ease(0.062, 0.484, beat) * (1 - ease(0.49, 1.28, beat))
    // Look back up from the letter, wink, then let the smile linger.
    // Keep the lifted brow and smile when saving an open-eyed photograph.
    const reply = ease(0.018, 0.236, sinceTap) * (1 - ease(0.426, 0.878, sinceTap))
    const wink = printing ? 0 : ease(0.082, 0.192, sinceTap) * (1 - ease(0.326, 0.518, sinceTap))
    const read = ease(3.11, 3.36, beat) * (1 - ease(4.42, 4.667, beat)) * (1 - reply)
    const dip = ease(3.243, 3.78, beat) * (1 - ease(4.552, 5.163, beat))
    const lift = ease(0.31, 1.13, beat) * (1 - ease(2.09, 2.758, beat))
    const breath = 0.007 * sin(2.61 * t) - 0.009 * nod
    this.lean.set(0.012, 0.622 + breath, 0)
    this.hips.position.copy(this.lean)
    this.hips.rotation.set(0, 0.074, -0.012)
    this.torso.rotation.set(-0.078, 0.131, -0.065, 'YXZ')
    this.skull.position.set(0.006, 0.624, 0.024)
    this.place(
      this.skull,
      0.099 + 0.016 * sin(2.25 * t) - 0.066 * nod - 0.087 * dip,
      0.084 + 0.029 * sin(1.36 * t) - 0.052 * dip,
      -0.293 - 0.031 * cos(2.29 * t) + 0.115 * dip + 0.029 * attention * (1 - read) - 0.047 * reply
    )
    this.face.cap.rotation.copy(capRotation(lift))
    this.face.head.scale.setScalar(1.188)
    this.bag.position.set(0.282, -0.21, -0.091)
    this.bag.rotation.set(0.115, 2.258, -0.243, 'YXZ')
    this.post.visible = false
    const [step, stand] = this.legs
    this.solve({ ...stand, a: 0.183, b: 0.163 }, v(0.147, 0.278, 0.017), v(0.03, 0, -1), 0.082, true)
    this.place(stand.effector, 0, -0.314, 0)
    const foot = new T.Quaternion().setFromEuler(
      new T.Euler(0.42 + 0.039 * sin(2.45 * t), 0.587, -0.506, 'YXZ')
    )
    const ankle = v(-0.219, 0.432 + 0.012 * sin(2.45 * t) - 0.017 * dip, -0.157)
    const knee = v(0, 0.151, 0).applyQuaternion(foot).add(ankle)
    this.bendChain(step, knee, ankle)
    this.orient(step.effector, foot)
    this.rollers.forEach((truck) => (truck.visible = true))
    const h = 0.82 + breath + 0.029 * dip
    note.position.set(-0.044 - 0.011 * dip, h + 0.037, -0.382 - 0.047 * dip)
    note.scale.setScalar(paperScale)
    note.rotation.set(-0.151 - 0.244 * dip, pi + 0.074, -0.326 + 0.099 * dip, 'ZXY')
    // Work from the grip surfaces back to each elbow. The cuff follows
    // the forearm as the head tips or the wax seal comes closer.
    this.grips ??= portraitGrips(this.k, this.sleeves)
    this.posingArms ??= this.sleeves.map((arm, i) => sleeve(this.k, this.root, arm, !!i, this.light))
    for (const [i, pose] of this.grips.entries()) {
      const chain = this.sleeves[i]
      const prop = i ? this.face.cap : note
      const wrist = this.toLocal(prop, pose.wrist.clone())
      const direction = this.toLocal(prop, pose.wrist.clone().add(pose.direction)).sub(wrist).normalize()
      const elbow = wrist.clone().addScaledVector(direction, -pose.length)
      this.bendChain(chain, elbow, wrist)
      this.posingArms[i](this.toLocal(chain.upper), elbow, wrist, direction, this.quality)
      const q = prop.getWorldQuaternion(new T.Quaternion()).premultiply(this.worldQuaternion.clone().invert())
      this.orient(chain.effector, q)
      chain.effector.scale
        .copy(prop.getWorldScale(v()))
        .divide(this.root.getWorldScale(v()))
        .divideScalar(pose.localScale)
    }
    this.complete(t, false)
    this.scarf.animate(t, 0.026, 0)
    this.light.amber.value.set(1.67, 2.62, -1.49)
    this.light.cool.value.set(-1.28, 1.857, 1.832)
    this.face.emote(
      t,
      0.093,
      0.043,
      0.118,
      0.156 + 0.125 * lift - 0.233 * read + 0.115 * attention * (1 - read) + 0.42 * reply,
      0,
      wink
    )
    // Equal target distances keep the eye movement ahead of the head turn.
    const eyes = this.face.head.localToWorld(v(0.303, -0.029, 0))
    const seal = note
      .localToWorld(v(0, -0.014, 0.012))
      .sub(eyes)
      .setLength(eyes.distanceTo(viewer))
      .add(eyes)
    this.attend(
      viewer.clone().lerp(seal, (0.768 + 0.232 * attention) * read),
      0.716 + 0.161 * attention,
      0.076 * (1 - read)
    )
  }
  dispose() {
    this.k.dispose()
  }
}
