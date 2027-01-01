import * as T from 'three'
import type { Kit } from '../../world/kit'

// One orthographic negative of the static waterfront at sunset. The same map
// is sampled from the main lens, the Huangpu, and the wet promenade.
const neg = new WeakMap<Kit, RakingLight>()
export function sunlight(k: Kit) {
  return neg.get(k)?.uniforms
}
export class RakingLight {
  private shadow
  private depth
  private lens = new T.OrthographicCamera(-122, 122, 82, -82, 0.5, 626)
  private ready = false
  readonly uniforms
  constructor(k: Kit) {
    const origin = new T.Vector3(-42, 22, 29)
    const axis = new T.Vector3(0.455, 0.411, -0.841).normalize()
    const width = 2048,
      height = 1536
    const z = new T.DepthTexture(width, height, T.UnsignedIntType)
    this.shadow = k.own(new T.WebGLRenderTarget(width, height, { depthTexture: z }))
    this.depth = k.own(new T.MeshDepthMaterial({ side: T.DoubleSide, colorWrite: false }))
    this.lens.position.copy(origin).addScaledVector(axis, 311)
    this.lens.lookAt(origin)
    this.lens.updateMatrixWorld()
    this.uniforms = {
      shadowFilm: { value: z },
      lightPV: {
        value: new T.Matrix4().multiplyMatrices(this.lens.projectionMatrix, this.lens.matrixWorldInverse)
      },
      sunPixel: { value: new T.Vector2(1 / width, 1 / height) }
    }
    neg.set(k, this)
  }
  invalidate() {
    this.ready = false
  }
  capture(renderer: T.WebGLRenderer, scene: T.Scene) {
    if (this.ready) return
    const was = renderer.getRenderTarget()
    const over = scene.overrideMaterial
    const muted: T.Object3D[] = []
    const clear = renderer.autoClear
    try {
      scene.traverse((obj) => {
        const material = (obj as T.Mesh<T.BufferGeometry, T.ShaderMaterial>).material
        // Exclude water, sky, animated rigs and alpha-cut sprigs. Their opaque
        // crown cores still cast. Never bind the shadow sampler to its own FBO.
        if (
          obj.visible &&
          (obj.userData.dynamic ||
            (material &&
              (!material.depthWrite ||
                material.transparent ||
                material.uniforms?.projection ||
                material.uniforms?.sprigs)))
        ) {
          obj.visible = false
          muted.push(obj)
        }
      })
      scene.overrideMaterial = this.depth
      renderer.autoClear = true
      renderer.setRenderTarget(this.shadow)
      renderer.render(scene, this.lens)
      this.ready = true
    } finally {
      renderer.autoClear = clear
      scene.overrideMaterial = over
      for (const obj of muted) obj.visible = true
      renderer.setRenderTarget(was)
    }
  }
}

export const irradiance = `
uniform sampler2D shadowFilm;
uniform mat4 lightPV;
uniform vec2 sunPixel;
const vec3 keyAxis=vec3(.4369,.3946,-.8075);
float visibility(vec3 point,vec3 normal){
  float bias=1.-max(0.,dot(normal,keyAxis));
  vec3 p=point+normal*(.093+.108*bias);
  vec3 q=(lightPV*vec4(p,1.)).xyz*.5+.5;
  vec3 crop=abs(q*2.-1.);
  float w=1.-smoothstep(.81,.996,max(crop.x,max(crop.y,crop.z)));
  if(w<.001)return 1.;
  vec2 o=sunPixel*(1.+bias*.55);
  float z=q.z-.00017-.00025*bias;
  vec4 depths=vec4(texture2D(shadowFilm,q.xy+o*vec2(.33,.72)).x,
                   texture2D(shadowFilm,q.xy+o*vec2(-.72,.33)).x,
                   texture2D(shadowFilm,q.xy+o*vec2(.72,-.33)).x,
                   texture2D(shadowFilm,q.xy+o*vec2(-.33,-.72)).x);
  float light=dot(smoothstep(vec4(z-.0004),vec4(z+.0003),depths),vec4(.25));
  return mix(1.,light,w);
}
`
