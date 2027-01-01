import * as T from 'three'
import { Kit, v, surface, type NumberField, type SceneMaps } from './construction'
import { dusk, waterY } from './aerial'

export const passage = (t: number) => (t - 1.8) * 6.4

// World-space centre lines for both the craft and their diverging wakes.
export const sailings = [
  [68, -92, 1],
  [229, -138, -1],
  [126, -467, 1],
  [337, -772, -1],
  [286, 137, 1],
  [299, -1003, 1]
] as const
const wakes = sailings.map(([x, z, s]) => 'wake(' + x + '.0,' + z + '.0,' + s + '.0,pos.xz)').join('+')

const water =
  dusk +
  `
uniform sampler2D reflected;
uniform mat4 projection;
uniform float passage;
float wake(float x,float z,float s,vec2 p){
  float y=(p.y-z)*s-passage;
  float px=abs(p.x-x-3.55-.000207*pow(max(0.,-p.y-156.),2.));
  float bow=smoothstep(-8.,21.,y)*(1.-smoothstep(21.,23.,y));
  float w=px-abs(y-17.)*.211;
  float r=(1.-smoothstep(.271,1.46,abs(w)))*.77;
  r+=(1.-smoothstep(-1.,2.,abs(w+3.41)))*.37;
  r+=exp(-.177*px)*(.67+.2*sin(y*.71+time))*step(y,-11.);
  return (r+.29*bow*(1.-smoothstep(4.,6.,px)))*smoothstep(-165.,9.,y)*step(y,18.);
}
void main(){
  // The river is bounded by the quay. In particular no water may cross the shaft.
  if(pos.x<3.22+min(pos.z+156.,0.)*min(pos.z+156.,0.)*.000207-max(pos.z-300.,0.)*max(pos.z-300.,0.)*.00021)discard;
  vec3 eye=normalize(cameraPosition-pos);
  float d=distance(cameraPosition,pos);
  float angle=abs(eye.y);
  float n=texture2D(basalt,pos.xz*vec2(.079,.231)+time*.0104).r;
  float r=texture2D(basalt,pos.zx*vec2(.218,.056)-time*.0158).b;
  float phase=noise21(pos.xz*vec2(.117,.273)+time*.163);
  float s=noise21(pos.xz*vec2(.156,1.53)-time*.91+phase*1.47);
  float micro=1.-smoothstep(37.,289.,d);
  s=mix(s,.54*s+.46*noise21(pos.xz*vec2(1.9,9.37)+time*2.1),micro);
  vec2 slope=vec2(r-n,s-.5+(n-.32)*.88);
  vec4 q=projection*vec4(pos,1.);
  vec2 uv=q.xy/q.w*.5+.5;
  vec2 ripple=slope*vec2(.015,.059)*min(1.,.51+d*.0019)*(.39+.61*phase);
  ripple+=vec2(phase-.5,r-.356)*vec2(.002,.011);
  uv+=ripple;
  vec3 m=texture2D(reflected,clamp(uv,.002,.998)).rgb;
  vec3 smear=texture2D(reflected,clamp(uv-ripple*1.32,.002,.998)).rgb;
  m=mix(m,smear,.345);
  float spec=pow(max(0.,1.-angle),3.);
  vec3 c=vec3(.036,.092,.118)*(.69+.53*n);
  float column=smoothstep(.441,.737,luma(m));
  vec2 edge=min(uv,1.-uv);
  float coverage=smoothstep(-.004,.044,min(edge.x,edge.y))*smoothstep(5.,18.,d);
  c+=(m*(.25+spec*.448)+m*m*(.045+column*.303))*coverage;
  c+=vec3(.021,.093,.156)*(1.-coverage)*(.74+.73*r);
  c+=pow(max(.0,s),6.)*vec3(.205,.245,.27)*(.27+spec);
  c+=vec3(.069,.11,.136)*(.51*s+r-.26);
  // Low-angle sunlight breaks across the current instead of a screen-space flare.
  vec3 ray=reflect(-eye,normalize(vec3((r-n)*.085,1.,(s-.5)*.124)));
  float sun=max(.0,dot(ray,normalize(vec3(.339,.196,-.921))));
  c+=vec3(1.,.635,.346)*(.088*pow(sun,34.)+.224*pow(sun,490.))*(.271+phase);
  c=mix(c,c*vec3(.956,1.04,.947)+vec3(.018,.053,.027),.35+angle*.419);
  c*=1.-.143*exp(-abs(pos.x-3.1)*.181);
  c+=vec3(.913,.607,.422)*pow(sun,1013.)*smoothstep(.34,.78,s)*.321;
  c-=.168*max(c-.677,vec3(0.));
  {
    // Warm broken columns along the far bank. Reflected light is spread by
    // ripples, with a longer footprint when the camera drops to water level.
    float turn=min(pos.z+156.,0.);
    float dx=431.55+turn*turn*.000207+46.*sin(.0027*pos.z)-pos.x;
    float falloff=exp(-abs(dx)*(.078+.13*angle));
    float hit=abs(fract((pos.z+dx*eye.z/max(.3,abs(eye.x)))*.12+.2*r)-.5);
    float sparkle=exp(-hit*6.)*smoothstep(.368,.97,s);
    c+=vec3(.92,.412,.073)*falloff*(.19+.42*n+sparkle*1.31);
    float foam=${wakes};
    c+=vec3(.64,.746,.76)*foam*(.28+.42*r+.41*s);
    c*=1.-.408*exp(-abs(length(vec2((pos.x-71.55)*.218,(pos.z+92.-passage)*.057))-1.13)*4.1);
  }
  gl_FragColor=vec4(air(c),1.);
}`

export class Mirror {
  private target
  private pavement
  readonly dry
  private pavementMatrix = new T.Matrix4()
  private camera = new T.PerspectiveCamera()
  private ahead = v()
  private projection = new T.Matrix4()
  private size = new T.Vector2()
  readonly plane: T.Mesh
  readonly uniforms
  constructor(k: Kit, maps: SceneMaps, scene: T.Scene, time: NumberField) {
    this.target = k.own(new T.WebGLRenderTarget(768, 432))
    this.pavement = k.own(new T.WebGLRenderTarget(16, 16))
    this.dry = {
      reflected: { value: this.pavement.texture },
      projection: { value: this.pavementMatrix }
    }
    this.uniforms = {
      reflected: { value: this.target.texture },
      projection: { value: this.projection },
      passage: { value: 0 }
    }
    const mat = surface(k, maps, time, water, this.uniforms)
    this.plane = new T.Mesh(k.own(new T.PlaneGeometry(6200, 6200)), mat)
    this.plane.position.set(0, waterY, 0)
    this.plane.rotation.x = -Math.PI / 2
    scene.add(this.plane)
  }
  // Two receiver planes. Reusing the wet street's virtual eye for the river
  // breaks the skyline at the waterline as the carriage drops below the lamps.
  draw(r: T.WebGLRenderer, source: T.PerspectiveCamera, scene: T.Scene, street = false) {
    const height = street ? 0 : waterY
    const target = street ? this.pavement : this.target
    const projection = street ? this.pavementMatrix : this.projection
    const c = this.camera
    const { x, y } = r.getDrawingBufferSize(this.size)
    const d = Math.min(1, Math.sqrt((street ? 243000 : 532000) / (x * y)))
    target.setSize(Math.ceil(x * d), Math.ceil(y * d))
    c.copy(source)
    this.ahead.set(0, 0, -1).applyQuaternion(c.quaternion)
    this.ahead.y *= -1
    c.up.set(0, 1, 0).applyQuaternion(source.quaternion)
    c.up.y *= -1
    c.position.y = height * 2 - source.position.y
    c.lookAt(this.ahead.add(c.position))
    c.updateMatrixWorld()
    projection.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    const was = r.getRenderTarget(),
      visible = this.plane.visible
    try {
      this.plane.visible = false
      r.setRenderTarget(target)
      r.render(scene, c)
    } finally {
      r.setRenderTarget(was)
      this.plane.visible = visible
    }
  }
}
