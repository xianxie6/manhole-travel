import * as T from 'three'
import { colors, grain } from '../wet'
import type { Line } from '../line'
import type { Travel } from '../../game/travel'
import { flowing, trackWater } from './deck'
import { surfaceWater } from './beds'
import { courses } from './strata'
import { refraction } from './waterlight'

// Direct light follows the lamp socket, including steering and U-turns.
// Keep the edge broad so crossing a rivet cannot produce a hard flash.
const headlight = `
uniform vec3 headOrigin,headDirection;
vec3 pool(vec3 pos,vec3 n,vec3 eye,float wet){
  vec3 at=pos-headOrigin;
  float z=dot(at,headDirection);
  vec3 slope=at-z*headDirection;
  float aperture=.071+.179*max(0.,z);
  float rad=dot(slope,slope)/(aperture*aperture);
  vec3 l=normalize(-at);
  float light=exp(-rad*1.473)*smoothstep(.16,.411,z)*(1.-smoothstep(7.5,15.,z));
  float glint=pow(max(0.,dot(l,reflect(-eye,n))),29.);
  float diffuse=max(0.,dot(l,n));
  return vec3(1.,.517,.154)*light*(.068+diffuse*.51+glint*wet*1.39)/(1.+.133*z*z);
}`

// Use the same polar coordinate and chainage as the shell mesh. Lamp
// positions follow the turn and wide forks without adding dynamic lights.
export const liner = `
varying vec2 st;
varying vec3 P,N;
uniform vec3 lamp,mist,tint,nextTint,glowing,white;
uniform float regional,flared,service;
uniform float fogPower,limit,time,oldA,oldB;
uniform sampler2D steel,brick,weathering;
${grain}
${courses}
${headlight}

float groove(float d,float radius){
  float w=max(.002,.64*fwidth(d));
  return 1.-smoothstep(radius-w,radius+w,abs(d));
}
vec3 incident(vec3 L,vec3 normal,vec3 view,vec3 albedo,float wet,float grazing) {
  float d2=dot(L,L);
  vec3 l=L*inversesqrt(max(.0001,d2));
  float diffuse=max(.0,dot(normal,l));
  float blur=mix(17.,79.,wet);
  float lobe=pow(max(0.,dot(normalize(view+l),normal)),blur);
  float shine=lobe*(.048+wet*.51+grazing*.68);
  return (albedo*(.086+.94*diffuse)+shine*(.08+.92*diffuse))/(d2+.235);
}
void main(){
  float a=abs(st.x),s=st.y;
  float bell=flared*smoothstep(4.,28.,s);
  float radius=4.72+4.21*bell;
  // Treat an expanding bell as a ruled shell. Texture rows converge on
  // the collar at the narrow end. The steel sheet is 3 x 2 metres.
  vec2 uv=vec2(s,4.72*st.x);
  vec3 look=cameraPosition-P;
  float dist=length(look);
  vec3 eye=look/dist;
  vec3 n=normalize(N);
  if(dot(n,eye)<0.) n=-n;
  vec2 ds=vec2(dFdx(st.x),dFdy(st.x));
  vec3 along=normalize(dFdy(P)*ds.x-dFdx(P)*ds.y);
  along*=sign(ds.x*dFdy(s)-ds.y*dFdx(s));
  vec3 across=vec3(-along.z,0.,along.x);
  vec3 up=vec3(.0,1.,.0);
  float X=sin(st.x)*radius, Y=3.19+cos(a)*radius;

  vec3 plate=texture2D(steel,uv/vec2(9.,8.)+vec2(0.,.125)).rgb;
  vec3 stone=texture2D(brick,uv*vec2(.202,.241)).rgb;
  vec3 pits=texture2D(weathering,uv*.394).rgb;
  vec3 streak=texture2D(weathering,uv*vec2(.167,.113)+vec2(.31,.55)).rgb;
  float patina=.53*pits.g+.47*streak.g;
  float block=smoothstep(.28,.73,mix(oldA,oldB,smoothstep(.33,.77,s/limit)));
  block*=mix(.18,1.,regional);
  float frame=mod(s+3.,6.)-3.;
  float seam=abs(frame);
  vec2 edge=abs(mod(uv+vec2(1.5,0.),vec2(3.,2.))-vec2(1.5,1.));
  float joint=min(edge.x,edge.y);
  float crease=groove(joint,.009);
  float weld=groove(abs(joint-.037),.012);
  float raised=1.-smoothstep(.02,.085,joint);
  float peel=smoothstep(.593,.794,patina+.139*raised+.081*streak.b);
  float run=.65*streak.b+.35*pits.b;
  float drip=smoothstep(.53,.74,run+.08*patina);
  float lower=1.-smoothstep(-.07,.81,Y+.06*pits.g);
  float wet=clamp(.15+.29*run+.19*streak.g+.57*drip+.33*lower-.23*peel,.01,1.);
  float pitsZ=.0052*pits.r+.007*pits.g+.006*streak.g+.005*run;
  vec3 rock=courses(uv.yx,vec2(.366,.827),pits.g);
  float z= mix(.006*raised-.013*crease+.0037*weld,.024*rock.x+.013*rock.z+.009*rock.y+.028*stone.r,block);
  vec3 bn=relief(P,n,z+pitsZ*(1.+.72*block));
  float grazing=pow(1.-clamp(abs(dot(bn,eye)),0.,1.),3.3);

  vec3 metal=plate*vec3(1.41,1.69,1.54)+vec3(.026,.033,.037);
  metal=mix(metal,vec3(.236,.077,.021)*(.55+.73*pits.r),peel*.71);
  metal*=.84+.49*patina;
  metal*=1.-.81*crease+.24*weld;
  vec3 masonry=mix(vec3(.151,.079,.046),vec3(.296,.207,.14),rock.y);
  masonry*=(.51+1.9*stone+.42*pits.r)*(.276+.724*rock.x);
  masonry=mix(masonry,vec3(.058,.089,.066),drip*.34);
  vec3 paint=mix(metal,masonry,block)*(.97-.21*wet-.17*drip);
  paint*=mix(vec3(1.),vec3(.48,.68,.66),lower);
  float reach=smoothstep(.33,.76,s/limit);
  vec3 cool=mix(vec3(.373,.718,.969),mix(tint,nextTint,reach),regional*.49);
  vec3 fire=mix(vec3(1.,.391,.092),mix(glowing,white,reach),regional*.62);
  // In the fork, lamps move to the widening rings (8, 14, 20, 26 m).
  float fork=flared*step(4.,s);
  float off=mix(frame,mod(s+1.,6.)-3.,fork);
  float hood=mix(4.09,radius-.54,fork);
  float yLamp=mix(3.475,3.19,fork);
  float side=st.x<0.?-1.:1.;
  vec3 bulb=across*(side*hood-X)+up*(yLamp-Y)-along*off;
  vec3 nextBulb=bulb+along*(off>0.?6.:-6.);
  float tube=mod(s+9.,12.)-6.;
  float grate=mod(s+10.,24.)-12.;
  vec3 roof=across*(clamp(-X,-1.07,1.07))+up*(7.524-Y)-along*tube;
  vec3 inlet=-across*X+up*(7.43-Y)-along*grate;
  float ceiling=(1.-fork)*(1.-.41*block);
  float skylight=exp(-grate*grate*.162-.994*a*a);
  float roofPool=exp(-tube*tube*.14-1.16*a*a)*ceiling;
  float bounce=exp(-dot(bulb,bulb)*.36);
  float contact=1.-.681*exp(-abs(off)*4.2);
  float rear=st.x<0.?1.31:1.594;
  float cables=1.-smoothstep(.0,.24,abs(a-rear));
  float upper=1.-smoothstep(.0,.18,abs(a-.639));
  contact*=1.-(.59*cables+.48*upper)*service*(1.-fork);
  contact*=.52+.48*smoothstep(.02,.57,Y);
  float lamps=mix(1.,.8+.2*cos((s-off)*.523599),1.-fork);
  vec3 c=paint*(vec3(.078,.101,.135)+cool*(.104+.245*max(0.,bn.y)));
  c+=fire*(incident(bulb,bn,eye,paint,wet,grazing)*3.69*lamps+
           incident(nextBulb,bn,eye,paint,wet,grazing)*2.113);
  c+=cool*(incident(roof,bn,eye,paint,wet,grazing)*3.16*ceiling+
           incident(inlet,bn,eye,paint,wet,grazing)*6.35*(1.-fork));
  c+=vec3(1.,.509,.19)*incident(lamp-P,bn,eye,paint,wet,grazing)*2.17;
  vec3 R=reflect(-eye,bn);
  float strip=pow(max(0.,1.-abs(R.y-.28)),14.);
  float reflectedSky=pow(max(0.,R.y),4.);
  float grazingWet=(.15+.85*wet)*(.14+.86*grazing);
  c+=cool*(.051+.27*reflectedSky+.156*strip)*grazingWet;
  c+=fire*(.016+.181*grazingWet)*bounce;
  float skim=pow(max(0.,1.-abs(R.y+.113)),23.);
  c+=fire*skim*(.176+.617*bounce)*grazingWet*(1.-block);
  c*=.953+.047*cos(s*1.0472);
  c*=1.-.213*(1.-smoothstep(.0,.37,abs(Y-.16)))*service;
  c+=cool*(skylight*(1.-fork)+roofPool)*(.085+wet*.172);
  c+=pool(P,bn,eye,wet);
  c*=contact*(.79+.39*pits.r+.13*streak.g);
  float fog=1.-exp(-fogPower*fogPower*dist*dist);
  gl_FragColor=vec4(mix(c,mist,fog),1.);
  ${colors}
}`

export function flood(floor: T.ShaderMaterial, track: Line, ride: Travel, weathering: T.Texture) {
  floor.uniforms.weathering = { value: weathering }
  const race =
    ride.ochre || ride.stone || ride.school || ride.rapid || ride.calm
      ? '0.'
      : ride.kind === 'junction'
        ? '(1.-smoothstep(5.,9.,s))'
        : track.type === 'standard'
          ? '1.'
          : `(1.-smoothstep(${track.opens - 3}.,${track.opens}.,s)*(1.-smoothstep(${track.closes}.,${track.closes + 3}.,s)))`
  const lightWell = track.lake ? '(1.-smoothstep(46.,48.,s)+smoothstep(324.,326.,s))' : race
  floor.uniforms.paw = { value: new T.Vector2() }
  floor.uniforms.shoeA = { value: new T.Vector2() }
  floor.uniforms.shoeB = { value: new T.Vector2() }
  floor.uniforms.power = { value: 0 }
  floor.fragmentShader = `
  uniform sampler2D reflectTex, paving, weathering;
  uniform float now,power,fogPower,flow;
  uniform vec3 mist;
  uniform vec2 hero,shoeA,shoeB,paw;
  uniform bool simple;
  varying vec4 projected;
  varying vec2 local;
  varying vec3 world;
  ${grain}
  ${track.lake ? refraction : ''}
  ${trackWater}
  ${headlight}
  void main(){
    float s=local.y;
    vec2 xz=world.xz;
    vec3 eye=cameraPosition-world;
    float d=length(eye);
    vec3 E=normalize(eye);
    vec2 proj=projected.xy/projected.w*.5+.5;
    float fresnel=pow(clamp(1.-E.y,0.,1.),3.2);
    float dist=distance(xz,hero);
    float atL=distance(xz,shoeA), atR=distance(xz,shoeB), atP=distance(xz,paw);
    float marks=exp(-min(atL,atR)*6.);
    float race=${race};
    float lightWell=${lightWell};
    ${flowing}
    ${surfaceWater(track, ride)}
    float luster=pow(clamp((gravel+grit+field)/3.,0.,1.),12.);
    vec3 bn=normalize(vec3(wet.x*.224,1.,wet.y*.226));
    float closeup=1.-smoothstep(.18,4.26,dist);
    for(int i=0;i<3;i++){
      vec2 src=i==0?shoeA:i==1?shoeB:paw;
      vec3 beam=vec3(src.x-xz.x,i==2?.21:.112,src.y-xz.y);
      vec3 H=normalize(E+normalize(beam));
      float gloss=pow(max(0.,dot(bn,H)),98.);
      vec3 lamp=i==2?ice*.32:gold;
      base+=lamp*(.38+wash)*power*(.77+grit*.61+4.*luster)*(.106+.97*gloss)/(1.+12.*dot(beam,beam));
    }
    base+=gold*(.25+grit*.86)*marks*power;
    base+=ice*(.001+2.34*luster)*(.27+wash*1.9)*closeup;
    ${
      track.lake
        ? `
    float lake=smoothstep(${track.inlet - 1}.,${track.inlet + 5}.,s)*(1.-smoothstep(${track.outlet - 5}.,${track.outlet + 1}.,s));
    float pattern=shimmer(xz+driftFlow,now);
    float daylight=shaft(world,now);
    base*=mix(vec3(1.),vec3(.62,1.08,1.07),lake);
    base+=vec3(.146,.688,.567)*lake*daylight*(.03+pattern*.235)*(.55+grit*.82)*(.7+.3*wash);
    `
        : ''
    }
    base+=pool(world,bn,E,wash);
    base*=1.-.593*exp(-dist*2.36);
    base*=1.-.936*exp(-min(atL,atR)*10.9);
    float fog=1.-exp(-fogPower*fogPower*d*d);
    gl_FragColor=vec4(mix(base,mist,fog),1.);
    ${colors}
  }`
}
