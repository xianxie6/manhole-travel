import * as T from 'three'
import type { Kit, Obj } from '../kit'
import type { Stage } from '../stage'
import type { Layout, Shop } from '../../game/street'
import { Modules, treatment } from './instancing'
import { buildingType, business, paintedWood, redBrick, plaster } from './style'

const stonework = `
vec3 materialColor(vec3 n,vec3 eye,float d){
  float levels=info.x;
  float unit=span.y/levels;
  float width=abs(dot(n,rightAxis))>.5?span.z:span.x;
  vec2 xy=vec2(st.x*width,world.y);
  float base=1.-smoothstep(.13,1.53,world.y);
  float uplift=max(0.,dot(n,normalize(vec3(.578,.681,-.504))));
  float key=.38+.379*uplift+.126*n.y;
  float edge=min(st.x,1.-st.x)*width;
  float bay=min(edge,1.64);
  vec2 uv=xy*.246+info.z;
  vec3 grain=texture2D(courses,uv).rgb;
  vec3 rough=texture2D(paving,xy*.416).rgb;
  float stream=noise(xy*vec2(9.,1.44))*.61+noise(xy*vec2(1.398,.664))*.39;
  vec3 c=paint;
  if(info.y<.5){
    c*=grain*1.983;
  }else if(info.y<1.5){
    vec2 brick=xy*vec2(3.916,9.947);
    brick.x+=.5*floor(brick.y);
    float wear=hash(floor(brick)+info.z);
    vec2 delta=abs(fract(brick)-.5);
    float joint=smoothstep(.428,.483,max(delta.x,delta.y));
    joint*=1.-smoothstep(11.,43.,d);
    c*=.73+.46*wear+rough.r;
    c=mix(c,vec3(.371,.314,.26)*(.41+stream),joint*.67);
  }else if(info.y<2.5){
    c*=.68+rough*.615+.186*stream;
    float flake=1.-smoothstep(.27,.428,rough.r*.73+stream);
    c=mix(c,c*.428,flake);
  }else{
    float groove=abs(fract(xy.y*5.771)-.51);
    c*=(.614+.375*stream+.328*grain.r)*(.535+.465*smoothstep(.0,.093,groove));
  }
  float h=mod(world.y+.04,unit);
  // Reveal the projection above each window and the rain stains beneath it.
  float lip=(1.-smoothstep(.021, .584,unit-h));
  float grime=clamp(.72*base+.33*stream+.144*lip,0.,1.);
  c*=mix(vec3(1.),vec3(.388,.429,.485),grime);
  c*=.662+.338*smoothstep(0.,.371,bay);
  vec3 bounce=vec3(.164,.217,.328)*(.48+.52*smoothstep(-1.,11.,world.y));
  vec3 direct=vec3(.817,.629,.417)*key;
  c*=bounce+direct*(1.-.81*lip);
  float lamp=exp(-abs(st.x-.5)*5.)*exp(-abs(world.y-unit+.57)*1.3);
  float uplights=pow(max(0.,.5+.5*cos(st.x*25.133)),4.);
  c+=paint*vec3(1.,.489,.149)*(.534*lamp+.108*uplights*(1.-h/unit)+.079*base)*info.w;
  c+=skyLight(reflect(-eye,n))*.026*base;
  return c;
}`

// Each lightwell is a shallow box in local coordinates. The view through the
// opening moves with lateral displacement, while reflections move in the
// opposite direction. The front rails and door are actual projecting geometry.
const glazing = `
vec3 materialColor(vec3 n,vec3 eye,float d){
  vec2 f=st;
  float axial=max(.13,dot(eye,n));
  vec2 lateral=vec2(dot(eye,rightAxis),eye.y);
  float steep=1.-smoothstep(.11,.31,axial);
  float parallax=(1.-smoothstep(16.,42.,d))*info.w;
  float fres=pow(1.-min(1.,axial),3.);
  vec2 back=(f-.5)*.713+.5-clamp(lateral/axial*vec2(.116,.151)*parallax,vec2(-.126),vec2(.126));
  vec2 bevel=min(f,1.-f);
  float oblique=(1.-smoothstep(.015,.196,min(bevel.x,bevel.y)));
  float dark=.5+.5*smoothstep(.02,.163,min(bevel.x,bevel.y));
  vec3 reflection=skyLight(reflect(-eye,n));
  vec3 c;
  if(info.x<4.){
    float id=info.x;
    vec2 panel=vec2(mod(id,2.),1.-floor(id/2.));
    back.x=mix(back.x,1.-back.x,step(.646,info.z));
    back*=.739+.257*info.z;
    back.x+=.215*(1.-info.z);
    back.y+=.159*(1.-info.z);
    vec2 uv=(panel+.025+.95*back)*.5;
    vec3 shop=texture2D(rooms,uv).rgb;
    c=shop*(.954+info.y*.694)*paint;
    // Brass lamp glow over the threshold and a narrow sill shadow.
    c+=vec3(.33,.143,.046)*exp(-abs(f.y-.917)*6.8)*(.65+.35*cos(f.x*11.));
    c*=.511+.489*smoothstep(.02,.15,f.y);
    c*=1.-steep*.35;
  }else{
    vec2 bay=(f-.5)*.854+.5-.12*lateral;
    float blind=info.z;
    vec3 tint=paint*vec3(1.,.496,.159);
    float curtain=1.-smoothstep(.028,.293,bevel.x);
    float spot=length((bay-vec2(.183+.593*blind,.716))*vec2(1.072,1.));
    vec3 room=texture2D(rooms,vec2(.543+.385*back.x,.035+.417*back.y)).rgb;
    float upper=1.-.43*step(.567+.285*blind,f.y);
    float slat=.887+.113*cos(f.y*136.);
    float morning=(.82+.18*noise(vec2(f.x*26.,f.y*3.)));
    vec3 soft=tint*.511*(.36+.64*f.y)*upper;
    c=mix(room*.498+soft, tint*vec3(.44,.354,.39)*morning,curtain);
    c+=tint*exp(-6.74*spot)*.759;
    if(blind>.62)c=mix(c,soft*slat,.81);
    c*=info.y;
    c+=vec3(.026,.036,.057)*(1.-info.y);
    // Mullion widths are expressed in metres and integrated as they recede.
    float muntin=abs(fract(f.x*(info.z>.41?3.:2.))-.5);
    float rail=abs(f.y-.653);
    float line=max(smoothstep(.458,.498,muntin),1.-smoothstep(.008,.021,rail));
    c*=1.-line*.82*(1.-smoothstep(21.,48.,d));
  }
  float grime=texture2D(patina,world.xy*.519+world.z*.337).b;
  c*=dark*(.982-.225*grime);
  float coat=.082+.48*fres+.088*oblique;
  c=mix(c,reflection*vec3(.686,.802,.873)+vec3(.008,.017,.029),coat*(.581+.419*(1.-smoothstep(.157,1.672,info.y))));
  return c;
}`

export class StreetWindows {
  private walls
  private panes
  readonly type
  constructor(
    k: Kit,
    stage: Stage,
    scene: T.Scene,
    private layout: Layout
  ) {
    const fog = scene.fog as T.FogExp2
    this.type = buildingType(layout.city)
    this.walls = new Modules(k, treatment(k, stage, fog, layout, stonework), () => new T.BoxGeometry())
    this.panes = new Modules(k, treatment(k, stage, fog, layout, glazing), () => new T.PlaneGeometry())
  }
  shell(g: Obj, a: Shop) {
    const palette = plaster[this.type]
    const city = this.layout.city
    const color =
      city.name === '布宜诺斯艾利斯'
        ? [0xd34229, 0x278a9c, 0xf4ac29, 0xc94855, 0x28549b, 0xcf7148][a.index % 6]
        : palette[(a.index + city.i) % palette.length]
    const kind = redBrick(this.type)
      ? 1
      : this.type === 'harbour'
        ? 3
        : paintedWood(this.type) || this.type === 'medina' || this.type === 'colonial'
          ? 2
          : 0
    const levels = Math.max(2, Math.floor(a.h / 3))
    const shade = city.style === 'skyline' ? 1.34 : 0.84
    this.walls.add(g, color, a.d, a.h, a.w, 0, a.h * 0.5, -a.w * 0.5, [
      levels,
      kind,
      (a.index % 7) * 0.23,
      shade
    ])
  }
  opening(
    g: Obj,
    a: Shop,
    floor: number,
    column: number,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    angle = 0,
    shop = false
  ) {
    const seed = Math.abs(a.index * 223 + floor * 61 + column * 19 + this.layout.city.i * 13)
    const portion = ((Math.imul(seed + 3, 16777619) >>> 0) % 1489) / 1489
    const amount = Math.abs(Math.sin(seed * 2.871) * 72821.45) % 1
    const glow = shop ? 1.01 + 0.64 * amount : portion < 0.37 ? 0.032 : 0.714 + 2.563 * amount
    const id = shop ? business(this.layout.city, a.index) : 4
    const tint = [0xffebcc, 0xe3e1e1, 0xffcfa1, 0xffefde, 0xc0cee4][seed % 5]
    this.panes.add(g, shop ? 0xfff9ed : tint, w, h, 1, x, y, z, [id, glow, portion, shop ? 1 : 0.575], angle)
  }
  finish(g: Obj) {
    this.walls.finish(g)
    this.panes.finish(g)
  }
}
