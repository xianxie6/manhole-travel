import * as T from 'three'
import { Kit, group, v, mesh, triangles, tau, drawTex, random } from '../kit'
import { brushedEdge } from './wool'
import { clamp } from '../../game/travel'

const { sin, cos, abs, pow } = Math
const trim = new T.Color(0xcf6747)
const vermilion = new T.Color(0xb34531)
const fold = new T.Color(0x8f3529)
const wool = {
  sheen: 0.495,
  sheenColor: new T.Color(0xc86750),
  sheenRoughness: 0.78,
  metalness: 0,
  roughness: 0.92
}

// Small, repeatable twill. Woven highlights and little slubs share the same
// UVs as the folded hem, so they follow the cloth when the free ends flutter.
function linen(k: Kit) {
  const rand = random(713)
  const texture = k.own(
    drawTex(
      256,
      256,
      (ctx, w, h) => {
        const warp = Array.from({ length: 64 }, () => rand() - 0.5)
        const weft = Array.from({ length: 64 }, () => rand() - 0.5)
        const pixels = ctx.createImageData(w, h)
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const u = x + 0.34 * sin((tau * 6 * y) / h) + 0.17 * sin((tau * 11 * x) / w)
            const v = y + 0.24 * sin((tau * 5 * x) / w)
            const i = x >> 2,
              j = y >> 2
            const over = (i - j + 64) % 4 < 2
            const line = over ? cos(tau * (u - 1.5) * 0.25) : cos(tau * (v - 1.5) * 0.25)
            const fleck = rand() - 0.5
            const value =
              215 + 10 * line + 13 * (over ? warp[i] : weft[j]) + fleck * 57 + 3 * cos((tau * (x - y)) / 16)
            const n = 4 * (y * w + x)
            pixels.data[n] = value + 4
            pixels.data[n + 1] = value - 1 + fleck * 5
            pixels.data[n + 2] = value - 4
            pixels.data[n + 3] = 255
          }
        ctx.putImageData(pixels, 0, 0)
        ctx.lineCap = 'round'
        for (let i = 0; i < 1260; i++) {
          const x = rand() * w,
            y = rand() * h,
            a = rand() * 3.14,
            r = 0.7 + 5 * rand()
          ctx.strokeStyle = rand() < 0.56 ? 'rgba(255,235,210,.47)' : 'rgba(74,41,37,.235)'
          ctx.lineWidth = 0.38 + 0.65 * rand()
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.quadraticCurveTo(
            x + 0.56 * r * cos(a) - 0.28,
            y + 0.4 * r * sin(a),
            x + r * cos(a),
            y + r * sin(a)
          )
          ctx.stroke()
        }
      },
      true
    )
  )
  const weave = k.own(texture.clone())
  weave.colorSpace = T.NoColorSpace
  weave.needsUpdate = true
  const cloth = k.own(
    new T.MeshPhysicalMaterial({
      ...wool,
      map: texture,
      bumpMap: weave,
      bumpScale: 0.00053,
      vertexColors: true,
      side: T.DoubleSide,
      emissive: 0x491805,
      emissiveIntensity: 0.071
    })
  )
  cloth.customProgramCacheKey = () => 'travel-twill-v2'
  cloth.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
     // Fuzzy wool bounce on the unlit underside and the turn of the hem.
     float velvetEdge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.12);
     float surfaceNoise=texture2D(map,vMapUv*.62).g;
     outgoingLight=outgoingLight*.643+diffuseColor.rgb*vec3(.43,.407,.377);
     outgoingLight+=(.67+.42*surfaceNoise)*vec3(.283,.103,.059)*velvetEdge;
     outgoingLight*=.788+.313*surfaceNoise;
     #include <opaque_fragment>
    `
    )
  }
  return cloth
}
function drape(
  k: Kit,
  parent: T.Object3D,
  cloth: T.Material,
  vertices: number[],
  colors: number[],
  uv: number[],
  n: number
) {
  const index = []
  for (let j = 0; j < vertices.length / (n + 1) / 3 - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const g = k.own(triangles(vertices, uv, index))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const panel = mesh(parent, g, cloth)
  panel.castShadow = panel.receiveShadow = true
  return Object.assign(panel, { comb: brushedEdge(k, panel) })
}

function collar(k: Kit, parent: T.Group, cloth: T.Material) {
  const p: number[] = [],
    colors: number[] = [],
    uv: number[] = [],
    n = 76
  // One rolled bias edge, two asymmetric folds and a point over the breast.
  for (const [h, r, shade] of [
    [-0.064, -0.064, 0.32],
    [-0.06, -0.033, 0.69],
    [-0.047, -0.012, 0.91],
    [-0.041, -0.006, 1.04],
    [-0.035, -0.008, 0.83],
    [-0.029, -0.004, 0.89],
    [-0.021, 0.004, 1],
    [-0.005, 0.01, 1.06],
    [0.011, -0.003, 0.75],
    [0.018, -0.014, 0.51],
    [0.029, 0.007, 0.94],
    [0.052, 0.011, 1],
    [0.073, -0.017, 0.71],
    [0.071, -0.076, 0.42]
  ]) {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * tau,
        s = sin(a),
        f = cos(a)
      const point = pow(Math.max(0, cos(a - 0.19)), 6) * (0.052 - 0.27 * h)
      const bend = 0.01 * sin(2 * a - 11 * h) + 0.005 * s + 0.004 * sin(4 * a + 6 * h)
      const width = r + 0.009 * sin(4 * a + 13 * h) + 0.015 * pow(Math.max(0, cos(a + 0.98)), 6)
      p.push((0.276 + width) * s, 0.279 + 0.87 * h + bend - 0.596 * point, -0.054 - (0.282 + width) * f)
      const tone = h === -0.041 ? trim : vermilion
      const underChin = 1 - 0.44 * clamp((h + 0.009) * 16, 0, 1)
      const inKnot = 1 - 0.31 * pow(Math.max(0, cos(a + 0.95)), 12)
      const tint = shade * underChin * inKnot
      colors.push(tone.r * tint, tone.g * tint, tone.b * tint)
      uv.push((i / n) * 8, 4.7 * (h + bend - point))
    }
  }
  drape(k, parent, cloth, p, colors, uv, n).name = 'Bias collar'
}
function pennant(k: Kit, parent: T.Group, cloth: T.Material, short: boolean) {
  const p: number[] = [],
    colors: number[] = [],
    uv: number[] = [],
    n = 32
  const rows = 37
  const length = short ? 0.353 : 0.508
  // Rounded tubular cross-section. Concentrate samples near each
  // rolled edge so a twist shows the doubled cloth instead of a knife edge.
  const contour = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * tau
    const w = cos(a)
    return { w, h: sin(a), edge: Math.exp(-(((abs(w) - 0.959) / 0.046) ** 2)) }
  })
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= n; i++) {
      const u = j / rows,
        { w, edge } = contour[i]
      const pigment = abs(w) > 0.989 ? trim : abs(w) > 0.9 && abs(w) < 0.95 ? fold : vermilion
      const shade =
        (short ? 1.188 : 1.137) *
        (0.509 + 0.502 * Math.min(1, 3.9 * u)) *
        (1 + 0.126 * edge - 0.143 * Math.exp(-((w + 0.17) ** 2) * 12) * (1 - u))
      colors.push(pigment.r * shade, pigment.g * shade, pigment.b * shade)
      uv.push(u * length * 4.741, w * 0.295 + 0.053 * sin(2.79 * u))
      p.push(0, 0, 0)
    }
  const fabric = drape(k, parent, cloth, p, colors, uv, n)
  fabric.name = short ? 'Upper scarf tip' : 'Lower scarf tip'
  const geo = fabric.geometry
  const position = geo.getAttribute('position') as T.BufferAttribute
  position.setUsage(T.DynamicDrawUsage)
  geo.boundingSphere = new T.Sphere(v(), 0.68)
  const axis = v(),
    across = v(),
    normal = v(),
    centre = v(),
    point = v()
  // Integrate a unit tangent along the strip. Its inextensible centreline
  // follows the wind with a delay that grows towards the tip.
  return (t: number, flow: number, lean: number) => {
    const len = (length * flow + (short ? 0.313 : 0.361) * (1 - flow)) / rows
    centre.set(0, 0, 0)
    for (let j = 0; j <= rows; j++) {
      const u = j / rows
      const ph = 7.8 * u - 7.4 * t - (short ? 1.4 : 0)
      const bend = (1 - flow) * sin(5.13 * u - 1.94 * t + (short ? 0.89 : 0))
      const drift = 0.052 * sin(2.64 * t - 4.8 * u) + flow * 0.264 * sin(ph)
      axis.set(
        -0.83 + 0.441 * flow + 0.064 * cos(ph) + drift * 0.69 + lean * u * 0.33,
        (short ? 0.558 : -0.292) -
          u * (short ? 0.412 : 0.349) +
          0.125 * sin(6 * u - 2.1 * t) +
          (1 - flow) * (1.13 * u ** 4.2 + (short ? 0.268 : 0.226) * cos(6.28 * u + 0.28)) +
          flow * ((short ? 0.99 : 1.15) * u + 0.067) +
          drift * 0.598,
        0.05 + 1.2 * flow + 0.085 * sin(ph * 0.57) + bend * 0.14
      )
      axis.normalize()
      if (j) centre.addScaledVector(axis, len)
      across
        .set(-0.89 * flow, 0.075 + flow * 0.51, 1 - 0.67 * flow)
        .cross(axis)
        .normalize()
      across.applyAxisAngle(
        axis,
        (short ? 0.14 : -0.148) +
          0.387 * sin(4.3 * u - 1.39 * t + (short ? 1.16 : 0)) +
          0.291 * bend +
          0.47 * flow * sin(ph * 0.65)
      )
      normal.crossVectors(axis, across)
      for (let i = 0; i <= n; i++) {
        const { w, h, edge } = contour[i]
        const width =
          (short ? 0.0627 : 0.064) * (0.414 + 0.69 * sin(2.64 * u + 0.26)) * Math.sqrt(1 - 0.998 * pow(u, 3.92))
        const ridge = cos(w * 5.2 + 0.52 * bend - 0.61 * u)
        const tuck = sin(8.2 * w + 1.94 * u + ph * 0.045)
        const billow = width * (0.258 * w * w + (0.144 + 0.16 * (1 - u)) * ridge + 0.159 * tuck * (1 - u) ** 2)
        const layer = h * (0.0046 + 0.0036 * (1 - u) + 0.0033 * edge) * (1 - 0.86 * u ** 6)
        point
          .copy(centre)
          .addScaledVector(across, width * w * (1 + 0.087 * w * bend))
          .addScaledVector(normal, billow + layer)
        point.addScaledVector(
          axis,
          ((short ? -0.009 : 0.011) * w - 0.0096 * w * w) * pow(u, 4.9) * (1 - u ** 9)
        )
        position.setXYZ(j * (n + 1) + i, point.x, point.y, point.z)
      }
    }
    position.needsUpdate = true
    geo.computeVertexNormals()
    fabric.comb()
  }
}
// One continuous compressed wrap with a rolled overlap and a diagonal
// tuck. A soft occlusion gradient follows the seam around the knot.
function tieFold(k: Kit, knot: T.Group, cloth: T.Material) {
  const p: number[] = [],
    colors: number[] = [],
    uv: number[] = []
  const n = 40,
    rows = 32
  for (let j = 0; j <= rows; j++) {
    const u = j / rows,
      s = 2 * u - 1
    const bell = Math.sqrt(Math.max(0.0001, 1 - s * s))
    for (let i = 0; i <= n; i++) {
      const a = (tau * i) / n
      const crossing = 0.164 * sin(a - 0.48) + 0.073 * sin(a * 2 + 0.2)
      const crease = Math.exp(-((s - 0.136 - crossing) ** 2) / 0.0163)
      const overlap = Math.exp(-((s + 0.469 - crossing * 0.54) ** 2) / 0.025)
      const loose = sin(a + s * 3.1)
      const r = bell * (1 - 0.177 * crease - 0.162 * overlap + 0.091 * loose)
      const x = s * 0.069 - 0.022 * sin(a) * r + 0.012 * r * cos(a)
      const y = sin(a) * 0.051 * r + 0.014 * s + 0.003 * r * cos(3 * a)
      const z = cos(a) * 0.06 * r - 0.005 * s
      p.push(x, y, z)
      const shade = (0.621 + 0.473 * bell - 0.386 * crease - 0.293 * overlap) * (0.954 + 0.072 * loose)
      colors.push(vermilion.r * shade, vermilion.g * shade, vermilion.b * shade)
      uv.push(0.53 * u + 0.071 * crossing, i / n)
    }
  }
  drape(k, knot, cloth, p, colors, uv, n).name = 'Wrapped knot'
}
export function neckerchief(k: Kit, torso: T.Group) {
  const textile = linen(k)
  collar(k, torso, textile)
  const knot = group(torso, -0.258, 0.274, -0.161)
  tieFold(k, knot, textile)
  const ends = [pennant(k, knot, textile, false), pennant(k, knot, textile, true)]
  return {
    knot,
    animate(t: number, wind: number, tilt: number) {
      // At speed the knot and the tails sweep around the outside shoulder
      // rather than clipping through the sleeve as the rider crouches.
      const bend = clamp(wind * 1.55, 0, 1)
      knot.position.set(-0.261 - 0.019 * bend, 0.273 + 0.035 * bend, -0.265 + 0.391 * bend)
      for (const update of ends) update(t, clamp(wind, 0, 1), tilt)
    }
  }
}
