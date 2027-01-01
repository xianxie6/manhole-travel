import * as T from 'three'
import { Kit, v } from './kit'
import type { Stage } from './stage'

export const grain = `
float hash(vec2 p) {
 vec3 q=fract(vec3(p.xyx)*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 a=floor(p), b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),b.x),b.y);
}`
const baseVertex = `
 uniform mat4 reflectionVP;
 varying vec4 projected;
 varying vec2 local;
 varying vec3 world;
 void main(){
   local=uv;
   vec4 pos=modelMatrix*vec4(position,1.);
   world=pos.xyz;
   projected=reflectionVP*pos;
   gl_Position=projectionMatrix*viewMatrix*pos;
 }
`
export const colors = `
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
const fshader = `
 uniform sampler2D reflectTex;
 uniform sampler2D paving;
 uniform float now;
 uniform float mode;
 uniform float flow;
 uniform vec3 tone;
 uniform vec3 mist;
 uniform float fogPower;
 uniform vec2 hero;
 uniform bool simple;
 varying vec4 projected;
 varying vec2 local;
 varying vec3 world;
 ${grain}
 void main(){
  vec3 view=world-cameraPosition;
  float dist=length(view);
  vec2 grid=world.xz;
  bool pool=mode>1.5;
  bool underground=mode<.5;
  vec2 uv=underground?local*vec2(.155,.145):grid*.215;
  vec3 rock=texture2D(paving,uv).rgb;
  float coarse=noise(grid*1.1);
  float fine=noise(grid*25.);
  float reflectivity=clamp(1.-abs(view.y)/dist,0.,1.);
  vec2 p=projected.xy/projected.w*.5+.5;
  vec2 ripple;
  float puddles=clamp(noise(grid*.43)*.86+coarse*.31+.17*fine,0.,1.);
  if(pool){
    float s=noise(vec2(grid.x*2.2+now*.73,grid.y*7.+now*1.1))-.5;
    float w=noise(vec2(grid.x*1.1-now*.5,grid.y*15.+now*.79))-.5;
    ripple=vec2(.009*s,.022*s+.005*w)/(1.+dist*.005);
    rock=mix(tone*.13,tone*.29,.5+.4*w+.38*s);
  }else{
    ripple=(vec2(coarse+.6*fine,noise(grid*4.)+fine*.66)-.82)*.008;
    ripple+=vec2(rock.r-.14,rock.b-.19)*vec2(.004,.027);
    rock*=tone*(.55+fine*.21+coarse*.35);
  }
  vec3 base;
  if(underground){
    float strip=abs(local.x);
    float beat=.5+.5*cos((local.y-3.)*.523599);
    rock*=vec3(.64,.91,1.16)*(.4+beat);
    vec3 edge=vec3(.025,.47,.65)*pow(smoothstep(2.1,3.11,strip),3.)*(.7+beat);
    vec3 amber=vec3(1.,.31,.04)*smoothstep(2.82,3.16,strip)*pow(max(0.,1.-abs(fract(local.y/3.)-.25)*3.),4.);
    rock+=edge+amber;
  }
  float fresnel=pow(reflectivity,3.);
  vec3 reflected=texture2D(reflectTex,clamp(p+ripple,.002,.998)).rgb;
  if(simple)reflected=mix(tone*.19,mist,.56)+vec3(.31,.135,.06)*pow(max(0.,sin(grid.x*2.3+fine*.3)),14.);
  float wet=pool?.66+.21*fresnel:(.085+.34*fresnel)*smoothstep(.11,.94,puddles+.055);
  if(underground)wet=.26+fresnel*.34+puddles*.11;
  base=mix(rock,reflected,wet);
  if(flow>=0.){
    float bend=sin(local.y*.58)*.32+noise(grid)*.22;
    float water=flow*(1.-smoothstep(1.15*flow,1.68*flow+.02,abs(local.x+bend)));
    vec3 sand=vec3(.36,.166,.063)*(.32+noise(grid*7.3)*.35+coarse*.62)*(.58+fine*.64);
    float rays=.28+pow(max(0.,cos((local.y-2.)*.52359)),2.);
    vec3 stream=reflected*.58+vec3(.021,.087,.095)*(.4+noise(vec2(grid.x*6.,grid.y-now*2.1)*3.));
    base=mix(sand*rays,stream,water);
  }
  if(pool)base+=vec3(.06,.15,.17)*pow(max(0.,fine*.61+coarse*.45),7.)/(1.+dist*.22);
  float nearHero=length(world.xz-hero);
  if(underground){
    base+=vec3(.52,.16,.01)*exp(-nearHero*2.3)*(.53+fine);
    base+=vec3(.054,.103,.106)*exp(-nearHero*.49);
  }
  float fogFactor=1.-exp(-fogPower*fogPower*dist*dist);
  gl_FragColor=vec4(mix(base,mist,fogFactor),1.);
  ${colors}
 }
`

/** One planar capture per frame serves water and adjacent rain-damp pavement. */
export class Mirror {
  target: T.WebGLRenderTarget
  reflected = new T.PerspectiveCamera()
  special: T.Object3D[] = []
  params: {
    now: { value: number }
    hero: { value: T.Vector2 }
    reflectionVP: { value: T.Matrix4 }
    simple: { value: boolean }
  }
  vw = 0
  vh = 0
  constructor(
    public k: Kit,
    public stage: Stage,
    public scene: T.Scene,
    public planeY = 0
  ) {
    this.target = k.own(
      new T.WebGLRenderTarget(512, 288, {
        type: stage.renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
        depthBuffer: true
      })
    )
    this.params = {
      now: { value: 0 },
      hero: { value: new T.Vector2(1e5, 1e5) },
      reflectionVP: { value: new T.Matrix4() },
      simple: { value: false }
    }
  }
  material(mode: number, tone: string, mist: T.Color, fogPower: number) {
    const map = mode === 0 ? this.stage.sources.steel : this.stage.sources.bluestone
    return this.k.own(
      new T.ShaderMaterial({
        uniforms: {
          ...this.params,
          reflectTex: { value: this.target.texture },
          paving: { value: map },
          mode: { value: mode },
          flow: { value: -1 },
          tone: { value: new T.Color(tone) },
          mist: { value: mist },
          fogPower: { value: fogPower }
        },
        vertexShader: baseVertex,
        fragmentShader: fshader,
        side: T.DoubleSide
      })
    )
  }
  capture(r: T.WebGLRenderer, cam: T.PerspectiveCamera) {
    const simple = this.stage.settings.quality === 'low'
    this.params.simple.value = simple
    if (simple) return
    const size = this.stage.low ? 0.3 : this.stage.mobile ? 0.42 : 0.55
    const w = Math.min(1250, Math.floor(r.domElement.width * size)),
      h = Math.min(1150, Math.floor(r.domElement.height * size))
    if (this.vw !== w || this.vh !== h) {
      this.target.setSize(Math.max(1, w), Math.max(1, h))
      this.vw = w
      this.vh = h
    }
    const mirror = this.reflected,
      y = this.planeY
    mirror.copy(cam, false)
    mirror.position.y = 2 * y - cam.position.y
    const target = cam.getWorldDirection(v()).add(cam.position)
    target.y = 2 * y - target.y
    mirror.up.set(0, -1, 0)
    mirror.lookAt(target)
    mirror.updateMatrixWorld()
    this.params.reflectionVP.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    // Clip everything below the reflection plane with an oblique near plane.
    const clip = new T.Plane(v(0, 1, 0), -y).applyMatrix4(mirror.matrixWorldInverse)
    const plane = new T.Vector4(clip.normal.x, clip.normal.y, clip.normal.z, clip.constant)
    const p = mirror.projectionMatrix.elements
    const q = new T.Vector4(
      (Math.sign(plane.x) + p[8]) / p[0],
      (Math.sign(plane.y) + p[9]) / p[5],
      -1,
      (1 + p[10]) / p[14]
    )
    plane.multiplyScalar(2 / plane.dot(q))
    p[2] = plane.x
    p[6] = plane.y
    p[10] = plane.z + 1
    p[14] = plane.w
    const target0 = r.getRenderTarget()
    const flags = this.special.map((o) => o.visible)
    this.special.forEach((o) => (o.visible = false))
    try {
      r.setRenderTarget(this.target)
      r.render(this.scene, mirror)
    } finally {
      r.setRenderTarget(target0)
      this.special.forEach((o, i) => (o.visible = flags[i]))
    }
  }
}
