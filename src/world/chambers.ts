import * as T from 'three'
import { Kit, group, mesh, pi, tau, random, v } from './kit'
import { Mirror } from './wet'
import { Line } from './line'
import { services } from './interiors/gallery'
import { foundry } from './film/works'
import type { Stage } from './stage'

export type ClockUniform = { value: number }
export interface Workshop {
  stage: Stage
  k: Kit
  scene: T.Scene
  track: Line
  mirror: Mirror
  fog: T.FogExp2
}

/** Circular tunnel mouth cut through an end wall. Geometry is open through the centre. */
export function portals({ scene, track, k, stage }: Workshop) {
  const assembly = group(scene)
  const iron = k.mat(0x6c8899, 0.46, 0.63)
  const concrete = k.own(
    new T.MeshStandardMaterial({
      map: stage.sources.steel,
      color: 0x708897,
      metalness: 0.25,
      roughness: 0.64,
      side: T.DoubleSide
    })
  )
  const wide = track.type === 'hall'
  const width = wide
    ? 48
    : track.basin
      ? 26
      : track.type === 'pump'
        ? 13.6
        : track.type === 'gallery'
          ? 7.21
          : 10
  const top = wide
    ? 19.85
    : track.basin
      ? 34
      : track.type === 'pump'
        ? 18.73
        : track.type === 'gallery'
          ? 8.62
          : 11.5
  for (const s of [track.opens, track.closes]) {
    const p = group(assembly)
    track.put(p, s, 0, 0)
    const wall = new T.Shape()
    wall.moveTo(-width, -5)
    wall.lineTo(-width, top)
    wall.lineTo(width, top)
    wall.lineTo(width, -5)
    wall.closePath()
    const port = new T.Path()
    port.absarc(0, 3.19, 4.575, 0, tau, true)
    wall.holes.push(port)
    const geo = k.own(new T.ShapeGeometry(wall, 40))
    const uv = geo.getAttribute('uv')
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 0.213, uv.getY(j) * 0.215)
    mesh(p, geo, concrete)
    k.ring(p, iron, 4.664, 0.24, 0, 3.19, 0, 76)
    for (const side of [-1, 1]) k.ring(p, k.lit(0x80deff, 2.06), 4.54, 0.045, 0, 3.19, side * 0.211, 76)
    for (let j = 0; j < 32; j++) {
      const a = (j * tau) / 32
      k.cyl(p, iron, 0.098, 0.098, 0.35, Math.cos(a) * 5.06, 3.19 + Math.sin(a) * 5.06, 0, 6).rotation.x =
        pi / 2
    }
  }
  k.batch(assembly)
}

/** A bright service corridor. The scout uses two-link inverse kinematics per leg. */
export function inspectionGallery(set: Workshop) {
  const { track, stage, scene, k } = set
  services(set)
  const iron = foundry(k, 0x788896, stage.weathering)
  const ivory = k.mat(0xe1eaf2, 0.276, 0.56),
    blue = k.mat(0x125ebb, 0.39, 0.39)
  const dog = group(scene)
  const frame = group(dog),
    dark = k.mat(0x0d1926, 0.26, 0.46),
    orange = k.mat(0xd39129, 0.55, 0.24)
  const eye = k.lit(0x3beaff, 3.2)
  k.box(frame, ivory, 0.54, 0.322, 1.066, 0, 0.723, 0, 0.082)
  k.box(frame, dark, 0.468, 0.293, 1.23, 0, 0.691, 0, 0.07)
  k.box(frame, orange, 0.364, 0.086, 0.582, 0, 0.888, 0.036, 0.027)
  k.box(frame, iron, 0.34, 0.24, 0.39, 0, 0.957, -0.19, 0.072)
  k.cyl(frame, ivory, 0.134, 0.153, 0.064, 0, 1.074, -0.19, 12)
  k.cyl(frame, eye, 0.116, 0.128, 0.06, 0, 1.124, -0.19, 12)
  k.glow(frame, '#24e5ff', 0, 1.15, -0.19, 0.636, 0.362, 0.52)
  for (const d of [-1, 1]) {
    for (const x of [-1, 1]) {
      k.ball(frame, eye, 0.051, 0.052, 0.043, x * 0.135, 0.736, d * 0.61, 12)
      if (d === 1) k.glow(frame, '#2ae5ff', x * 0.135, 0.74, d * 0.64, 0.36, 0.29, 0.67)
      k.box(frame, dark, 0.122, 0.23, 0.24, x * 0.249, 0.666, d * 0.396, 0.043)
    }
  }
  for (const side of [-1, 1]) {
    // Insulated LiDAR housing and articulated drive hubs, with a contact light.
    k.box(frame, iron, 0.052, 0.151, 0.382, side * 0.272, 0.769, 0.017, 0.018)
    for (let i = 0; i < 6; i++) k.box(frame, dark, 0.022, 0.083, 0.019, side * 0.301, 0.778, i * 0.047 - 0.118)
    for (const h of [-1, 1])
      k.cyl(frame, orange, 0.067, 0.067, 0.082, side * 0.292, 0.682, 0.438 * h, 8).rotation.z = pi / 2
    k.box(frame, eye, 0.019, 0.024, 0.252, 0.301 * side, 0.647, 0)
  }
  k.box(frame, iron, 0.256, 0.059, 0.279, 0, 0.532, -0.043, 0.022)
  k.cyl(frame, dark, 0.132, 0.138, 0.049, 0, 1.173, -0.19, 16)
  k.box(frame, dark, 0.318, 0.048, 0.067, 0, 0.641, 0.616, 0.012)
  k.box(frame, eye, 0.241, 0.009, 0.013, 0, 0.646, 0.652)
  k.batch(frame, false)
  const joints: { link: T.Group; knee: T.Group; sole: T.Group; end: number; side: number }[] = []
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const link = group(dog, 0.31 * side, 0.71, end * 0.417)
      const knee = group(link, 0, -0.424, 0)
      const sole = group(knee, 0, -0.436, 0)
      k.cyl(link, iron, 0.137, 0.137, 0.172, 0, 0, 0, 10).rotation.z = pi / 2
      k.box(link, ivory, 0.096, 0.411, 0.145, 0, -0.215, 0, 0.036)
      k.cyl(knee, dark, 0.097, 0.097, 0.117, 0, 0, 0, 10).rotation.z = pi / 2
      k.cyl(knee, blue, 0.056, 0.056, 0.141, 0, 0, 0, 10).rotation.z = pi / 2
      k.box(knee, iron, 0.076, 0.46, 0.092, 0, -0.213, 0, 0.03)
      k.box(sole, dark, 0.137, 0.103, 0.178, 0, 0, -0.038, 0.036)
      k.cyl(knee, orange, 0.032, 0.032, 0.151, 0, 0, 0, 6).rotation.z = pi * 0.5
      k.cyl(link, blue, 0.065, 0.065, 0.195, 0, 0, 0, 12).rotation.z = pi * 0.5
      k.cyl(link, dark, 0.024, 0.024, 0.312, 0.064 * side, -0.197, -0.047 * end, 9)
      k.box(knee, ivory, 0.038, 0.247, 0.074, 0.049 * side, -0.18, 0.004, 0.013)
      k.box(sole, orange, 0.139, 0.028, 0.149, 0, -0.025, -0.041, 0.012)
      joints.push({ link, knee, sole, end, side })
    }
  k.shadow(dog, 1.32, 1.91)
  const sky = new T.PointLight(0x8aeaff, 35, 11)
  scene.add(sky)
  return (pos: number, t: number, heading: number, speed: number) => {
    const visible = track.daylight(pos)
    dog.visible = visible > 0.03
    sky.intensity = visible * 37
    if (!dog.visible) return
    const x = 1.53 + 0.374 * Math.sin(pos * 0.057)
    const s = pos + heading * (1.21 + 1.73 * (0.5 + 0.5 * Math.cos(pos * 0.087)))
    track.put(dog, s, x * heading, 0, heading)
    dog.scale.setScalar(Math.min(1, visible * 3))
    sky.position.copy(dog.position)
    sky.position.y = 4.5
    const running = Math.min(1, speed * 0.21),
      a = pos * 0.772 * heading
    const lift = 0.695 + Math.sin(a * 2) * 0.056 * running + 0.012 * Math.sin(t * 2.46)
    frame.position.y = lift - 0.695
    frame.rotation.x = Math.sin(a) * 0.055 * running
    for (const joint of joints) {
      const { side, end, link, knee, sole } = joint
      const phase = a + (side * end < 0 ? pi : 0)
      const reach = lift - 0.054 - Math.max(0, Math.sin(phase)) * 0.178 * running
      const delta = 0.298 * Math.cos(phase) * running
      const leg = Math.hypot(reach, delta),
        hip = Math.atan2(-delta, reach)
      const kneeAngle = Math.acos(Math.min(1, leg / 0.86))
      link.position.y = lift
      link.rotation.x = hip - kneeAngle * end
      knee.rotation.x = 2 * kneeAngle * end
      sole.rotation.x = -link.rotation.x - knee.rotation.x
    }
  }
}
