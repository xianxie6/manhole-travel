import * as T from 'three'
import { contactPass, contactRead } from './occlusion'
const vs = `
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const bloom = `
uniform sampler2D color;
uniform vec2 pixel;
varying vec2 st;
void main(){
 vec3 lum=vec3(0.);
 for(int x=0;x<3;x++)for(int y=0;y<3;y++){
 vec3 hdr=texture2D(color,st+(vec2(float(x),float(y))-1.)*pixel*1.36).rgb;
 float l=dot(hdr,vec3(.22,.6,.18));
 lum+=min(hdr,vec3(6.))*smoothstep(.64,2.,l);
 }
 gl_FragColor=vec4(lum/9.,1.);
}
`
const post = `
uniform sampler2D color,depth,light;
uniform float nearClip,farClip,focus,aperture,motion;
uniform vec2 pixel;
varying vec2 st;
${contactRead}
float cameraZ(vec2 uv){
 float d=texture2D(depth,uv).x;
 return (nearClip*farClip)/(farClip-d*(farClip-nearClip));
}
float grain(vec2 p){
 return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
void main(){
 float z=cameraZ(st);
 float g=grain(gl_FragCoord.xy);
 vec3 base=texture2D(color,st).rgb;
 float b=abs(1.-focus/z);
 float radius=aperture*min(1.,max(0.,(b-.142)*1.16))*(z<focus?.66:1.);
 if(radius>.41){
 vec3 accum=base;float weight=1.;
 vec2 dir=vec2(cos(g*6.283),sin(g*6.283));
 mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
 for(int i=1;i<=18;i++){
 dir=rot*dir;
 vec2 u=st+dir*pixel*radius*sqrt(float(i)/18.);
 vec3 c=texture2D(color,u).rgb;
 float oz=cameraZ(u);
 float w=.03+smoothstep(-.35,.0,(oz-focus)/focus);
 if(z<focus) w=mix(1.,.13,smoothstep(z,z+.21,oz));
 if(z>focus*1.36 && oz<focus*1.25) w=0.;
 w*=.81+min(4.,dot(c,vec3(.24,.48,.16)))*1.4;
 accum+=c*w;weight+=w;
 }
 base=mix(base,accum/weight,smoothstep(.37,.95,radius));
 }
 if(motion>.018){
   vec2 dir=st-vec2(.631,.5);
   float n=length(dir);
   vec2 streak=dir*motion*(.004+.047*smoothstep(.32,.72,n));
   float gate=smoothstep(focus+.44,focus+1.94,z)+.77*(1.-smoothstep(.0,focus*.71,z));
   vec3 smear=vec3(0.);
   float taps=occlusion>0.?9.:5.;
   for(int i=0;i<9;i++){
     if(float(i)>=taps)break;
     vec2 at=st-streak*(float(i)+g)/taps;
     smear+=texture2D(color,at).rgb;
   }
   base=mix(base,smear/taps,.72*min(1.,gate)*smoothstep(.17,.47,n));
 }
 vec3 bloom=texture2D(light,st,1.1).rgb*.5+texture2D(light,st,2.63).rgb*.85+texture2D(light,st,4.17).rgb*.47;
 // Emissive lamps and bloom do not receive ambient occlusion.
 float reflected=1.-smoothstep(.34,1.2,dot(base,vec3(.22,.66,.12)));
 base*=mix(1.,contact(st,z),reflected);
 base+=bloom*.192;
 vec2 edge=st-.5;
 base*=1.-.71*dot(edge,edge);
 float l=dot(base,vec3(.21,.7,.09));
 base*=mix(vec3(.90,.962,1.079),vec3(1.059,1.015,.943),smoothstep(.023,.53,l));
 base=pow(max(base,.00001),vec3(1.025));
 gl_FragColor=vec4(base,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(g-.5)*.014;
}`
export class Lens {
  constructor(r) {
    const type = r.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType
    // The canvas MSAA flag does not cover the half-float focus pass.
    // Choose a shared color/depth sample count before allocating the buffer.
    const gl = r.getContext()
    const compatible = (format) =>
      Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) || [])
    const rgba = compatible(type === T.HalfFloatType ? gl.RGBA16F : gl.RGBA8)
    const depthSamples = compatible(gl.DEPTH_COMPONENT24)
    const supported = [2, 4].filter((n) => rgba.includes(n) && depthSamples.includes(n))
    this.smallSamples = supported[0] ?? 0
    this.fullSamples = supported.at(-1) ?? 0
    const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
    this.full = new T.WebGLRenderTarget(1, 1, { type, samples: this.fullSamples, depthTexture: depth })
    this.glow = new T.WebGLRenderTarget(1, 1, {
      type,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter
    })
    this.shadowField = new T.WebGLRenderTarget(1, 1, {
      format: T.RGFormat,
      type,
      depthBuffer: false,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter
    })
    const uniforms = (this.uniforms = {
      color: { value: this.full.texture },
      depth: { value: depth },
      shadowField: { value: this.shadowField.texture },
      occlusion: { value: 0 },
      frustum: { value: new T.Vector2() },
      light: { value: this.glow.texture },
      pixel: { value: new T.Vector2() },
      nearClip: { value: 0.05 },
      farClip: { value: 250 },
      focus: { value: 2.4 },
      aperture: { value: 6.8 },
      motion: { value: 0 }
    })
    this.extract = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: bloom, uniforms })
    this.contact = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: contactPass, uniforms })
    this.combine = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: post, uniforms })
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.combine)
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  }
  dispose() {
    this.full.dispose()
    this.glow.dispose()
    this.quad.geometry.dispose()
    this.extract.dispose()
    this.combine.dispose()
    this.contact.dispose()
    this.shadowField.dispose()
  }
  render(r, scene, cam, distance, blur, motion = 0, lite = false, courier = false, occlusion = 0) {
    const { width: w, height: h } = r.domElement
    const samples = lite
      ? courier && w * h <= 1560000
        ? w * h < 570000
          ? this.fullSamples
          : this.smallSamples
        : 0
      : this.fullSamples
    if (this.full.samples !== samples) {
      this.full.dispose()
      this.full.samples = samples
    }
    this.full.setSize(w, h)
    this.glow.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2))
    const u = this.uniforms
    u.pixel.value.set(1 / w, 1 / h)
    u.nearClip.value = cam.near
    u.farClip.value = cam.far
    u.focus.value = distance
    u.aperture.value = blur * Math.min(w / 1280, h / 720) * (lite ? 0.72 : 1)
    u.motion.value = motion
    r.setRenderTarget(this.full)
    r.render(scene, cam)
    // The G channel holds eye depth in metres, which an 8-bit target clamps.
    u.occlusion.value = lite || this.shadowField.texture.type === T.UnsignedByteType ? 0 : occlusion
    if (u.occlusion.value > 0) {
      const proj = cam.projectionMatrix.elements
      u.frustum.value.set(2 / proj[0], 2 / proj[5])
      this.shadowField.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1))
      this.quad.material = this.contact
      r.setRenderTarget(this.shadowField)
      r.render(this.quad, this.camera)
    }
    this.quad.material = this.extract
    r.setRenderTarget(this.glow)
    r.render(this.quad, this.camera)
    this.quad.material = this.combine
    r.setRenderTarget(null)
    r.render(this.quad, this.camera)
  }
}
