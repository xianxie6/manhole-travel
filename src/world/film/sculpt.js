import * as T from 'three'
import { mesh, v, random } from '../kit'
import { velvetLight } from './velvet'
import { downLight } from './cat-coat'

const { min, max, sqrt, abs, sin, cos } = Math
export const sat = (x) => min(1, max(0, x))
export const ease = (a, b, x) => {
  const f = sat((x - a) / (b - a))
  return f * f * (3 - 2 * f)
}
export const join = (a, b, k) => {
  const h = max(k - abs(a - b), 0)
  return min(a, b) - (h * h * 0.25) / k
}
export const egg = (x, y, z, a, b, c) => (sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2) - 1) * min(a, b, c)
export const c = (hex) => new T.Color(hex)
export function capsule(x, y, z, a, b, r0, r1 = r0) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2]
  x -= a[0]
  y -= a[1]
  z -= a[2]
  const t = sat((dx * x + dy * y + dz * z) / (dx * dx + dy * dy + dz * dz))
  return sqrt((x - dx * t) ** 2 + (y - dy * t) ** 2 + (z - dz * t) ** 2) - r0 - (r1 - r0) * t
}
// Smooth surface net with one shared vertex per crossing cell, in local metres.
// The normal comes from the field, so neither joins nor fur expose polygon boundaries.
const edges = []
for (let i = 0; i < 8; i++) for (const a of [1, 2, 4]) if (!(i & a)) edges.push([i, i + a])
// The worker prepares only the expensive skins and combed hair. Pass typed
// arrays by ownership, then re-create their local Three.js attribute wrappers.
const benches = new WeakMap()
export function recordGeometry(k) {
  const bank = new Map()
  benches.set(k, { write: bank })
  return bank
}
export function useGeometry(k, bank) {
  if (bank) benches.set(k, { read: bank })
}
function buildGeometry(k, key, create) {
  const bench = benches.get(k),
    item = bench?.read?.get(key)
  if (item) {
    const geo = k.own(item.count === undefined ? new T.BufferGeometry() : new T.InstancedBufferGeometry())
    geo.setIndex(new T.BufferAttribute(item.index, 1))
    for (const { name, values, size, instanced } of item.attrs) {
      const Attribute = instanced ? T.InstancedBufferAttribute : T.BufferAttribute
      geo.setAttribute(name, new Attribute(values, size))
    }
    if (item.count !== undefined) geo.instanceCount = item.count
    bench.read.delete(key)
    return geo
  }
  const geo = create()
  if (bench?.write) {
    const attrs = Object.entries(geo.attributes).map(([name, a]) => ({
      name,
      values: a.array,
      size: a.itemSize,
      instanced: a.isInstancedBufferAttribute
    }))
    bench.write.set(key, { index: geo.index.array, count: geo.instanceCount, attrs })
  }
  return geo
}
function skinData(k, minima, maxima, step, field, paint) {
  const [x0, y0, z0] = minima
  const [w, h, d] = minima.map((lo, i) => Math.ceil((maxima[i] - lo) / step) + 1)
  const wh = w * h,
    xyz = new Float32Array(w * h * d),
    index = new Int32Array(xyz.length).fill(-1)
  const pos = [],
    norm = [],
    col = [],
    faces = [],
    offset = [0, 1, w, w + 1, wh, wh + 1, wh + w, wh + w + 1]
  let i = 0
  for (let z = 0; z < d; z++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        xyz[i++] = field(x0 + x * step, y0 + y * step, z0 + z * step)
      }
  const cell = new Float32Array(8),
    e = step * 0.45
  function quad(i, u, v, positive) {
    const a = index[i],
      b = index[i - u],
      c = index[i - u - v],
      d = index[i - v]
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    if (positive) faces.push(a, b, c, a, c, d)
    else faces.push(a, d, c, a, c, b)
  }
  for (let z = 0; z < d - 1; z++)
    for (let y = 0; y < h - 1; y++)
      for (let x = 0; x < w - 1; x++) {
        i = z * wh + y * w + x
        let mask = 0
        for (let n = 0; n < 8; n++) {
          const f = (cell[n] = xyz[i + offset[n]])
          if (f < 0) mask |= 1 << n
        }
        if (!mask || mask === 255) continue
        let sx = 0,
          sy = 0,
          sz = 0,
          count = 0
        for (const [a, b] of edges) {
          if (!!(mask & (1 << a)) === !!(mask & (1 << b))) continue
          const f = cell[a] / (cell[a] - cell[b])
          sx += (a & 1) + f * ((b & 1) - (a & 1))
          sy += ((a & 2) + f * ((b & 2) - (a & 2))) * 0.5
          sz += ((a & 4) + f * ((b & 4) - (a & 4))) * 0.25
          count++
        }
        const X = x0 + (x + sx / count) * step,
          Y = y0 + (y + sy / count) * step,
          Z = z0 + (z + sz / count) * step
        index[i] = pos.length / 3
        const n = v(
          field(X + e, Y, Z) - field(X - e, Y, Z),
          field(X, Y + e, Z) - field(X, Y - e, Z),
          field(X, Y, Z + e) - field(X, Y, Z - e)
        ).normalize()
        const co = paint(X, Y, Z, n)
        pos.push(X, Y, Z)
        norm.push(n.x, n.y, n.z)
        col.push(co.r, co.g, co.b)
        if ((mask & 1) > 0 !== (mask & 2) > 0) quad(i, w, wh, mask & 1)
        if ((mask & 1) > 0 !== (mask & 4) > 0) quad(i, wh, 1, mask & 1)
        if ((mask & 1) > 0 !== (mask & 16) > 0) quad(i, 1, w, mask & 1)
      }
  const g = k.own(new T.BufferGeometry())
  for (const [label, arr] of [
    ['position', pos],
    ['normal', norm],
    ['color', col]
  ])
    g.setAttribute(label, new T.Float32BufferAttribute(arr, 3))
  g.setIndex(faces)
  return g
}
export function sculpt(
  k,
  group,
  minima,
  maxima,
  step,
  field,
  paint,
  options = {},
  key = [...minima, ...maxima, step].join()
) {
  const g = buildGeometry(k, key, () => skinData(k, minima, maxima, step, field, paint))
  const m = mesh(
    group,
    g,
    k.own(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...options }))
  )
  m.castShadow = true
  m.receiveShadow = true
  return m
}

// Each fibre is a tapered two-segment ribbon. Instance data is fixed to the animated
// mesh. Its width faces the current viewpoint; combing follows the actual surface.
const vs =
  velvetLight +
  '\n#ifdef FELINE\n' +
  downLight +
  '\n#endif\n' +
  `
attribute vec3 root,normal0,direction,fiber;
attribute vec2 weights;
uniform float keyLight,furBase;
#ifdef KITTY_COLLAR
uniform mat4 toNeck;
uniform float fitted;
#endif
#ifdef SABLE
uniform vec2 hairSampling;
varying float coverage;
#endif
uniform vec3 amber, cool;
varying vec3 lightOut;
varying float vAlong;
void main(){
 float u=position.x;
 vec3 r=(modelMatrix*vec4(root,1.)).xyz;
 vec3 n=normalize(mat3(modelMatrix)*normal0);
 #ifdef SABLE
 // Cull only fibres with exactly zero coverage. The test is identical for
 // all five ribbon vertices and uses the posed root, not its rest pose.
 float facing=dot(n,normalize(cameraPosition-r));
 float visible=smoothstep(-.31,-.056,facing);
 float outside=1.-smoothstep(.10,.52,abs(facing));
 float pixel=2.*abs((viewMatrix*vec4(r,1.)).z)/(abs(projectionMatrix[1][1])*hairSampling.x);
 float resolve=smoothstep(.16,.85,weights.x/max(1.e-6,pixel));
 if(visible<=0. || (hairSampling.y<.5 && (visible<.45 || (resolve<.28 && outside<.74)))) {
   gl_Position=vec4(0.,0.,-2.,1.);
   lightOut=vec3(0.);
   coverage=0.;
   vAlong=0.;
   return;
 }
 #endif
 vec3 tangent=mat3(modelMatrix)*direction;
 #ifdef KITTY_COLLAR
 // Press the guard hairs flat under the woven band and its two ribbon
 // tails. Work in neck space after bending the legs and animating the ears.
 if(fitted>.5){
   vec3 q=(toNeck*vec4(r+tangent*.86,1.)).xyz;
   float band=1.-smoothstep(.047,.076,abs(q.x));
   float bow=(1.-smoothstep(.119,.155,abs(q.x-.018)))*
             (1.-smoothstep(.087,.115,abs(q.y-.034)))*smoothstep(.125,.166,q.z);
   float pressure=max(band,bow);
   vec3 shortNap=tangent-n*max(0.,dot(n,tangent));
   // Ease into the compressed patch over a wider transition on the skin.
   float overlap=smoothstep(.173,.218,q.z);
   tangent=mix(tangent,mix(shortNap*.284+n*.00074,shortNap*.083+n*.00041,overlap),pressure);
 }
 #endif
 float l=length(tangent);
 vec3 tip=r + tangent*u + n*l*(.21*u*(1.-u) - .009);
 #if defined(SABLE) && !defined(FELINE)
 // Break up the contour with small bends. The rest-space phase makes a
 // tuft move as one when he turns, keeping the ends soft in side light.
 float twist=sin(dot(root,vec3(81.,73.,51.))+.8*cos(dot(root,vec3(87.,-101.,36.))));
 float fineBend=sin(dot(root,vec3(1653.,2161.,1817.)));
 tip+=(.185*twist+.218*fineBend)*cross(tangent,n)*u*(1.-u);
 #endif
 vec3 eye=normalize(cameraPosition-tip);
 vec3 f=normalize(tangent+n*l*(.21-.42*u));
 vec3 width=normalize(cross(f,eye)+.00001);
 float halfWidth=weights.x*(1.-.95*pow(u,1.3));
 #ifdef SABLE
 float span=halfWidth/max(1.e-6,pixel);
 // At grazing angles the same tapered geometry forms the outer fringe.
 // A pixel-sized minimum width is compensated with sub-sample coverage.
 float core=mix(.251,.669,resolve);
 float fillet=outside*smoothstep(.048,.3,resolve);
 halfWidth=max(halfWidth,pixel*.46*fillet*(1.-.77*u));
 coverage=clamp(span*2.28+.26*fillet,0.,1.)*mix(core,.975,outside)*visible;
 #endif
 tip+=width*halfWidth*position.y;
 gl_Position=projectionMatrix*viewMatrix*vec4(tip,1.);
 vec3 key=normalize(amber-r);
 vec3 sky=normalize(cool-r);
 float wrap=clamp(dot(n,key)*.8+.28,.0,1.);
 float back=pow(max(.0,1.-max(.0,dot(n,eye))),2.3);
 float vein=dot(f,normalize(key+eye));
 float shine=pow(max(.0,1.-vein*vein),20.);
 float ao=weights.y;
 #ifndef SABLE
 float wet=pow(max(.0,1.-vein*vein),110.);
 vec3 base=vec3(.287,.294,.361)*(.93+.41*n.y) + vec3(1.09,.666,.385)*wrap;
 base+=max(.0,dot(n,sky))*vec3(.22,.40,.70);
 vec3 scatter=back*(vec3(.075,.13,.21)*max(0.,dot(n,sky)) + vec3(1.,.5,.19)*(wrap*.67+.019));
 vec3 radiance=fiber*(base+vec3(.37,.28,.18)*shine*wrap)+scatter*(.59+fiber*1.7)+.085*wet*wrap;

 radiance+=.097*sqrt(fiber)*vec3(.82,.75,.73);radiance*=ao*mix(.49,1.162,sqrt(u));
 lightOut=mix(fiber*(.52+max(0.,dot(n,vec3(.3,.68,.61)))*.59)*(.47+u*.68),radiance,keyLight);
 #else
 #ifndef FELINE
 vec3 nap=velvet(fiber,n,eye,key,sky);
 float soft=(.91+.09*ao)*(.803+.343*sqrt(u))*(.989+.063*shine*wrap);
 // A grazing strand carries warm transmitted light. The very last
 // hairs pick it up before the body so the contour does not read as a band.
 float lift=smoothstep(.095,.82,dot(n,normalize(tangent)));
 lightOut=nap*soft+vec3(1.07,.684,.331)*pow(back,1.55)*(.163+.572*max(0.,dot(n,sky))+.461*lift)*u;
 lightOut+=vec3(.12,.065,.029)*pow(u,1.37)*back*shine;
 #else
 // Preserve a soft chest and the silver edge of the cream coat. The
 // directional highlight follows the actual strand, including on the tail.
 vec3 nap=catLight(fiber,n,eye,key,sky);
 float halo=pow(back,1.26)*(.253+.46*max(0.,dot(n,sky))+.166*wrap);
 float combed=.921+.155*sqrt(u)+.046*shine*wrap;
 lightOut=nap*combed*(.778+.222*ao)+vec3(.67,.449,.284)*halo*u*u;
 lightOut+=sqrt(fiber)*vec3(.042,.039,.037)*shine*u;
 #endif
 // Single-sample paths rely on the filtered undercoat when a fibre is
 // smaller than a pixel. Avoid ordered dithering and disappearing points.
 if(hairSampling.y<.5) {
   lightOut=mix(nap,lightOut,resolve);
 }
 #ifdef FELINE
 lightOut*=.205+.795*smoothstep(.004,.139,r.y-furBase);
 #else
 lightOut*=shaftFalloff(tip.y)*(.645+.355*smoothstep(.004,.145,r.y-furBase));
 #endif
 #endif
 #ifndef SABLE
 lightOut*=.12+.88*smoothstep(.004,.15,r.y-furBase);
 #endif
 vAlong=u;
}`
const fs = `
varying vec3 lightOut;
#ifdef SABLE
uniform vec2 hairSampling;
varying float coverage;
#endif
void main(){
 gl_FragColor=vec4(lightOut,1.);
 #ifdef SABLE
 if(hairSampling.y>.5) gl_FragColor.a=coverage;
 #endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
function hairData(k, source, count, seed, groom) {
  const rng = random(seed),
    g = source.geometry
  const geo = k.own(new T.InstancedBufferGeometry())
  const roots = new Float32Array(count * 3),
    norms = new Float32Array(count * 3),
    dir = new Float32Array(count * 3),
    tone = new Float32Array(count * 3),
    width = new Float32Array(count * 2)
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 0.49, -1, 0, 0.49, 1, 0, 1, 0, 0], 3)
  )
  geo.setIndex([0, 1, 2, 1, 2, 3, 2, 3, 4])
  const verts = g.attributes.position,
    normals = g.attributes.normal,
    col = g.attributes.color
  const tri = g.index.array,
    dist = new Float32Array(tri.length / 3)
  const a = v(),
    b = v(),
    n = v(),
    q = v(),
    p = v(),
    flow = v(),
    tint = v()
  let area = 0
  for (let j = 0; j < tri.length; j += 3) {
    a.fromBufferAttribute(verts, tri[j])
    b.fromBufferAttribute(verts, tri[j + 1])
    q.fromBufferAttribute(verts, tri[j + 2])
    area += b.sub(a).cross(q.sub(a)).length() * 0.5
    dist[j / 3] = area
  }
  let num = 0,
    m = 0
  for (let j = 0; j < count; j++) {
    // Low-discrepancy sampling keeps every prefix evenly spread on the entire skin.
    // Changing instanceCount at a distance can then thin the coat without bald patches.
    const goal = ((j * 0.61803398875 + rng() * 0.000031) % 1) * area
    let lower = 0,
      upper = dist.length - 1
    while (lower < upper) {
      const halfway = (lower + upper) >> 1
      if (dist[halfway] < goal) lower = halfway + 1
      else upper = halfway
    }
    m = lower
    let u = rng(),
      v0 = rng()
    if (u + v0 > 1) {
      u = 1 - u
      v0 = 1 - v0
    }
    const bary = (dest, arr) =>
      dest
        .fromBufferAttribute(arr, tri[m * 3])
        .multiplyScalar(1 - u - v0)
        .addScaledVector(a.fromBufferAttribute(arr, tri[m * 3 + 1]), u)
        .addScaledVector(b.fromBufferAttribute(arr, tri[m * 3 + 2]), v0)
    bary(p, verts)
    bary(n, normals).normalize()
    bary(tint, col)
    const { x, y, z } = p
    // All orientations are visible during steering, street exploration and the walk to the river.
    flow.set(0, -1, 0)
    const settings = groom(x, y, z, flow, n)
    if (!settings) continue
    const [len, w, ao, loft = 0.33, frizz = 0.21, soft = false] = settings
    if (len < 0.0001) continue
    const kx = sin(x * 64 + y * 71 + sin(z * 104) * 0.85),
      ky = sin(z * 93 + y * 54 + sin(x * 104)),
      kz = cos(x * 76 - y * 59 + z * 38)
    flow.normalize()
    flow.x += (rng() - 0.5) * frizz + 0.092 * kx
    flow.y += (rng() - 0.5) * frizz + 0.083 * ky
    flow.z += (rng() - 0.5) * frizz + 0.091 * kz
    flow
      .addScaledVector(n, -flow.dot(n))
      .normalize()
      .addScaledVector(n, loft * (0.44 + 1.08 * rng()) + 0.069 * ky)
    flow.multiplyScalar(len * (0.63 + 0.55 * rng() + 0.12 * kx) * (rng() < 0.028 ? 1.52 : 1))
    const shine = soft
      ? 0.776 + rng() * 0.459 + 0.045 * kz + 0.031 * kx
      : 0.71 + rng() ** 2 * 1.18 + 0.12 * kz + 0.089 * kx
    const coat = rng() < 0.048
    if (coat) flow.multiplyScalar(soft ? 1.142 : 1.27)
    p.toArray(roots, num * 3)
    n.toArray(norms, num * 3)
    flow.toArray(dir, num * 3)
    tint.multiplyScalar(shine * (coat ? (soft ? 1.043 : 1.31) : 1)).toArray(tone, num * 3)
    width[num * 2] = w * (0.56 + rng() * 0.66)
    width[num * 2 + 1] = ao
    num++
  }
  for (const [key, buf] of [
    ['root', roots],
    ['normal0', norms],
    ['direction', dir],
    ['fiber', tone],
    ['weights', width]
  ])
    geo.setAttribute(key, new T.InstancedBufferAttribute(buf, key === 'weights' ? 2 : 3))
  geo.instanceCount = num
  return geo
}
export function brush(k, source, count, seed, groom, lights) {
  const geo = buildGeometry(k, 'hair:' + seed + ':' + count, () => hairData(k, source, count, seed, groom))
  const fur = mesh(
    source,
    geo,
    k.own(
      new T.ShaderMaterial({
        uniforms: { ...lights, furBase: { value: 0 } },
        vertexShader: vs,
        fragmentShader: fs,
        side: T.DoubleSide
      })
    )
  )
  const sampling = new T.Vector2(720, 0)
  fur.material.uniforms.hairSampling = { value: sampling }
  fur.onBeforeRender = (renderer) => {
    if (!fur.material.defines.SABLE) return
    const target = renderer.getRenderTarget()
    // Never leave fractional destination alpha in the browser compositor.
    // Direct-to-canvas passes use normal geometry coverage and the filtered
    // undercoat. Only the resolved lens buffer consumes coverage as alpha.
    const coverage = (target?.samples ?? 0) > 1
    sampling.set(target?.height ?? renderer.domElement.height, Number(coverage))
    fur.material.alphaToCoverage = coverage
  }
  fur.frustumCulled = false
  fur.userData.fibre = geo.instanceCount
  return fur
}
