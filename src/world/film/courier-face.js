import * as T from 'three'
import { v, mesh, group } from '../kit'
import { headroom } from './cap-fit'
import { velvetSkin } from './velvet'
import { headPile } from './pile'
import { liftCheeks } from './coat-motion'
import { sculpt, c, ease, egg, join, brush, sat } from './sculpt'
import { whiskers } from './whiskers'
import { brightEye, expression, orbit } from './bright-eyes'
const { abs, sin, cos, exp, max } = Math
const lipWidth = 0.061
function smile(z, joy = 0.62) {
  const u = z / lipWidth
  return -0.143 - 0.014 * joy + (0.001 + 0.022 * joy) * u * u - (0.0021 + 0.0068 * joy) * u + 0.0026 * u ** 4
}
// The wider cheek pads sit below the eyes. Model the mouth on the same
// surface, without adding a second visible muzzle or a jaw joint.
export function faceField(x, y, z, macro = false) {
  const a = abs(z)
  let d = egg(x + 0.022, y + 0.01, z, 0.327, 0.294, 0.357)
  if (macro) d = join(d, egg(x + 0.129, y + 0.309, z, 0.257, 0.316, 0.268), 0.083)
  d = join(d, egg(x - 0.056, y + 0.089, z, 0.254, 0.205, 0.357), 0.065)
  d = join(d, egg(x - 0.118, y + 0.105, a - 0.198, 0.18, 0.148, 0.176), 0.062)
  d = join(d, egg(x - 0.156, y + 0.155, z, 0.171, 0.144, 0.239), 0.051)
  d = join(d, egg(x - 0.244, y + 0.136, z, 0.119, 0.126, 0.15), 0.042)
  d = join(d, egg(x - 0.303, y + 0.082 - (x - 0.28) * 0.188, z, 0.094, 0.066, 0.086), 0.033)
  if (x > 0.273 && y < -0.111 && y > -0.21 && a < 0.099) {
    const r = (y - smile(z)) / 0.014
    d += 0.005 * (1 - ease(0.052, 0.079, a)) * exp(-r * r)
  }
  if (a > 0.055 && x > 0.199 && y > -0.125) {
    const r = ((a - orbit.z) / 0.064) ** 2 + ((y - orbit.y) / 0.058) ** 2
    d += 0.0038 * max(0, 1 - r * 0.59) ** 2
  }
  // Smooth intersection with the clearance under the crown. Never
  // flatten the cheeks or change the eye sockets under the free peak.
  if (y > -0.202 && d < 0.032 && x * x + z * z > 0.0625) d = -join(-d, headroom(x, y, z), 0.029)
  return d
}
function surface(y, z) {
  let a = 0.118,
    b = 0.453
  for (let i = 0; i < 16; i++) {
    const m = (a + b) * 0.5
    if (faceField(m, y, z) < 0) a = m
    else b = m
  }
  return (a + b) * 0.5
}

// A matte button with recessed nostrils, very fine pores and a softly lit underside.
function buttonNose(k, head) {
  const nose = group(head, 0.394, -0.064, 0)
  const g = k.own(new T.SphereGeometry(1, 64, 42))
  const p = g.getAttribute('position')
  const tint = [],
    clove = c(0xbd574c),
    berry = c(0xe9857a),
    pink = c(0xffb49f)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const r = Math.hypot((abs(z) - 0.48) / 0.115, (y + 0.31 - 0.29 * (abs(z) - 0.48)) / 0.167)
    const inner = (1 - ease(0.52, 1.26, r)) * ease(0.26, 0.73, x)
    const color = berry.clone().lerp(pink, ease(-0.17, 1, y) * 0.72)
    color.lerp(clove, 0.41 * ease(-0.18, -1, y) + inner * 0.88)
    tint.push(color.r, color.g, color.b)
    p.setXYZ(i, x * 0.035 - 0.0054 * inner, 0.036 * y - 0.0012 * z * z - 0.001 * x, 0.046 * z * (1 - 0.065 * y))
  }
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.computeVertexNormals()
  const mat = k.own(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.84,
      emissive: 0xaf3b33,
      emissiveIntensity: 0.075
    })
  )
  mat.customProgramCacheKey = () => 'rosebud-wrap-v2'
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader =
      'varying vec3 pore;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pore=position;')
    sh.fragmentShader =
      'varying vec3 pore;\n' +
      sh.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   vec3 cell=floor(806.*pore);
   float fine=fract(sin(dot(cell,vec3(8.41,34.14,11.65)))*3481.)-.5;
   diffuseColor.rgb*=1.+fine*.196*(1.-smoothstep(.0008,.002,length(fwidth(pore))));
  `
        )
        .replace(
          '#include <opaque_fragment>',
          `
          float scatter=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.2);
          outgoingLight=outgoingLight*.836+diffuseColor.rgb*vec3(.19,.154,.145);
          outgoingLight+=scatter*vec3(.137,.042,.027);
          float satin=pow(max(0.,dot(normal,normalize(vec3(-.31,.57,.812)))),23.);
          outgoingLight+=vec3(.145,.074,.042)*satin;
          #include <opaque_fragment>
        `
        )
  }
  mesh(nose, g, mat)
  return nose
}

// Cross sections of a smile fitted to the actual padded muzzle. The lookup is
// generated once, then driven as a morph without a field query or allocation per frame.
function grin(k, head) {
  const geo = k.own(new T.BufferGeometry())
  const index = [],
    tint = []
  const count = 46
  const pose = (joy) => {
    const pos = []
    for (let i = 0; i <= count; i++) {
      const u = (2 * i) / count - 1,
        z = u * lipWidth * (0.88 + 0.156 * joy),
        y = smile(z, joy)
      const r =
        (0.00283 + 0.00063 * joy) * (0.128 + 0.872 * (1 - u * u) ** 0.55) +
        0.001 * joy * exp(-(((abs(u) - 0.87) / 0.115) ** 2))
      for (let j = 0; j <= 6; j++) {
        const v = j / 3 - 1,
          h = y + r * v
        pos.push(surface(h, z) + 0.0028 + 0.00042 * (1 - v * v), h, z)
        if (!joy) {
          const col = c(0x733527).lerp(c(0xe49969), 0.59 * v * v + 0.137 * abs(u))
          tint.push(col.r, col.g, col.b)
          if (i < count && j < 6) {
            const a = i * 7 + j
            index.push(a, a + 1, a + 7, a + 7, a + 1, a + 8)
          }
        }
      }
    }
    return new T.Float32BufferAttribute(pos, 3)
  }
  geo.setAttribute('position', pose(0))
  geo.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  geo.morphAttributes.position = [pose(1)]
  const mouth = mesh(head, geo, k.own(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })))
  mouth.name = 'Smile'
  return (joy) => {
    mouth.morphTargetInfluences[0] = joy
  }
}
const flecks = [
  [0.225, -0.106, 0.0051],
  [0.249, -0.09, 0.0044],
  [0.27, -0.113, 0.0051],
  [0.243, -0.134, 0.0049],
  [0.202, -0.131, 0.0034]
]
export function courierFace(k, head, lighting, macro) {
  const fur = c(0x705042),
    dark = c(0x513a32),
    cream = c(0xfbcda6),
    light = c(0x986046),
    blush = c(0xf59a80),
    freckle = c(0x6d3124),
    noseShade = c(0xa85c3e)
  const paint = (x, y, z) => {
    const a = abs(z)
    const edge =
      0.137 - 0.036 * ease(-0.169, -0.047, y) + 0.018 * ease(-0.201, -0.299, y) + 0.003 * sin(y * 81 + z * 16)
    const bridge = y + 0.131 - 0.082 * exp(-((a / 0.13) ** 2))
    const mask =
      ease(0.122, 0.279, x) * (1 - ease(edge - 0.032, edge + 0.042, a)) * (1 - ease(-0.023, 0.039, bridge))
    const lit = ease(-0.042, 0.293, x)
    const warm = lit * ease(0.003, -0.18, y)
    const glow =
      exp(-((((a - 0.239) / 0.084) ** 2 + ((y + 0.115) / 0.061) ** 2) ** 1.55)) * ease(0.162, 0.275, x)
    const col = fur
      .clone()
      .lerp(
        dark,
        0.27 + 0.29 * ease(0.04, -0.23, y) + 0.159 * ease(0.19, -0.18, x) + 0.027 * sin(z * 11 + y * 22 + 3 * x)
      )
    col
      .lerp(light, 0.67 * warm)
      .lerp(cream, mask)
      .lerp(blush, 0.479 * glow)
    if (glow > 0.1) {
      for (const [f, h, r] of flecks) {
        const dist = Math.hypot(a - f, y - h - (z < 0 ? 0.004 : -0.003))
        col.lerp(freckle, 0.94 * (1 - ease(r * 0.691, r + 0.0031, dist)))
      }
    }
    // Cushion the join under the nose, including the shaded roots.
    if (x > 0.318 && a < 0.112) {
      const shadow = ease(0.318, 0.377, x) * exp(-((a / 0.057) ** 2 + ((y + 0.085) / 0.043) ** 2))
      col.lerp(noseShade, 0.69 * shadow)
    }
    if (x > 0.292 && a < 0.094 && y < -0.101) {
      const dist = abs(y - smile(z))
      col.lerp(c(0xb1633f), 0.76 * (1 - ease(0.001, 0.014, dist)) * (1 - ease(0.056, 0.084, a)))
    }
    const socket = lit * (1 - ease(0.048, 0.078, Math.hypot(a - orbit.z, y - orbit.y)))
    // A broad penumbra under the rolled peak. The hair, its base and
    // the instanced tips inherit the same light falloff.
    const brim = ease(0.013, 0.144, y + 0.028 * a) * (0.63 + 0.37 * lit)
    return col.multiplyScalar(
      (0.439 + 0.553 * ease(-0.302, -0.119, y)) * (1 - 0.673 * brim) * (1 - 0.418 * socket)
    )
  }
  const skin = sculpt(
    k,
    head,
    [-0.43, macro ? -0.642 : -0.354, -0.423],
    [0.43, 0.318, 0.423],
    macro ? 0.0074 : 0.0088,
    (x, y, z) => faceField(x, y, z, macro),
    paint,
    { roughness: 0.976 },
    'courier-head-' + macro
  )
  skin.name = 'Sable'
  velvetSkin(skin, lighting)
  const coat = brush(
    k,
    skin,
    macro ? 121000 : 78900,
    347,
    (x, y, z, d) => {
      if (y > 0.162 || y < -0.391) return
      const space = Math.max(0, headroom(x, y, z))
      const a = abs(z),
        front = ease(0.1, 0.324, x)
      const eye = Math.hypot(y - orbit.y, a - orbit.z) + (1 - front) * 0.032
      if (eye < 0.056) return
      const short = ease(0.058, 0.081, eye)
      const lip = ease(0.008, 0.026, abs(y - smile(z)))
      const cheek = ease(0.082, 0.269, x) * ease(0.156, 0.288, a)
      const cheekFan = ease(0.076, 0.248, a) * ease(0.22, 0.313, x)
      const face = ease(0.08, 0.279, x)
      d.set(
        -1,
        -0.48 + 0.064 * sin(z * 29 + y * 16) - 0.64 * ease(-0.12, -0.243, y) + 0.4 * face + 0.51 * cheekFan,
        0.07 * sin(x * 29 + y * 9) + z * (1.61 + face * 2.21)
      )
      const guard = x > 0.295 && a < 0.084 && y < -0.105 ? lip : 1
      const brow = ease(0.027, 0.063, y) * front
      // Cushioned cheek and chin with a second, finer group of guard hairs.
      // Protect the lip line, brow and both extreme brim positions.
      const fall = ease(0.084, 0.014, y) * ease(-0.374, -0.27, y)
      const free = fall * (1 - ease(0.205, 0.356, x) * (1 - ease(0.137, 0.193, a)))
      const wave = sin(x * 47 + y * 36 + 0.72 * sin(z * 62)) * cos(41 * z - 50 * y)
      d.y += (0.191 * wave - 0.16 * ease(-0.104, -0.179, y)) * free
      d.z += 0.195 * free * sin(52 * y + x * 42 + 0.8 * sin(z * 37))
      return [
        Math.min(
          0.0038 + space * 0.325,
          (0.0241 + 0.011 * cheek - 0.009 * front - 0.007 * brow + free * (0.0101 + 0.0043 * wave)) *
            (0.27 + 0.73 * short) *
            (0.11 + 0.89 * guard)
        ),
        macro ? 0.000642 : 0.00072,
        (0.68 + 0.32 * ease(-0.321, -0.116, y)) * (1 - 0.16 * ease(0.064, 0.149, y)) * (0.68 + 0.32 * short),
        (0.341 + 0.175 * cheek + 0.223 * free) * (0.12 + 0.88 * ease(0, 0.095, space)),
        0.167 + free * 0.154,
        true
      ]
    },
    lighting
  )
  coat.material.defines = { SABLE: 1 }
  headPile(k, skin, lighting, orbit)
  const cheeks = liftCheeks(k, skin)
  const nose = buttonNose(k, head)
  const smileAt = grin(k, head)
  const whisk = whiskers(k, head, surface)
  const eyes = [-1, 1].map((s) => brightEye(k, head, s, surface))
  const target = v()
  let eyeTime,
    drive = 0,
    aimX = 0,
    aimY = 0,
    happy = 0,
    saluting = 0
  // An actor can fixate a world-space target once the head and the other
  // character have reached their pose, regardless of the camera direction.
  function attend(point, weight = 1, delight = 0) {
    if (eyeTime === undefined) return
    head.updateWorldMatrix(true, false)
    head.worldToLocal(target.copy(point))
    weight *= ease(-0.4, 0.19, target.x)
    const ahead = max(0.114, target.x - 0.246)
    const x = Math.atan2(-target.z, ahead) * 0.652
    const y = Math.atan2(target.y - orbit.y, Math.hypot(ahead, target.z)) * 0.671
    emote(
      eyeTime,
      drive,
      aimX + (x - aimX) * weight,
      aimY + (y - aimY) * weight,
      happy + delight,
      weight,
      saluting
    )
  }
  function emote(t, mood = 0, lookX = 0, lookY = 0, glad = 0, focus = 0, wink = 0) {
    if (!focus) {
      eyeTime = t
      drive = mood
      aimX = lookX
      aimY = lookY
      happy = glad
      saluting = wink
    }
    const e = expression(t, mood)
    const joy = sat(e.joy + 0.817 * glad + 0.051 * e.sniff + 0.104 * e.blink)
    const blink = e.blink
    nose.position.x = 0.394 + e.sniff * 0.0038
    nose.position.y = -0.066 + e.sniff * 0.0049 + 0.0011 * sin(t * 3.8) + 0.003 * joy
    nose.scale.set(1.04, 1.049 - 0.049 * e.sniff, 0.941 + 0.026 * e.sniff)
    smileAt(joy)
    // The fuller smile on the negative-Z side leads by a few millimetres.
    // Avoid a sudden twitch of the outline on a normal fast blink.
    const lift = sat(0.88 * ease(0.39, 0.99, joy) + 0.12 * e.pleased + 0.056 * blink)
    cheeks.set(lift, -(0.091 + 0.043 * e.check) * lift - 0.138 * wink)
    whisk(e.sniff, joy, t)
    const intent = 1 - 0.86 * sat(focus)
    eyes.forEach((eye, i) =>
      eye(
        i ? blink : Math.max(blink, wink),
        lookX + e.x * intent,
        lookY + e.y * intent,
        e.lift +
          (i ? 1 : -1) * (0.554 + 0.181 * cos(1.96 * t) + 0.143 * e.check) +
          0.287 * glad +
          0.105 * lookY +
          (i ? 0.273 : -0.346) * wink,
        e.squint + 0.11 * joy,
        joy,
        0.55 * e.lit - 0.41 * e.pleased + 0.09 * e.check * (i ? 1 : -1),
        0.83 * e.lit - 0.32 * mood + 0.08 * sin(2.6 * t)
      )
    )
  }
  return { nose, emote, attend }
}
