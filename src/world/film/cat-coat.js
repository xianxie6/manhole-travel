import { catLids, catOrbit } from './cat-lids'

// The orange tabby and the snow cat share a groom. The same light response
// is evaluated on the skin and on the guard hairs so thinning the strand
// instances does not leave a different-coloured chin or a dark fringe.
export const downLight = `
vec3 catLight(vec3 pigment,vec3 n,vec3 eye,vec3 gold,vec3 sky){
  float front=clamp(dot(n,eye),0.,1.);
  float key=clamp(.49+.51*dot(n,gold),.0,1.);
  float fill=clamp(.53+.47*dot(n,sky),.0,1.);
  float floorBounce=pow(max(0.,dot(n,normalize(eye+vec3(0.,-.29,0.)))),.74);
  float rim=pow(1.-front,3.3);
  vec3 energy=vec3(.27,.247,.274)+vec3(.653,.496,.396)*key+
         vec3(.164,.223,.323)*fill+vec3(.244,.213,.204)*n.y+
         vec3(.134,.114,.102)*floorBounce;
  vec3 sheen=vec3(.094,.082,.078)*sqrt(max(pigment,vec3(0.)));
  float transmission=(.255+.431*key+.58*fill)*(.72+.28*max(n.y,0.));
  return pigment*energy+sheen*mix(.58,1.,front)+vec3(.53,.383,.237)*rim*transmission;
}`

const fineCoat =
  catLids +
  `
#ifdef CAT_FACE
uniform vec4 lidsK;
#endif
varying vec3 pKitten,nKitten,worldKitten;
uniform vec3 amber,cool;
float tuftHash(vec2 uv){
  vec3 a=fract(uv.xyx*vec3(.1031,.0973,.103));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float tuft(vec2 uv){
  vec2 f=fract(uv),i=floor(uv);
  f=f*f*(3.-2.*f);
  float bit=mix(mix(tuftHash(i),tuftHash(i+vec2(1.,0.)),f.x),
                mix(tuftHash(i+vec2(0.,1.)),tuftHash(i+1.),f.x),f.y)-.5;
  return bit*(1.-smoothstep(.62,2.05,length(fwidth(uv))));
}
float down(vec2 uv) {
  // Long locks bend together. Filter each octave as the camera recedes.
  uv.y+=.00134*sin(uv.y*103.+uv.x*42.)+.0024*tuft(uv*vec2(36.,61.));
  float puff=.291*tuft(uv*vec2(37.,135.))+.491*tuft(uv*vec2(69.,321.));
  puff+=.59*tuft(uv*vec2(109.,643.))+.33*tuft(uv*vec2(143.,1033.));
  return puff;
}
`

const shade = `
vec3 p=pKitten;
vec3 nK=normalize(nKitten);
vec3 viewK=normalize(cameraPosition-worldKitten);
vec3 baseK=diffuseColor.rgb;
float s=abs(p.z);
float grainK;
#ifdef CAT_FACE
  // Radial around the bridge, sweeping towards the ears. A separate
  // frame keeps the inner-ear velvet vertical while the ears swivel.
  // Do not mirror one half of the muzzle into the other. Blend towards
  // a short vertical nap across the nose, chin and centre of the crown.
  float sideK=sqrt(p.z*p.z+.00081);
  vec2 fan=vec2(sideK,p.y+.049);
  float radial=(.122+.018*smoothstep(.019,.174,length(fan)))*atan(fan.y,sideK+.008);
  vec2 cheek=vec2(length(fan)+p.x*.73,radial+.051*p.x+.0046*sin(29.*s+p.y*26.)+.012*p.z);
  float bridge=(1.-smoothstep(.022,.093,sideK))*(1.-smoothstep(-.153,-.027,p.x));
  vec2 bridgeFrame=vec2(p.y+.38*p.x,p.z*(1.-.74*p.y)+.002*sin(31.*p.y+6.*p.z)+.0011*sin(78.*p.z-31.*p.y));
  vec2 ear=vec2(p.y+.35*p.x,s-.277*p.y-.31*p.x);
  float upright=smoothstep(.126,.204,p.y);
  grainK=mix(mix(down(cheek),down(bridgeFrame)*.792,bridge),down(ear)*.71,upright);
  grainK*=mix(.99,.76,smoothstep(.264,.418,baseK.b));
  vec2 pillow=vec2(s-.049,p.y+.068)*vec2(17.15,27.1);
  float depthK=1.-smoothstep(-.237,-.162,p.x);
  float cheekFuzz=exp(-dot(pillow,pillow));
  baseK*=1.+depthK*(.132*cheekFuzz-.162*exp(-pow(abs(p.y+.108)*69.,2.))*(1.-smoothstep(.041,.083,s)));
  float whiskerBed=(1.-smoothstep(-.227,-.142,p.x))*(1.-smoothstep(.093,.128,s));
  vec2 spot=(vec2(s,p.y)-vec2(.073,-.067))*vec2(1.,1.29);
  float follicles=exp(-dot(spot,spot)*86573.);
  spot-=vec2(.018,-.007);
  follicles+=.79*exp(-dot(spot,spot)*82000.);
  spot-=vec2(-.015,-.013);
  follicles+=.67*exp(-dot(spot,spot)*93700.);
  baseK*=1.-.619*whiskerBed*follicles;
  vec2 pupil=(vec2(s,p.y)-vec2(${catOrbit.z},${catOrbit.h}))/vec2(${catOrbit.w},${catOrbit.r});
  vec2 aperture=eyelids(clamp(pupil.x,-1.,1.),1.,lidsK.zw);
  vec2 margin=vec2(max(0.,abs(pupil.x)-1.),max(0.,max(pupil.y-aperture.x,aperture.y-pupil.y)));
  float focusK=1.-smoothstep(-.212,-.139,p.x);
  float crease=exp(-12.23*dot(margin,margin))*focusK;
  float ring=exp(-1.69*dot(margin,margin))*focusK;
  float shut=lidsK.z;
  baseK*=1.-vec3(.29,.383,.413)*crease*(1.-.407*shut)-vec3(.117,.144,.159)*ring*(1.-shut);
  // Occlusion under the nose and the two cushions on either side of it.
  vec2 nose=vec2(s,p.y+.067)*vec2(27.,64.);
  baseK*=1.-.414*exp(-dot(nose,nose))*focusK;
  vec2 blush=vec2((s-.147)*22.36,(p.y+.064)*33.);
  float rosy=.819+.453*lidsK.w+.286*lidsK.z;
  baseK*=1.+vec3(.11,-.112,-.114)*rosy*exp(-dot(blush,blush))*(1.-smoothstep(-.189,-.103,p.x));
  float earBowl=smoothstep(.14,.222,p.y)*(1.-smoothstep(.028,.063,abs(s-.133-(p.y-.105)*.29)));
  earBowl*=1.-smoothstep(-.007,.04,p.x-(p.y-.1)*.35);
  baseK*=1.-vec3(.223,.463,.41)*earBowl;
  vec2 earUV=vec2(p.y-.231,s-.133-(p.y-.105)*.297);
  float canal=smoothstep(.171,.209,p.y)*(1.-smoothstep(.002,.045,abs(earUV.y)))*(1.-smoothstep(.204,.282,p.y));
  baseK*=1.-vec3(.397,.437,.371)*canal*earBowl;
  baseK+=vec3(.119,.04,.038)*earBowl*smoothstep(.224,.315,p.y);
#elif defined(CAT_TAIL)
  vec2 fan=vec2(p.y-p.x*.43,p.x+.418*p.z+.074*cos(7.8*p.y));
  grainK=down(fan);
#else
  float paws=1.-smoothstep(.124,.3,p.y);
  vec2 flank=vec2(p.x-.255*p.y,p.y+.402*p.x+.021*sin(10.7*p.x+5.5*p.y)+.36*s);
  vec2 leg=vec2(p.y,p.x-.237*p.y+.651*s);
  grainK=mix(down(flank),down(leg),paws);
  float under=(1.-smoothstep(.074,.344,p.y))*(1.-smoothstep(.065,.174,s));
  float ruff=(1.-smoothstep(.17,.42,p.x))*(1.-smoothstep(.34,.631,p.y));
  baseK*=1.-.224*under-.201*ruff;
#endif
vec3 softK=catLight(baseK,nK,viewK,normalize(amber-worldKitten),normalize(cool-worldKitten));
float contactK=mix(.149,1.,smoothstep(.005,.15,worldKitten.y));
outgoingLight=(.737*softK*contactK+.263*outgoingLight)*max(.44,1.+grainK*.798);
#include <opaque_fragment>
`

// Use the unposed vertex for colour and the posed vertex for lighting.
// The paw and ear skinning passes can replace <begin_vertex> afterwards.
export function coverKitten(surface, lights, part) {
  const m = surface.material
  m.defines = { ...m.defines, ['CAT_' + part]: 1 }
  m.customProgramCacheKey = () => 'kitten-down-' + part
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, lights)
    sh.vertexShader =
      'varying vec3 pKitten,nKitten,worldKitten;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      pKitten=position;
      nKitten=normalize((normalMatrix*normal)*mat3(viewMatrix));
      worldKitten=(modelMatrix*vec4(transformed,1.)).xyz;
    `
      )
    sh.fragmentShader = downLight + fineCoat + sh.fragmentShader.replace('#include <opaque_fragment>', shade)
  }
}
