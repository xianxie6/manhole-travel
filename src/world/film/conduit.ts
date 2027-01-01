import * as T from 'three'
import { v, pi } from '../kit'
import { clamp, lerp, CARVINGS } from '../../game/travel'
import { ease } from './sculpt'
import { Wake } from './wake'
import type { Tunnel } from '../tunnel'

const { sin, cos } = Math
const up = v(0, 1, 0)
/** Tracking camera, rig and water contact. Blend wider shots over a physical stretch at each portal. */
export class Conduit {
  readonly optics = { focus: 1.94, blur: 1.12, exposure: 1.055, shadows: false, occlusion: 1 }
  private water = new T.Color(0x79ffef)
  private heel = new T.PointLight(0xff8d24, 0.74, 1.8)
  private key = new T.PointLight(0xffd09d, 1.63, 3.1)
  readonly wake: Wake
  constructor(
    private tunnel: Tunnel,
    clock: { value: number }
  ) {
    this.wake = new Wake(tunnel, clock)
    const { scene } = tunnel
    scene.add(this.heel, this.key)
  }
  update(t: number, lean: number) {
    const { stage, track, ride, rim, lamp, fill } = this.tunnel
    const { camera: cam, mole, settings } = stage
    const { s, heading: h, offset: x, speed } = ride
    const portrait = 1 - ease(0.65, 1.55, cam.aspect)
    const cruise = ease(2, 15, speed),
      turbo = ease(14, 23, speed)
    const intimate = ride.kind === 'link' && !settings.gentle ? cruise * (0.67 + 0.33 * turbo) : 0
    const start = ride.kind === 'link' ? 1 : 0
    const lake = track.lakeLight(s)
    const tracking = track.basis(s)
    const forward = tracking.forward.clone().multiplyScalar(h)
    const right = tracking.right.clone().multiplyScalar(h)
    const centre = tracking.xy(x, 0)
    const theta = ride.turn > 0 && !settings.gentle ? pi * ease(0, 0.48, ride.turn) : 0
    // Turn the boom towards the centre of the running surface at the outer rail.
    const orbit = x * h > 0 ? -theta : theta
    const spin = (p: T.Vector3) => p.sub(centre).applyAxisAngle(up, orbit).add(centre)
    const far = track.basis(s + 9 * h)
    const curve = clamp(far.forward.dot(right) * h * 2.55, -1, 1)
    const pitch = lerp(0.058, 0.098, intimate)
    const distance =
      lerp(3.72 - 0.57 * start, 1.888, intimate) +
      portrait * (0.67 + intimate * 0.29) +
      lake * (0.41 + 0.125 * portrait) +
      ease(1.76, 2.51, x * h) * 0.393
    const side = lerp(0.96, 1.12, intimate) * (1 - 0.69 * portrait)
    const shoulder = clamp(side, -2.96 - x * h, 2.96 - x * h)
    const lift = lerp(1.43 - 0.22 * start, 0.718, intimate) + 0.24 * intimate * portrait
    const eye = centre.clone().addScaledVector(forward, -distance).addScaledVector(right, shoulder)
    eye.y += lift
    const bias = lerp(0.54, 0.739, intimate) * (1 - 0.88 * portrait)
    const away = clamp(0.258 * curve + 0.102 * lean, -0.168, 0.165) * (1 - 0.78 * intimate)
    const target = centre.clone().addScaledVector(right, bias + away)
    target.y += lerp(1.19, 0.712, intimate) + lake * (0.195 + 0.136 * portrait)
    const point = target.clone().sub(eye)
    const sideLook = point.dot(right) / distance
    const elevation = (target.y - eye.y) / distance
    const look = eye
      .clone()
      .addScaledVector(forward, 4)
      .addScaledVector(right, 4 * sideLook)
    look.y += 4 * (elevation + pitch * (1 - intimate))
    let fov = lerp(56, 54.7, intimate) + portrait * 13 + lake * 4.47
    let bank = (0.115 + 0.049 * curve) * intimate * (1 - portrait) + lean * 0.053 * cruise
    let diffusion = 0.86 + intimate * 0.26 - 0.29 * lake
    const { art } = track
    const wide = ease(0, 1, track.daylight(s))
    // The aim point is measured on a vertical plane through the rider. The frame
    // remains anchored to the boots when the camera rises over the spillway.
    function shot(
      w: number,
      back: number,
      lateral: number,
      height: number,
      aimX: number,
      aimY: number,
      angle: number,
      roll: number,
      blur: number
    ) {
      if (w <= 0) return
      const r = tracking.xy(x + clamp(lateral, -3 - x * h, 3 - x * h) * h, height)
      r.addScaledVector(forward, -back)
      const a = centre.clone().addScaledVector(right, aimX)
      a.y += aimY
      eye.lerp(r, w)
      look.lerp(r.clone().addScaledVector(a.sub(r).normalize(), 4), w)
      fov = lerp(fov, angle, w)
      bank = lerp(bank, roll, w)
      diffusion = lerp(diffusion, blur, w)
    }
    const land = 1 - portrait
    if (ride.kind === 'junction') {
      const scene = ease(1, 19, s)
      shot(
        1,
        5.274 + portrait * 2.73,
        0.491 * land,
        1.521 - 0.215 * scene,
        0.266 * land - x * h * 0.295,
        1.449 + 0.055 * scene + portrait * 0.7,
        64 + portrait * 26,
        0.018 * land,
        0.45
      )
    } else if (ride.kind === 'local' && typeof ride.target === 'number') {
      const near = ease(11, 0, ride.left)
      // A narrow screen needs both the rider and the valve in frame. Ease
      // into the wider view before parking, not when the prompt opens.
      const narrow = 1 - ease(0.41, 0.72, cam.aspect)
      shot(
        near,
        3.68 + 0.76 * portrait + 0.674 * narrow,
        1.07,
        1.06 + 0.15 * narrow,
        0.91 + 0.142 * portrait - x * h * 0.41,
        1.04 - 0.116 * narrow,
        54 + portrait * 21 + 11.5 * narrow,
        0,
        0.64
      )
    } else if (ride.kind === 'link') {
      if (art.heritage || art.swift || art.slow) {
        const base = ride.school ? 3.126 : ride.stone ? 2.84 : 2.33
        shot(
          0.92,
          base + portrait * 0.65 + 0.32 * (1 - cruise),
          1.13 - 0.91 * portrait,
          0.58 + 0.38 * (1 - cruise),
          0.81 - 0.68 * portrait,
          (ride.school ? 1.55 : 1.016) + 0.15 * portrait,
          (ride.school ? 68.5 : 61.75) + 13 * portrait,
          (ride.school ? 0.057 : 0.096) * land * cruise,
          0.68
        )
      } else if (!art.legacy) {
        shot(
          0.78,
          2.24 + portrait * 0.85 + 0.98 * (1 - cruise),
          0.99 - 0.74 * portrait,
          0.526 + 0.61 * (1 - cruise),
          0.798 - 0.66 * portrait,
          0.902 + 0.17 * portrait,
          58.1 + 14 * portrait,
          0.105 * land * cruise,
          0.818
        )
      }
      if (ride.stone && ride.carving >= 0 && !settings.gentle && !track.inside(s)) {
        const mark = ride.carving
        const delta = (CARVINGS[mark] - s) * h
        const near = ease(21, 5, delta) * ease(-2, 3, delta)
        const side = mark === 1 ? -h : h
        const slow = ease(10, 0, speed)
        const pull = near * (0.371 + 0.629 * slow)
        shot(
          pull,
          3.142 + portrait * 0.73,
          -side * 0.415,
          0.89,
          side * (1.04 + 0.27 * slow) - side * portrait * 0.22,
          1.315,
          60 + portrait * 19,
          0,
          0.59
        )
      }
      if (track.type === 'hall') {
        shot(
          wide,
          4.64 - portrait * 0.43,
          1.528 * land + 0.13,
          0.74,
          0.86 * land - x * h * 0.22,
          1.8 - 0.29 * portrait,
          68.2 + 11 * portrait,
          0.024 * curve * land,
          0.417
        )
      } else if (track.type === 'arcade' || track.type === 'quarry' || track.type === 'lock') {
        const quarry = track.type === 'quarry',
          wheel = track.type === 'lock'
        const pan = wheel ? 0.164 * Math.sin((s - track.opens) * 0.112) : 0
        const portraitWheel = wheel ? portrait : 0
        shot(
          wide,
          (quarry ? 4.38 : 4.177) + portrait * 0.29,
          1.41 * land - 0.29 * portraitWheel,
          0.648 + 0.176 * (1 - cruise),
          0.746 * land - x * h * (0.218 - 0.12 * portraitWheel) + pan + 0.715 * portraitWheel,
          quarry ? 2.039 : 1.778,
          (quarry ? 68.5 : 66.07) + 12 * portrait + 9.18 * portraitWheel,
          0.052 * land * cruise,
          0.456
        )
      } else if (track.type === 'glacier' || track.type === 'grove') {
        const ice = track.type === 'glacier'
        shot(
          wide,
          ice ? 4.42 : 4.06,
          1.36 * land + 0.14,
          0.69 + 0.13 * (1 - cruise),
          0.772 * land - x * h * 0.21,
          ice ? 1.854 : 1.72,
          66.812 + 12.7 * portrait,
          0.058 * land * cruise,
          0.46
        )
      } else if (track.type === 'shipyard' || track.type === 'oculus' || track.type === 'organ') {
        const dock = track.type === 'shipyard'
        const dome = track.type === 'oculus'
        shot(
          wide,
          4.31 + 0.34 * portrait,
          1.258 * land - 0.12 * portrait,
          0.55 + 0.19 * (1 - cruise),
          0.739 * land - x * h * 0.173,
          dock ? 2.138 : dome ? 2.266 : 2.058,
          (dome ? 71.61 : 67.9) + 14.56 * portrait,
          0.052 * land * cruise,
          0.436
        )
      } else if (track.type === 'gallery') {
        shot(
          wide,
          2.596 + 0.78 * portrait,
          1.114 - 0.69 * portrait,
          0.566 + 0.31 * (1 - cruise),
          0.85 - 0.48 * portrait - x * h * 0.17,
          0.93 + 0.16 * portrait,
          61.5 + portrait * 14,
          0.083 * land * cruise,
          0.616
        )
      } else if (track.type === 'pump') {
        shot(
          wide,
          3.827 + 0.536 * portrait,
          1.36 * land - 0.32 * portrait,
          0.644,
          0.96 - 0.158 * portrait - x * h * (0.3 - 0.218 * portrait),
          1.49,
          66 + 21.55 * portrait,
          0.078 * land * cruise,
          0.456
        )
      } else if (track.type === 'vortex' && wide > 0) {
        const scalar =
          (settings.gentle ? 0.58 : 1) * ease(0, 1, Math.min(s - track.opens, track.closes - s) / 32)
        const reveal = settings.gentle ? 0 : ease(96, 124, s) * ease(178, 142, s)
        const back = 3.33 - 2.21 * scalar + reveal * 0.98
        const height = 1.91 + (1.97 - 0.31 * portrait) * scalar + reveal * (4.09 - 0.71 * portrait)
        const pivot = clamp(x - (1.08 + 0.34 * scalar) + 0.85 * reveal, -3.83, 2.21)
        const veye = tracking.xy(pivot, height).addScaledVector(forward, -back)
        const focus = tracking
          .xy(x + 0.62 + (1.08 - 0.62 * portrait) * scalar + reveal * 1.73, 0.273 + 0.14 * scalar)
          .addScaledVector(forward, 2.1 - 1.83 * scalar + 1.3 * reveal)
        eye.lerp(veye, wide)
        look.lerp(veye.clone().addScaledVector(focus.sub(veye).normalize(), 4), wide)
        fov = lerp(fov, 62 + portrait * 14, wide)
        bank = lerp(bank, 0.14 * h * land, wide)
        diffusion = lerp(diffusion, 0.32, wide)
      }
    }
    if (theta) {
      // At the spiral the camera is already high above the road. Keep the
      // vortex on the same side as the rider reverses, even near the rail.
      const hold = track.type === 'vortex' ? wide : 0
      const swivel = cos(theta)
      const pinned = (p: T.Vector3) => {
        if (hold <= 0) return spin(p)
        const local = p.clone().sub(centre).dot(forward)
        const point = p.clone().addScaledVector(forward, local * (swivel - 1))
        return spin(p).lerp(point, hold)
      }
      pinned(eye)
      pinned(look)
      bank *= lerp(1, swivel, hold)
      const radius = eye.clone().sub(centre).dot(right)
      const delta = (clamp(radius, -2.86 - x * h, 2.86 - x * h) - radius) * (1 - hold)
      eye.addScaledVector(right, delta)
      const dip = ease(0.017, 1.94, Math.abs(delta))
      eye.y += dip * 2.264
      look.lerp(
        centre.clone().add(v(0, 0.785, 0)),
        Math.max(dip, Math.abs(sin(theta)) * lerp(0.877, 0.196, hold))
      )
    }
    cam.position.copy(eye)
    cam.fov = fov
    cam.lookAt(look)
    if (!settings.gentle) cam.rotateZ(bank)
    this.optics.focus = cam.position.distanceTo(centre.clone().add(v(0, 0.76, 0)))
    this.optics.blur = diffusion
    // Modulate the travelling rig with the roof of the actual bore.
    // Skylights are at 2 + 24n. The nearest pairs of amber lamps are 6 m apart.
    // Broad lobes avoid flashes, especially on a fast pass in either direction.
    const litRun =
      settings.gentle || ride.ochre || ride.kind === 'junction' || track.art.heritage
        ? 0
        : (1 - wide) * (1 - lake)
    const underWell =
      litRun * Math.pow(0.5 + 0.5 * cos(((s - 2) * Math.PI) / 12), 6) * Math.exp(-0.127 * (x + 1.21) ** 2)
    const sideLamp = litRun * (0.5 + 0.5 * cos((s * Math.PI) / 3)) * (1 - 0.51 * cruise)
    rim.position.copy(centre).addScaledVector(right, -1.04).addScaledVector(forward, 1.13)
    rim.position.y += 1.88
    rim.color
      .set(ride.ochre ? 0xffc871 : ride.school ? 0x64e8ff : ride.stone ? 0xffcb87 : 0xb8e0ff)
      .lerp(this.water, lake)
    rim.intensity = 7.11 + 1.22 * cos(0.524 * s) + 3.39 * underWell
    fill.position.copy(centre).addScaledVector(right, -0.077).addScaledVector(forward, -1.573)
    fill.position.y += 2.04
    fill.color.set(0xffc18c)
    fill.intensity = 3.56 + 0.86 * sin(0.524 * s) + 0.684 * sideLamp
    lamp.position.copy(centre).addScaledVector(right, 0.73).addScaledVector(forward, 1.54)
    lamp.position.y += 1.63
    lamp.intensity = 3.79 + cos(0.273 * s)
    this.key.position.copy(centre).addScaledVector(right, 1.6).addScaledVector(forward, -0.33)
    this.key.position.y += 1.48
    this.key.intensity = 1.317 + 0.394 * sin(s * 0.47 + t * 0.51) + 0.478 * sideLamp
    this.heel.position.copy(mole.contact[0]).addScaledVector(forward, -0.29)
    this.heel.position.y += 0.14
    this.heel.intensity = cruise * 0.25
    this.wake.update(t)
  }
}
