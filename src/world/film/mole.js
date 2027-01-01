import { suede } from './grips'
import { v, group, pi, tau } from '../kit'
import { sculpt, c, brush, capsule, egg, join, ease } from './sculpt'
import { courierFace } from './courier-face'
import { velvetSkin } from './velvet'
import { coverPose } from './iron'
import { helmet } from './miners-cap'
const { sin, cos, abs } = Math

// Keep the well-side close-up in the same materials as the moving courier.
// The grip is carried by the iron, the other wrist by the handoff animation.
function wellFur(k, fore, lighting, support) {
  velvetSkin(fore, lighting, true)
  const sleeve = brush(
    k,
    fore,
    support ? 13400 : 8600,
    support ? 63 : 636,
    (x, y, z, d) => {
      const room = ease(support ? 0.159 : 0.137, support ? 0.039 : 0.063, y)
      if (room < 0.005) return
      d.set(0.082 + z * 0.88, -1, -0.14 - 1.2 * x)
      return [0.041 * (0.44 + 0.56 * room), 0.001012, 0.8, 0.526 * room, 0.23, true]
    },
    lighting
  )
  sleeve.material.defines = { SABLE: 1 }
}
function gloves(k, parent, lighting) {
  const leather = suede(k.mat(0xb7792c, 0.86))
  const aged = k.mat(0x995720, 0.68, 0.024)
  const thread = k.mat(0xd69b52, 0.569, 0.019)
  const grip = group(parent)
  grip.name = 'Supporting glove'
  const palm = group(grip)
  const cuff = group(parent)
  const fore = sculpt(
    k,
    cuff,
    [-0.149, -0.328, -0.149],
    [0.149, 0.288, 0.149],
    0.009,
    (x, y, z) => capsule(x, y, z, [0, -0.18, 0], [0, 0.18, 0], 0.134, 0.091),
    (x, y, z) =>
      c(0x613c2d).multiplyScalar((0.38 + 0.59 * ease(-0.131, 0.004, y)) * (1 - 0.43 * ease(0.044, 0.137, y)))
  )
  wellFur(k, fore, lighting, true)
  k.cyl(palm, leather, 0.117, 0.126, 0.086, 0, -0.081, 0, 52).scale.z *= 0.83
  for (const j of [-1, 1]) {
    const a = k.ring(palm, aged, 0.123, 0.007, 0, -0.079 + j * 0.035, 0, 38)
    a.rotation.x = pi * 0.5
    a.scale.y *= 0.84
  }
  for (let j = 0; j < 33; j++) {
    const q = (tau * j) / 33
    const at = (r) => v(0.124 * cos(r), -0.063, 0.101 * sin(r))
    k.bar(palm, thread, 0.0016, at(q), at(q + 0.109), 5)
  }
  // The palm, padded digits and thumb form one continuous glove, with
  // the fingertips braced under the cover. +Y points into the casting.
  const felt = (holder, spans, draw, key) => {
    const hide = sculpt(
      k,
      holder,
      ...spans,
      0.0051,
      draw,
      (x, y, z, n) =>
        c(0xffffff).multiplyScalar(
          0.52 + 0.48 * ease(0, 0.029, draw(x + n.x * 0.03, y + n.y * 0.03, z + n.z * 0.03))
        ),
      { color: 0xd68f32, roughness: 0.87 },
      key
    )
    suede(hide.material)
  }
  const knuckles = [
    [[-0.055, 0.04, 0.003], [-0.064, 0.124, -0.002], [-0.06, 0.166, -0.018], 0.036],
    [[0.0, 0.048, 0.008], [0, 0.133, 0.002], [0.0, 0.179, -0.015], 0.037],
    [[0.053, 0.043, 0.002], [0.064, 0.119, -0.001], [0.062, 0.157, -0.02], 0.035]
  ]
  felt(
    palm,
    [
      [-0.145, -0.131, -0.122],
      [0.195, 0.253, 0.129]
    ],
    (x, y, z) => {
      let d = egg(x, y - 0.011, z, 0.103, 0.117, 0.074)
      d = join(d, egg(x, y + 0.034, z, 0.109, 0.056, 0.088), 0.025)
      for (const [a, b, c, r] of knuckles) {
        const finger = join(
          capsule(x, y, z, a, b, r + 0.008, r + 0.002),
          capsule(x, y, z, b, c, r + 0.002, r),
          0.007
        )
        d = join(d, finger, 0.012)
      }
      d = join(d, capsule(x, y, z, [0.046, -0.014, 0.03], [0.115, 0.067, 0.016], 0.054, 0.039), 0.018)
      return d
    },
    'cover-hand'
  )
  k.batch(palm, false)
  const paw = group(parent, 0.468, 0.1, 0.553)
  const holder = group(parent, 0.368, 0.059, 0.401)
  holder.name = 'Reaching sleeve'
  holder.scale.z = 0.219
  // Grasping the envelope stretches the parent along Z in well coordinates.
  // Keep the rest surface and brushed nap in the sleeve's metre scale.
  const elbow = group(holder)
  elbow.rotation.x = pi * 0.5
  elbow.scale.y = 1 / 0.219
  const wrist = sculpt(
    k,
    elbow,
    [-0.128, -0.232, -0.128],
    [0.128, 0.232, 0.128],
    0.011,
    (x, y, z) => capsule(x, y, z, [0, -0.106, 0], [0, 0.126, 0], 0.107, 0.079),
    (x, y, z) => c(0x60392b).multiplyScalar(0.38 + 0.57 * ease(-0.113, 0.065, y)),
    {},
    'reaching-sleeve'
  )
  wellFur(k, wrist, lighting, false)
  holder.rotation.y = 0.54
  holder.rotation.x = -0.32
  paw.rotation.y = -0.57
  // Left hand curls over the ring, palm down and thumb toward the nose.
  const rest = [-1, 0, 1].map((i) => [
    [i * 0.071 - 0.011, 0.011, -0.038],
    [i * 0.079 - 0.012, 0.011, 0.062 - 0.019 * abs(i)],
    [i * 0.085 - 0.012, -0.039, 0.111 - 0.017 * abs(i)]
  ])
  felt(
    paw,
    [
      [-0.211, -0.162, -0.235],
      [0.181, 0.124, 0.211]
    ],
    (x, y, z) => {
      let d = egg(x + 0.009, y - 0.008, z + 0.051, 0.144, 0.085, 0.139)
      for (const [base, bend, tip] of rest) {
        const digit = join(
          capsule(x, y, z, base, bend, 0.057, 0.047),
          capsule(x, y, z, bend, tip, 0.047, 0.042),
          0.012
        )
        d = join(d, digit, 0.012)
      }
      return join(d, capsule(x, y, z, [-0.082, -0.005, -0.052], [-0.122, -0.044, -0.004], 0.054, 0.043), 0.014)
    },
    'ledge-hand'
  )
  const shoulder = v(-0.153, -0.023, 0.336)
  const along = v(0, 1, 0),
    forearm = v()
  function brace(t, up, bounce) {
    coverPose(grip, t, up, bounce)
    // Press the outer finger against the central rib. The glove travels
    // with the iron while the elbow remains below the edge of the opening.
    const slack = 1 - up
    grip.position.add(
      v(0.06 - 0.225 * slack * ease(0.058, 0.39, slack), -0.262, 0.523 + 0.102 * slack).applyQuaternion(
        grip.quaternion
      )
    )
    grip.position.y -= parent.position.y + 0.271 * slack * slack
    const wrist = v(0, -0.081, 0).applyQuaternion(grip.quaternion).add(grip.position)
    cuff.position.lerpVectors(shoulder, wrist, 0.5)
    forearm.subVectors(wrist, shoulder)
    cuff.scale.y = forearm.length() / 0.36
    cuff.quaternion.setFromUnitVectors(along, forearm.normalize())
  }
  return { brace, paw, holder }
}
// Keep wrists on separate worker entries so both poses can draw at once.
export function makeSleeve(k, joint, side, lighting) {
  const radius = 0.087
  const skin = sculpt(
    k,
    joint,
    [-0.119, -0.227, -0.119],
    [0.119, 0.116, 0.119],
    0.012,
    (x, y, z) => capsule(x, y, z, [0, -0.009, 0], [0, -0.121, 0], radius + 0.012, 0.079),
    () => c(0x583529),
    {},
    'wrist:' + side
  )
  velvetSkin(skin, lighting, true)
  const hairs = brush(
    k,
    skin,
    5200,
    387 + (side === 'L' ? 144 : 0),
    (_x, y, z, d) => {
      if (y < -0.151 || y > 0.062) return
      d.set(0.041, -1, z * 1.31)
      return [0.035, 0.000998, 0.845, 0.44, 0.25, true]
    },
    lighting
  )
  hairs.material.defines = { SABLE: 1 }
}

export function makeHead(k, parent, mats, lighting, macro = false) {
  const head = group(parent)
  const face = courierFace(k, head, lighting, macro)
  const cap = helmet(k, head, mats)
  return { head, cap, ...face }
}
export function makeMole(k, root, mats, lighting) {
  const p = group(root)
  const { head, emote, attend } = makeHead(k, p, mats, lighting, true)
  head.position.set(0.132, 0.339, 0.197)
  const { brace, paw, holder } = gloves(k, p, lighting)
  p.traverse((o) => {
    if (o.isMesh && !o.userData.fibre && !o.userData.pile && !o.material.transparent) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  const lift = (t, up, bounce, companion = true, letter = 0) => {
    // The kitten leans over on this beat. Keep the head clear of the lid
    // while the nose edges forward, then follow the letter with both eyes.
    const curious = companion ? (0.5 + 0.5 * cos(t * 1.54 - 0.49)) ** 3 * up : 0
    p.position.y = -0.8 * (1 - up) + bounce * 0.032
    head.rotation.y = -0.272 - 0.071 * sin(t * 1.7) - 0.183 * (1 - up) + 0.119 * curious
    head.position.x = 0.143 + 0.036 * curious - 0.029 * Math.min(1, letter * 4.5)
    head.rotation.x = 0.053 * sin(t * 1.52) - 0.147 * curious + 0.035 * letter
    head.rotation.z = 0.037 + 0.023 * sin(t * 2.47) + 0.07 * (1 - up) + 0.038 * curious
    head.position.y = 0.335 + 0.007 * sin(t * 2.4) + 0.009 * curious
    emote(t, 0.093 * curious, companion ? 0.131 - 0.05 * letter : 0, 0.032 - 0.173 * letter, 0.25 * curious)
    brace(t, up, bounce)
    paw.scale.set(0.914, 0.91, 0.952)
    paw.position.set(0.481, 0.092 - 0.06 * (1 - up) - bounce * 0.028, 0.553)
    paw.rotation.set(0, -0.57, 0)
    holder.position.set(0.368, 0.059, 0.401)
    holder.rotation.set(-0.32, 0.54, 0)
    holder.scale.z = 0.219
  }
  return Object.assign(lift, { paw, head, holder, attend })
}
