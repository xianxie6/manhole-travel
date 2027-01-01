import * as T from 'three'
import { Kit, mesh, v } from '../kit'
import type { Stage } from '../stage'
import { colors, Mirror, grain } from '../wet'
import { trackWater } from './deck'
import { surface, type NumberField } from '../../atlas/flight/construction'

const workLamp = `
uniform sampler2D weathering;
// Local attenuation on the tunnel lining and pipe runs. The repeating
// bracket lights are evaluated in the coordinates of each curved bore.
vec3 lamp(vec3 loc, vec3 n, vec3 eye, float power,vec3 rgb,float wet){
  vec3 to=loc-pos;
  float d2=dot(to,to);
  vec3 l=normalize(to);
  float facing=max(0.,dot(l,n));
  float glint=pow(max(.0,dot(reflect(-eye,n),l)),34.);
  return rgb*(.117+.883*facing+glint*(1.23+wet*3.4))*power/(.616+d2);
}
float axis(float z,float side){
  float a=max(.0,-z-10.);
  return side<0.?-2.256-.017*a*a:4.684+.018*a*a;
}
vec3 light(vec3 n,vec3 eye,float wet){
  const vec3 gold=vec3(1.,.397,.098);
  const vec3 blue=vec3(.394,.718,1.);
  vec3 l=lamp(vec3(-2.13,3.23,-.47),n,eye,5.34,blue,wet);
  l+=lamp(vec3(.49,2.893,-5.72),n,eye,2.97,gold,wet);
  l+=lamp(vec3(-3.11,1.81,-.66),n,eye,1.122,gold,wet);
  l+=lamp(vec3(4.23,2.01,-2.176),n,eye,2.675,gold,wet);
  l+=lamp(vec3(-4.783,2.11,-5.445),n,eye,2.764,gold,wet);
  l+=lamp(vec3(-3.031,.26,-1.23),n,eye,.73,gold,wet);
  l+=lamp(vec3(3.064,.26,-1.23),n,eye,.728,gold,wet);
  l+=lamp(vec3(.341,5.27,-3.553),n,eye,2.07,gold,wet);
  l+=lamp(vec3(.341,5.27,.233),n,eye,1.929,blue,wet);
  if(pos.z< -5.1){
    float s=pos.x<1.?-1.:1.;
    // Each second steel hoop carries a pair of amber cages and a strip.
    float j=max(0.,floor((-pos.z-5.86)/6.52));
    float z=-9.06-j*6.52;
    float r=(s<0.?3.15:2.477);
    float y=s<0.?1.611:1.241;
    l+=lamp(vec3(axis(z,s)+s*(r-.591),y+.516*r,z),n,eye,4.116,gold,wet);
    l+=lamp(vec3(axis(z+.99,s)-s*(r-.593),y+.224*r,z+.99),n,eye,3.591,gold,wet);
    l+=lamp(vec3(axis(z-1.23,s),y+r-.287,z-1.23),n,eye,4.2,blue,wet);
  }
  return l;
}
vec3 air(vec3 c){
  float d=distance(pos,cameraPosition);
  vec3 fog=mix(vec3(.009,.022,.036),vec3(.089,.174,.203),smoothstep(8.,34.,d));
  return mix(c,fog,1.-exp(-d*d*.000834));
}`

const alloy =
  workLamp +
  `
void main(){
  vec3 n=normalize(N);
  vec3 eye=normalize(cameraPosition-pos);
  vec3 pits=triPlanar(weathering,pos*.441,n);
  vec3 oxide=triPlanar(weathering,pos*.139+.704,n);
  vec3 textureIron=triPlanar(steel,pos*.162,n);
  float stain=smoothstep(.475,.761,.61*pits.g+.39*oxide.g);
  float rust=smoothstep(.755,.875,.78*pits.g+.27*oxide.g);
  float grain=pits.r-.5;
  float wet=clamp(.31+.34*pits.b+.48*oxide.b-.62*stain,.09,1.);
  n=emboss(pos,n,grain+.083*pits.g+.078*pits.b+.47*textureIron.r,.0046);
  vec3 r=reflect(-eye,n);
  float edge=pow(1.-clamp(abs(dot(eye,n)),.0,1.),2.371);
  vec3 iron=C*C*(vec3(.47,.633,.69)+textureIron*1.04+grain*.62);
  float painted=smoothstep(.14,.28,C.r-C.b);
  iron=mix(iron,C*C*.77,painted);
  iron=mix(iron,vec3(.184,.054,.014),rust*.82);
  iron*=.917-.27*stain;
  vec3 l=light(n,eye,wet);
  vec3 rgb=iron*(vec3(.057,.112,.146)+l*.856+max(.0,n.y)*.109);
  float top=pow(max(.0,r.y),6.);
  float line=pow(max(.0,1.-abs(r.y+.043)),42.);
  float window=pow(max(.0,dot(r,normalize(vec3(-.53,.66,.45)))),12.);
  float under=pow(max(.0,dot(r,normalize(vec3(.65,-.476,.731)))),21.);
  float warm=pow(max(.0,1.-abs(r.y-.259)),19.);
  vec3 rim=vec3(.317,.55,.773)*(.59*top+line*.49+window*.68);
  rim+=vec3(1.,.474,.129)*(under*.37+warm*(.18+.119*cos(pos.x*1.75+pos.z*1.39)));
  rgb+=(rim*(.231+.619*edge)+l*.047)*wet*(.842+grain*.72);
  rgb*=mix(.462,1.,smoothstep(.0,.29,pos.y));
  rgb*=.75+.25*smoothstep(.0,.235,abs(pos.z+6.34));
  // Shadow below each collar of the distribution riser.
  float body=1.-smoothstep(.395,.628,length(pos.xz-vec2(1.394,-5.85)));
  float band=min(abs(pos.y-3.571),abs(pos.y-.876));
  rgb*=1.-.39*body*exp(-abs(band-.061)*19.);
  if(C.r>.978||C.b>.989)rgb=C*C*(C.b>.989?5.47:pos.y>5.?2.53:8.95);
  gl_FragColor=vec4(air(rgb),1.);
  ${colors}
}`

const masonry =
  workLamp +
  `
void main(){
  vec3 n=normalize(N);
  if(!gl_FrontFacing)n=-n;
  vec3 eye=normalize(cameraPosition-pos);
  vec3 grit=triPlanar(stone,pos*.227,n);
  vec3 marks=triPlanar(weathering,pos*.27,n);
  float drip=smoothstep(.421,.766,.7*marks.b+.39*marks.g);
  float seam=smoothstep(.018,.118,grit.r);
  n=emboss(pos,n,grit.r+.136*marks.r+.11*seam,.036);
  vec3 r=reflect(-eye,n);
  vec3 l=light(n,eye,drip);
  vec3 soot=grit*vec3(.64,.729,.776)+vec3(.007,.012,.017);
  soot*=.714+.54*marks.r-.447*drip;
  float ao=.31+.69*smoothstep(.0,1.42,pos.y);
  float cut=abs(min(length(pos.xy-vec2(-2.256,1.611))-3.15,length(pos.xy-vec2(4.684,1.241))-2.477));
  ao*=1.-.58*exp(-cut*3.71);
  ao*=1.-.692*exp(-abs(pos.x-1.394)*2.62);
  ao*=1.-.619*exp(-abs(pos.y-4.644)*1.698);
  vec3 rgb=soot*(vec3(.072,.143,.196)+l*1.235)*ao;
  float shine=pow(max(.0,r.y),7.);
  rgb+=vec3(.203,.488,.698)*drip*shine*.32*seam;
  rgb+=l*drip*seam*.061;
  gl_FragColor=vec4(air(rgb),1.);
  ${colors}
}`

const paving = `
uniform sampler2D floorMap,cover,weathering;
uniform sampler2D reflectTex;
uniform float now;
uniform bool simple;
uniform vec2 left;
varying vec4 projected;
varying vec3 pos;
${grain}
${trackWater}
float stripe(float d,float width,float wear){
  float edge=max(.0011,.86*fwidth(d));
  return (1.-smoothstep(width-edge,width+edge,abs(d)))*smoothstep(.134,.449,wear);
}
void main(){
  vec2 xz=pos.xz;
  vec3 eye=normalize(cameraPosition-pos);
  vec3 steel=texture2D(cover,xz*.26).rgb;
  vec3 tile=texture2D(floorMap,xz*.168).rgb;
  float patchy=noise(xz*.893)*.781+noise(xz*5.91)*.246;
  vec3 pits=texture2D(weathering,xz*.451).rgb;
  float grainy=pits.r;
  float wet=smoothstep(.18,.71,patchy+.158*grainy);
  float d=distance(pos,cameraPosition);
  // Painted branch lines are fitted to the tunnel axes. Break up the edges
  // with the same height field that ripples the wet specular reflection.
  float z=-pos.z;
  float bend=max(0.,z-10.);
  float turn=smoothstep(.05,6.53,z);
  float toLeft=pos.x+mix(.88,2.256,turn)+.017*bend*bend;
  float toRight=pos.x-mix(.817,4.684,turn)-.018*bend*bend;
  float station=z-2.;
  float delta=pos.x-1.24-.128*station;
  float split=max(.0,station*.217);
  float cracked=.21*grainy+.34*pits.g+tile.g*1.04+.12*patchy;
  float yellow=max(stripe(toLeft,.041,cracked),stripe(toRight,.05,cracked));
  float worn=stripe(abs(delta)-split,.033,cracked);
  float hashmark=step(.49,fract(station*2.11-abs(delta)*1.473))*step(abs(delta),split);
  yellow=max(yellow,max(worn,hashmark*.691)*smoothstep(-.45,.15,station)*(1.-smoothstep(3.67,4.77,station)));
  float edgeMark=stripe(abs(pos.x)-2.19,.067,cracked)*step(.451,fract(z*1.79-.773*abs(pos.x)));
  yellow=max(yellow,edgeMark*(1.-smoothstep(1.43,2.672,z))*.884);
  float puddle=smoothstep(.14,.69,patchy);
  vec3 base=mix(tile,steel*.575+tile*.434,.631)*vec3(.284,.339,.394);
  float key=exp(-length(xz-left)*1.43);
  base*=.35+.973*grainy+.276*wet;
  vec2 q=projected.xy/projected.w*.5+.5;
  vec2 seam=vec2(steel.r-.06,tile.b-.145);
  vec2 duv=vec2(noise(xz*6.41)-.5,noise(xz*21.)-.5)*(.016-.012*wet)+seam*vec2(.013,.071);
  vec2 p=xz-left;
  float hit=fract(now*1.17+noise(floor(p*3.721)));
  float edge=length(fract(p*3.721)-.5)-hit*.461;
  duv+=cos(edge*55.)*.016*exp(-abs(edge)*12.)*key*(1.-hit);
  duv+=(pits.rb-.5)*vec2(.007,.017)*(.85-.43*wet);
  vec3 reflected;
  if(simple){
    vec2 ray=-eye.xz/max(.079,eye.y);
    vec2 ripple=duv*vec2(19.,23.);
    vec2 kerb=xz+ray*.214+ripple;
    float feet=filament(vec2(abs(kerb.x)-2.955,mod(kerb.y+2.164,2.536)-1.268),vec2(.115,.312));
    vec2 lamps=xz+ray*2.11+2.6*ripple;
    float hot=filament(lamps-vec2(4.23,-2.176),vec2(.37,.98));
    hot+=filament(lamps-vec2(-4.783,-5.445),vec2(.41,1.07));
    hot+=filament(xz+ray*1.81+2.61*ripple-vec2(-3.11,-.66),vec2(.39,.83));
    hot+=filament(xz+ray*2.89+3.34*ripple-vec2(.49,-5.72),vec2(.31,.89));
    vec2 main=xz+ray*3.45+ripple*2.751;
    float shaft=filament(main-left,vec2(.831,1.241));
    float ceiling=filament(xz+ray*5.399+4.09*ripple-vec2(.34,-3.87),vec2(.964,1.08));
    reflected=vec3(.014,.031,.051)+vec3(1.,.481,.119)*(hot*2.33+feet*2.57);
    reflected+=vec3(.317,.526,.747)*(shaft*1.631+ceiling*2.913);
  } else reflected=wetImage(q+duv,vec2(.81,1.19)/vec2(textureSize(reflectTex,0))*(1.77-wet));
  float warm=exp(-length(xz-vec2(.817,-5.99))*.78)+exp(-length(xz-vec2(4.18,-2.31))*.966);
  warm+=.473*exp(-abs(abs(pos.x)-2.927)*1.21)*(.51+.49*cos((pos.z+.896)*2.475));
  float beat=.5+.5*cos((z-3.)*1.095);
  float light=.36+warm+key*.88+.36*beat;
  base=mix(base*light,vec3(.734,.341,.025)*(.488+grainy*.44)*light,yellow);
  float fresnel=pow(max(0.,1.-eye.y),2.);
  float sheen=(.117+.37*puddle+.173*wet)*(.37+fresnel*.864);
  vec3 c=base*(1.-.533*sheen)+reflected*sheen*(1.-yellow*.517);
  c+=vec3(.153,.232,.371)*key*wet;
  float ring=cos(edge*71.)*exp(-abs(edge)*13.)*(1.-hit);
  c+=vec3(.09,.152,.213)*ring*wet*key;
  c*=1.-.526*exp(-abs(abs(pos.x)-2.457)*19.);
  c+=vec3(.163,.057,.007)*warm*wet;
  c*=1.-.77*exp(-length(xz*vec2(2.7,4.1))*1.29);
  float foot=min(length(xz-vec2(1.394,-5.85)),length(xz-vec2(2.701,-5.814)));
  float shade=min(abs(abs(xz.x)-3.067),abs(abs(xz.x)-2.459));
  c*=1.-.735*(1.-smoothstep(.341,.894,foot));
  c*=1.-.336*exp(-shade*4.4);
  c*=1.-.48*exp(-abs(steel.b)*19.);
  c+=vec3(.067,.187,.273)*key*(.71+pits.b);
  c=mix(c,vec3(.053,.147,.182),1.-exp(-d*d*.00079));
  gl_FragColor=vec4(c,1.);
  ${colors}
}`

export function depotFinish(k: Kit, stage: Stage, scene: T.Scene, time: NumberField) {
  const mirror = new Mirror(k, stage, scene)
  const weathering = { value: stage.weathering }
  const metal = surface(k, stage.sources, time, alloy, { weathering })
  const brick = surface(k, stage.sources, time, masonry, { weathering }, { side: T.DoubleSide })
  const pavement = k.own(
    new T.ShaderMaterial({
      uniforms: {
        ...mirror.params,
        weathering,
        now: time,
        reflectTex: { value: mirror.target.texture },
        floorMap: { value: stage.sources.bluestone },
        cover: { value: stage.sources.steel },
        left: { value: new T.Vector2(-2.29, -0.436) }
      },
      vertexShader: `
      varying vec3 pos;
      varying vec4 projected;
      uniform mat4 reflectionVP;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pos=p.xyz;projected=reflectionVP*p;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
      fragmentShader: paving
    })
  )
  const deck = mesh(scene, k.own(new T.PlaneGeometry(85, 96)), pavement, 0, 0, -32)
  deck.rotation.x = -Math.PI / 2
  mirror.special.push(deck)
  const key = new T.DirectionalLight(0xbce4ff, 2.73)
  key.position.set(-2.37, 4.65, -0.771)
  key.target.position.copy(v(0, 0.47, 0))
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -2.13, right: 2.13, top: 2.48, bottom: -2.48, near: 0.18, far: 8.5 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.0073
  key.shadow.mapSize.set(1024, 1024)
  const rim = new T.PointLight(0xffb659, 6.773, 6.15)
  rim.position.set(1.8, 2.03, -0.774)
  const fill = new T.PointLight(0x8fb7e6, 2.289, 5.1)
  fill.position.set(-1.33, 1.616, 1.61)
  scene.add(key, key.target, rim, fill, new T.HemisphereLight(0x9bcde7, 0xffb458, 0.64))
  scene.background = new T.Color(0x426079)
  scene.environmentIntensity = 0.26
  return { metal, brick, mirror, key }
}
