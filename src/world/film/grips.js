import * as T from 'three'
import { v, mesh, group } from '../kit'
import { capsule, egg, join, sculpt, ease, c } from './sculpt'
import { brimPoint, brimRatio, peakDepth, crownRise, crownBase, peakDrop } from './cap-fit'
import { grain } from '../wet'
const { min, max, hypot, abs, sin, cos } = Math

// Coordinates on the rolled lip. X runs toward the lamp, Y up, Z out.
// The wrist lies on the inside of the rolled cuff. Three bent fingers
// pass over the rim. A separate thumb presses against it from below.
const angle = 1.0
export const paperScale = 0.756
const tangent = Math.PI * 0.5 - angle
const hat = {
  side: 'R',
  base: brimPoint(angle),
  turn: tangent,
  wrist: v(-0.081, -0.105, 0.108),
  axis: v(0.413, 0.891, -0.12).normalize(),
  forearm: v(0.323, 0.954, -0.051).normalize(),
  length: 0.219,
  cuff: 0.0765,
  centre: [-0.05, -0.061, 0.087, 0.069, 0.072, 0.055],
  bounds: [
    [-0.18, -0.218, -0.08],
    [0.133, 0.081, 0.199]
  ],
  curve: [
    [
      [-0.07, -0.055, 0.074, 0.035],
      [-0.059, -0.014, 0.081, 0.029],
      [-0.046, 0.013, 0.055, 0.026],
      [-0.026, 0.016, 0.013, 0.0235]
    ],
    [
      [-0.036, -0.071, 0.088, 0.036],
      [-0.007, -0.028, 0.084, 0.03],
      [0.018, -0.009, 0.06, 0.026],
      [0.031, -0.002, 0.016, 0.0245]
    ],
    [
      [-0.018, -0.098, 0.069, 0.034],
      [0.024, -0.065, 0.082, 0.03],
      [0.046, -0.044, 0.06, 0.025],
      [0.061, -0.037, 0.022, 0.0225]
    ],
    [
      [-0.083, -0.081, 0.046, 0.036],
      [-0.058, -0.066, 0.013, 0.029],
      [-0.027, -0.051, -0.008, 0.026],
      [0.034, -0.04, -0.015, 0.023]
    ]
  ]
}
// The seal faces +Z. Only the thumb goes behind the letter. The index,
// middle and small digits wrap around its right edge at different heights.
const paper = {
  side: 'L',
  base: v(0.18, 0, 0),
  turn: 0,
  wrist: v(0.064, -0.135, 0.01),
  axis: v(-0.367, 0.681, 0.634).normalize(),
  forearm: v(-0.301, 0.444, 0.844).normalize(),
  length: 0.187,
  cuff: 0.093,
  centre: [0.049, -0.072, 0.043, 0.075, 0.084, 0.061],
  bounds: [
    [-0.128, -0.241, -0.126],
    [0.19, 0.114, 0.16]
  ],
  curve: [
    [
      [0.061, -0.058, 0.051, 0.045],
      [0.018, -0.002, 0.052, 0.036],
      [-0.005, 0.022, 0.039, 0.029],
      [-0.036, 0.033, 0.025, 0.0225]
    ],
    [
      [0.051, -0.063, 0.056, 0.046],
      [0.012, -0.045, 0.059, 0.037],
      [-0.032, -0.024, 0.045, 0.032],
      [-0.062, -0.015, 0.029, 0.027]
    ],
    [
      [0.046, -0.098, 0.052, 0.039],
      [0.003, -0.094, 0.052, 0.035],
      [-0.031, -0.076, 0.043, 0.029],
      [-0.061, -0.068, 0.03, 0.026]
    ],
    [
      [0.07, -0.095, 0.004, 0.046],
      [0.049, -0.052, -0.025, 0.04],
      [0.016, -0.024, -0.035, 0.034],
      [-0.028, 0.002, -0.032, 0.03]
    ]
  ]
}

function obstacle(side, x, y, z) {
  if (side === 'L') return max(x - 0.0032, abs(y) - 0.108 * paperScale - 0.0032, abs(z) - 0.0046 * paperScale)
  const X = hat.base.x + x * sin(angle) + z * cos(angle)
  const Z = (hat.base.z - x * cos(angle) + z * sin(angle)) / brimRatio
  const r = hypot(X, Z),
    f = max(0, X / r)
  const h = y + hat.base.y - crownBase - crownRise * f
  const lipR = r - 0.379 - peakDepth * f ** 4
  const lip = max(lipR - 0.0005, abs(h + 0.0415 + peakDrop * f ** 3) - 0.0138)
  const t = max(0, -h - 0.052)
  const temple = r - min(0.438, 0.33 + 0.691 * t + 1.41 * t * t)
  return min(lip, max(r - 0.364, -0.032 - h), temple)
}

function surface(form) {
  const { wrist, axis, centre, curve, cuff, side } = form
  const [a, b, d, A, B, C] = centre
  const origin = wrist.toArray()
  const collar = wrist.clone().addScaledVector(axis, 0.04).toArray()
  return (x, y, z) => {
    const h = (x - wrist.x) * axis.x + (y - wrist.y) * axis.y + (z - wrist.z) * axis.z
    if (h < -0.03) return -h
    let distance = egg(x - a, y - b, z - d, A, B, C)
    distance = join(distance, capsule(x, y, z, origin, collar, cuff * 0.84, cuff * 0.886), 0.024)
    for (const row of curve) {
      let digit = 1
      for (let i = 1; i < row.length; i++) {
        const u = row[i - 1],
          v = row[i]
        digit = join(digit, capsule(x, y, z, u, v, u[3], v[3]), 0.006)
      }
      distance = join(distance, digit, 0.011)
    }
    distance = -join(-distance, h + 0.009, 0.01)
    return -join(-distance, obstacle(side, x, y, z) - 0.00091, 0.004)
  }
}
export function suede(mat) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 velour,grainN;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n velour=position; grainN=normal;'
      )
    s.fragmentShader =
      'varying vec3 velour,grainN;\n' +
      grain +
      '\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 w=abs(normalize(grainN));
      w*=w;
      w/=max(.0001,w.x+w.y+w.z);
      float freq=1.-smoothstep(.00126,.004,length(fwidth(velour)));
      vec3 grainP=velour*824.0;
      vec3 speckle=vec3(noise(grainP.yz),noise(grainP.xz),noise(grainP.xy));
      vec3 grainQ=velour*341.;
      float suede=dot(speckle,w)-.5;
      float tint=dot(vec3(noise(grainQ.yz),noise(grainQ.xz),noise(grainQ.xy)),w)-.5;
      vec3 knap=velour*137.;
      float coarse=dot(vec3(noise(knap.yz),noise(knap.xz),noise(knap.xy)),w)-.5;
      float visible=1.-smoothstep(.0028,.011,length(fwidth(velour)));
      diffuseColor.rgb *= 1.+freq*(.505*suede+.291*tint)+.225*visible*coarse+.06*(noise(velour.xy*83.)-.5);
   `
      )
  }
  mat.customProgramCacheKey = () => 'courier:suede'
  return mat
}
function rolledCuff(k, hand, form) {
  const { wrist, axis, cuff } = form
  const holder = group(hand)
  holder.position.copy(wrist)
  holder.quaternion.setFromUnitVectors(v(0, 1, 0), axis)
  const profile = [
    [0.69, 0.022],
    [0.86, 0.023],
    [0.94, 0.021],
    [0.99, 0.015],
    [1, 0.008],
    [1, -0.009],
    [0.99, -0.015],
    [0.96, -0.019],
    [0.91, -0.02],
    [0.77, -0.017],
    [0.68, -0.014],
    [0.69, 0.022]
  ].reverse()
  const lip = mesh(
    holder,
    k.own(
      new T.LatheGeometry(
        profile.map(([r, y]) => new T.Vector2(r * cuff, y)),
        48
      )
    ),
    suede(k.mat(0xd58f32, 0.87))
  )
  lip.receiveShadow = lip.castShadow = true
  const cord = k.mat(0xb0671c, 0.89)
  for (const edge of [-0.012, 0.013]) {
    const welt = k.ring(holder, cord, 0.991 * cuff, 0.00116, 0, edge, 0, 48)
    welt.rotation.x = Math.PI * 0.5
  }
}
function posedGlove(k, chain, form) {
  const { wrist, side, base, turn, forearm } = form
  const mount = chain.effector
  for (const child of mount.children) child.visible = false
  const hand = group(mount)
  hand.name = 'Gripping glove ' + side
  hand.rotation.y = turn
  hand.position.copy(wrist).applyQuaternion(hand.quaternion).negate()
  const field = surface(form)
  const pigment = c(0xd38b2b)
  const model = sculpt(
    k,
    hand,
    ...form.bounds,
    0.0041,
    field,
    (x, y, z, n) => {
      const dist = obstacle(side, x, y, z)
      const at = field(x + n.x * 0.024, y + n.y * 0.024, z + n.z * 0.024)
      const shadow = 0.49 + 0.51 * ease(0.0, 0.022, at)
      return pigment.clone().multiplyScalar(shadow * (0.644 + 0.356 * ease(0, 0.047, dist)))
    },
    { roughness: 0.928 },
    'grip:' + side
  )
  model.name = 'Suede ' + side
  suede(model.material)
  rolledCuff(k, hand, form)
  const localScale = side === 'L' ? paperScale : 1
  return {
    side,
    wrist: base.clone().addScaledVector(hand.position, -1 / localScale),
    direction: forearm.clone().applyQuaternion(hand.quaternion),
    length: form.length,
    localScale
  }
}
export function portraitGrips(k, arms) {
  return [posedGlove(k, arms[0], paper), posedGlove(k, arms[1], hat)]
}
