import { group } from '../kit'
import { sculpt, c, ease, egg, join, brush, capsule, sat } from './sculpt'
import { catOrbit } from './cat-lids'
import { kittenFace, milkSmile } from './cat-face'
import { softEars } from './coat-motion'
import { coverKitten } from './cat-coat'
const { sin, cos, abs, exp, pow, max, min } = Math
const ginger = c(0xe6843d),
  dark = c(0x903f16),
  pale = c(0xffe9c9),
  peach = c(0xd77555)
const blush = c(0xff9878)
const stripe = (f, w = 3) => pow(0.5 + 0.5 * cos(f), w)
function ear(x, y, z) {
  const p = sat((y - 0.105) / 0.217)
  const offset = x + 0.018 - p * 0.077
  const a = z - 0.133 - p * 0.062
  const d = egg(offset, y - 0.181, a, 0.083 - 0.052 * p, 0.143, 0.111 - 0.088 * p)
  const inner = egg(offset + 0.068, y - 0.206, a - 0.005, 0.068 - 0.043 * p, 0.098, 0.073 - 0.052 * p)
  return -join(-d, inner, 0.008)
}
export function catField(x, y, z) {
  const t = abs(z)
  let d = egg(x - 0.014, y - 0.009, z, 0.213, 0.209, 0.226)
  d = join(d, egg(x - 0.023, y + 0.038, z, 0.18, 0.141, 0.244), 0.055)
  d = join(d, egg(x + 0.089, y + 0.036, t - 0.117, 0.123, 0.125, 0.119), 0.05)
  d = join(d, egg(x + 0.121, y + 0.054, z, 0.106, 0.137, 0.168), 0.047)
  d = join(d, egg(x + 0.179, y + 0.073, t - 0.047, 0.078, 0.058, 0.075), 0.022)
  d = join(d, egg(x + 0.141, y + 0.12, z, 0.085, 0.058, 0.103), 0.022)
  // Use the continuous skin under an opening and closing lid. The soft
  // indentation shapes the inner corner without a protruding eyeball.
  if (x < -0.085) {
    const { z: side, h, w, r } = catOrbit
    const radius = ((t - side) / w) ** 2 + ((y - h) / r) ** 2
    d += 0.0077 * max(0, 1 - radius * 0.474) ** 2
  }
  return join(d, ear(x, y, t), 0.024)
}
function markings(x, y, z) {
  const t = abs(z)
  // A soft tabby M and two feathered cheek bars with a white blaze
  // between them. The muzzle and brows retain their own direction of fur.
  const face = ease(-0.057, -0.195, x)
  const line = t - 0.043 * sin(5.6 * y - 0.11) + 0.003 * sin(29 * y + z * 15)
  const brow =
    (exp(-((line / 0.019) ** 2)) +
      0.88 * exp(-(((line - 0.075) / 0.018) ** 2)) +
      0.58 * exp(-(((line - 0.13) / 0.016) ** 2))) *
    ease(0.053, 0.141, y)
  const bars =
    stripe(76 * y - 19 * x + 0.8 * sin(x * 24 + y * 15), 4) *
    ease(-0.179, -0.013, x) *
    ease(0.072, 0.003, y) *
    ease(-0.149, -0.081, y)
  const side = stripe(21 * x + 44 * t + 36 * y + 0.764 * sin(x * 21), 3) * ease(0.069, 0.168, x) * 0.41
  const warm = ginger
    .clone()
    .lerp(dark, sat(0.109 + 0.913 * brow + 0.741 * bars + side + 0.045 * sin(38 * y + 24 * z)))
  const bib = ease(-0.027, -0.125, y + 0.145 * t)
  const mask = face * ease(0.144, 0.057, t + 0.019 * sin(23 * y)) * ease(0.054, -0.072, y)
  const blaze = face * ease(0.031, 0.004, t) * ease(0.114, -0.002, y)
  warm.lerp(pale, max(bib, 0.676 * mask + 0.324 * mask * mask, 0.48 * blaze))
  if (y > 0.12) {
    const inside = abs(t - 0.133 - (y - 0.105) * 0.293)
    warm.lerp(
      peach,
      ease(0.151, 0.202, y) * ease(0.074, 0.025, inside) * ease(0.038, -0.011, x - (y - 0.103) * 0.33)
    )
    const rim =
      ease(0.16, 0.221, y) *
      ease(0.042, 0.075, inside) *
      ease(0.109, 0.069, inside) *
      ease(0.042, -0.009, x - (y - 0.106) * 0.33)
    warm.lerp(pale, 0.68 * rim)
  }
  const cheek = exp(-(((t - 0.146) / 0.042) ** 2 + ((y + 0.061) / 0.032) ** 2)) * ease(-0.088, -0.18, x)
  warm.lerp(blush, 0.54 * cheek)
  const socket = (1 - ease(0.039, 0.075, Math.hypot(t - catOrbit.z, y - catOrbit.h))) * face
  const browLight = exp(-(((t - 0.101) / 0.047) ** 2 + ((y - 0.059) / 0.021) ** 2)) * face
  warm.lerp(pale, 0.181 * browLight)
  const lip = (1 - ease(0.001, 0.01, abs(y - milkSmile(Math.min(1, t / 0.049))))) * ease(0.062, 0.041, t) * face
  const shade = ease(-0.184, -0.068, y)
  return warm.multiplyScalar(
    (0.666 + 0.273 * shade + 0.04 * sin(32 * y + 14 * z)) * (1 - 0.162 * socket) * (1 - 0.393 * lip)
  )
}
function bodyShape(x, y, z) {
  const t = abs(z)
  let d = egg(x - 0.598, y - 0.361, z, 0.441, 0.224, 0.205)
  d = join(d, egg(x - 0.374, y - 0.347, z, 0.193, 0.202, 0.188), 0.067)
  d = join(d, egg(x - 0.938, y - 0.363, z, 0.218, 0.231, 0.211), 0.067)
  d = join(d, capsule(x, y, z, [0.074, 0.353, 0], [0.368, 0.378, 0], 0.131, 0.184), 0.084)
  const slip = z < 0 ? 0.233 : 0
  d = join(
    d,
    capsule(
      x,
      y,
      z,
      [0.381 + slip, 0.359, 0.101 * Math.sign(z)],
      [0.392 + slip, 0.207, 0.115 * Math.sign(z)],
      0.095,
      0.067
    ),
    0.041
  )
  d = join(d, capsule(x, y, t, [0.392 + slip, 0.212, 0.116], [0.313 + slip, 0.074, 0.134], 0.064, 0.052), 0.029)
  d = join(d, egg(x - 0.262 - slip, y - 0.042, t - 0.135, 0.092, 0.046, 0.067), 0.018)
  for (let i = -1; i <= 1; i++)
    d = join(
      d,
      egg(x - 0.199 - slip + 0.011 * (1 - abs(i)), y - 0.034, t - 0.135 + i * 0.037, 0.05, 0.034, 0.024),
      0.004
    )
  d = join(d, capsule(x, y, t, [0.902, 0.357, 0.11], [1.001, 0.186, 0.121], 0.121, 0.065), 0.038)
  d = join(d, capsule(x, y, t, [0.99, 0.203, 0.121], [0.913, 0.061, 0.133], 0.062, 0.047), 0.018)
  return join(d, egg(x - 0.866, y - 0.043, t - 0.13, 0.093, 0.044, 0.068), 0.017)
}
function coat(x, y, z) {
  const stripeBody =
    stripe(x * 48 + 1.43 * sin(y * 14 + x * 7 + abs(z) * 2) + z * 13, 2.1) * ease(0.187, 0.458, y)
  const leg = stripe(y * 101 + 13 * x + sin(45 * z), 2.8) * ease(0.371, 0.132, y)
  const white = max(
    ease(0.138, 0.052, y),
    ease(0.339, 0.184, y - 0.054 * cos(x * 8)) * ease(0.54, 0.27, x) * ease(0.099, 0.029, abs(z))
  )
  const bib = ease(0.389, 0.281, y + x * 0.093) * ease(0.46, 0.193, x)
  return ginger
    .clone()
    .lerp(dark, sat(0.114 + stripeBody * 0.749 + leg * 0.53 + 0.094 * sin(y * 43 + x * 13)))
    .lerp(pale, max(white, bib))
    .multiplyScalar(0.822)
}
export function makeKitten(k, root, mats, lighting) {
  const parent = group(root, 1.033, 0, 0.202)
  parent.rotation.y = 0.064
  const head = group(parent, 0, 0.362, 0)
  const body = sculpt(k, parent, [-0.106, -0.054, -0.264], [1.206, 0.659, 0.264], 0.0098, bodyShape, coat)
  const flanks = brush(
    k,
    body,
    87000,
    572,
    (x, y, z, d, n) => {
      if (y < 0.015) return
      const legs = ease(0.293, 0.135, y)
      const chest = ease(0.46, 0.12, x) * (1 - legs)
      const toe = ease(0.115, 0.035, y)
      d.set(
        0.944 - 1.34 * legs - 0.71 * chest,
        -0.589 - 0.672 * legs - 0.39 * chest + 0.123 * sin(29 * x - 16 * z),
        z * (1.12 + chest)
      )
      return [
        (0.053 + 0.008 * chest - 0.04 * legs - 0.005 * toe) *
          (0.988 + 0.137 * sin(49 * x + 38 * y) * cos(36 * z)),
        0.00102,
        0.67 + 0.31 * ease(0.011, 0.24, y),
        0.441 + 0.112 * chest - 0.216 * legs,
        0.262,
        true
      ]
    },
    lighting
  )
  const face = sculpt(k, head, [-0.286, -0.234, -0.287], [0.263, 0.369, 0.287], 0.0057, catField, markings)
  const cheeks = brush(
    k,
    face,
    82400,
    127,
    (x, y, z, d, n) => {
      const a = abs(z),
        front = ease(-0.075, -0.213, x)
      const eye = ease(0.052, 0.074, Math.hypot(y - catOrbit.h, a - catOrbit.z)) + (1 - front) * 0.068
      if (x < -0.108 && eye < 0.092) return
      const ear = ease(0.128, 0.217, y)
      const snout = front * ease(0.145, 0.066, a) * ease(-0.019, -0.079, y)
      const ruff = ease(0.09, 0.218, a) * ease(0.085, -0.031, y) * ease(0.174, 0.01, x)
      const jaw = ease(-0.086, -0.159, y) * ease(0.125, -0.021, x)
      const soft = sin(45 * y + 0.45 * cos(x * 56 + z * 17))
      const guard =
        x < -0.18
          ? min(eye, max(1 - snout, ease(0.009, 0.032, Math.abs(y - milkSmile(min(1, a / 0.049))))))
          : min(1, eye)
      const part = ease(0.014, 0.083, a)
      d.set(
        0.86 - 0.61 * ear - 0.31 * front,
        -0.277 +
          0.142 * soft +
          1.23 * ear +
          0.413 * front -
          0.328 * ruff -
          0.31 * jaw +
          0.544 * (1 - part) * front * (1 - 1.98 * snout),
        z * (1.62 + 1.7 * front + 2.32 * ruff) + 0.074 * sin(37 * y + x * 29)
      )
      const length =
        (0.039 - 0.022 * front - 0.009 * snout - 0.023 * ear + 0.011 * ruff - 0.003 * jaw) *
        (0.95 + 0.076 * soft)
      return [
        length * (0.073 + 0.927 * guard),
        0.000731,
        0.924 + 0.073 * n.y,
        (0.459 + 0.092 * ruff - 0.014 * jaw - 0.17 * ear - 0.196 * front) * guard,
        0.195 + 0.087 * ruff,
        true
      ]
    },
    lighting
  )
  const features = kittenFace(k, head, catField)
  const tail = group(parent, 1.02, 0.37, 0)
  const tpath = [
    [0, 0, 0],
    [0.174, 0.13, 0.083],
    [0.254, 0.398, 0.104],
    [0.21, 0.584, 0.099],
    [0.08, 0.632, 0.116]
  ]
  const tip = sculpt(
    k,
    tail,
    [-0.084, -0.077, -0.083],
    [0.349, 0.731, 0.215],
    0.012,
    (x, y, z) => {
      let d = 1
      for (let i = 0; i < 4; i++)
        d = join(d, capsule(x, y, z, tpath[i], tpath[i + 1], 0.052 + 0.003 * i), 0.026)
      return d
    },
    (x, y, z) =>
      ginger
        .clone()
        .lerp(dark, stripe(y * 41 + x * 14, 1.3) * 0.89)
        .lerp(pale, ease(0.526, 0.606, y) * ease(0.202, 0.103, x))
  )
  const plume = brush(
    k,
    tip,
    16500,
    795,
    (x, y, z, d) => {
      d.set(
        0.21 - 1.23 * ease(0.445, 0.584, y) + 0.362 * ease(0.161, 0, y),
        0.59 - 0.515 * ease(0.54, 0.622, y),
        0.086 * sin(36 * y)
      )
      return [0.048 + 0.006 * cos(38 * y + 16 * x), 0.00102, 0.962, 0.57, 0.29, true]
    },
    lighting
  )
  coverKitten(body, lighting, 'BODY')
  coverKitten(face, { ...lighting, lidsK: { value: features.lids } }, 'FACE')
  coverKitten(tip, lighting, 'TAIL')
  const ears = softEars(k, face, features.lids)
  for (const hair of [flanks, cheeks, plume]) {
    hair.material.defines = { SABLE: 1, FELINE: 1 }
    hair.material.uniforms.inWell = { value: 0 }
  }
  parent.traverse((o) => {
    if (o.isMesh && !o.userData.fibre && !o.material.transparent && !o.material.isShaderMaterial) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  return {
    parent,
    head,
    face,
    features,
    tip,
    body,
    tail,
    play(t, up) {
      const lean = (0.5 + 0.5 * cos(t * 1.54)) ** 4
      const attention = ease(0.34, 1, up)
      head.position.set(
        0.024 - 0.071 * lean + 0.056 * (1 - attention),
        0.383 + 0.011 * cos(t * 1.62) - 0.028 * lean + 0.028 * (1 - attention),
        0.009 * sin(t * 1.49)
      )
      head.rotation.set(
        0.061 * cos(t * 1.69),
        0.105 + 0.041 * sin(t * 1.25) + 0.093 * (1 - attention),
        0.018 + 0.052 * sin(t * 2.4) + 0.219 * (1 - attention),
        'YXZ'
      )
      features.play(t, attention)
      ears(t, attention)
      body.scale.y = 1 + sin(t * 3.46) * 0.007
      tail.rotation.x = 0.38 * sin(t * 2.17)
    }
  }
}
