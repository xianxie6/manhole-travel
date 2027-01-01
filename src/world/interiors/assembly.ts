import type { Tunnel } from '../tunnel'
import * as T from 'three'
import { Kit, group, v, pi, tau, mesh, random, type Obj } from '../kit'
import { colors, grain } from '../wet'
import type { Workshop, ClockUniform } from '../chambers'

/** All vertices are in assembly space until the instance matrix is applied.
 * The normal transform works for non-uniform scales of the moulded units. */
export const worldVertex = `
 varying vec2 st;
 varying vec3 world,axis,localP;
 void main(){
   st=uv; localP=position;
   mat4 placement=modelMatrix;
   #ifdef USE_INSTANCING
    placement=placement*instanceMatrix;
   #endif
   vec4 p=placement*vec4(position,1.);
   world=p.xyz;
   axis=normalize(transpose(inverse(mat3(placement)))*normal);
   gl_Position=projectionMatrix*viewMatrix*p;
 }`

/** Compile one structural bay or prop once. Upload transforms in a single
 * instanced mesh per material instead of a clone tree per rib, bolt and shelf. */
export function repeat(k: Kit, parent: Obj, part: T.Group, placement: T.Matrix4[]) {
  if (!placement.length) return []
  k.batch(part, false)
  part.updateMatrixWorld(true)
  const batches: T.InstancedMesh[] = []
  part.traverse((child) => {
    if (!(child instanceof T.Mesh) || child instanceof T.InstancedMesh) return
    const batch = k.own(new T.InstancedMesh(child.geometry, child.material, placement.length))
    const xform = new T.Matrix4()
    placement.forEach((m, i) => batch.setMatrixAt(i, xform.multiplyMatrices(m, child.matrixWorld)))
    batch.computeBoundingSphere()
    parent.add(batch)
    batches.push(batch)
  })
  return batches
}
/** Dense assemblies are instanced once and only the transforms near the
 * current metre post are updated on a cell change, in either direction. */
export function baySet(
  host: Tunnel,
  template: T.Group,
  stops: { s: number; m: T.Matrix4 }[],
  range: number,
  reflected = true
) {
  const { k, scene } = host
  const list = repeat(
    k,
    scene,
    template,
    stops.map((x) => x.m)
  )
  if (!reflected) host.mirror.special.push(...list)
  const data = list.map((obj) => obj.instanceMatrix.array.slice())
  const distance = host.stage.low ? range * 0.66 : range
  let prior = ''
  return (s: number, h: number) => {
    const cell = Math.floor(s * 0.34)
    const key = cell + ':' + (host.ride.turn > 0 ? 0 : h)
    if (prior === key) return
    prior = key
    const indices: number[] = []
    for (let i = 0; i < stops.length; i++) {
      const gap = (stops[i].s - s) * h
      if ((gap > -14 && gap < distance) || (host.ride.turn > 0 && Math.abs(gap) < distance)) indices.push(i)
    }
    for (let i = 0; i < list.length; i++) {
      const obj = list[i],
        arr = data[i]
      obj.visible = !!indices.length
      obj.count = indices.length
      if (!indices.length) continue
      for (let j = 0; j < indices.length; j++) {
        const src = indices[j] * 16
        obj.instanceMatrix.array.set(arr.subarray(src, src + 16), j * 16)
      }
      obj.instanceMatrix.needsUpdate = true
    }
  }
}

export function transform(x: number, y: number, z: number, heading = 0, scale = 1) {
  const mat = new T.Matrix4().makeRotationY(heading)
  mat.scale(v(scale, scale, scale))
  return mat.setPosition(x, y, z)
}
export function rail(
  k: Kit,
  g: Obj,
  metal: T.Material,
  span: number,
  x: number,
  y: number,
  z: number,
  high = 1.15
) {
  const a = group(g, x, y, z)
  for (let i = 0; i < 2; i++) k.box(a, metal, 0.059, 0.061, span, 0, (i + 1) * high * 0.5)
  const n = Math.ceil(span / 1.71)
  for (let i = 0; i <= n; i++) k.box(a, metal, 0.066, high, 0.064, 0, high * 0.5, span * (i / n - 0.5))
  return a
}
export function hexFlange(
  k: Kit,
  p: Obj,
  iron: T.Material,
  copper: T.Material,
  r: number,
  z: number,
  bolts = 10
) {
  const b = group(p, 0, 0, z)
  for (const dir of [-1, 1])
    k.cyl(b, iron, r * 1.237, r * 1.237, 0.13 * r, 0, 0, 0.098 * r * dir, 24).rotation.x = pi / 2
  k.cyl(b, copper, r * 1.164, r * 1.164, 0.098 * r, 0, 0, 0, 24).rotation.x = pi / 2
  for (let j = 0; j < bolts; j++) {
    const a = (tau * j) / bolts
    k.cyl(
      b,
      copper,
      0.06 * r,
      0.067 * r,
      r * 0.457,
      r * 1.118 * Math.cos(a),
      r * 1.118 * Math.sin(a),
      0,
      6
    ).rotation.x = pi / 2
  }
  return b
}

/** Perspective lit mist from a real rectangular opening. Each nested shaft
 * follows the window normal down to the receiving surface, with a soft edge. */
export function skylight(
  set: Workshop,
  clock: ClockUniform,
  point: T.Vector3,
  drop: T.Vector3,
  w: number,
  h: number,
  strength: number,
  seed: number
) {
  const color = new T.Color(
    set.track.type === 'quarry'
      ? 0xffce83
      : set.track.type === 'grove'
        ? 0xeaffbd
        : set.track.type === 'lock'
          ? 0x84e8ed
          : 0xe1efff
  )
  const { k, mirror, scene } = set
  const rng = random(seed)
  const src = group(scene, point.x, point.y, point.z)
  const axis = v(0, 1, 0).cross(drop).normalize()
  const across = v().crossVectors(axis, drop).normalize()
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (let j = 0; j < 42; j++) {
    const x = (rng() - 0.5) * w,
      y = (rng() - 0.5) * h
    const wide = j < 5
    const half = wide ? 0.43 + 0.25 * rng() : 0.018 + 0.066 * rng()
    const origin = wide ? v() : v().addScaledVector(axis, x).addScaledVector(across, y)
    const factor = wide ? 2.6 + rng() : 1.4 + 4 * rng()
    const n = wide ? 18 : 5
    for (let i = 0; i <= n; i++) {
      const a = (tau * i) / n
      const offset = v()
        .addScaledVector(axis, half * Math.cos(a) * (wide ? w : 0.84))
        .addScaledVector(across, half * Math.sin(a) * (wide ? h : 0.83))
      const p = origin.clone().add(offset)
      const q = p.clone().multiplyScalar(factor).add(drop)
      const c = pos.length / 3
      pos.push(...p.toArray(), ...q.toArray())
      uv.push(j + i / n, 0, j + i / n, 1)
      if (i) idx.push(c - 2, c - 1, c, c, c - 1, c + 1)
    }
  }
  const geo = k.own(new T.BufferGeometry())
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  const ray = k.own(
    new T.ShaderMaterial({
      uniforms: { clock, tint: { value: color }, strength: { value: strength } },
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader: `varying vec2 q;varying float range;
   void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);range=length(p.xyz);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `uniform float clock,strength;uniform vec3 tint;
    varying vec2 q;varying float range;${grain}
    void main(){
     float haze=.53+.53*noise(vec2(q.y*3.5-clock*.322,q.x*1.44))+.26*noise(q*vec2(6.41,14.)+clock*.34);
     float wall=(1.-smoothstep(26.,73.,range))*smoothstep(1.,4.,range);
     float density=strength*pow(max(0.,1.-q.y),1.82)*(.68+.36*haze);
     float stripes=.62+.38*cos(q.x*3.42);
     float a=wall*density*(q.x<5.?.032:.073*stripes);
     gl_FragColor=vec4(tint*haze,a);
     ${colors}
    }`
    })
  )
  const glow = mesh(src, geo, ray)
  mirror.special.push(glow)
  return src
}

/** Pool of slowly moving mist at the water line. Only a handful of soft
 * ribbons are drawn, and their density decays at the viewer. */
export function lowMist(
  set: Workshop,
  clock: ClockUniform,
  from: number,
  to: number,
  w: number,
  h: number,
  strength: number
) {
  const { k, scene, mirror } = set
  const rng = random(712)
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (let z = from - 4; z > to; z -= 7 + rng() * 3) {
    const height = h * (0.62 + 0.91 * rng())
    const skew = rng() * 5 - 2.5
    const i = positions.length / 3
    positions.push(-w, -0.14, z, w, -0.14, z + skew, -w, height, z, w, height, z + skew)
    uv.push(0, 0, 1, 0, 0, 1, 1, 1)
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  }
  const g = k.own(new T.BufferGeometry())
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  const m = k.own(
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: { clock, strength: { value: strength } },
      vertexShader: `varying vec2 st;varying vec3 world;void main(){st=uv; world=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;varying vec3 world;uniform float clock,strength;${grain}
   void main(){
    float a=distance(world,cameraPosition);
    vec2 uv=vec2(world.x*.448,world.y*1.92)+world.z*2.;
    float puff=noise(uv*vec2(.47,.53)+clock*.21)*.61+noise(uv*1.53-clock*.315)*.21+.18*noise(uv*3.4+.47*clock);
    float shadow=smoothstep(2.,13.,a)*(1.-smoothstep(33.,74.,a));
    float outfall=pow(max(1.-st.y,0.),1.7)*shadow*strength;
    gl_FragColor=vec4(.478,.681,.83,smoothstep(.18,.816,puff)*outfall);
    ${colors}
   }`
    })
  )
  const obj = mesh(scene, g, m)
  mirror.special.push(obj)
  return obj
}
