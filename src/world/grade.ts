import * as T from 'three'

const vert = `varying vec2 t; void main(){t=uv;gl_Position=vec4(position.xy,0.,1.);}`
const bright = `
varying vec2 t;
uniform sampler2D source;
uniform vec2 pixel;
void main(){
 vec3 x=vec3(0.);
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
   vec3 b=texture2D(source,t+pixel*vec2(float(i),float(j))*1.4).rgb;
   x+=min(vec3(5.),b)*smoothstep(.59,2.21,max(max(b.r,b.g),b.b));
 }
 gl_FragColor=vec4(x/9.,1.);
}
`
const finalPass = `
varying vec2 t;
uniform sampler2D source;
uniform sampler2D glow;
uniform vec2 pixel;
uniform float motion;
uniform float power;
void main(){
 vec2 x=t-.5;
 float edge=dot(x,x);
 vec3 base=texture2D(source,t).rgb;
 if(motion>.025){
   vec2 streak=x*motion*.068*smoothstep(.025,.39,edge);
   vec3 blur=texture2D(source,t-streak*.25).rgb+texture2D(source,t-streak*.51).rgb+texture2D(source,t-streak*.74).rgb+texture2D(source,t-streak).rgb;
   base=mix(base,blur*.25,.68*smoothstep(.055,.235,edge));
 }
 vec3 bloom=texture2D(glow,t,1.3).rgb*.21+texture2D(glow,t,2.64).rgb*.35+texture2D(glow,t,3.8).rgb*.38;
 base=base+bloom*power;
 base*=max(.51,1.025-edge*1.12);
 base=mix(base,base*vec3(.82,1.014,1.13),1.-smoothstep(0.,.45,dot(base,vec3(.21,.68,.11))));
 base=pow(max(base,vec3(.00001)),vec3(1.082));
 gl_FragColor=vec4(base,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`

/** Half-float lighting is retained up to the final composite, so the lamps spill onto neighbouring pixels. */
export class Grade {
  frame = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 2 })
  light = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter
  })
  uniforms = {
    source: { value: this.frame.texture },
    glow: { value: this.light.texture },
    pixel: { value: new T.Vector2() },
    motion: { value: 0 },
    power: { value: 0.59 }
  }
  extract = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: bright, uniforms: this.uniforms })
  apply = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: finalPass, uniforms: this.uniforms })
  quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.extract)
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  render(r: T.WebGLRenderer, scene: T.Scene, cam: T.Camera, motion: number) {
    const { width: w, height: h } = r.domElement
    if (w !== this.frame.width || h !== this.frame.height) {
      this.frame.setSize(w, h)
      this.light.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2))
      this.uniforms.pixel.value.set(1 / w, 1 / h)
    }
    this.uniforms.motion.value = motion
    r.setRenderTarget(this.frame)
    r.render(scene, cam)
    this.quad.material = this.extract
    r.setRenderTarget(this.light)
    r.render(this.quad, this.camera)
    this.quad.material = this.apply
    r.setRenderTarget(null)
    r.render(this.quad, this.camera)
  }
  dispose() {
    this.frame.dispose()
    this.light.dispose()
    this.quad.geometry.dispose()
    this.apply.dispose()
    this.extract.dispose()
  }
}
