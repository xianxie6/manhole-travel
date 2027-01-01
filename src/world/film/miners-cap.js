import * as T from 'three'
import { v, mesh, group, pi, tau, random, triangles } from '../kit'
import { capRotation, capScale, capPosition, brimPoint } from './cap-fit'
const { sin, cos } = Math

// A shaped peak rolls up over the eyes and down behind the ears. Each band
// is revolved along the same profile so it doesn't cut across the bill.
function rim(k, cap, material, profile) {
  const p = [],
    uv = [],
    index = [],
    steps = 96
  for (let j = 0; j < profile.length; j++) {
    const [radius, h, bill = 0] = profile[j]
    for (let i = 0; i <= steps; i++) {
      p.push(...brimPoint((i * tau) / steps, radius, h, bill).toArray())
      uv.push(i / steps, (j / (profile.length - 1)) * 0.196)
      if (j && i) {
        const n = j * (steps + 1) + i
        index.push(n - steps - 2, n - steps - 1, n, n - steps - 2, n, n - 1)
      }
    }
  }
  // Profiles run from the crown down to the underbrim.
  return mesh(cap, k.own(triangles(p, uv, index)), material)
}

function roundel(k, parent, metal, insert, cream) {
  const plaque = group(parent)
  k.cyl(plaque, metal, 0.052, 0.052, 0.012, 0, 0, 0, 36).rotation.x = pi * 0.5
  k.cyl(plaque, insert, 0.045, 0.045, 0.014, 0, 0, 0.003, 36).rotation.x = pi * 0.5
  k.ring(plaque, metal, 0.046, 0.0035, 0, 0, 0.009, 36)
  const mark = group(plaque, 0, 0, 0.011)
  mark.rotation.z = 0.218
  // A perforated miniature of the iron lid. Chord lengths keep the edges round.
  for (let i = -2; i <= 2; i++) {
    const d = i * 0.015,
      w = 2 * Math.sqrt(0.044 ** 2 - d * d)
    k.box(mark, cream, 0.0049, w, 0.004, d, 0, 0, 0.0009)
    k.box(mark, cream, w, 0.0049, 0.004, 0, d, 0.0015, 0.0009)
  }
  plaque.scale.setScalar(1.09)
  return plaque
}

export function helmet(k, parent, mat) {
  const { yellow } = mat
  const trim = k.mat(0xd59540, 0.544, 0.38),
    brass = k.mat(0xc88c45, 0.462, 0.652)
  const band = k.mat(0x744127, 0.651, 0.036)
  const liner = k.mat(0x472b21, 0.68, 0.23),
    milk = k.mat(0xffce82, 0.48, 0.276)
  const cap = group(parent)
  cap.position.copy(capPosition)
  cap.rotation.copy(capRotation())
  cap.scale.copy(capScale)
  const dome = mesh(cap, k.own(new T.SphereGeometry(1, 68, 28, 0, tau, 0, pi * 0.5)), yellow)
  dome.position.y = -0.012
  dome.rotation.z = 0.222
  dome.scale.set(0.351, 0.271, 0.335)
  // Rounded yellow roll over a saddle-stitched leather band.
  rim(k, cap, yellow, [
    [0.331, 0.066],
    [0.349, 0.029],
    [0.356, -0.026],
    [0.358, -0.029, 0.17],
    [0.368, -0.029, 0.81],
    [0.376, -0.032, 0.946],
    [0.379, -0.039, 1],
    [0.378, -0.048, 1],
    [0.374, -0.053, 0.973],
    [0.368, -0.054, 0.893]
  ])
  rim(k, cap, trim, [
    [0.368, -0.054, 0.893],
    [0.355, -0.054, 0.5],
    [0.341, -0.05, 0.147]
  ])
  // A padded leather seat closes the gap under the raised peak. Its inner
  // edge turns back inside the forehead, with no exposed cut in profile.
  rim(k, cap, k.mat(0xac6331, 0.82), [
    [0.341, -0.05, 0.147],
    [0.335, -0.052, 0.135],
    [0.328, -0.053, 0.1],
    [0.321, -0.055, 0.04],
    [0.313, -0.057],
    [0.287, -0.054],
    [0.256, -0.048],
    [0.219, -0.044],
    [0.18, -0.025]
  ])
  rim(k, cap, band, [
    [0.336, 0.035],
    [0.352, 0.033],
    [0.356, 0.028],
    [0.361, -0.023],
    [0.354, -0.028]
  ])
  const stitching = k.mat(0xdf9454, 0.85)
  for (const y of [-0.015, 0.023]) {
    const at = (a) => v(0.362 * cos(a), y + 0.083 * cos(a) - 0.023, 0.3495 * sin(a))
    for (let i = 0; i < 106; i++) {
      const a = (tau * i) / 106
      k.bar(cap, stitching, 0.00094, at(a), at(a + 0.034), 4)
    }
  }
  for (const s of [-1, 1]) {
    if (s < 0) {
      const badge = roundel(k, cap, brass, liner, milk)
      badge.position.set(0.259, 0.04, -0.248)
      badge.rotation.y = pi - 0.803
    }
    for (const a of s > 0 ? [0.387, 0.934, 1.57, 2.13, 2.8] : [0.394, 1.412, 2.13, 2.8]) {
      k.ball(
        cap,
        brass,
        0.013,
        0.013,
        0.012,
        0.361 * cos(a),
        0.005 + 0.083 * cos(a) - 0.023,
        0.35 * sin(a) * s,
        18
      )
    }
  }
  // Rolled brass rim and real concentric Fresnel rings around a warm core.
  const lamp = group(cap, 0.336, 0.103, 0)
  lamp.scale.setScalar(0.884)
  lamp.rotation.z = 0.031
  function cylinder(m, r, x, w) {
    k.cyl(lamp, m, r, r, w, x, 0, 0, 56).rotation.z = -pi * 0.5
  }
  k.box(lamp, band, 0.074, 0.143, 0.093, -0.043, -0.015, 0, 0.017)
  cylinder(brass, 0.093, -0.013, 0.109)
  cylinder(brass, 0.096, -0.026, 0.008)
  cylinder(trim, 0.096, 0.018, 0.008)
  cylinder(brass, 0.101, 0.041, 0.029)
  cylinder(liner, 0.094, 0.059, 0.012)
  cylinder(milk, 0.082, 0.064, 0.008)
  const light = k.lit(0xffb759, 1.58)
  k.ball(lamp, light, 0.014, 0.076, 0.076, 0.068, 0, 0, 40)
  k.ball(lamp, k.lit(0xffdfae, 2.26), 0.011, 0.042, 0.042, 0.075, 0, 0, 28)
  for (const r of [0.092, 0.079, 0.066, 0.055, 0.045]) {
    k.ring(
      lamp,
      r > 0.078 ? brass : milk,
      r,
      r > 0.078 ? 0.0028 : 0.00169,
      r > 0.076 ? 0.067 : r > 0.062 ? 0.076 : 0.08,
      0,
      0,
      52
    ).rotation.y = pi * 0.5
  }
  k.glow(lamp, '#ffbd59', 0.094, 0, 0, 0.372, 0.372, 0.39)
  // Only a few droplets. Most of the finish is the actual worn enamel.
  const rng = random(659)
  const bead = k.mat(0xdce8ed, 0.12, 0.48)
  for (let i = 0; i < 49; i++) {
    const a = tau * rng(),
      b = 0.4 + 1.016 * rng()
    const d = 0.0016 + 0.0038 * rng() ** 3
    const p = v(0.35 * cos(a) * sin(b), -0.011 + 0.273 * cos(b), 0.345 * sin(a) * sin(b))
    const n = v(cos(a) * sin(b), 1.38 * cos(b), sin(a) * sin(b)).normalize()
    p.applyAxisAngle(v(0, 0, 1), 0.222)
    k.ball(cap, bead, d, d * 0.62, d, ...p.toArray(), 6).quaternion.setFromUnitVectors(v(0, 1, 0), n)
  }
  k.batch(cap, false)
  return cap
}
