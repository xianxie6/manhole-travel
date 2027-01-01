import { localTexture } from '../world/upload'
import * as T from 'three'
import { art } from '../ui/controls'
import { GAP } from './geo'

export type Light = { value: T.Vector3 }
export type Float = { value: number }
export const hash = `
 float hash21(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 float noise21(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash21(a),hash21(a+vec2(1.,0.)),f.x),mix(hash21(a+vec2(0.,1.)),hash21(a+1.),f.x),f.y);
 }
 float fbm(vec2 st){
   float a=.55*noise21(st); st=mat2(1.716,-1.32,1.32,1.716)*st+37.;
   a+=.26*noise21(st); st=mat2(1.69,1.46,-1.46,1.69)*st+8.;
   return a+.13*noise21(st)+.06*noise21(st*2.231);
 }
`
// Work in display space here. The earth channels are map data, not PBR albedos.
export function daylight() {
  return { value: new T.Vector3(-0.677, 0.792, -0.565).normalize() }
}
export function sky(light: Light, centre: T.Vector4, clock: Float) {
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: { sun: light, disk: { value: centre }, clock },
    vertexShader: `varying vec2 st;
     void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `
    ${hash}
    uniform vec3 sun;uniform vec4 disk;uniform float clock;varying vec2 st;
    float stars(vec2 p,float n,float s){
      vec2 x=p*n;
      vec2 cell=floor(x),f=fract(x);
      float chance=hash21(cell);
      vec2 centre=vec2(hash21(cell+75.3),hash21(cell+87.9))*.8+.1;
      vec2 sep=(centre-f)*s;
      return smoothstep(.77,1.,chance)*pow(hash21(cell-130.),2.)*exp(-dot(sep,sep));
    }
    void main(){
      vec2 p=(gl_FragCoord.xy-disk.xy)/disk.z;
      float d=length(p), altitude=abs(d-1.);
      vec2 n=p/max(.001,d);
      float side=clamp(dot(n,normalize(sun.xy))*.5+.5,0.,1.);
      // Dust in the orbital plane. Keep the unlit side neutral and very quiet.
      vec2 s=vec2(p.x,p.y*.89-p.x*.49);
      float fog=fbm(s*2.1+8.2);float flecks=fbm(s*5.+fog*2.8);
      float dust=pow(max(.01,fog*.79+flecks*.46),3.)*exp(-1.9*pow(abs(s.y-.25),1.43));
      vec3 c=vec3(.012,.022,.038)+vec3(.058,.095,.133)*dust+vec3(.014,.021,.043)*side;
      vec2 sp=gl_FragCoord.xy/disk.w;
      float A=stars(sp*.00067,59.,28.)+.27*stars(sp*.00067+11.,140.,17.);
      c+=vec3(.83,.92,1.)*A*(.45+.28*fog);
      c+=vec3(.109,.224,.351)*pow(side,2.4)*exp(-altitude*7.6);
      c+=vec3(.228,.421,.659)*pow(side,1.9)*exp(-altitude*57.);
      c+=vec3(.342,.48,.608)*pow(side,2.)*exp(-altitude*288.);
      c+=vec3(.12,.20,.29)*exp(-altitude*8.)*.36;
      vec2 f=p-normalize(sun.xy)*.998;
      c+=vec3(1.16,.689,.357)*exp(-length(f)*8.36);
      c+=vec3(1.,.79,.61)*exp(-length(f)*23.);
      c+=vec3(.31,.216,.123)*exp(-abs(f.y)*320.-abs(f.x)*4.9);
      c+=(hash21(gl_FragCoord.xy)-.5)*.016;
      gl_FragColor=vec4(c,1.);
    }`
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return mesh
}

export class Cartography {
  readonly maps: Record<string, T.Texture> = {}
  readonly ready: Promise<void>
  private gone = false
  constructor() {
    this.ready = Promise.all(
      ['earth', 'depth', 'height', 'lights', 'cloud'].map(async (k) => {
        try {
          const tex = await localTexture(art('orbit-' + k))
          if (this.gone) {
            tex.dispose()
            return
          }
          if (k !== 'earth') tex.format = T.RedFormat
          tex.wrapS = T.RepeatWrapping
          tex.anisotropy = 2
          this.maps[k] = tex
        } catch {
          if (this.gone) return
          if (k !== 'cloud') throw new Error('地图图层加载失败 ' + k)
          this.maps.cloud = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
          this.maps.cloud.needsUpdate = true
        }
      })
    ).then(() => {})
  }
  dispose() {
    this.gone = true
    for (const m of Object.values(this.maps)) m.dispose()
  }
}
const paint = `
uniform sampler2D land,relief,ocean,town,cloud;
uniform vec3 sun;
uniform float clock;
${hash}
vec3 mapLight(vec2 ls,vec3 normal,vec3 east,vec3 north,vec3 sight,float plan){
 vec2 px=vec2(1./2048.,1./1024.);
 float d=texture2D(ocean,ls).r, h=texture2D(relief,ls).r;
 vec3 albedo=texture2D(land,ls).rgb;
 float light=texture2D(town,ls).r;
 float wet=max(1.-smoothstep(.977,.997,d),smoothstep(.035,.15,albedo.b-albedo.r));
 float coast=(smoothstep(.829,.977,d)-smoothstep(.98,.998,d));
 float v=clamp(dot(normal,sight),0.,1.);
 float mu=dot(normal,sun);
 vec3 halfV=normalize(sun+sight);
 float day=mix(smoothstep(-.345,.33,mu),.52,plan);
 float lit=mix(max(0.,mu),.31,plan);
 float ex=texture2D(relief,ls+px*vec2(1.,0.)).r-texture2D(relief,ls-px*vec2(1.,0.)).r;
 float ey=texture2D(relief,ls+px*vec2(0.,1.)).r-texture2D(relief,ls-px*vec2(0.,1.)).r;
 vec3 m=normalize(normal-(east*ex+north*ey)*2.2);
 float oblique=clamp(dot(m,sun)-mu,-.6,.6);
 float f=pow(1.-v,3.);
 float snow=smoothstep(.47,.912,min(albedo.r,albedo.g));
 // A little orbital haze leaves the details in the mountain tops.
 float l=dot(albedo,vec3(.29,.59,.12));
 vec3 ground=mix(vec3(l),albedo,.53)*vec3(.88,1.04,1.18);
 ground+=vec3(.041,.085,.105)+.092*h;
 ground*=1.+oblique*.98;
 vec3 sea=vec3(.009,.036,.066)+vec3(.035,.11,.15)*pow(d,2.);
 sea+=vec3(.12,.19,.27)*albedo.b;
 sea+=vec3(.008,.077,.084)*coast;
 float spec=pow(max(0.,dot(normal,halfV)),50.);
 vec3 skyBlue=vec3(.28,.493,.734);
 vec3 sunbeam=vec3(1.,.86,.69)*.7+vec3(.32,.32,.35);
 vec3 body=mix(ground,sea,wet*(1.-snow));
 vec3 earth=body*(mix(vec3(.119,.185,.285),vec3(.51,.64,.74),day)+sunbeam*(lit*.78));
 earth+=vec3(.012,.023,.036)+h*vec3(.02,.02,.022);
 earth+=wet*sunbeam*(spec*.63+.07*pow(spec,.14))*day*(1.-plan);
 // Real luminous footprint of the cities, with an extremely small shoulder.
 float diffuse=texture2D(town,ls,1.75).r;
 vec3 windows=vec3(1.,.695,.407)*pow(light, .56)*1.2+vec3(.38,.56,.66)*pow(light,1.35);
 windows+=vec3(.32,.194,.08)*pow(diffuse,.57);
 earth+=windows*(1.21-.99*day+.10*plan);
 vec2 q=ls+vec2(clock*.000073,0.);
 float cloudTone=texture2D(cloud,q).r;
 float shadow=texture2D(cloud,q+.0021*vec2(dot(sun,east),dot(sun,north))).r;
 float puff=pow(max(0.,cloudTone),.886);
 float west=texture2D(cloud,q*vec2(1.7,1.9)+vec2(.039,.073)).r;
 float plume=smoothstep(.25,.83,west)*smoothstep(.11,.83,cloudTone);
 puff=min(1.,puff+.281*plume);
 float glint=cloudTone-texture2D(cloud,q+vec2(-.00039,.00054)).r;
 float cf=(.359+.821*day)*(.989+.358*(1.-v))*(1.-.94*plan);
 earth*=1.-.5*shadow*cf;
 earth=mix(earth,vec3(.769,.851,.919)*(.487+.702*lit)+glint*.67,clamp(puff*cf*.89,.0,1.));
 float air=pow(max(.0,1.-v),1.92)*(1.-plan);
 earth+=skyBlue*air*(.26+.67*day);
 earth+=vec3(.20,.33,.51)*(.11+lit*.44)*day*(1.-plan);
 float dawn=smoothstep(-.28,.86,mu);
 earth=mix(earth,vec3(.42,.708,.995),.24*f*(.25+.75*day)*(1.-plan));
 earth+=vec3(.6,.78,.994)*pow(1.-v,12.)*(.34+.55*dawn)*(1.-plan);
 earth+=vec3(.72,.736,.71)*pow(max(.0,dot(normal,sun)),26.)*(1.-plan);
 earth+=vec3(.077,.126,.203)*(1.-v)*day;
 earth=mix(earth,earth*vec3(.805,.831,.85),.98-.75*plan);
 earth+=vec3(.15,.094,.044)*pow(light,.674);
 return earth;
}
`

export function shell(m: Cartography, light: Light, clock: Float, opening: Float, unveiled: Float) {
  const g = new T.Group()
  const u = {
    land: { value: m.maps.earth },
    ocean: { value: m.maps.depth },
    relief: { value: m.maps.height },
    town: { value: m.maps.lights },
    cloud: { value: m.maps.cloud },
    sun: light,
    clock,
    opening,
    unveiled
  }
  for (const half of [-1, 1]) {
    const plane = new T.PlaneGeometry(1, 1, 384, 80)
    const mat = new T.ShaderMaterial({
      transparent: true,
      uniforms: { ...u, sideOfCut: { value: half } },
      vertexShader: `
  uniform float sideOfCut,opening;
  varying vec3 N,W,E,U;
  varying vec2 st;
  void main(){
    float r=1.5707963268;
    st=vec2(uv.x,uv.y*.5+max(0.,sideOfCut)*.5);
    float lat=3.141592654*(st.y-.5);
    float az=(st.x-.5)*6.28318530718, d=sideOfCut;
    float lip=${GAP}+.032*sin(3.*az+d)+.024*cos(8.*az-d*2.)+.012*sin(18.*az+3.8*d)+.006*cos(34.*az+d)+.004*sin(52.*az+2.62*d);
    lat+=d*lip*opening*(1.-abs(lat)/r);
    vec3 axis=vec3(sin(az)*cos(lat),sin(lat),cos(az)*cos(lat));
    N=normalMatrix*axis;
    E=normalMatrix*vec3(cos(az),0.,-sin(az));
    U=cross(N,E);
    vec4 V=modelViewMatrix*vec4(axis,1.);
    W=-V.xyz;
    gl_Position=projectionMatrix*V;
  }`,
      fragmentShader: `
    varying vec3 N,W,E,U; varying vec2 st;uniform float unveiled;
    ${paint}
    void main(){
      vec3 n=normalize(N);
      vec3 c=mapLight(st,n,normalize(E),normalize(U),normalize(W),0.);
      float f=dot(n,normalize(W));
      float wet=1.-smoothstep(.848,.995,texture2D(ocean,st).r);
      float opening=smoothstep(.096,.378,f)*smoothstep(.013,.722,unveiled);
      float clear=opening*wet;
      float alpha=1.-clear;
      c+=vec3(.226,.157,.093)*opening*(1.-smoothstep(.035,.21,abs(wet-.52)));
      if(alpha<.033)discard;
      c=c*vec3(.976,.967,.982)+vec3(.005,.007,.016);
      c+=vec3(1.,.57,.24)*exp(-length(n.xy-vec2(-.646,.753))*18.)*exp(-f*4.);
      c+=(hash21(gl_FragCoord.xy)-.5)*.012;
      gl_FragColor=vec4(c,alpha);
    }`
    })
    const cover = new T.Mesh(plane, mat)
    cover.frustumCulled = false
    g.add(cover)
  }
  return g
}

export function chart(m: Cartography, light: Light, clock: Float) {
  const mat = new T.ShaderMaterial({
    uniforms: {
      land: { value: m.maps.earth },
      ocean: { value: m.maps.depth },
      relief: { value: m.maps.height },
      town: { value: m.maps.lights },
      cloud: { value: m.maps.cloud },
      sun: light,
      clock
    },
    vertexShader: `
   varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
    fragmentShader: `
   varying vec2 st;
   ${paint}
   void main(){
     vec3 c=mapLight(st,vec3(0.,0.,1.),vec3(1.,0.,0.),vec3(0.,1.,0.),vec3(0.,0.,1.),1.);
     float depth=texture2D(ocean,st).r;
     float isWater=1.-smoothstep(.971,.995,depth);
     c*=vec3(.682,.845,.92)*(1.-.54*isWater);
     float ridge=texture2D(ocean,st+vec2(.00115,.001)).r-texture2D(ocean,st-vec2(.00115,.001)).r;
     c+=vec3(.035,.068,.105)*(clamp(.35+2.75*ridge,.0,.92)+.53*depth*depth)*isWater;
     c+=vec3(.015,.084,.15)*smoothstep(.55,.98,depth)*isWater;
     c*=1.-smoothstep(.824,.997,abs(st.y-.5)*2.)*.88;
     vec2 grid=st*vec2(24.,12.);
     vec2 d=abs(fract(grid+.5)-.5)/max(vec2(.000001),fwidth(grid));
     float line=1.-smoothstep(.08,.96,min(d.x,d.y));
     float polar=smoothstep(.006,.106,min(st.y,1.-st.y));
     float edge=smoothstep(.0,.042,min(st.x,1.-st.x));
     vec3 blue=vec3(.014,.031,.048);
     c=mix(blue,c,polar*edge);
     c+=vec3(.025,.036,.049)*line;
     gl_FragColor=vec4(c+(hash21(gl_FragCoord.xy)-.5)*.016,1.);
   }
  `
  })
  return new T.Mesh(new T.PlaneGeometry(Math.PI * 2, Math.PI), mat)
}
