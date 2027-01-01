import * as T from 'three'
import { mesh, random, v } from '../kit'
import { ease } from './sculpt'
import { headroom } from './cap-fit'
import { velvetLight } from './velvet'

// The head is a surface net, with vertex colors, but no UVs or skin weights.
// Keep the comb, length and bald masks in its reference space. A small density
// tile is sampled in three planes so there is no UV pole under the chin.
export function combAt(x, y, z, normal, comb, eye) {
  const a = Math.abs(z)
  const front = ease(0.13, 0.3, x)
  const eyelid = ease(0.064, 0.087, Math.hypot(y - eye.y, a - eye.z))
  const muzzle = ease(0.107, 0.154, Math.hypot(a, (y + 0.115) * 0.94))
  const trim = ease(0.147, 0.086, y) * ease(-0.363, -0.284, y) * ease(0.007, 0.045, headroom(x, y, z))
  const weight = trim * (1 - front + front * eyelid * muzzle)
  if (weight <= 0.001) {
    comb.set(0, 0, 0)
    return 0
  }
  const cheek = ease(0.09, 0.263, a) * ease(-0.05, 0.222, x)
  const sweep = 0.041 * Math.sin(x * 64 + y * 53 + z * 19)
  comb.set(
    -1,
    -0.47 + 0.4 * front + 0.36 * cheek + sweep - 0.77 * ease(-0.126, -0.291, y),
    z * (1.24 + 2.06 * front)
  )
  comb.addScaledVector(normal, -comb.dot(normal)).normalize()
  const length = (0.0085 + 0.002 * cheek - 0.0028 * front) * weight
  comb.multiplyScalar(length).addScaledVector(normal, length * (0.54 + 0.12 * cheek))
  return weight
}
function dots(k) {
  const seed = random(7347)
  const size = 256
  const data = new Uint8Array(size * size * 2)
  for (let j = 0; j < data.length; j++) data[j] = Math.floor(seed() * 256)
  const tile = k.own(new T.DataTexture(data, size, size, T.RGFormat))
  tile.generateMipmaps = true
  tile.minFilter = T.LinearMipmapLinearFilter
  tile.magFilter = T.LinearFilter
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.needsUpdate = true
  return tile
}
const vertex =
  velvetLight +
  `
attribute vec4 groom;
uniform vec2 visibility;
uniform vec3 amber,cool;
varying vec3 vHome,blends,shade;
varying float density,facing,stepUp;
void main(){
  // The first three roots keep their position when the final coat comes in.
  float u=(float(gl_InstanceID)+.66)*.25;
  vec3 n=normalize(mat3(modelMatrix)*normal);
  vec3 pileRoot=position;
  vec4 p=modelMatrix*vec4(pileRoot+groom.xyz*u,1.);
  vec3 eye=normalize(cameraPosition-p.xyz);
  vec3 key=normalize(amber-p.xyz),sky=normalize(cool-p.xyz);
  facing=max(0.,dot(n,eye));
  vec3 glow=velvet(color,n,eye,key,sky);
  shade=glow*mix(vec3(.814,.79,.762),vec3(1.23,1.194,1.12),u);
  shade+=vec3(.08,.041,.016)*u*pow(1.-facing,2.5);
  shade*=shaftFalloff(p.y);
  vec3 a=normal*normal;
  a*=a;
  blends=a/max(.0001,a.x+a.y+a.z);
  vHome=position;
  density=groom.w*(gl_InstanceID==3?visibility.y:visibility.x);
  stepUp=u;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragment = `
uniform sampler2D grain;
varying vec3 vHome,blends,shade;
varying float density,facing,stepUp;
void main(){
  vec3 p=vHome*2.85;
  p+=.00345*sin(66.*vHome.yzx+vec3(1.1,1.3,2.1)*vHome.zxy*24.);
  vec2 plane=texture2D(grain,p.yz).rg*blends.x+
             texture2D(grain,p.zx).rg*blends.y+
             texture2D(grain,p.xy).rg*blends.z;
  float pitch=length(fwidth(p))*256.;
  float soft=smoothstep(1.35,4.5,pitch);
  float cut=mix(.31,.764,stepUp);
  float s=plane.r+(plane.g-.5)*.12;
  float a=smoothstep(cut-.094,cut+.094,s)*density;
  a*=1.-soft*.74;
  if(a<.035)discard;
  gl_FragColor=vec4(shade*(1.+.212*(plane.g-.5)),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export function headPile(k, skin, lights, eye) {
  const base = skin.geometry
  const { position, normal, color } = base.attributes
  const g = k.own(new T.InstancedBufferGeometry())
  const curve = new Float32Array(position.count * 4)
  const n = v(),
    d = v()
  for (let i = 0; i < position.count; i++) {
    n.fromBufferAttribute(normal, i)
    curve[i * 4 + 3] = combAt(position.getX(i), position.getY(i), position.getZ(i), n, d, eye)
    d.toArray(curve, i * 4)
  }
  const tris = base.index.array,
    indices = []
  for (let i = 0; i < tris.length; i += 3) {
    const a = tris[i],
      b = tris[i + 1],
      c = tris[i + 2]
    if (curve[4 * a + 3] || curve[4 * b + 3] || curve[4 * c + 3]) indices.push(a, b, c)
  }
  g.setIndex(indices)
  g.setAttribute('position', position)
  g.setAttribute('normal', normal)
  g.setAttribute('color', color)
  g.setAttribute('groom', new T.BufferAttribute(curve, 4))
  g.instanceCount = 0
  const visibility = new T.Vector2()
  const uniforms = { ...lights, grain: { value: dots(k) }, visibility: { value: visibility } }
  const mat = k.own(
    new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, vertexColors: true })
  )
  mat.alphaToCoverage = true
  const fur = mesh(skin, g, mat)
  fur.name = 'Fine pile'
  fur.userData.pile = 4
  // Three updates modelViewMatrix after Object3D.onBeforeRender but before
  // the material hook. Read it here so a cut cannot inherit the last lens.
  mat.onBeforeRender = (renderer, scene, camera) => {
    const target = renderer.getRenderTarget()
    if (!target || target.samples < 2) {
      g.instanceCount = 0
      visibility.set(0, 0)
      return
    }
    const m = fur.modelViewMatrix.elements
    const scale = Math.hypot(m[4], m[5], m[6])
    // A high-DPI phone can have twice as many samples across the same
    // small face. Reserve the extra shells for shots where the head is
    // actually large on screen. The guard hairs still use device pixels.
    const height = target.height / Math.max(1, renderer.getPixelRatio() / 1.15)
    const size =
      (height * Math.abs(camera.projectionMatrix.elements[5]) * 0.42 * scale) / Math.max(0.02, Math.abs(m[14]))
    visibility.set(ease(300, 377, size), ease(465, 543, size))
    g.instanceCount = visibility.y > 0 ? 4 : visibility.x > 0 ? 3 : 0
  }
  return fur
}
