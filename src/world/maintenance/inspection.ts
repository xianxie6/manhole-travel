import type { Tunnel } from '../tunnel'
import { v } from '../kit'
import { clamp, lerp } from '../../game/travel'
import { smooth } from './rig'

export type Reaction = 'wave' | 'open' | 'nod'
export type Inspection = { shot: 'fault' | 'insert' | 'reward'; age: number; reaction?: Reaction }

export function inspectionPose(state: Inspection, gentle: boolean) {
  const { age, reaction = 'wave' } = state
  const turn = state.shot === 'reward' ? (gentle ? 1 : smooth((age - 0.26) / 0.7)) : 0
  const move = gentle ? 0 : turn
  // The eyes lead the head toward the shaft, then find the player again.
  const open = reaction === 'open' ? move : 0
  const glance = open * smooth((age - 0.82) / 0.18) * (1 - smooth((age - 1.6) / 0.27))
  const lift = open * smooth((age - 0.92) / 0.39) * (1 - smooth((age - 1.69) / 0.51))
  const nod = reaction === 'nod' ? move * smooth((age - 1) / 0.27) * (1 - smooth((age - 1.29) / 0.36)) : 0
  const wave = reaction === 'wave' ? move * smooth((age - 0.88) / 0.36) * (1 - smooth((age - 1.95) / 0.39)) : 0
  return { turn, wave, lift, glance, nod }
}
export type RepairPose = ReturnType<typeof inspectionPose>

/** The reverse angle opens on the very same wheel that was leaking when
 * the player arrived. Compose the return around the face, clear of the receipt. */
export function inspect(host: Tunnel, state: Inspection, reaction: RepairPose) {
  const { turn, lift, glance, nod } = reaction
  const { stage, track, ride } = host
  const { camera: cam, mole, settings } = stage
  const { shot, age } = state
  const done = shot === 'reward'
  const portrait = 1 - smooth((cam.aspect - 0.58) / 0.93)
  const insert = settings.gentle || shot === 'fault' ? 0 : done ? 1 - smooth(age / 0.84) : smooth(age)
  const h = ride.heading
  const pose = track.basis(ride.s)
  const dir = pose.forward.clone().setY(0).normalize().multiplyScalar(h)
  const right = pose.right.clone().multiplyScalar(h)
  const foot = mole.root.position
  const axis = pose.p.clone().addScaledVector(right, 2.366).addScaledVector(dir, 1.357)
  axis.y += 1.36
  const eyes = foot.clone().add(v(0, 1.18, 0))
  if (done) {
    const bias = clamp(ride.offset * h, -1.7, 1.7)
    const shoulder = clamp(bias + 0.74 - 0.44 * portrait, -2.3, 2.31)
    const aim = foot.clone().addScaledVector(right, -0.29 + 0.28 * portrait)
    aim.y += 0.953 - 0.217 * portrait + lift * (0.066 + portrait * 0.037)
    const home = pose.p
      .clone()
      .addScaledVector(right, shoulder)
      .addScaledVector(dir, -2.68 - 0.56 * portrait)
    home.y += 1.14 + portrait * 0.38
    cam.position.copy(home)
    cam.lookAt(aim)
    cam.fov = 51.7 + portrait * 11
    host.optics.focus = home.distanceTo(eyes)
    host.optics.blur = 6.2
    // The key tracks the newly visible cheek. Keep the rest of the tunnel lit
    // by the work lights that are already present on the ride.
    host.fill.position.copy(eyes).addScaledVector(right, -0.93).addScaledVector(dir, -1.17)
    host.fill.position.y += 0.74
    host.fill.intensity = 4.4
    host.rim.position.copy(eyes).addScaledVector(right, 0.7).addScaledVector(dir, 0.87)
    host.rim.position.y += 0.46
    host.rim.intensity = 3.86 + 2.08 * glance
    host.rim.color.set('#79e2fd')
  }
  if (insert > 0) {
    const near = axis
      .clone()
      .addScaledVector(right, -1.645 - 0.061 * portrait)
      .addScaledVector(dir, -2.06 - 0.59 * portrait)
    near.y += 0.28
    const heading = cam.getWorldDirection(v())
    const aim = cam.position.clone().addScaledVector(heading, cam.position.distanceTo(axis))
    cam.position.lerp(near, insert)
    // Hold the pressure reading and the whole handwheel in the same frame.
    const centre = axis.clone()
    centre.y += 0.347 - 0.11 * portrait
    cam.lookAt(aim.lerp(centre, insert))
    cam.fov = lerp(cam.fov, 48.6 + portrait * 17, insert)
    host.optics.focus = lerp(host.optics.focus, cam.position.distanceTo(axis), insert)
    host.optics.blur = lerp(host.optics.blur, 10.7, insert)
    host.lamp.position.copy(axis).addScaledVector(right, -1.08).addScaledVector(dir, -1.08)
    host.lamp.position.y += 1.16
    host.lamp.intensity = 4.5
  }
  if (turn > 0) {
    const target = glance ? cam.position.clone().addScaledVector(right, -0.78 * glance) : cam.position
    if (glance) target.y += 2.36 * glance
    mole.attend(target, turn, turn * (0.065 + 0.1 * nod + 0.065 * lift))
  }
}
