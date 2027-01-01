import { sunlight } from './sun'
import { localTexture } from '../../world/upload'
import * as T from 'three'
import { Kit, v, triangles } from '../../world/kit'
import { art } from '../../ui/controls'
import { hash } from '../shell'

export { Kit, group, v, pi, tau, triangles, random, drawTex } from '../../world/kit'
export { hash }
export type SceneMaps = Record<string, T.Texture>
export type NumberField = { value: number }
export const V = T.Vector3
export const mix = T.MathUtils.lerp
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const ramp = (x: number, a: number, b: number) => clamp((x - a) / (b - a))
export const smooth = (x: number, a = 0, b = 1) => {
  const t = ramp(x, a, b)
  return t * t * (3 - 2 * t)
}
export function flightMap(name: string) {
  return localTexture(art(name)).then((t) => {
    // These film shaders operate in display space and sample the source data directly.
    t.wrapS = t.wrapT = T.MirroredRepeatWrapping
    t.anisotropy = 4
    return t
  })
}
const up = v(0, 1, 0),
  towards = v(0, 0, 1)
const rotator = new T.Quaternion()
const unit = new T.Quaternion()
type Axis = T.Quaternion | number
const tint = (hex: number) => new T.Color().setHex(hex, T.LinearSRGBColorSpace)
type Stamp = { shape: T.BufferGeometry; material: T.Material; transforms: T.Matrix4[]; color: T.Color[] }

/** One draw per material and profile. Transforms are relative to the section to let
 * trains, lock gates and bridge parts move without rebuilding their bolts. */
export class Stock {
  private batches = new Map<string, Stamp>()
  constructor(
    readonly kit: Kit,
    public metal: T.Material
  ) {}
  put(
    shape: T.BufferGeometry,
    material: T.Material,
    color: number,
    p: T.Vector3,
    scale: T.Vector3,
    turn: Axis = unit
  ) {
    const key = shape.uuid + material.uuid
    let b = this.batches.get(key)
    if (!b) {
      b = { shape, material, transforms: [], color: [] }
      this.batches.set(key, b)
    }
    const q = typeof turn === 'number' ? rotator.setFromAxisAngle(up, turn) : turn
    b.transforms.push(new T.Matrix4().compose(p, q, scale))
    b.color.push(tint(color))
  }
  box(col: number, w: number, h: number, d: number, p: T.Vector3, q: Axis = unit, m = this.metal) {
    this.put(
      this.kit.shape('stock-box', () => new T.BoxGeometry()),
      m,
      col,
      p,
      v(w, h, d),
      q
    )
  }
  bar(col: number, r: number, a: T.Vector3, b: T.Vector3, n = 8, m = this.metal) {
    const diff = b.clone().sub(a)
    this.put(
      this.kit.shape('stock-bar' + n, () => new T.CylinderGeometry(1, 1, 1, n)),
      m,
      col,
      a.clone().lerp(b, 0.5),
      v(r, diff.length(), r),
      rotator.setFromUnitVectors(up, diff.normalize())
    )
  }
  beam(col: number, w: number, h: number, a: T.Vector3, b: T.Vector3, m = this.metal) {
    const diff = b.clone().sub(a)
    const len = diff.length()
    // A 180 degree quaternion is singular. Reversing a rectangular beam is safe.
    if (diff.z < 0) diff.negate()
    this.box(col, w, h, len, a.clone().lerp(b, 0.5), rotator.setFromUnitVectors(towards, diff.normalize()), m)
  }
  ball(col: number, p: T.Vector3, x: number, y = x, z = x, n = 10, m = this.metal) {
    this.put(
      this.kit.shape('stock-ball' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.62))),
      m,
      col,
      p,
      v(x, y, z)
    )
  }
  // Turn a machined profile about its own local z axis; points are radius, forward offset.
  collar(col: number, p: T.Vector3, axis: T.Vector3, r: number, profile: number[][], n = 36, m = this.metal) {
    const shape = this.kit.shape('stock-ring' + n + ':' + profile.join(':'), () => {
      const g = new T.LatheGeometry(
        profile.map(([r, z]) => new T.Vector2(r, z)),
        n
      )
      return g.rotateX(Math.PI / 2)
    })
    this.put(shape, m, col, p, v(r, r, r), rotator.setFromUnitVectors(towards, axis))
  }
  bake(parent: T.Object3D) {
    for (const b of this.batches.values()) {
      const ins = this.kit.own(new T.InstancedMesh(b.shape, b.material, b.color.length))
      b.transforms.forEach((a, i) => {
        ins.setMatrixAt(i, a)
        ins.setColorAt(i, b.color[i])
      })
      ins.userData.stock = true
      ins.computeBoundingSphere()
      parent.add(ins)
    }
    this.batches.clear()
  }
}

export const vertex = `
varying vec3 pos,N,C,localP,extent;
varying vec2 st;
void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  localP=position;
  extent=vec3(1.);
  st=uv;
  C=vec3(1.);
  #ifdef USE_COLOR
    C=color;
  #endif
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 i=mat3(instanceMatrix);
    extent=vec3(length(i[0]),length(i[1]),length(i[2]));
    n/=vec3(dot(i[0],i[0]),dot(i[1],i[1]),dot(i[2],i[2]));
    n=i*n;
    #ifdef USE_INSTANCING_COLOR
      C*=instanceColor;
    #endif
  #endif
  pos=(modelMatrix*p).xyz;
  N=normalize(mat3(modelMatrix)*n);
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
export const inputs = `
varying vec3 pos,N,C,localP,extent;
varying vec2 st;
uniform sampler2D steel,stone,basalt;
uniform float time;
${hash}
vec3 triPlanar(sampler2D map,vec3 p,vec3 n){
  vec3 w=n*n;w*=w;w=w/max(.00001,w.x+w.y+w.z);
  return texture2D(map,p.yz).rgb*w.x+texture2D(map,p.zx).rgb*w.y+texture2D(map,p.xy).rgb*w.z;
}
vec3 emboss(vec3 p,vec3 n,float h,float strength){
  vec3 s=dFdx(p), t=dFdy(p);
  vec3 r1=cross(t,n),r2=cross(n,s);
  float d=dot(s,r1);
  vec3 u=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);
  return normalize(n*max(.000000001,abs(d))-strength*u);
}
float luma(vec3 c){return dot(c,vec3(.27,.6,.13));}
`

export function surface(
  kit: Kit,
  maps: SceneMaps,
  time: NumberField,
  frag: string,
  extra: Record<string, T.IUniform> = {},
  args: T.ShaderMaterialParameters = {}
) {
  return kit.own(
    new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: inputs + frag,
      uniforms: {
        steel: { value: maps.steel },
        stone: { value: maps.bluestone },
        basalt: { value: maps.basalt },
        time,
        ...sunlight(kit),
        ...extra
      },
      ...args
    })
  )
}

/** Pipe and catwalk cross-sections stay vertical along the curve. Parallel transport
 * via Frenet frames would roll the guard rail upside down at the second bend. */
export class Survey {
  curve: T.CatmullRomCurve3
  length: number
  constructor(points: number[][], loop = false) {
    this.curve = new T.CatmullRomCurve3(
      points.map((p) => v(...p)),
      loop
    )
    this.curve.arcLengthDivisions = 900
    this.length = this.curve.getLength()
  }
  sample(d: number) {
    const f = clamp(d / this.length)
    const p = this.curve.getPointAt(f)
    const a = this.curve.getTangentAt(f)
    const x = a.clone().cross(up).normalize()
    const y = x.clone().cross(a).normalize()
    const xyz = (right = 0, above = 0, along = 0) =>
      p.clone().addScaledVector(x, right).addScaledVector(y, above).addScaledVector(a, along)
    return { p, a, x, y, xyz }
  }
  run(kit: Kit, parent: T.Object3D, material: T.Material, r: number, steps: number, n: number, dx = 0, dy = 0) {
    const pos: number[] = [],
      tex: number[] = [],
      ix: number[] = [],
      nor: number[] = []
    for (let j = 0; j <= steps; j++) {
      const d = (this.length * j) / steps
      const { x, y, xyz } = this.sample(d)
      const q = xyz(dx, dy)
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2
        const e = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t))
        const k = pos.length / 3
        pos.push(...q.clone().addScaledVector(e, r).toArray())
        nor.push(...e.toArray())
        tex.push(d, i / n)
        if (i * j) ix.push(k - n - 2, k - 1, k, k, k - n - 1, k - n - 2)
      }
    }
    const obj = new T.Mesh(kit.own(triangles(pos, tex, ix, nor)), material)
    parent.add(obj)
    return obj
  }
}

/** Perspective-correct luminous windows and tiny yard lights in a single batch. */
export class Beacons {
  private p: number[] = []
  private rgba: number[] = []
  add(pt: T.Vector3, diameter: number, col = 0xffae59, power = 1) {
    this.p.push(...pt.toArray())
    this.rgba.push(...tint(col).multiplyScalar(power).toArray(), diameter)
  }
  bake(k: Kit, root: T.Object3D) {
    const g = k.own(new T.BufferGeometry())
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('lamp', new T.Float32BufferAttribute(this.rgba, 4))
    const mat = k.own(
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `attribute vec4 lamp; varying vec3 tint;
      uniform float size;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float rad=lamp.w*projectionMatrix[1][1]*size/max(.001,-p.z);
        gl_PointSize=clamp(rad,2.5,225.);
        tint=lamp.xyz*min(1.,rad*.4)*smoothstep(.0,lamp.w*.21,-p.z);
      }`,
        fragmentShader: `varying vec3 tint;
      void main(){
        vec2 q=gl_PointCoord-.5; float r=dot(q,q);
        float a=exp(-r*29.)*.15+exp(-r*179.)*.45+exp(-r*1100.)*1.35;
        gl_FragColor=vec4(tint*a,1.);
      }`,
        uniforms: { size: { value: 480 } }
      })
    )
    const cloud = new T.Points(g, mat)
    const size = new T.Vector4()
    cloud.onBeforeRender = (r) => {
      mat.uniforms.size.value = r.getCurrentViewport(size).w * 0.5
    }
    cloud.renderOrder = 2
    root.add(cloud)
  }
}
