import * as T from 'three'
import { bridges } from '../../game/street'
import { grain, colors } from '../wet'

/** On economical settings trace the water ray against simple versions of the
 * lit facades, bridges and boat instead of drawing the whole district twice. */
export function flowingWater(
  mat: T.ShaderMaterial,
  ferry: T.Vector3,
  boat: T.Vector3,
  strength: { value: number }
) {
  Object.assign(mat.uniforms, {
    ferry: { value: ferry },
    paper: { value: boat },
    waveStrength: strength,
    bridges: { value: new T.Vector4(...bridges) }
  })
  mat.fragmentShader = `
  uniform vec3 paper, ferry;
  uniform vec4 bridges;
  uniform float now, waveStrength;
  uniform bool simple;
  uniform sampler2D reflectTex;
  varying vec4 projected;
  varying vec3 world;
  ${grain}
  const vec3 amber=vec3(1.0,.376,.103);
  const vec3 pearl=vec3(.719,.941,1.);
  vec3 street(vec3 R){
    vec3 c=mix(vec3(.291,.337,.413), vec3(.071,.195,.364),smoothstep(.02,.19,R.y));
    float dd=(R.x<0.?-8.42:23.)-world.x;
    float d=abs(dd)/max(.0001,abs(R.x));
    if(d<64.){
      vec2 p=world.zy+R.zy*d;
      vec2 cell=p*vec2(.37,.47);
      float eaves=.5+.5*sin(.736*p.x);
      if(p.y<5.2+1.5*eaves){
        c=vec3(.053,.086,.137)*(.62+eaves);
        vec2 panel=abs(fract(cell)-.5);
        float lit=hash(floor(cell));
        float window=(1.-smoothstep(.31,.388,panel.x))*(1.-smoothstep(.256,.319,panel.y));
        c+=amber*window*lit*lit*1.82;
        float torch=length(vec2(fract(p.x*.27)-.5,p.y-2.2));
        c+=vec3(1.,.127,.019)*exp(-6.33*torch)*2.61;
        if(p.y<.69)c*=.21;
      }
    }
    for(int i=0;i<4;i++){
      float z=bridges[i];
      float t=((z-world.z)*sign(R.z)-2.43)/max(.001,abs(R.z));
      if(t<=0.||t>min(47.,d))continue;
      vec2 hit=world.xy+R.xy*t;
      float arch=abs(hit.x-7.);
      float rise=pow(max(0.,cos(arch*.1570796)),1.55)*2.37;
      float span=2.88*sqrt(max(0.,1.-arch*arch/52.3))-1.169;
      if(arch<10.&&hit.y>=span&&hit.y<rise+1.19){
        d=t;
        float glow=length(vec2(mod(arch+1.666,3.333)-1.666,hit.y-rise-.66));
        c=vec3(.048,.061,.092)+amber*(.67*exp(-1.94*glow)+4.7*exp(-11.*glow));
      }
    }
    vec2 m=ferry.xz-world.xz;
    vec2 view=normalize(R.xz);
    float a=dot(m,view);
    vec2 delta=m-view*a;
    float h=world.y+R.y*a;
    if(a>0.&&a<d+1.65&&abs(delta.x)<1.06&&abs(delta.y)<2.13&&h<1.5){
      c=vec3(.031,.016,.013)+amber*smoothstep(.16,.39,h)*(1.-smoothstep(1.,1.27,h))*2.22;
    }
    return c;
  }
  // Disturbances are attached to the two hulls, including their vertical loading.
  float wake(vec2 p,float phase,float size){
    float r=length(p*vec2(1.,.49))/size;
    float wave=sin(17.7*r-phase)*.683+.317*sin(28.2*r-phase*1.419);
    return wave*exp(-max(0.,r-.256)*1.23);
  }
  void main(){
    vec3 view=world-cameraPosition;
    float dist=max(.01,length(view));
    vec3 V=view/dist;
    vec2 p=world.xz;
    float a=noise(p*vec2(2.134,6.24)+now*vec2(.54,.92))-.5;
    float b=noise(p*vec2(1.107,15.78)+now*vec2(-.634,.774))-.5;
    float c=noise(p*vec2(9.51,3.456)-now*vec2(.138,.763))-.5;
    float fine=noise(p*vec2(23.41,26.97)+now*.812)-.5;
    float rip=waveStrength*wake(p-paper.xz,now*6.27,.758)+wake(p-ferry.xz,now*4.071,1.678);
    float tilt=.693*a+.411*b+.202*fine+.31*rip;
    vec2 slope=vec2(.584*a+.628*c+.106*fine+.27*rip,tilt);
    vec3 R=reflect(V,normalize(vec3(.129*slope.x,1.,.157*slope.y)));
    vec3 image;
    if(simple){
      image=street(R)*.76;
    }else{
      vec2 uv=projected.xy/max(.001,projected.w)*.5+.5;
      uv+=vec2(.0098*slope.x,.023*tilt)/(1.+dist*.006);
      image=texture2D(reflectTex,clamp(uv,.002,.998)).rgb;
    }
    float bank=max(0.,min(p.x,14.-p.x));
    float wall=1.-exp(-2.34*bank);
    vec4 gaps=abs(bridges-vec4(p.y));
    float under=smoothstep(1.25,3.14,min(min(gaps.x,gaps.y),min(gaps.z,gaps.w)));
    float edge=1.-pow(clamp(1.+V.y,0.,1.),3.);
    vec3 body=vec3(.008,.051,.061)*(.456+.336*under+.25*a+.37*b);
    float fresnel=.873-.489*edge;
    vec3 water=mix(body,image,fresnel)*(.736+.264*under);
    float glint=pow(max(0.,1.-abs(R.y-.217)),49.);
    water+=pearl*glint*(.039+.14*pow(abs(rip),2.));
    water+=vec3(.36,.483,.56)*(.087+fine*.043)*pow(rip*rip,1.5);
    water*=.37+.63*wall;
    float haze=1.-exp(-.000118*dist*dist);
    gl_FragColor=vec4(mix(water,vec3(.125,.177,.247),haze),1.);
    ${colors}
  }`
}
