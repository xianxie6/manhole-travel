import { programsReady } from '../../world/preheat'
import * as T from 'three'
import type { Settings } from '../../game/save'
import { Kit, hash, smooth } from './construction'

/** Real shutter trails from current depth and the last camera transform.
 * Thin steel edges keep their leading edge. No radial zoom or painted streaks. */
export class Shutter {
  private plate: T.WebGLRenderTarget
  private screen = new T.Scene()
  private highlights = new T.Scene()
  private soft: T.WebGLRenderTarget
  quality: Settings['quality'] = 'auto'
  private unproject = new T.Matrix4()
  private lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private elapsed = -1
  private last = new T.Matrix4()
  private inverse = new T.Matrix4()
  private relative = new T.Matrix4()
  private size = new T.Vector2()
  private uniforms
  constructor(k: Kit) {
    this.plate = k.own(
      new T.WebGLRenderTarget(8, 8, { depthTexture: new T.DepthTexture(8, 8, T.UnsignedIntType) })
    )
    this.soft = k.own(
      new T.WebGLRenderTarget(4, 4, {
        depthBuffer: false,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter
      })
    )
    this.uniforms = {
      fringe: { value: this.soft.texture },
      scatter: { value: 0 },
      depthScale: { value: 0 },
      image: { value: this.plate.texture },
      depth: { value: this.plate.depthTexture },
      warp: { value: this.relative },
      px: { value: new T.Vector2() },
      age: { value: 0 },
      expose: { value: 0 },
      alpha: { value: 1 },
      veil: { value: 0 },
      black: { value: 0 },
      grain: { value: 0 }
    }
    const vertexShader = 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}'
    const screen = k.own(new T.PlaneGeometry(2, 2))
    const bright = k.own(
      new T.ShaderMaterial({
        vertexShader,
        depthTest: false,
        depthWrite: false,
        uniforms: { image: this.uniforms.image, px: this.uniforms.px },
        fragmentShader: `
      uniform sampler2D image;
      uniform vec2 px;
      varying vec2 st;
      vec3 knee(vec2 p){
        vec3 c=texture2D(image,p).rgb;
        float energy=dot(c,vec3(.329,.579,.092));
        return c*c*smoothstep(.591,.98,energy);
      }
      void main(){
        // Extract after the forward pass. The shutter target is display-referred.
        vec2 d=px*vec2(.79,1.167);
        vec2 e=vec2(d.y,-d.x);
        gl_FragColor=vec4((knee(st+d)+knee(st-d)+knee(st+e)+knee(st-e))*.25,1.);
      }`
      })
    )
    this.highlights.add(new T.Mesh(screen, bright))
    const mat = k.own(
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        uniforms: this.uniforms,
        vertexShader,
        fragmentShader: `
      uniform sampler2D image,depth,fringe;
      uniform float scatter,depthScale;
      uniform mat4 warp;
      uniform vec2 px;
      uniform float age,expose,alpha,veil,black,grain;
      varying vec2 st;
      ${hash}
      float depthAt(vec2 at){
        return max(1.e-7,1.-texture2D(depth,at).x+depthScale);
      }
      float joint(float invZ,vec2 offset){
        // A pair with opposite slopes cancels on an ordinary flat surface.
        // Do not darken the sky or draw an outline on a disoccluded edge.
        float a=depthAt(st+offset)/invZ-1.;
        float b=depthAt(st-offset)/invZ-1.;
        float u=max(abs(a),abs(b));
        return smoothstep(.003,.053,a+b)*(1.-smoothstep(.102,.311,u));
      }
      void main(){
        vec3 c=texture2D(image,st).rgb;
        float z=texture2D(depth,st).x;
        float invZ=max(1.e-7,1.-z+depthScale);
        float rand=hash21(gl_FragCoord.xy+fract(age*23.411)*571.)-.5;
        if(expose>0.){
          vec4 old=warp*vec4(vec3(st,z)*2.-1.,1.);
          vec2 v=(old.xy/max(old.w,.0002)*.5+.5-st)*expose;
          float speed=length(v/px);
          v*=min(1.,64./max(.01,speed));
          if(speed>1.12){
            vec3 accum=c*c;
            float weight=1.;
            for(int i=0;i<9;i++){
              float t=(float(i)+rand*.671)*.117-.284;
              vec2 coord=clamp(st+v*t,px,1.-px);
              vec3 sampleRGB=texture2D(image,coord).rgb;
              float gap=abs(depthAt(coord)/invZ-1.);
              float coverage=1.-.872*smoothstep(.123,.685,gap);
              float w=coverage*(1.-.631*t*t);
              accum+=sampleRGB*sampleRGB*w;
              weight+=w;
            }
            c=sqrt(accum/weight);
          }
        }
        if(scatter>.0){
          float ao=joint(invZ,px*vec2(3.3,1.3))+joint(invZ,px*vec2(-1.3,3.3));
          ao+=.64*(joint(invZ,px*vec2(7.43,-3.11))+joint(invZ,px*vec2(3.11,7.43)));
          c*=1.-.052*ao*smoothstep(.0000007,.000136,invZ)*scatter;
          vec3 lantern=texture2D(fringe,st,2.14).rgb*.44+texture2D(fringe,st,3.72).rgb*.349+texture2D(fringe,st,5.67).rgb*.211;
          float contact=dot(c,vec3(.234,.624,.142));
          c+=lantern*vec3(.173,.131,.088)*(1.106-.819*contact)*scatter;
          // Gentle compression around the sun leaves cloud colour in the halo.
          c-=max(c-.865,vec3(0.))*.118;
          c+=vec3(.034,.042,.047)*max(.0,.292-contact);
        }
        if(veil>.0){
          vec2 p=st*vec2(3.2,1.93)+vec2(17.2,age*2.31);
          float cloud=fbm(p+fbm(p*.92)*1.9)*.72+fbm(p*3.7)*.28;
          float h=clamp(veil+(cloud-.5)*4.*veil*(1.-veil),.0,1.);
          c=mix(c,vec3(.711,.773,.842)+vec3(.24,.19,.17)*(cloud-.315)+.05*st.y,h);
        }
        c=mix(c,vec3(.012,.019,.031),black);
        c*=1.-.31*dot(st-.5,st-.5);
        gl_FragColor=vec4(c+rand*grain,alpha);
      }`
      })
    )
    this.screen.add(new T.Mesh(screen, mat))
  }
  invalidate() {
    this.elapsed = -1
  }
  warm(r: T.WebGLRenderer, layers: T.Scene[], camera: T.PerspectiveCamera) {
    const current = r.getRenderTarget()
    try {
      r.compile(this.screen, this.lens)
      r.compile(this.highlights, this.lens)
      r.setRenderTarget(this.plate)
      for (const scene of layers) r.compile(scene, camera)
      return programsReady(r)
    } finally {
      r.setRenderTarget(current)
    }
  }
  draw(
    r: T.WebGLRenderer,
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    t: number,
    amount = 1,
    veil = 0,
    black = 0,
    cut = false
  ) {
    const tb = r.getRenderTarget()
    const u = this.uniforms
    const { x, y } = r.getDrawingBufferSize(this.size)
    const low = this.quality === 'low'
    const factor = Math.min(
      1,
      Math.sqrt((low ? 1070000 : this.quality === 'high' ? 3310000 : 2380000) / (x * y))
    )
    const w = Math.round(x * factor),
      h = Math.round(y * factor)
    // Don't carry multisample buffers over to a low-power setting or portrait.
    const samples =
      !low && w > h && (this.quality === 'high' || w * h < 2380000) && r.capabilities.maxSamples >= 4 ? 2 : 0
    if (this.plate.samples !== samples) {
      this.plate.dispose()
      this.plate.samples = samples
      this.elapsed = -1
    }
    if (this.plate.width !== w || this.plate.height !== h) this.elapsed = -1
    this.plate.setSize(w, h)
    if (!low) this.soft.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2))
    const dt = t - this.elapsed
    this.elapsed = t
    this.inverse.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    this.relative.multiplyMatrices(this.last, this.unproject.copy(this.inverse).invert())
    this.last.copy(this.inverse)
    u.px.value.set(1 / w, 1 / h)
    u.alpha.value = amount
    u.age.value = t
    u.veil.value = veil
    u.black.value = black
    u.grain.value = 0.011
    u.depthScale.value = camera.near / (camera.far - camera.near)
    u.scatter.value = low ? 0 : 1
    u.expose.value = dt <= 0 || dt > 0.14 || cut ? 0 : Math.min(0.71, 0.0095 / dt) * smooth(t, 0.0, 0.18)
    const clear = r.autoClear
    try {
      r.setRenderTarget(this.plate)
      r.render(scene, camera)
      if (!low) {
        r.setRenderTarget(this.soft)
        r.render(this.highlights, this.lens)
      }
      r.setRenderTarget(tb)
      r.autoClear = amount >= 1
      r.render(this.screen, this.lens)
    } finally {
      r.autoClear = clear
      r.setRenderTarget(tb)
    }
  }
}
