import{m as Q,v as k,r as C0,g as $,p as H,d as tt,a as ot,t as t0,b as nt}from"./architecture-C-3ZMDeC.js";import{q as F0,D as q0,o as d0,M as V0,i as h0,z as G0,J as Y0,u as Ke,j as st,F as Z,s as Be,K as Le,S as Q0,b as Ce,O as at,X as it,Y as rt,Z as Fe,_ as ct,$ as lt,a0 as qe,n as Pe,E as me,V as J0,h as pt,Q as ft,L as mt,a1 as dt,a2 as ht}from"./three-B-WG38o_.js";const ee=`
uniform float inWell;
// The top of each open iron rim is at street height. Attenuate the
// bounce towards the unlit shaft, including the outer tips of the fur.
vec3 shaftFalloff(float height){
 return mix(vec3(1.),mix(vec3(.054,.049,.064),vec3(1.),smoothstep(.007,.146,height)),inWell);
}
vec3 velvet(vec3 rootColor,vec3 n,vec3 eye,vec3 key,vec3 sky){
 float front=clamp(dot(n,eye),0.,1.);
 float back=1.-front;
 float mainLight=max(0.,dot(n,key)*.52+.48);
 float fill=max(0.,dot(n,sky)*.61+.39);
 vec3 energy=vec3(.48,.439,.425)+vec3(.539,.433,.349)*mainLight+
             vec3(.161,.248,.347)*fill+vec3(.143,.109,.094)*n.y;
 // A warm camera-side bounce, all vectors in world space. The cool shaft
 // light is still present. This material has no influence on the level.
 float bounce=max(0.,dot(n,normalize(eye+vec3(0.,.68,0.)+.26*sky)));
 vec3 base=rootColor*(energy+vec3(.163,.123,.102)*bounce);
 float velvet=pow(back,2.7);
 float rim=pow(back,3.86)*(.26+.45*mainLight+.56*fill);
 float transmission=pow(max(0.,dot(-eye,sky)),2.)*(.34+.66*max(.0,n.y));
 vec3 sheen=vec3(.097,.048,.024)*velvet+vec3(1.057,.637,.307)*rim*(.79+.69*transmission);
 return base+sheen+sqrt(rootColor)*vec3(.054,.046,.039);
}
`;function te(e,t,o=!1){const a=e.material;o&&(e.geometry.setAttribute("napRest",e.geometry.attributes.position.clone()),a.defines={...a.defines,ARM_PILE:1}),a.customProgramCacheKey=()=>o?"courier-arm-pile":"chestnut-brushed-nap",a.onBeforeCompile=n=>{Object.assign(n.uniforms,t),n.vertexShader=`
   varying vec3 pilePoint,pileNormal,pilePosition;
   #ifdef ARM_PILE
    attribute vec3 napRest;
   #endif
  `+n.vertexShader.replace("#include <begin_vertex>",`
   #include <begin_vertex>
   #ifdef ARM_PILE
     pilePoint=napRest;
   #else
     pilePoint=position;
   #endif
   pileNormal=normalize((normalMatrix*normal)*mat3(viewMatrix));
   pilePosition=(modelMatrix*vec4(transformed,1.)).xyz;
  `),n.fragmentShader=ee+`
   varying vec3 pilePoint,pileNormal,pilePosition;
   uniform vec3 amber,cool;
   float seed(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
   }
   float staple(vec2 uv){
    vec2 i=floor(uv),f=fract(uv);
    f=f*f*(3.-2.*f);
    return mix(mix(seed(i),seed(i+vec2(1.,0.)),f.x),mix(seed(i+vec2(0.,1.)),seed(i+1.),f.x),f.y)-.5;
   }
  `+n.fragmentShader.replace("#include <opaque_fragment>",`
   vec3 point=pilePoint;
   #ifdef ARM_PILE
     float u=atan(point.z,point.x)/6.283185;
     float v=point.y;
     vec2 arm=vec2(u*415.+5.*v+sin(v*26.+u*12.5664)*.815,v*93.);
     vec2 weft=vec2(u*151.-v*4.,v*45.);
     float grain=(1.-smoothstep(.58,2.39,length(fwidth(arm))))*.581*staple(arm);
     float coarse=(1.-smoothstep(.58,2.1,length(fwidth(weft))))*.82*staple(weft);
   #else
   float width=abs(point.z);
   float coatU=point.z-.47*point.x*sign(point.z)*smoothstep(.15,.34,width);
   float sweep=point.y-.286*width+.102*point.x+.0021*sin(30.*point.y+13.*point.z);
   sweep+=.051*(point.y+.11)*cos(15.*point.z)+.00105*cos(76.*coatU+59.*point.y);
   // Fine fibres fan out from the bridge. A lower-frequency tuft bends
   // their direction together instead of looking like independent dots.
   float fan=.0031*staple(vec2(coatU*51.,sweep*43.))+.0016*staple(vec2(coatU*87.-12.4,sweep*102.));
   sweep+=fan;
   vec2 comb=vec2(96.*coatU,683.*sweep);
   vec2 radial=vec2(point.z*(1.+1.64*point.y),point.y);
   radial.x+=.00147*sin(point.x*37.+point.y*29.)+.00104*cos(point.z*97.+point.y*58.)+.00158*staple(point.zy*vec2(103.,89.));
   vec2 napUV=radial*vec2(905.,151.);
   float centre=smoothstep(.17,.31,point.x)*(1.-smoothstep(.064,.204,width));
   vec2 middle=vec2(coatU*68.,sweep*260.);
   vec2 chin=vec2(radial.x*212.,point.y*68.);
   float coarse=mix(staple(middle)*(1.-smoothstep(.66,2.51,length(fwidth(middle)))),
                     .751*staple(chin)*(1.-smoothstep(.66,2.51,length(fwidth(chin)))),centre);
   float d=1.-smoothstep(.45,2.82,length(fwidth(comb)));
   float e=1.-smoothstep(.45,2.82,length(fwidth(napUV)));
   float fine=mix(d*staple(comb),e*staple(napUV),centre);
   // One intermediate band retains direction when a single guard hair no
   // longer covers a pixel. Filter each orientation before blending them.
   vec2 cheek=vec2(coatU*83.+sweep*42.,sweep*459.-3.9*sin(coatU*9.));
   vec2 muzzle=vec2(radial.x*336.,point.y*68.);
   float twill=staple(cheek)*(1.-smoothstep(.62,2.46,length(fwidth(cheek))));
   float grain=(.752*fine+.473*mix(twill,staple(muzzle)*e,centre))*(1.-.32*centre);
   vec2 lock=mix(vec2(coatU*33.,sweep*131.),vec2(149.*radial.x,38.*point.y),centre);
   grain+=.153*staple(lock)*(1.-smoothstep(.57,2.14,length(fwidth(lock))));
   // Reproject across the flanks. Continuing the front projection around
   // the skull creates compressed, ring-shaped streaks at profile.
   vec2 sideFrame=vec2(point.x,point.y-.285*point.x+.137*width);
   sideFrame.y+=.0046*staple(sideFrame*vec2(46.,61.))+.00231*sin(23.*point.x+91.*point.y);
   vec2 sideLock=sideFrame*vec2(81.,350.);
   vec2 sideHair=sideFrame*vec2(123.,751.)+vec2(41.*width,44.*point.y);
   float sideTone=.395*staple(sideLock)*(1.-smoothstep(.51,2.17,length(fwidth(sideLock))));
   sideTone+=.642*staple(sideHair)*(1.-smoothstep(.44,2.32,length(fwidth(sideHair))));
   float profile=smoothstep(.19,.335,width)*(1.-smoothstep(.133,.308,point.x));
   grain=mix(grain,sideTone,profile);
   coarse*=.68-.59*profile;
   vec2 down=(point.zy+.371*point.xy)*1042.;
   grain+=.217*staple(down)*(1.-smoothstep(.45,2.31,length(fwidth(down))));
   #endif
   vec3 viewing=normalize(cameraPosition-pilePosition);
   vec3 nap=velvet(diffuseColor.rgb,normalize(pileNormal),viewing,normalize(amber-pilePosition),normalize(cool-pilePosition));
   outgoingLight=(nap*.836+outgoingLight*.164)*max(.38,1.+.896*grain+.397*coarse)*shaftFalloff(pilePosition.y);
   #include <opaque_fragment>
  `)}}const o0={h:.001,z:.101,w:.0467,r:.0472},_e=`
vec2 eyelids(float x,float side,vec2 mood) {
  float arc=sqrt(max(0.,1.-x*x));
  float bias=.082*x*side;
  float seam=.317*arc*arc-.118+.42*bias;
  float upper=(.947-.133*mood.y)*arc+.82*bias-.004+.033*arc*arc;
  float lower=(-.968+.229*mood.y)*arc+.63*bias+.081*arc*arc;
  return mix(vec2(upper,lower),vec2(seam),mood.x);
}
`,ke=`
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
}`,ut=_e+`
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
`,vt=`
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
  vec2 pupil=(vec2(s,p.y)-vec2(${o0.z},${o0.h}))/vec2(${o0.w},${o0.r});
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
`;function O0(e,t,o){const a=e.material;a.defines={...a.defines,["CAT_"+o]:1},a.customProgramCacheKey=()=>"kitten-down-"+o,a.onBeforeCompile=n=>{Object.assign(n.uniforms,t),n.vertexShader=`varying vec3 pKitten,nKitten,worldKitten;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      pKitten=position;
      nKitten=normalize((normalMatrix*normal)*mat3(viewMatrix));
      worldKitten=(modelMatrix*vec4(transformed,1.)).xyz;
    `),n.fragmentShader=ke+ut+n.fragmentShader.replace("#include <opaque_fragment>",vt)}}const{min:oe,max:Te,sqrt:Ee,abs:gt,sin:P0,cos:bt}=Math,X=e=>oe(1,Te(0,e)),f=(e,t,o)=>{const a=X((o-e)/(t-e));return a*a*(3-2*a)},I=(e,t,o)=>{const a=Te(o-gt(e-t),0);return oe(e,t)-a*a*.25/o},N=(e,t,o,a,n,s)=>(Ee((e/a)**2+(t/n)**2+(o/s)**2)-1)*oe(a,n,s),D=e=>new st(e);function W(e,t,o,a,n,s,i=s){const u=n[0]-a[0],p=n[1]-a[1],r=n[2]-a[2];e-=a[0],t-=a[1],o-=a[2];const l=X((u*e+p*t+r*o)/(u*u+p*p+r*r));return Ee((e-u*l)**2+(t-p*l)**2+(o-r*l)**2)-s-(i-s)*l}const Ie=[];for(let e=0;e<8;e++)for(const t of[1,2,4])e&t||Ie.push([e,e+t]);const Re=new WeakMap;function po(e,t){t&&Re.set(e,{read:t})}function je(e,t,o){const a=Re.get(e),n=a?.read?.get(t);if(n){const i=e.own(n.count===void 0?new h0:new G0);i.setIndex(new Y0(n.index,1));for(const{name:u,values:p,size:r,instanced:l}of n.attrs){const x=l?Ke:Y0;i.setAttribute(u,new x(p,r))}return n.count!==void 0&&(i.instanceCount=n.count),a.read.delete(t),i}const s=o();if(a?.write){const i=Object.entries(s.attributes).map(([u,p])=>({name:u,values:p.array,size:p.itemSize,instanced:p.isInstancedBufferAttribute}));a.write.set(t,{index:s.index.array,count:s.instanceCount,attrs:i})}return s}function xt(e,t,o,a,n,s){const[i,u,p]=t,[r,l,x]=t.map((B,C)=>Math.ceil((o[C]-B)/a)+1),d=r*l,z=new Float32Array(r*l*x),S=new Int32Array(z.length).fill(-1),L=[],g=[],w=[],y=[],h=[0,1,r,r+1,d,d+1,d+r,d+r+1];let b=0;for(let B=0;B<x;B++)for(let C=0;C<l;C++)for(let P=0;P<r;P++)z[b++]=n(i+P*a,u+C*a,p+B*a);const c=new Float32Array(8),m=a*.45;function v(B,C,P,M){const A=S[B],q=S[B-C],_=S[B-C-P],E=S[B-P];A<0||q<0||_<0||E<0||(M?y.push(A,q,_,A,_,E):y.push(A,E,_,A,_,q))}for(let B=0;B<x-1;B++)for(let C=0;C<l-1;C++)for(let P=0;P<r-1;P++){b=B*d+C*r+P;let M=0;for(let V=0;V<8;V++)(c[V]=z[b+h[V]])<0&&(M|=1<<V);if(!M||M===255)continue;let A=0,q=0,_=0,E=0;for(const[V,Y]of Ie){if(!!(M&1<<V)==!!(M&1<<Y))continue;const J=c[V]/(c[V]-c[Y]);A+=(V&1)+J*((Y&1)-(V&1)),q+=((V&2)+J*((Y&2)-(V&2)))*.5,_+=((V&4)+J*((Y&4)-(V&4)))*.25,E++}const R=i+(P+A/E)*a,T=u+(C+q/E)*a,F=p+(B+_/E)*a;S[b]=L.length/3;const j=k(n(R+m,T,F)-n(R-m,T,F),n(R,T+m,F)-n(R,T-m,F),n(R,T,F+m)-n(R,T,F-m)).normalize(),O=s(R,T,F,j);L.push(R,T,F),g.push(j.x,j.y,j.z),w.push(O.r,O.g,O.b),(M&1)>0!=(M&2)>0&&v(b,r,d,M&1),(M&1)>0!=(M&4)>0&&v(b,d,1,M&1),(M&1)>0!=(M&16)>0&&v(b,1,r,M&1)}const K=e.own(new h0);for(const[B,C]of[["position",L],["normal",g],["color",w]])K.setAttribute(B,new Z(C,3));return K.setIndex(y),K}function c0(e,t,o,a,n,s,i,u={},p=[...o,...a,n].join()){const r=je(e,p,()=>xt(e,o,a,n,s,i)),l=Q(t,r,e.own(new V0({vertexColors:!0,roughness:.92,metalness:0,...u})));return l.castShadow=!0,l.receiveShadow=!0,l}const wt=ee+`
#ifdef FELINE
`+ke+`
#endif

attribute vec3 root,normal0,direction,fiber;
attribute vec2 weights;
uniform float keyLight,furBase;
#ifdef KITTY_COLLAR
uniform mat4 toNeck;
uniform float fitted;
#endif
#ifdef SABLE
uniform vec2 hairSampling;
varying float coverage;
#endif
uniform vec3 amber, cool;
varying vec3 lightOut;
varying float vAlong;
void main(){
 float u=position.x;
 vec3 r=(modelMatrix*vec4(root,1.)).xyz;
 vec3 n=normalize(mat3(modelMatrix)*normal0);
 #ifdef SABLE
 // Cull only fibres with exactly zero coverage. The test is identical for
 // all five ribbon vertices and uses the posed root, not its rest pose.
 float facing=dot(n,normalize(cameraPosition-r));
 float visible=smoothstep(-.31,-.056,facing);
 float outside=1.-smoothstep(.10,.52,abs(facing));
 float pixel=2.*abs((viewMatrix*vec4(r,1.)).z)/(abs(projectionMatrix[1][1])*hairSampling.x);
 float resolve=smoothstep(.16,.85,weights.x/max(1.e-6,pixel));
 if(visible<=0. || (hairSampling.y<.5 && (visible<.45 || (resolve<.28 && outside<.74)))) {
   gl_Position=vec4(0.,0.,-2.,1.);
   lightOut=vec3(0.);
   coverage=0.;
   vAlong=0.;
   return;
 }
 #endif
 vec3 tangent=mat3(modelMatrix)*direction;
 #ifdef KITTY_COLLAR
 // Press the guard hairs flat under the woven band and its two ribbon
 // tails. Work in neck space after bending the legs and animating the ears.
 if(fitted>.5){
   vec3 q=(toNeck*vec4(r+tangent*.86,1.)).xyz;
   float band=1.-smoothstep(.047,.076,abs(q.x));
   float bow=(1.-smoothstep(.119,.155,abs(q.x-.018)))*
             (1.-smoothstep(.087,.115,abs(q.y-.034)))*smoothstep(.125,.166,q.z);
   float pressure=max(band,bow);
   vec3 shortNap=tangent-n*max(0.,dot(n,tangent));
   // Ease into the compressed patch over a wider transition on the skin.
   float overlap=smoothstep(.173,.218,q.z);
   tangent=mix(tangent,mix(shortNap*.284+n*.00074,shortNap*.083+n*.00041,overlap),pressure);
 }
 #endif
 float l=length(tangent);
 vec3 tip=r + tangent*u + n*l*(.21*u*(1.-u) - .009);
 #if defined(SABLE) && !defined(FELINE)
 // Break up the contour with small bends. The rest-space phase makes a
 // tuft move as one when he turns, keeping the ends soft in side light.
 float twist=sin(dot(root,vec3(81.,73.,51.))+.8*cos(dot(root,vec3(87.,-101.,36.))));
 float fineBend=sin(dot(root,vec3(1653.,2161.,1817.)));
 tip+=(.185*twist+.218*fineBend)*cross(tangent,n)*u*(1.-u);
 #endif
 vec3 eye=normalize(cameraPosition-tip);
 vec3 f=normalize(tangent+n*l*(.21-.42*u));
 vec3 width=normalize(cross(f,eye)+.00001);
 float halfWidth=weights.x*(1.-.95*pow(u,1.3));
 #ifdef SABLE
 float span=halfWidth/max(1.e-6,pixel);
 // At grazing angles the same tapered geometry forms the outer fringe.
 // A pixel-sized minimum width is compensated with sub-sample coverage.
 float core=mix(.251,.669,resolve);
 float fillet=outside*smoothstep(.048,.3,resolve);
 halfWidth=max(halfWidth,pixel*.46*fillet*(1.-.77*u));
 coverage=clamp(span*2.28+.26*fillet,0.,1.)*mix(core,.975,outside)*visible;
 #endif
 tip+=width*halfWidth*position.y;
 gl_Position=projectionMatrix*viewMatrix*vec4(tip,1.);
 vec3 key=normalize(amber-r);
 vec3 sky=normalize(cool-r);
 float wrap=clamp(dot(n,key)*.8+.28,.0,1.);
 float back=pow(max(.0,1.-max(.0,dot(n,eye))),2.3);
 float vein=dot(f,normalize(key+eye));
 float shine=pow(max(.0,1.-vein*vein),20.);
 float ao=weights.y;
 #ifndef SABLE
 float wet=pow(max(.0,1.-vein*vein),110.);
 vec3 base=vec3(.287,.294,.361)*(.93+.41*n.y) + vec3(1.09,.666,.385)*wrap;
 base+=max(.0,dot(n,sky))*vec3(.22,.40,.70);
 vec3 scatter=back*(vec3(.075,.13,.21)*max(0.,dot(n,sky)) + vec3(1.,.5,.19)*(wrap*.67+.019));
 vec3 radiance=fiber*(base+vec3(.37,.28,.18)*shine*wrap)+scatter*(.59+fiber*1.7)+.085*wet*wrap;

 radiance+=.097*sqrt(fiber)*vec3(.82,.75,.73);radiance*=ao*mix(.49,1.162,sqrt(u));
 lightOut=mix(fiber*(.52+max(0.,dot(n,vec3(.3,.68,.61)))*.59)*(.47+u*.68),radiance,keyLight);
 #else
 #ifndef FELINE
 vec3 nap=velvet(fiber,n,eye,key,sky);
 float soft=(.91+.09*ao)*(.803+.343*sqrt(u))*(.989+.063*shine*wrap);
 // A grazing strand carries warm transmitted light. The very last
 // hairs pick it up before the body so the contour does not read as a band.
 float lift=smoothstep(.095,.82,dot(n,normalize(tangent)));
 lightOut=nap*soft+vec3(1.07,.684,.331)*pow(back,1.55)*(.163+.572*max(0.,dot(n,sky))+.461*lift)*u;
 lightOut+=vec3(.12,.065,.029)*pow(u,1.37)*back*shine;
 #else
 // Preserve a soft chest and the silver edge of the cream coat. The
 // directional highlight follows the actual strand, including on the tail.
 vec3 nap=catLight(fiber,n,eye,key,sky);
 float halo=pow(back,1.26)*(.253+.46*max(0.,dot(n,sky))+.166*wrap);
 float combed=.921+.155*sqrt(u)+.046*shine*wrap;
 lightOut=nap*combed*(.778+.222*ao)+vec3(.67,.449,.284)*halo*u*u;
 lightOut+=sqrt(fiber)*vec3(.042,.039,.037)*shine*u;
 #endif
 // Single-sample paths rely on the filtered undercoat when a fibre is
 // smaller than a pixel. Avoid ordered dithering and disappearing points.
 if(hairSampling.y<.5) {
   lightOut=mix(nap,lightOut,resolve);
 }
 #ifdef FELINE
 lightOut*=.205+.795*smoothstep(.004,.139,r.y-furBase);
 #else
 lightOut*=shaftFalloff(tip.y)*(.645+.355*smoothstep(.004,.145,r.y-furBase));
 #endif
 #endif
 #ifndef SABLE
 lightOut*=.12+.88*smoothstep(.004,.15,r.y-furBase);
 #endif
 vAlong=u;
}`,yt=`
varying vec3 lightOut;
#ifdef SABLE
uniform vec2 hairSampling;
varying float coverage;
#endif
void main(){
 gl_FragColor=vec4(lightOut,1.);
 #ifdef SABLE
 if(hairSampling.y>.5) gl_FragColor.a=coverage;
 #endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function zt(e,t,o,a,n){const s=C0(a),i=t.geometry,u=e.own(new G0),p=new Float32Array(o*3),r=new Float32Array(o*3),l=new Float32Array(o*3),x=new Float32Array(o*3),d=new Float32Array(o*2);u.setAttribute("position",new Z([0,-1,0,0,1,0,.49,-1,0,.49,1,0,1,0,0],3)),u.setIndex([0,1,2,1,2,3,2,3,4]);const z=i.attributes.position,S=i.attributes.normal,L=i.attributes.color,g=i.index.array,w=new Float32Array(g.length/3),y=k(),h=k(),b=k(),c=k(),m=k(),v=k(),K=k();let B=0;for(let M=0;M<g.length;M+=3)y.fromBufferAttribute(z,g[M]),h.fromBufferAttribute(z,g[M+1]),c.fromBufferAttribute(z,g[M+2]),B+=h.sub(y).cross(c.sub(y)).length()*.5,w[M/3]=B;let C=0,P=0;for(let M=0;M<o;M++){const A=(M*.61803398875+s()*31e-6)%1*B;let q=0,_=w.length-1;for(;q<_;){const w0=q+_>>1;w[w0]<A?q=w0+1:_=w0}P=q;let E=s(),R=s();E+R>1&&(E=1-E,R=1-R);const T=(w0,D0)=>w0.fromBufferAttribute(D0,g[P*3]).multiplyScalar(1-E-R).addScaledVector(y.fromBufferAttribute(D0,g[P*3+1]),E).addScaledVector(h.fromBufferAttribute(D0,g[P*3+2]),R);T(m,z),T(b,S).normalize(),T(K,L);const{x:F,y:j,z:O}=m;v.set(0,-1,0);const V=n(F,j,O,v,b);if(!V)continue;const[Y,J,G,x0=.33,u0=.21,e0=!1]=V;if(Y<1e-4)continue;const v0=P0(F*64+j*71+P0(O*104)*.85),pe=P0(O*93+j*54+P0(F*104)),$0=bt(F*76-j*59+O*38);v.normalize(),v.x+=(s()-.5)*u0+.092*v0,v.y+=(s()-.5)*u0+.083*pe,v.z+=(s()-.5)*u0+.091*$0,v.addScaledVector(b,-v.dot(b)).normalize().addScaledVector(b,x0*(.44+1.08*s())+.069*pe),v.multiplyScalar(Y*(.63+.55*s()+.12*v0)*(s()<.028?1.52:1));const et=e0?.776+s()*.459+.045*$0+.031*v0:.71+s()**2*1.18+.12*$0+.089*v0,fe=s()<.048;fe&&v.multiplyScalar(e0?1.142:1.27),m.toArray(p,C*3),b.toArray(r,C*3),v.toArray(l,C*3),K.multiplyScalar(et*(fe?e0?1.043:1.31:1)).toArray(x,C*3),d[C*2]=J*(.56+s()*.66),d[C*2+1]=G,C++}for(const[M,A]of[["root",p],["normal0",r],["direction",l],["fiber",x],["weights",d]])u.setAttribute(M,new Ke(A,M==="weights"?2:3));return u.instanceCount=C,u}function b0(e,t,o,a,n,s){const i=je(e,"hair:"+a+":"+o,()=>zt(e,t,o,a,n)),u=Q(t,i,e.own(new F0({uniforms:{...s,furBase:{value:0}},vertexShader:wt,fragmentShader:yt,side:q0}))),p=new d0(720,0);return u.material.uniforms.hairSampling={value:p},u.onBeforeRender=r=>{if(!u.material.defines.SABLE)return;const l=r.getRenderTarget(),x=(l?.samples??0)>1;p.set(l?.height??r.domElement.height,Number(x)),u.material.alphaToCoverage=x},u.frustumCulled=!1,u.userData.fibre=i.instanceCount,u}const{sin:M0,cos:H0,max:T0,min:de}=Math,i0={y:-.029,z:.146,rx:.0559,ry:.0591,depth:.0185},Mt=`
attribute vec2 aperture;
varying vec3 p,viewer;
uniform float side, dome;
uniform vec4 glance;
void main(){
 vec3 pos=position;
 float bulge=max(0.,1.-dot(aperture,aperture));
 pos+=vec3(.945,.25,.225*side)*(.0032+dome*bulge*(1.-.96*glance.z));
 p=vec3(aperture,bulge);
 vec4 view=modelViewMatrix*vec4(pos,1.);
 vec3 dir=normalize(-view.xyz);
 vec3 e=dir*mat3(normalize(modelViewMatrix[0].xyz),normalize(modelViewMatrix[1].xyz),normalize(modelViewMatrix[2].xyz));
 viewer=vec3(.21*e.x*side-.978*e.z,.965*e.y-.26*e.x,.95*e.x);
 gl_Position=projectionMatrix*view;
}`,At=`
varying vec3 p,viewer;
uniform vec4 glance;
uniform vec2 warmth;
uniform vec2 lids;
uniform float side;
float disc(vec2 v, vec2 radius, float aa){
 return 1.-smoothstep(1.-aa,1.+aa,length(v/radius));
}
void main(){
 vec2 st=p.xy;
 float aa=clamp(.47*length(fwidth(st)),.003,.22);
 float u=st.x*side;
 float span=sqrt(max(0.,1.-u*u));
 // A small inner canthus and a flatter rising lower lid where the cheek presses up.
 float blink=glance.z, squint=glance.w;
 float seam=(.178+.102*warmth.x-.518*u*u)*span-.075*u-.082;
 float top=mix((.942-.094*squint+.098*lids.x)*span-.091*u-.011,seam,blink);
 float lower=mix(-(.831-.261*squint)*span+.047*u-.059+(.167+.071*warmth.x)*span*span,seam,blink);
 float edge=min(top-st.y,st.y-lower);
 float d=length(st);
 float fringe=mix(st.y>0.?.071:.018,.011+.052*span,blink);
 if(d>1.||edge < -fringe)discard;
 vec2 projected=viewer.xy*vec2(.105,.104)*p.z;
 // Stroma and pupil sit behind the clear lens. Reflections move with the
 // view, not the eyeball. A light occlusion gradient sits under the upper lid.
 vec2 q=(st-glance.xy-projected)*vec2(1.,.936);
 float r=length(q);
 float angle=atan(q.y,q.x);
 float strand=.45*sin(angle*61.+r*8.+.42*sin(angle*17.))+.34*sin(angle*109.-r*6.)+.21*cos(angle*35.+r*26.);
 strand*=1.-smoothstep(.013,.071,aa);
 float light=smoothstep(-.57,.66,-q.y-.267*q.x+.068);
 vec3 iris=mix(vec3(.085,.022,.008),vec3(.397,.142,.033),light);
 iris+=vec3(.129,.061,.007)*smoothstep(.322,.68,-q.y);
 iris*=1.+.268*strand;
 // Amber at the lower iris, with a dark limbal ring just inside the sclera.
 iris+=vec3(.141,.054,.009)*smoothstep(.47,.68,r)*(1.-smoothstep(.706,.847,r))*light;
 iris=mix(iris,vec3(.052,.011,.0028),smoothstep( .711,.812,r));
 float pupil=.549+.049*warmth.x+.047*lids.y;
 iris=mix(vec3(.026,.014,.009),iris,smoothstep(pupil-aa-.044,pupil+aa+.042,r));
 vec3 white=mix(vec3(.94,.762,.579),vec3(.704,.393,.21),.64*smoothstep(.36,1.,d));
 vec3 color=mix(iris,white,smoothstep(.806-aa,.835+aa,r));
 float occlusion=smoothstep(.0,.275,edge);
 color*=mix(.42,1.,occlusion)*(.71+.29*smoothstep(.06,.57,top-st.y));
 vec2 h=st-vec2(.18,.18)*viewer.xy;
 color+=vec3(.026,.024,.023)*smoothstep(-.084,.65,h.y-.12*h.x*h.x)*(1.-smoothstep(.68,.91,r));
 // A broad reflected window with two softer pin highlights on the lower wet rim.
 vec2 spot=h-vec2(-.224+.138*side,.275);
 float gleam=smoothstep(-.01,.144,edge);
 color+=gleam*vec3(.035,.032,.026)*disc(h-vec2(-.208,.35),vec2(.415,.161),.58);
 color+=vec3(.074,.053,.041)*exp(-dot(spot,spot)*34.);
 // The softbox and the smaller amber return move in corneal space.
 // Roll the second reflection off at the lid and the edge of the iris.
 color+=gleam*vec3(1.23,1.073,.89)*disc(vec2(spot.x-.11*spot.y,spot.y),vec2(.094,.112),.16+aa*6.53);
 color+=gleam*vec3(.59,.444,.276)*disc(spot-vec2(.032,.031),vec2(.046,.05),aa*13.);
 vec2 ember=h-vec2(.175+.097*side,-.269);
 float inside=(1.-smoothstep(.67,.86,r))*smoothstep(.015,.115,edge);
 color+=inside*vec3(.314,.19,.133)*disc(ember,vec2(.037,.03),.41+aa*14.);
 color+=inside*vec3(.105,.056,.023)*disc(h-vec2(.118,-.433),vec2(.211,.025),aa*7.);
 color+=.047*inside*vec3(.66,.291,.063)*exp(-9.*dot(ember,ember));
 float rim=1.-smoothstep(.002-aa,.052+aa,st.y-lower);
 color+=vec3(.092,.045,.018)*rim*smoothstep(-.04,.37,top-st.y);
 // Surround the almond with velvet and a soft crease. At full blink only
 // the curved seam remains, with no white sliver or floating iris.
 float upper=smoothstep(-.04,.12,2.*st.y-top-lower);
 float band=mix(.004,.151,upper)*mix(1.,.43,blink);
 float line=1.-smoothstep(.001-aa*.4,band+aa,edge);
 color=mix(color,mix(vec3(.264,.112,.046),vec3(.041,.015,.009),max(upper,blink)),max(line,smoothstep(.87,.986,blink)));
 color=mix(color,vec3(.05,.019,.008),smoothstep(.957,1.,d));
 gl_FragColor=vec4(color*warmth.y,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function St(e,t,o,a){const{y:n,z:s,rx:i,ry:u,depth:p}=i0,r=new d0,l=new Be,x=new d0(0,1),d=e.own(new F0({uniforms:{glance:{value:l},lids:{value:r},warmth:{value:x},side:{value:o},dome:{value:p}},vertexShader:Mt,fragmentShader:At})),z=[],S=[],L=[],g=36,w=24;for(let M=0;M<=w;M++)for(let A=0;A<=g;A++){const q=2*A/g-1,_=2*M/w-1,E=o*s-i*q,R=n+u*_;if(z.push(a(R,E),R,E),S.push(q,_),A&&M){const T=M*(g+1)+A,F=T-g-1;L.push(F-1,F,T,F-1,T,T-1)}}const y=e.own(new h0);y.setAttribute("position",new Z(z,3)),y.setAttribute("aperture",new Z(S,2)),y.setIndex(L);const h=Q(t,y,d);h.name="Amber iris";const b=$(t),c=.153,m=.058,v=a(m,o*c),K=[],B=[];for(let M=0;M<=22;M++){const A=M/11-1,q=.0085*(.036+.964*T0(0,1-A*A)**.64)*(1+.27*A),_=-o*A*.042,E=.012*(1-A*A)+.007*A-.01,R=a(m+E,_+o*c)-v;for(let T=0;T<10;T++){const F=T*H*.2;if(K.push(R+M0(F)*q*.83,E+H0(F)*q,_),M<22){const j=M*10+T,O=M*10+(T+1)%10;o===1?B.push(j,O,j+10,O,O+10,j+10):B.push(j,j+10,O,O,j+10,O+10)}}}const C=e.own(new h0);C.setAttribute("position",new Z(K,3)),C.setIndex(B),C.computeVertexNormals();const P=Q(b,C,e.mat(4730662,.97));return P.material.side=q0,P.name="Brow",(M,A,q,_,E,R,T,F)=>{const j=.211*o;l.set(j+de(.336,T0(-.336,A)),de(.314,T0(-.245,q))+.093,M,E),x.set(R,.91+.084*R),r.set(T+q*1.14-.13*E,F);const O=.0172*_-.0062*M-.011*E+.0036*T;b.position.set(v+.008-.4*O,m+O,o*c),b.rotation.x=o*(.297*_-.146*E+.068*T)}}const _0=(e,t,o)=>f(t,t+.074,e)*(1-f(t+o-.123,t+o,e));function fo(e){if(E0(e).blink<=.025)return e;for(let t=1;t<=18;t++){const o=t/120;if(E0(e+o).blink<=.025)return e+o;if(E0(e-o).blink<=.025)return e-o}return e}function E0(e,t=0){const o=(e%10.5+10.5)%10.5,a=T0(_0(o,2.255,.224),_0(o,6.17,.242),_0(o,6.514,.208),_0(o,9.03,.219)),n=f(.42,.73,o)*(1-f(1.38,1.72,o)),s=f(3.17,3.39,o)*(1-f(4.64,4.81,o)),i=(x,d,z,S)=>f(x,x+d,o)*(1-f(x+d+z,x+d+z+S,o)),u=i(1.13,.096,.267,.115)-i(4.91,.109,.183,.166)+.88*i(7.27,.115,.285,.16),p=i(.318,.23,.318,.46)+.89*i(4.537,.23,.39,.61)+.67*i(7.25,.223,.261,.47),r=i(.64,.45,.606,.62)+i(4.834,.342,.574,.64)+.81*i(7.53,.416,.602,.565),l=(.47+.53*H0(20*e))**2*(i(1.35,.116,.293,.2)+i(3.58,.18,.208,.229)+i(8.005,.18,.135,.16))*(1-.64*t);return{blink:a,sniff:l,check:u,lit:p,pleased:r,x:.092*s-.048*n+.008*H0(3.82*e)+.034*u,y:.059*n-.042*s+.012*M0(1.69*e)+.013*u,lift:.209+.269*n+.358*p+.127*M0(e*2.21)-.227*s,squint:.239+.454*t+.073*M0(e*1.94)+.188*r-.056*p,joy:X(.476+.114*n+.072*M0(e*1.97)-.267*t-.056*s+.261*r)}}function Kt(e,t,o){const a=[];for(const n of[-1,1])for(let s=0;s<3;s++){const i=-.085-.012*s,u=.07+.006*s,p=new Le(k(o(i,u)-6e-4,i,u*n),k(.367-.002*s,i+.009-.007*s,n*.108),k(.351-.001*s,i+.016-.013*s,n*(.168-.004*s)),k(.303+.009*s,i+.007-.021*s,n*(.226-.012*s)));a.push([p,1-.057*s])}return Ve(e,t,a,"Whisker fan")}function Ve(e,t,o,a){const n=[],s=[],i=[],u=[];for(const[S,L]of o){const g=n.length/3;for(let w=0;w<=14;w++){const y=w/14,h=S.getPoint(y),b=S.getTangent(y);for(const m of[-1,1])n.push(h.x,h.y,h.z),s.push(b.x,b.y,b.z),i.push(m,y,L);if(w===14)continue;const c=g+2*w;u.push(c,c+1,c+2,c+1,c+3,c+2)}}const r=e.own(new h0);r.setAttribute("position",new Z(n,3)),r.setAttribute("sweep",new Z(s,3)),r.setAttribute("across",new Z(i,3)),r.setIndex(u);const l={value:720},x={value:new d0},d=e.own(new F0({side:q0,depthWrite:!1,transparent:!0,forceSinglePass:!0,uniforms:{height:l,breath:x},vertexShader:`
      attribute vec3 sweep,across;
      uniform float height;
      uniform vec2 breath;
      varying vec4 coverage;
      void main(){
        vec3 tip=position;
        // Let the hair bend at the follicle without sliding its root.
        tip.xy+=breath*across.y*across.y*across.z;
        vec4 p=modelViewMatrix*vec4(tip,1.);
        vec3 dir=normalize(mat3(modelViewMatrix)*sweep);
        vec3 normal=cross(dir,normalize(-p.xyz));
        float strength=smoothstep(.05,.52,length(normal));
        float pixel=2.*abs(p.z)/(height*abs(projectionMatrix[1][1]));
        float base=.00076*length(modelViewMatrix[0].xyz)/pixel;
        float width=clamp(base,.36,1.38)*across.z*(1.-.65*across.y);
        float offset=across.x*(width+.86);
        p.xyz+=normalize(normal+.000001)*offset*pixel;
        gl_Position=projectionMatrix*p;
        coverage=vec4(offset,width,across.y,strength*smoothstep(.03,.13,base));
      }`,fragmentShader:`
      varying vec4 coverage;
      void main(){
        float w=coverage.y;
        float d=abs(coverage.x);
        float a=clamp(min(d+.56,w)-max(d-.56,-w),0.,1.);
        a*=coverage.w*smoothstep(.025,.26,coverage.z)*(1.-smoothstep(.77,1.,coverage.z));
        gl_FragColor=vec4(vec3(1.2,.907,.679),.47*a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));d.onBeforeRender=S=>l.value=S.getRenderTarget()?.height??S.domElement.height;const z=Q(t,r,d);return z.name=a,(S,L,g)=>{x.value.set(.012*S+.0025*Math.sin(3*g),.006*S+.009*(L-.59)+.002*Math.sin(3.2*g-.31))}}const Bt=`
attribute vec2 field;
uniform float side;
uniform vec4 look;
varying vec3 st,viewRay;
void main(){
  float depth=max(0.,1.-dot(field,field));
  vec3 n=normalize(vec3(-.94,.108,.332*side));
  vec3 p=position+n*(.00215+.0143*depth*(1.-look.z));
  vec4 view=modelViewMatrix*vec4(p,1.);
  vec3 ray=normalize(-view.xyz)*mat3(normalize(modelViewMatrix[0].xyz),normalize(modelViewMatrix[1].xyz),normalize(modelViewMatrix[2].xyz));
  viewRay=vec3(.94*ray.z+.332*ray.x*side,.975*ray.y+.108*ray.x,-ray.x);
  st=vec3(field,depth);
  gl_Position=projectionMatrix*view;
}`,Lt=_e+`
uniform vec4 look;
uniform vec2 pupil;
uniform float side, snow;
varying vec3 st,viewRay;
float oval(vec2 p,vec2 size,float edge){
  return 1.-smoothstep(1.-edge,1.+edge,length(p/size));
}
void main(){
  vec2 p=st.xy;
  float radius=length(p);
  float a=clamp(.47*length(fwidth(p)),.004,.188);
  float span=sqrt(max(0.,1.-p.x*p.x));
  float blink=look.z;
  vec2 lids=eyelids(p.x,side,look.zw);
  float top=lids.x,bottom=lids.y;
  float edge=min(top-p.y,p.y-bottom);
  float seamWidth=.014+.046*blink*span;
  if(radius>1. || edge < -seamWidth) discard;
  vec2 source=p-look.xy-st.z*viewRay.xy*vec2(.089,.05);
  float r=length(source);
  float angle=atan(source.y,source.x);
  float strand=(.39*sin(43.*angle+5.*r)+.36*sin(81.*angle-9.*r+.42*cos(29.*angle))+.25*cos(60.*angle-5.*r))*(1.-smoothstep(.014,.09,a));
  float sun=smoothstep(-.75,.78,-source.y-.22*source.x);
  vec3 dark=mix(vec3(.087,.030,.011),vec3(.009,.044,.049),snow);
  vec3 honey=mix(vec3(.557,.225,.057),vec3(.122,.402,.343),snow);
  vec3 edgeTint=mix(vec3(1.,.686,.178),vec3(.542,.954,.76),snow);
  vec3 iris=mix(dark,honey,sun)*(.83+.298*strand);
  iris+=edgeTint*(.027+.14*sun)*smoothstep(.516,.684,r)*(1.-smoothstep(.657,.929,r));
  iris=mix(iris,dark*.69,smoothstep(.744,.946,r));
  float dilate=pupil.x;
  float open=length(source/vec2(.524+.141*dilate,.621+.125*dilate));
  vec3 ink=vec3(.017,.008,.006)+snow*vec3(.002,.005,.007);
  vec3 color=mix(ink,iris,smoothstep(.957-a,1.024+a,open));
  // A narrow hydrated rim and a sliver of warm sclera are revealed by a
  // sideways glance. Neither is painted on the pupil.
  float farSide=smoothstep(.879,1.06,r)*(1.-smoothstep(.35,.852,abs(p.y)));
  color=mix(color,mix(vec3(.239,.134,.084),vec3(.211,.226,.198),snow),farSide*.67);
  color*=mix(.46,1.,smoothstep(.05,.48,top-p.y))*(.52+.48*smoothstep(.0,.183,edge));
  // The bright window glints stay on the clear cornea, independent of pupil motion.
  vec2 h=p-viewRay.xy*.185;
  float shine=smoothstep(.012,.173,edge)*(1.-smoothstep(.74,.972,radius));
  vec2 glint=h-vec2(-.247+.082*side,.284+.037*side);
  color+=shine*vec3(.048,.054,.063)*smoothstep(.02,.723,h.y+.09*sin(h.x*5.))*(1.-.41*smoothstep(.41,.613,h.y));
  color+=shine*vec3(.113,.087,.061)*exp(-dot(glint,glint)*13.);
  color+=shine*vec3(1.71,1.58,1.44)*oval(vec2(glint.x-.157*glint.y,glint.y),vec2(.117,.15),.11+a*4.2);
  color+=shine*vec3(.565,.543,.483)*oval(h-vec2(-.039+.056*side,.394+.035*side),vec2(.039,.042),a*11.);
  color+=shine*vec3(.098,.082,.069)*exp(-dot(h-vec2(.411+.023*side,-.271),h-vec2(.411+.023*side,-.271))*121.);
  color+=shine*vec3(.011,.009,.012)*oval(h-vec2(.353,-.391),vec2(.251,.038),a*8.);
  color+=.038*edgeTint*(1.-smoothstep(.006,.042+a,p.y-bottom))*smoothstep(.094,.41,top-p.y);
  float upper=smoothstep(-.09,.168,2.*p.y-bottom-top);
  vec3 liner=mix(vec3(.114,.055,.032),vec3(.028,.015,.011),max(upper,blink));
  float rim=1.-smoothstep(.003-.48*a,.034+.064*upper+a,edge);
  color=mix(color,liner,max(rim,smoothstep(.834,.982,blink)));
  color=mix(color,liner,smoothstep(.91,1.,radius));
  gl_FragColor=vec4(color*(.92+.069*pupil.y),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function Ct(e,t,o,a,n){const{w:s,h:i,z:u,r:p}=o0,r=24,l=30,x=[],d=[],z=[];for(let b=0;b<=r;b++)for(let c=0;c<=l;c++){const m=c/l*2-1,v=b/r*2-1,K=i+p*v,B=o*u+s*m;if(x.push(a(K,B),K,B),d.push(m,v),c&&b){const C=b*(l+1)+c,P=C-l-1;z.push(P-1,P,C,P-1,C,C-1)}}const S=e.own(new h0);S.setAttribute("position",new Z(x,3)),S.setAttribute("field",new Z(d,2)),S.setIndex(z);const L=new Be,g=new d0,w=e.own(new F0({vertexShader:Bt,fragmentShader:Lt,uniforms:{look:{value:L},side:{value:o},pupil:{value:g},snow:n}})),y=Q(t,S,w);return y.name="Kitten lens",Object.assign((b,c,m,v,K)=>{L.set(-.083*o+Math.min(.269,Math.max(-.269,b)),Math.min(.244,Math.max(-.249,c)),m,v),g.set(.412+.481*K+.091*v,K)},{look:L})}function Ft(e,t,o){const a=$(t,o(-.056,0)-.004,-.056,0),n=e.own(new Q0(1,46,30)),s=n.attributes.position,i=[],u=D(16222335),p=D(16756634),r=D(11487293);for(let x=0;x<s.count;x++){const d=s.getX(x),z=s.getY(x),S=s.getZ(x),L=Math.hypot((Math.abs(S)-.6)/.175,(z+.065-.4*(Math.abs(S)-.6))/.18),g=f(0,.54,-d)*(1-f(.39,1.32,L)),w=u.clone().lerp(p,.72*f(-.26,.82,z)).lerp(r,.21*f(0,-1,z)+.77*g);i.push(w.r,w.g,w.b),s.setXYZ(x,d*.012+.003*g,z*.0142+.0043*S*S-.001*z*z,S*.025*(1+.27*z))}n.setAttribute("color",new Z(i,3)),n.computeVertexNormals();const l=Q(a,n,e.own(new V0({vertexColors:!0,roughness:.582,emissive:11356729,emissiveIntensity:.274})));return l.name="Petal nose",a}function ne(e,t=.63){return-.081-.0098*Math.sin(e*Math.PI*.884)+(.002+.0095*t)*e*e}function qt(e,t,o){const a=e.own(new h0),n=[],s=[],i=D(8470578),u=D(13537138);function p(l){const x=[];for(const d of[0,-1,1]){const z=x.length/3,S=d?26:8;for(let L=0;L<=S;L++){const g=L/S,w=d*(.041+.007*l)*g,y=d?ne(g,l):-.061-.021*g,h=d?.00186*(1-.758*g**3):.00128;for(let b=0;b<5;b++){const c=b*.5-1,m=d?y+c*h:y,v=d?w:w+c*h;if(x.push(o(m,v)-.0024-3e-4*(1-c*c),m,v),!l){const K=i.clone().lerp(u,.625*c*c);if(n.push(K.r,K.g,K.b),b<4&&L<S){const B=z+L*5+b;s.push(B,B+1,B+5,B+5,B+1,B+6)}}}}}return new Z(x,3)}a.setAttribute("position",p(0)),a.setAttribute("color",new Z(n,3)),a.setIndex(s),a.morphAttributes.position=[p(1)];const r=Q(t,a,e.own(new Ce({side:q0,vertexColors:!0})));return r.name="Kitten smile",l=>r.morphTargetInfluences[0]=l}function Pt(e,t,o){const a=[];for(const n of[-1,1])for(let s=0;s<5;s++){const i=-.063-.0081*s,u=.081+.0038*s,p=.29+.016*Math.sin(s*1.581)-.011*s;a.push([new Le(k(o(i,u)+.001,i,n*u),k(-.258,i+.014-s*.002,n*.143),k(-.273+.004*s,i+.024-s*.007,n*(p-.049)),k(-.241-.017*Math.sin(s*1.81),i+.015-.014*s,n*p)),.917-.072*s])}return Ve(e,t,a,"Moustache")}function _t(e){const t=(e%5.16+5.16)%5.16,o=(a,n)=>f(a,a+.098,t)*(1-f(a+n-.142,a+n,t));return Math.max(o(2.985,.326),o(4.596,.264)*.73)}function kt(e,t,o){const a=(y,h)=>{let b=-.32,c=-.064;for(let m=0;m<15;m++){const v=(b+c)*.5;o(v,y,h)>0?b=v:c=v}return(b+c)*.5},n={value:0},s=[-1,1].map(y=>Ct(e,t,y,a,n)),i=Ft(e,t,a),u=Pt(e,t,a),p=qt(e,t,a),r=i.position.clone(),l=k();let x=0,d=0,z=0,S=0,L=0,g=0;function w(y,h,b,c,m=0){const v=X(z+b),K=X(S+.23*c);for(const B of s)B(y,h,Math.max(d,X(m)),v,K);p(v)}return{snow:n,lids:s[0].look,play(y,h){x=y;const b=(y%5.16+5.16)%5.16;d=_t(y);const c=f(.464,.69,b)*(1-f(1.56,1.934,b)),m=(.5+.5*Math.cos(22*y))**2*c;S=X(.38+.365*h+.213*c),z=X(.397+.247*h+.12*Math.sin(1.67*y)+.36*d),L=.062*Math.sin(y*1.38)-.057*c,g=.028*Math.sin(y*2.23)+.073*c,i.position.copy(r),i.position.y+=.00154*m,i.position.x-=.00211*m,u(m,z,x),w(L,g,0,0)},attend(y,h=1,b=0,c=0){t.updateWorldMatrix(!0,!1),t.worldToLocal(l.copy(y));const m=Math.max(.088,-l.x-.163),v=X(h)*f(.038,-.17,l.x),K=.43*Math.atan2(l.z,m),B=.398*Math.atan2(l.y-o0.h,Math.hypot(l.z,m));w(L+v*(K-L),g+v*(B-g),b,v,c)}}}function $e(e,t,o,a,n,s,i={}){const u=new d0,p={...i,[a]:{value:u}},r=x=>{Object.assign(x.uniforms,p),x.vertexShader=s+x.vertexShader.replace("#include <begin_vertex>","vec3 transformed="+n+"(position);")},l=t.material.onBeforeCompile;t.material.onBeforeCompile=(x,d)=>{l.call(t.material,x,d),r(x)},t.material.customProgramCacheKey=()=>o,t.customDepthMaterial=e.own(new at({depthPacking:it})),t.customDepthMaterial.onBeforeCompile=r,t.customDepthMaterial.customProgramCacheKey=()=>o+"-depth";for(const x of t.children){const d=x.userData.pile;if(!d&&!x.userData.fibre)continue;const z=x.material;Object.assign(z.uniforms,p);const S=d?"vec3 pileRoot=position;":"vec4(root,1.)",L=d?"vec3 pileRoot="+n+"(position);":"vec4("+n+"(root),1.)";if(!z.vertexShader.includes(S))throw Error("Missing fibre root in "+o);z.vertexShader=s+z.vertexShader.replace(S,L)}return u}function Tt(e,t){return $e(e,t,"smiling-sable","cheekMotion","cheekLift",`
    uniform vec2 cheekMotion;
    vec3 cheekLift(vec3 p){
      float side=sign(p.z), s=abs(p.z);
      float outer=smoothstep(.205,.277,s);
      float lift=cheekMotion.x+side*cheekMotion.y;
      float mask=smoothstep(.087,.203,s)*smoothstep(-.057,.153,p.x);
      mask*=smoothstep(-.257,-.138,p.y)*(1.-smoothstep(-.141,-.087+.103*outer,p.y));
      float amount=mask*lift;
      p.y+=.0178*amount;
      p.z+=side*.0109*amount;
      p.x+=.0067*amount;
      return p;
    }
  `)}function Et(e,t,o){const a=$e(e,t,"listening-ears","earMotion","earBend",`
    uniform vec2 earMotion;
    uniform vec4 lidsK;
    vec3 earBend(vec3 p){
      float side=sign(p.z);
      // The pads of the cheeks compress from below on a slow blink.
      // Keep clear of the lenses, the whisker beds and the lips.
      float s=abs(p.z);
      float outer=smoothstep(.149,.192,s);
      float squeeze=.63*smoothstep(.33,1.,lidsK.w)+(.122+.248*lidsK.w)*lidsK.z;
      float mask=smoothstep(.097,.161,s)*(1.-smoothstep(-.102,.067,p.x));
      mask*=smoothstep(-.159,-.077,p.y)*(1.-smoothstep(-.097,-.047+.085*outer,p.y));
      float amount=squeeze*mask;
      p.y+=.0127*amount;
      p.z+=side*.0074*amount;
      p.x-=.0041*amount;
      float pivot=.137;
      float w=smoothstep(.132,.248,p.y)*smoothstep(.074,.148,abs(p.z));
      float tilt=(p.z<0.?earMotion.x:earMotion.y)*w;
      float co=cos(tilt),si=sin(tilt);
      vec2 q=vec2(p.y-pivot,abs(p.z)-.148);
      p.x+=tilt*q.x*.91;
      p.y=pivot+dot(q,vec2(co,-si));
      p.z=side*(.148+dot(q,vec2(si,co)));
      return p;
    }
  `,{lidsK:{value:o}});return(n,s)=>{const i=(p,r)=>{const x=((n+p)%6.87+6.87)%6.87-2.65;return Math.exp(-x*x*r)*Math.cos(x*17.9)},u=-.073*s;a.set(.049*Math.sin(2.17*n)+.241*i(.04,35)+.092*i(-2.58,33)+u,.036*Math.sin(2.17*n-.47)+.216*i(-.127,42)+.229*i(1.459,47)+u)}}const{sin:U,cos:m0,abs:l0,exp:y0,pow:It,max:B0,min:N0}=Math,se=D(15107133),ae=D(9453334),S0=D(16771529),Rt=D(14120277),jt=D(16750712),L0=(e,t=3)=>It(.5+.5*m0(e),t);function Vt(e,t,o){const a=X((t-.105)/.217),n=e+.018-a*.077,s=o-.133-a*.062,i=N(n,t-.181,s,.083-.052*a,.143,.111-.088*a),u=N(n+.068,t-.206,s-.005,.068-.043*a,.098,.073-.052*a);return-I(-i,u,.008)}function he(e,t,o){const a=l0(o);let n=N(e-.014,t-.009,o,.213,.209,.226);if(n=I(n,N(e-.023,t+.038,o,.18,.141,.244),.055),n=I(n,N(e+.089,t+.036,a-.117,.123,.125,.119),.05),n=I(n,N(e+.121,t+.054,o,.106,.137,.168),.047),n=I(n,N(e+.179,t+.073,a-.047,.078,.058,.075),.022),n=I(n,N(e+.141,t+.12,o,.085,.058,.103),.022),e<-.085){const{z:s,h:i,w:u,r:p}=o0,r=((a-s)/u)**2+((t-i)/p)**2;n+=.0077*B0(0,1-r*.474)**2}return I(n,Vt(e,t,a),.024)}function $t(e,t,o){const a=l0(o),n=f(-.057,-.195,e),s=a-.043*U(5.6*t-.11)+.003*U(29*t+o*15),i=(y0(-((s/.019)**2))+.88*y0(-(((s-.075)/.018)**2))+.58*y0(-(((s-.13)/.016)**2)))*f(.053,.141,t),u=L0(76*t-19*e+.8*U(e*24+t*15),4)*f(-.179,-.013,e)*f(.072,.003,t)*f(-.149,-.081,t),p=L0(21*e+44*a+36*t+.764*U(e*21),3)*f(.069,.168,e)*.41,r=se.clone().lerp(ae,X(.109+.913*i+.741*u+p+.045*U(38*t+24*o))),l=f(-.027,-.125,t+.145*a),x=n*f(.144,.057,a+.019*U(23*t))*f(.054,-.072,t),d=n*f(.031,.004,a)*f(.114,-.002,t);if(r.lerp(S0,B0(l,.676*x+.324*x*x,.48*d)),t>.12){const y=l0(a-.133-(t-.105)*.293);r.lerp(Rt,f(.151,.202,t)*f(.074,.025,y)*f(.038,-.011,e-(t-.103)*.33));const h=f(.16,.221,t)*f(.042,.075,y)*f(.109,.069,y)*f(.042,-.009,e-(t-.106)*.33);r.lerp(S0,.68*h)}const z=y0(-(((a-.146)/.042)**2+((t+.061)/.032)**2))*f(-.088,-.18,e);r.lerp(jt,.54*z);const S=(1-f(.039,.075,Math.hypot(a-o0.z,t-o0.h)))*n,L=y0(-(((a-.101)/.047)**2+((t-.059)/.021)**2))*n;r.lerp(S0,.181*L);const g=(1-f(.001,.01,l0(t-ne(Math.min(1,a/.049)))))*f(.062,.041,a)*n,w=f(-.184,-.068,t);return r.multiplyScalar((.666+.273*w+.04*U(32*t+14*o))*(1-.162*S)*(1-.393*g))}function Dt(e,t,o){const a=l0(o);let n=N(e-.598,t-.361,o,.441,.224,.205);n=I(n,N(e-.374,t-.347,o,.193,.202,.188),.067),n=I(n,N(e-.938,t-.363,o,.218,.231,.211),.067),n=I(n,W(e,t,o,[.074,.353,0],[.368,.378,0],.131,.184),.084);const s=o<0?.233:0;n=I(n,W(e,t,o,[.381+s,.359,.101*Math.sign(o)],[.392+s,.207,.115*Math.sign(o)],.095,.067),.041),n=I(n,W(e,t,a,[.392+s,.212,.116],[.313+s,.074,.134],.064,.052),.029),n=I(n,N(e-.262-s,t-.042,a-.135,.092,.046,.067),.018);for(let i=-1;i<=1;i++)n=I(n,N(e-.199-s+.011*(1-l0(i)),t-.034,a-.135+i*.037,.05,.034,.024),.004);return n=I(n,W(e,t,a,[.902,.357,.11],[1.001,.186,.121],.121,.065),.038),n=I(n,W(e,t,a,[.99,.203,.121],[.913,.061,.133],.062,.047),.018),I(n,N(e-.866,t-.043,a-.13,.093,.044,.068),.017)}function Ot(e,t,o){const a=L0(e*48+1.43*U(t*14+e*7+l0(o)*2)+o*13,2.1)*f(.187,.458,t),n=L0(t*101+13*e+U(45*o),2.8)*f(.371,.132,t),s=B0(f(.138,.052,t),f(.339,.184,t-.054*m0(e*8))*f(.54,.27,e)*f(.099,.029,l0(o))),i=f(.389,.281,t+e*.093)*f(.46,.193,e);return se.clone().lerp(ae,X(.114+a*.749+n*.53+.094*U(t*43+e*13))).lerp(S0,B0(s,i)).multiplyScalar(.822)}function mo(e,t,o,a){const n=$(t,1.033,0,.202);n.rotation.y=.064;const s=$(n,0,.362,0),i=c0(e,n,[-.106,-.054,-.264],[1.206,.659,.264],.0098,Dt,Ot),u=b0(e,i,87e3,572,(g,w,y,h,b)=>{if(w<.015)return;const c=f(.293,.135,w),m=f(.46,.12,g)*(1-c),v=f(.115,.035,w);return h.set(.944-1.34*c-.71*m,-.589-.672*c-.39*m+.123*U(29*g-16*y),y*(1.12+m)),[(.053+.008*m-.04*c-.005*v)*(.988+.137*U(49*g+38*w)*m0(36*y)),.00102,.67+.31*f(.011,.24,w),.441+.112*m-.216*c,.262,!0]},a),p=c0(e,s,[-.286,-.234,-.287],[.263,.369,.287],.0057,he,$t),r=b0(e,p,82400,127,(g,w,y,h,b)=>{const c=l0(y),m=f(-.075,-.213,g),v=f(.052,.074,Math.hypot(w-o0.h,c-o0.z))+(1-m)*.068;if(g<-.108&&v<.092)return;const K=f(.128,.217,w),B=m*f(.145,.066,c)*f(-.019,-.079,w),C=f(.09,.218,c)*f(.085,-.031,w)*f(.174,.01,g),P=f(-.086,-.159,w)*f(.125,-.021,g),M=U(45*w+.45*m0(g*56+y*17)),A=g<-.18?N0(v,B0(1-B,f(.009,.032,Math.abs(w-ne(N0(1,c/.049)))))):N0(1,v),q=f(.014,.083,c);return h.set(.86-.61*K-.31*m,-.277+.142*M+1.23*K+.413*m-.328*C-.31*P+.544*(1-q)*m*(1-1.98*B),y*(1.62+1.7*m+2.32*C)+.074*U(37*w+g*29)),[(.039-.022*m-.009*B-.023*K+.011*C-.003*P)*(.95+.076*M)*(.073+.927*A),731e-6,.924+.073*b.y,(.459+.092*C-.014*P-.17*K-.196*m)*A,.195+.087*C,!0]},a),l=kt(e,s,he),x=$(n,1.02,.37,0),d=[[0,0,0],[.174,.13,.083],[.254,.398,.104],[.21,.584,.099],[.08,.632,.116]],z=c0(e,x,[-.084,-.077,-.083],[.349,.731,.215],.012,(g,w,y)=>{let h=1;for(let b=0;b<4;b++)h=I(h,W(g,w,y,d[b],d[b+1],.052+.003*b),.026);return h},(g,w,y)=>se.clone().lerp(ae,L0(w*41+g*14,1.3)*.89).lerp(S0,f(.526,.606,w)*f(.202,.103,g))),S=b0(e,z,16500,795,(g,w,y,h)=>(h.set(.21-1.23*f(.445,.584,w)+.362*f(.161,0,w),.59-.515*f(.54,.622,w),.086*U(36*w)),[.048+.006*m0(38*w+16*g),.00102,.962,.57,.29,!0]),a);O0(i,a,"BODY"),O0(p,{...a,lidsK:{value:l.lids}},"FACE"),O0(z,a,"TAIL");const L=Et(e,p,l.lids);for(const g of[u,r,S])g.material.defines={SABLE:1,FELINE:1},g.material.uniforms.inWell={value:0};return n.traverse(g=>{g.isMesh&&!g.userData.fibre&&!g.material.transparent&&!g.material.isShaderMaterial&&(g.castShadow=!0,g.receiveShadow=!0)}),{parent:n,head:s,face:p,features:l,tip:z,body:i,tail:x,play(g,w){const y=(.5+.5*m0(g*1.54))**4,h=f(.34,1,w);s.position.set(.024-.071*y+.056*(1-h),.383+.011*m0(g*1.62)-.028*y+.028*(1-h),.009*U(g*1.49)),s.rotation.set(.061*m0(g*1.69),.105+.041*U(g*1.25)+.093*(1-h),.018+.052*U(g*2.4)+.219*(1-h),"YXZ"),l.play(g,h),L(g,h),i.scale.y=1+U(g*3.46)*.007,x.rotation.x=.38*U(g*2.17)}}}const{max:ue,min:ve}=Math;function ho(e,t){const o=C0(617);function a(n,s,i,u,p,r=512){let l;const x=e.own(tt(r,r,(d,z,S)=>{const L=t?.get(n),g=L?.height??new Uint8Array(z*S*4);if(L)d.putImageData(L.paint,0,0);else{const w=d.createImageData(z,S),y=n==="yellow"?71e-5:n==="leather"?.002:.029,h=new Float32Array(z*S);for(let c=4;c<=z;c*=2){const m=Float32Array.from({length:c*c},()=>o()-.5),v=(K,B)=>m[B%c*c+K%c];for(let K=0;K<S;K++)for(let B=0;B<z;B++){const C=B*c/z,P=K*c/S,M=C|0,A=P|0,q=f(0,1,C-M),_=f(0,1,P-A);h[B+z*K]+=((v(M,A)*(1-q)+v(M+1,A)*q)*(1-_)+(v(M,A+1)*(1-q)+v(M+1,A+1)*q)*_)*.63}}for(let c=0;c<z*S;c++){const m=o(),v=o()-.5,K=h[c],B=m<y||K<-.98,C=B?.23+.46*o():ve(1,ue(.36,.89+K*(n==="iron"?.62:.29)+v*.22)),P=B?14+42*o():ve(252,ue(8,124+K*55+v*(n==="iron"?117:83))),M=c*4;w.data[M]=255*C,w.data[M+1]=255*C*(B?.76:1),w.data[M+2]=255*C*(B?.52:1),w.data[M+3]=255,g[M]=g[M+1]=g[M+2]=P,g[M+3]=255}d.putImageData(w,0,0);const b=n==="yellow"?63:n==="iron"?390:115;for(let c=0;c<b;c++){const m=o()*z,v=o()*S,K=o()**3*17+2;d.lineCap="round",d.lineWidth=.33+o()*1.82,d.strokeStyle=o()<.83?"#33170888":"#fff3bf9e",d.beginPath(),d.moveTo(m,v),d.lineTo(m+K,v+(o()-.5)*K*2),d.stroke()}}l=e.own(new Fe(g,z,S,ct)),l.generateMipmaps=!0,l.minFilter=lt,l.magFilter=qe,l.wrapS=l.wrapT=Pe,l.needsUpdate=!0},!0));if(n==="iron")for(const d of[l,x])d.repeat.set(3,3);return e.own(new V0({color:s,map:x,metalness:u,roughness:i,roughnessMap:l,bumpMap:l,bumpScale:p}))}return{iron:a("iron",5327944,.763,.65,.0021),yellow:a("yellow",16363314,.944,.126,46e-5,768),leather:a("leather",14520634,1.286,.018,432e-6),nose:a("skin",16289405,.92,.035,22e-5,192),aged:e.mat(8870191,.35,.69),copper:e.mat(12284735,.31,.79),black:e.mat(2366235,.54,.15),steel:e.mat(9340805,.31,.8),glass:e.own(new rt({color:10402770,roughness:.11,metalness:.48,clearcoat:1,transparent:!0,opacity:.64,depthWrite:!1}))}}const De=new J0(-.021,.134,0),Oe=new J0(1.025,1,1.038),ie=.966,re=.083,ce=-.023,Ne=.041,Ue=.003,We=e=>e===void 0?new me(.069,-.03,.036,"ZXY"):new me(.114,-.161,.097-.058*e,"ZXY");function Ye(e,t=.379,o=-.042,a=1){const n=Math.cos(e),s=Math.max(0,n)**3*a;return new J0((t+Ne*s)*n,o+re*n+ce-Ue*s,ie*t*Math.sin(e))}const ge=[void 0,0,.5,1].map(e=>new pt().compose(De,new ft().setFromEuler(We(e)),Oe).invert().elements);function le(e,t,o){if(t<-.202||e*e+o*o<.0625)return 1;let a=1;for(let n=0;n<ge.length;n++){const s=ge[n],i=s[0]*e+s[4]*t+s[8]*o+s[12],u=s[1]*e+s[5]*t+s[9]*o+s[13],p=(s[2]*e+s[6]*t+s[10]*o+s[14])/ie,r=Math.sqrt(i*i+p*p),l=u-ce-re*i/r,x=Math.max(0,-l-.009);a=Math.min(a,.32+4.8*x*x-r)}return a}const{min:be,max:z0,hypot:Nt,abs:U0,sin:xe,cos:we}=Math,g0=1,Z0=.756,Ut=Math.PI*.5-g0,I0={side:"R",base:Ye(g0),turn:Ut,wrist:k(-.081,-.105,.108),axis:k(.413,.891,-.12).normalize(),forearm:k(.323,.954,-.051).normalize(),length:.219,cuff:.0765,centre:[-.05,-.061,.087,.069,.072,.055],bounds:[[-.18,-.218,-.08],[.133,.081,.199]],curve:[[[-.07,-.055,.074,.035],[-.059,-.014,.081,.029],[-.046,.013,.055,.026],[-.026,.016,.013,.0235]],[[-.036,-.071,.088,.036],[-.007,-.028,.084,.03],[.018,-.009,.06,.026],[.031,-.002,.016,.0245]],[[-.018,-.098,.069,.034],[.024,-.065,.082,.03],[.046,-.044,.06,.025],[.061,-.037,.022,.0225]],[[-.083,-.081,.046,.036],[-.058,-.066,.013,.029],[-.027,-.051,-.008,.026],[.034,-.04,-.015,.023]]]},Wt={side:"L",base:k(.18,0,0),turn:0,wrist:k(.064,-.135,.01),axis:k(-.367,.681,.634).normalize(),forearm:k(-.301,.444,.844).normalize(),length:.187,cuff:.093,centre:[.049,-.072,.043,.075,.084,.061],bounds:[[-.128,-.241,-.126],[.19,.114,.16]],curve:[[[.061,-.058,.051,.045],[.018,-.002,.052,.036],[-.005,.022,.039,.029],[-.036,.033,.025,.0225]],[[.051,-.063,.056,.046],[.012,-.045,.059,.037],[-.032,-.024,.045,.032],[-.062,-.015,.029,.027]],[[.046,-.098,.052,.039],[.003,-.094,.052,.035],[-.031,-.076,.043,.029],[-.061,-.068,.03,.026]],[[.07,-.095,.004,.046],[.049,-.052,-.025,.04],[.016,-.024,-.035,.034],[-.028,.002,-.032,.03]]]};function He(e,t,o,a){if(e==="L")return z0(t-.0032,U0(o)-.108*Z0-.0032,U0(a)-.0046*Z0);const n=I0.base.x+t*xe(g0)+a*we(g0),s=(I0.base.z-t*we(g0)+a*xe(g0))/ie,i=Nt(n,s),u=z0(0,n/i),p=o+I0.base.y-ce-re*u,r=i-.379-Ne*u**4,l=z0(r-5e-4,U0(p+.0415+Ue*u**3)-.0138),x=z0(0,-p-.052),d=i-be(.438,.33+.691*x+1.41*x*x);return be(l,z0(i-.364,-.032-p),d)}function Yt(e){const{wrist:t,axis:o,centre:a,curve:n,cuff:s,side:i}=e,[u,p,r,l,x,d]=a,z=t.toArray(),S=t.clone().addScaledVector(o,.04).toArray();return(L,g,w)=>{const y=(L-t.x)*o.x+(g-t.y)*o.y+(w-t.z)*o.z;if(y<-.03)return-y;let h=N(L-u,g-p,w-r,l,x,d);h=I(h,W(L,g,w,z,S,s*.84,s*.886),.024);for(const b of n){let c=1;for(let m=1;m<b.length;m++){const v=b[m-1],K=b[m];c=I(c,W(L,g,w,v,K,v[3],K[3]),.006)}h=I(h,c,.011)}return h=-I(-h,y+.009,.01),-I(-h,He(i,L,g,w)-91e-5,.004)}}function R0(e){return e.onBeforeCompile=t=>{t.vertexShader=`varying vec3 velour,grainN;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 velour=position; grainN=normal;`),t.fragmentShader=`varying vec3 velour,grainN;
`+ot+`
`+t.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 w=abs(normalize(grainN));
      w*=w;
      w/=max(.0001,w.x+w.y+w.z);
      float freq=1.-smoothstep(.00126,.004,length(fwidth(velour)));
      vec3 grainP=velour*824.0;
      vec3 speckle=vec3(noise(grainP.yz),noise(grainP.xz),noise(grainP.xy));
      vec3 grainQ=velour*341.;
      float suede=dot(speckle,w)-.5;
      float tint=dot(vec3(noise(grainQ.yz),noise(grainQ.xz),noise(grainQ.xy)),w)-.5;
      vec3 knap=velour*137.;
      float coarse=dot(vec3(noise(knap.yz),noise(knap.xz),noise(knap.xy)),w)-.5;
      float visible=1.-smoothstep(.0028,.011,length(fwidth(velour)));
      diffuseColor.rgb *= 1.+freq*(.505*suede+.291*tint)+.225*visible*coarse+.06*(noise(velour.xy*83.)-.5);
   `)},e.customProgramCacheKey=()=>"courier:suede",e}function Ht(e,t,o){const{wrist:a,axis:n,cuff:s}=o,i=$(t);i.position.copy(a),i.quaternion.setFromUnitVectors(k(0,1,0),n);const u=[[.69,.022],[.86,.023],[.94,.021],[.99,.015],[1,.008],[1,-.009],[.99,-.015],[.96,-.019],[.91,-.02],[.77,-.017],[.68,-.014],[.69,.022]].reverse(),p=Q(i,e.own(new mt(u.map(([l,x])=>new d0(l*s,x)),48)),R0(e.mat(13995826,.87)));p.receiveShadow=p.castShadow=!0;const r=e.mat(11560732,.89);for(const l of[-.012,.013]){const x=e.ring(i,r,.991*s,.00116,0,l,0,48);x.rotation.x=Math.PI*.5}}function ye(e,t,o){const{wrist:a,side:n,base:s,turn:i,forearm:u}=o,p=t.effector;for(const S of p.children)S.visible=!1;const r=$(p);r.name="Gripping glove "+n,r.rotation.y=i,r.position.copy(a).applyQuaternion(r.quaternion).negate();const l=Yt(o),x=D(13863723),d=c0(e,r,...o.bounds,.0041,l,(S,L,g,w)=>{const y=He(n,S,L,g),h=l(S+w.x*.024,L+w.y*.024,g+w.z*.024),b=.49+.51*f(0,.022,h);return x.clone().multiplyScalar(b*(.644+.356*f(0,.047,y)))},{roughness:.928},"grip:"+n);d.name="Suede "+n,R0(d.material),Ht(e,r,o);const z=n==="L"?Z0:1;return{side:n,wrist:s.clone().addScaledVector(r.position,-1/z),direction:u.clone().applyQuaternion(r.quaternion),length:o.length,localScale:z}}function uo(e,t){return[ye(e,t[0],Wt),ye(e,t[1],I0)]}function Zt(e,t,o,a,n,s){const i=Math.abs(o),u=f(.13,.3,e),p=f(.064,.087,Math.hypot(t-s.y,i-s.z)),r=f(.107,.154,Math.hypot(i,(t+.115)*.94)),x=f(.147,.086,t)*f(-.363,-.284,t)*f(.007,.045,le(e,t,o))*(1-u+u*p*r);if(x<=.001)return n.set(0,0,0),0;const d=f(.09,.263,i)*f(-.05,.222,e),z=.041*Math.sin(e*64+t*53+o*19);n.set(-1,-.47+.4*u+.36*d+z-.77*f(-.126,-.291,t),o*(1.24+2.06*u)),n.addScaledVector(a,-n.dot(a)).normalize();const S=(.0085+.002*d-.0028*u)*x;return n.multiplyScalar(S).addScaledVector(a,S*(.54+.12*d)),x}function Xt(e){const t=C0(7347),o=256,a=new Uint8Array(o*o*2);for(let s=0;s<a.length;s++)a[s]=Math.floor(t()*256);const n=e.own(new Fe(a,o,o,dt));return n.generateMipmaps=!0,n.minFilter=ht,n.magFilter=qe,n.wrapS=n.wrapT=Pe,n.needsUpdate=!0,n}const Gt=ee+`
attribute vec4 groom;
uniform vec2 visibility;
uniform vec3 amber,cool;
varying vec3 vHome,blends,shade;
varying float density,facing,stepUp;
void main(){
  // The first three roots keep their position when the final coat comes in.
  float u=(float(gl_InstanceID)+.66)*.25;
  vec3 n=normalize(mat3(modelMatrix)*normal);
  vec3 pileRoot=position;
  vec4 p=modelMatrix*vec4(pileRoot+groom.xyz*u,1.);
  vec3 eye=normalize(cameraPosition-p.xyz);
  vec3 key=normalize(amber-p.xyz),sky=normalize(cool-p.xyz);
  facing=max(0.,dot(n,eye));
  vec3 glow=velvet(color,n,eye,key,sky);
  shade=glow*mix(vec3(.814,.79,.762),vec3(1.23,1.194,1.12),u);
  shade+=vec3(.08,.041,.016)*u*pow(1.-facing,2.5);
  shade*=shaftFalloff(p.y);
  vec3 a=normal*normal;
  a*=a;
  blends=a/max(.0001,a.x+a.y+a.z);
  vHome=position;
  density=groom.w*(gl_InstanceID==3?visibility.y:visibility.x);
  stepUp=u;
  gl_Position=projectionMatrix*viewMatrix*p;
}`,Qt=`
uniform sampler2D grain;
varying vec3 vHome,blends,shade;
varying float density,facing,stepUp;
void main(){
  vec3 p=vHome*2.85;
  p+=.00345*sin(66.*vHome.yzx+vec3(1.1,1.3,2.1)*vHome.zxy*24.);
  vec2 plane=texture2D(grain,p.yz).rg*blends.x+
             texture2D(grain,p.zx).rg*blends.y+
             texture2D(grain,p.xy).rg*blends.z;
  float pitch=length(fwidth(p))*256.;
  float soft=smoothstep(1.35,4.5,pitch);
  float cut=mix(.31,.764,stepUp);
  float s=plane.r+(plane.g-.5)*.12;
  float a=smoothstep(cut-.094,cut+.094,s)*density;
  a*=1.-soft*.74;
  if(a<.035)discard;
  gl_FragColor=vec4(shade*(1.+.212*(plane.g-.5)),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function Jt(e,t,o,a){const n=t.geometry,{position:s,normal:i,color:u}=n.attributes,p=e.own(new G0),r=new Float32Array(s.count*4),l=k(),x=k();for(let y=0;y<s.count;y++)l.fromBufferAttribute(i,y),r[y*4+3]=Zt(s.getX(y),s.getY(y),s.getZ(y),l,x,a),x.toArray(r,y*4);const d=n.index.array,z=[];for(let y=0;y<d.length;y+=3){const h=d[y],b=d[y+1],c=d[y+2];(r[4*h+3]||r[4*b+3]||r[4*c+3])&&z.push(h,b,c)}p.setIndex(z),p.setAttribute("position",s),p.setAttribute("normal",i),p.setAttribute("color",u),p.setAttribute("groom",new Y0(r,4)),p.instanceCount=0;const S=new d0,L={...o,grain:{value:Xt(e)},visibility:{value:S}},g=e.own(new F0({uniforms:L,vertexShader:Gt,fragmentShader:Qt,vertexColors:!0}));g.alphaToCoverage=!0;const w=Q(t,p,g);return w.name="Fine pile",w.userData.pile=4,g.onBeforeRender=(y,h,b)=>{const c=y.getRenderTarget();if(!c||c.samples<2){p.instanceCount=0,S.set(0,0);return}const m=w.modelViewMatrix.elements,v=Math.hypot(m[4],m[5],m[6]),B=c.height/Math.max(1,y.getPixelRatio()/1.15)*Math.abs(b.projectionMatrix.elements[5])*.42*v/Math.max(.02,Math.abs(m[14]));S.set(f(300,377,B),f(465,543,B)),p.instanceCount=S.y>0?4:S.x>0?3:0},w}const{abs:r0,sin:n0,cos:ze,exp:K0,max:Ze}=Math,Xe=.061;function j0(e,t=.62){const o=e/Xe;return-.143-.014*t+(.001+.022*t)*o*o-(.0021+.0068*t)*o+.0026*o**4}function Ge(e,t,o,a=!1){const n=r0(o);let s=N(e+.022,t+.01,o,.327,.294,.357);if(a&&(s=I(s,N(e+.129,t+.309,o,.257,.316,.268),.083)),s=I(s,N(e-.056,t+.089,o,.254,.205,.357),.065),s=I(s,N(e-.118,t+.105,n-.198,.18,.148,.176),.062),s=I(s,N(e-.156,t+.155,o,.171,.144,.239),.051),s=I(s,N(e-.244,t+.136,o,.119,.126,.15),.042),s=I(s,N(e-.303,t+.082-(e-.28)*.188,o,.094,.066,.086),.033),e>.273&&t<-.111&&t>-.21&&n<.099){const i=(t-j0(o))/.014;s+=.005*(1-f(.052,.079,n))*K0(-i*i)}if(n>.055&&e>.199&&t>-.125){const i=((n-i0.z)/.064)**2+((t-i0.y)/.058)**2;s+=.0038*Ze(0,1-i*.59)**2}return t>-.202&&s<.032&&e*e+o*o>.0625&&(s=-I(-s,le(e,t,o),.029)),s}function X0(e,t){let o=.118,a=.453;for(let n=0;n<16;n++){const s=(o+a)*.5;Ge(s,e,t)<0?o=s:a=s}return(o+a)*.5}function eo(e,t){const o=$(t,.394,-.064,0),a=e.own(new Q0(1,64,42)),n=a.getAttribute("position"),s=[],i=D(12408652),u=D(15304058),p=D(16757919);for(let l=0;l<n.count;l++){const x=n.getX(l),d=n.getY(l),z=n.getZ(l),S=Math.hypot((r0(z)-.48)/.115,(d+.31-.29*(r0(z)-.48))/.167),L=(1-f(.52,1.26,S))*f(.26,.73,x),g=u.clone().lerp(p,f(-.17,1,d)*.72);g.lerp(i,.41*f(-.18,-1,d)+L*.88),s.push(g.r,g.g,g.b),n.setXYZ(l,x*.035-.0054*L,.036*d-.0012*z*z-.001*x,.046*z*(1-.065*d))}a.setAttribute("color",new Z(s,3)),a.computeVertexNormals();const r=e.own(new V0({vertexColors:!0,roughness:.84,emissive:11483955,emissiveIntensity:.075}));return r.customProgramCacheKey=()=>"rosebud-wrap-v2",r.onBeforeCompile=l=>{l.vertexShader=`varying vec3 pore;
`+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 pore=position;`),l.fragmentShader=`varying vec3 pore;
`+l.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   vec3 cell=floor(806.*pore);
   float fine=fract(sin(dot(cell,vec3(8.41,34.14,11.65)))*3481.)-.5;
   diffuseColor.rgb*=1.+fine*.196*(1.-smoothstep(.0008,.002,length(fwidth(pore))));
  `).replace("#include <opaque_fragment>",`
          float scatter=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.2);
          outgoingLight=outgoingLight*.836+diffuseColor.rgb*vec3(.19,.154,.145);
          outgoingLight+=scatter*vec3(.137,.042,.027);
          float satin=pow(max(0.,dot(normal,normalize(vec3(-.31,.57,.812)))),23.);
          outgoingLight+=vec3(.145,.074,.042)*satin;
          #include <opaque_fragment>
        `)},Q(o,a,r),o}function to(e,t){const o=e.own(new h0),a=[],n=[],s=46,i=p=>{const r=[];for(let l=0;l<=s;l++){const x=2*l/s-1,d=x*Xe*(.88+.156*p),z=j0(d,p),S=(.00283+63e-5*p)*(.128+.872*(1-x*x)**.55)+.001*p*K0(-(((r0(x)-.87)/.115)**2));for(let L=0;L<=6;L++){const g=L/3-1,w=z+S*g;if(r.push(X0(w,d)+.0028+42e-5*(1-g*g),w,d),!p){const y=D(7550247).lerp(D(14981481),.59*g*g+.137*r0(x));if(n.push(y.r,y.g,y.b),l<s&&L<6){const h=l*7+L;a.push(h,h+1,h+7,h+7,h+1,h+8)}}}}return new Z(r,3)};o.setAttribute("position",i(0)),o.setAttribute("color",new Z(n,3)),o.setIndex(a),o.computeVertexNormals(),o.morphAttributes.position=[i(1)];const u=Q(t,o,e.own(new Ce({vertexColors:!0,side:q0})));return u.name="Smile",p=>{u.morphTargetInfluences[0]=p}}const oo=[[.225,-.106,.0051],[.249,-.09,.0044],[.27,-.113,.0051],[.243,-.134,.0049],[.202,-.131,.0034]];function no(e,t,o,a){const n=D(7360578),s=D(5323314),i=D(16502182),u=D(9986118),p=D(16095872),r=D(7156004),l=D(11033662),d=c0(e,t,[-.43,a?-.642:-.354,-.423],[.43,.318,.423],a?.0074:.0088,(M,A,q)=>Ge(M,A,q,a),(M,A,q)=>{const _=r0(q),E=.137-.036*f(-.169,-.047,A)+.018*f(-.201,-.299,A)+.003*n0(A*81+q*16),R=A+.131-.082*K0(-((_/.13)**2)),T=f(.122,.279,M)*(1-f(E-.032,E+.042,_))*(1-f(-.023,.039,R)),F=f(-.042,.293,M),j=F*f(.003,-.18,A),O=K0(-((((_-.239)/.084)**2+((A+.115)/.061)**2)**1.55))*f(.162,.275,M),V=n.clone().lerp(s,.27+.29*f(.04,-.23,A)+.159*f(.19,-.18,M)+.027*n0(q*11+A*22+3*M));if(V.lerp(u,.67*j).lerp(i,T).lerp(p,.479*O),O>.1)for(const[G,x0,u0]of oo){const e0=Math.hypot(_-G,A-x0-(q<0?.004:-.003));V.lerp(r,.94*(1-f(u0*.691,u0+.0031,e0)))}if(M>.318&&_<.112){const G=f(.318,.377,M)*K0(-((_/.057)**2+((A+.085)/.043)**2));V.lerp(l,.69*G)}if(M>.292&&_<.094&&A<-.101){const G=r0(A-j0(q));V.lerp(D(11625279),.76*(1-f(.001,.014,G))*(1-f(.056,.084,_)))}const Y=F*(1-f(.048,.078,Math.hypot(_-i0.z,A-i0.y))),J=f(.013,.144,A+.028*_)*(.63+.37*F);return V.multiplyScalar((.439+.553*f(-.302,-.119,A))*(1-.673*J)*(1-.418*Y))},{roughness:.976},"courier-head-"+a);d.name="Sable",te(d,o);const z=b0(e,d,a?121e3:78900,347,(M,A,q,_)=>{if(A>.162||A<-.391)return;const E=Math.max(0,le(M,A,q)),R=r0(q),T=f(.1,.324,M),F=Math.hypot(A-i0.y,R-i0.z)+(1-T)*.032;if(F<.056)return;const j=f(.058,.081,F),O=f(.008,.026,r0(A-j0(q))),V=f(.082,.269,M)*f(.156,.288,R),Y=f(.076,.248,R)*f(.22,.313,M),J=f(.08,.279,M);_.set(-1,-.48+.064*n0(q*29+A*16)-.64*f(-.12,-.243,A)+.4*J+.51*Y,.07*n0(M*29+A*9)+q*(1.61+J*2.21));const G=M>.295&&R<.084&&A<-.105?O:1,x0=f(.027,.063,A)*T,e0=f(.084,.014,A)*f(-.374,-.27,A)*(1-f(.205,.356,M)*(1-f(.137,.193,R))),v0=n0(M*47+A*36+.72*n0(q*62))*ze(41*q-50*A);return _.y+=(.191*v0-.16*f(-.104,-.179,A))*e0,_.z+=.195*e0*n0(52*A+M*42+.8*n0(q*37)),[Math.min(.0038+E*.325,(.0241+.011*V-.009*T-.007*x0+e0*(.0101+.0043*v0))*(.27+.73*j)*(.11+.89*G)),a?642e-6:72e-5,(.68+.32*f(-.321,-.116,A))*(1-.16*f(.064,.149,A))*(.68+.32*j),(.341+.175*V+.223*e0)*(.12+.88*f(0,.095,E)),.167+e0*.154,!0]},o);z.material.defines={SABLE:1},Jt(e,d,o,i0);const S=Tt(e,d),L=eo(e,t),g=to(e,t),w=Kt(e,t,X0),y=[-1,1].map(M=>St(e,t,M,X0)),h=k();let b,c=0,m=0,v=0,K=0,B=0;function C(M,A=1,q=0){if(b===void 0)return;t.updateWorldMatrix(!0,!1),t.worldToLocal(h.copy(M)),A*=f(-.4,.19,h.x);const _=Ze(.114,h.x-.246),E=Math.atan2(-h.z,_)*.652,R=Math.atan2(h.y-i0.y,Math.hypot(_,h.z))*.671;P(b,c,m+(E-m)*A,v+(R-v)*A,K+q,A,B)}function P(M,A=0,q=0,_=0,E=0,R=0,T=0){R||(b=M,c=A,m=q,v=_,K=E,B=T);const F=E0(M,A),j=X(F.joy+.817*E+.051*F.sniff+.104*F.blink),O=F.blink;L.position.x=.394+F.sniff*.0038,L.position.y=-.066+F.sniff*.0049+.0011*n0(M*3.8)+.003*j,L.scale.set(1.04,1.049-.049*F.sniff,.941+.026*F.sniff),g(j);const V=X(.88*f(.39,.99,j)+.12*F.pleased+.056*O);S.set(V,-(.091+.043*F.check)*V-.138*T),w(F.sniff,j,M);const Y=1-.86*X(R);y.forEach((J,G)=>J(G?O:Math.max(O,T),q+F.x*Y,_+F.y*Y,F.lift+(G?1:-1)*(.554+.181*ze(1.96*M)+.143*F.check)+.287*E+.105*_+(G?.273:-.346)*T,F.squint+.11*j,j,.55*F.lit-.41*F.pleased+.09*F.check*(G?1:-1),.83*F.lit-.32*A+.08*n0(2.6*M)))}return{nose:L,emote:P,attend:C}}const{sin:s0,cos:a0,max:Me,sqrt:W0}=Math;function Qe(e,t,o,a){e.rotation.set(.352*o,-.033*o,.375*o+.031*a,"XYZ"),e.position.set(-.249*o,.05+.651*o+.116*o*(1-o)+.007*s0(t*2.43)*o+.026*a,.268*o)}function vo(e,t,o){const{iron:a,steel:n,aged:s,glass:i}=o,u=C0(8249),p=$(t);e.cyl(p,e.lit(526090),.75,.77,.024,0,-.006,0,144),e.cyl(p,a,.761,.799,.029,0,.004,0,144,!0);for(const[h,b,c]of[[.744,.024,.021],[.772,.013,.016],[.793,.008,.009],[.721,.009,.028]])e.ring(p,a,h,b,0,c,0,150).rotation.x=H*.5;for(let h=0;h<96;h++){const b=t0*h/96;e.box(p,a,.022,.015,.03,.778*s0(b),.016,.778*a0(b)).rotation.y=b}e.batch(p);const r=$(t),l=$(r),x=e.own(a.clone());x.onBeforeCompile=a.onBeforeCompile,x.customProgramCacheKey=a.customProgramCacheKey,x.bumpMap=null,x.map=null,x.roughnessMap=null,x.roughness=.4,x.color.set(4275774),e.cyl(l,x,.72,.732,.076,0,0,0,145),e.cyl(l,a,.698,.714,.024,0,.039,0,145);for(let h=0;h<4;h++)e.ring(l,a,[.696,.715,.657,.178][h],h===1?.013:.01,0,.049,0,120).rotation.x=H*.5;for(let h=0;h<16;h++){const b=h*t0/16;e.cyl(l,o.black,.018,.018,.009,.686*s0(b),.053,.686*a0(b),18),e.cyl(l,n,.011,.012,.009,.686*s0(b),.057,.686*a0(b),6),e.box(l,a,.021,.026,.422,.439*s0(b),-.046,.439*a0(b)).rotation.y=b}for(let h=-6;h<=6;h++)for(let b=-6;b<=6;b++){const c=.094*h,m=.094*b,v=W0(c*c+m*m);v>.61||v<.178||(e.box(l,a,.026,.016,.081,c,.057,m,.005).rotation.y=(h+b)%2?H*.25:-H*.25)}for(const h of[-1,1])h===1&&(e.ring(l,a,.621,.021,0,-.041,0,84).rotation.x=H*.5,e.ring(l,a,.146,.026,0,-.041,0,52).rotation.x=H*.5),e.cyl(l,a,.117,.118,.028,.366*h,-.04,0,26);e.batch(l);const d=$(r);for(let h=0;h<270;h++){const b=t0*u(),c=.659*W0(u()),m=.001+u()**4*.007;e.ball(d,n,m,m*.76,m,c*a0(b),.053+m*.33,c*s0(b),9)}e.batch(d);const z=$(t),S=e.mat(12897245,.103,.822),L=Array.from({length:23},(h,b)=>{const c=b/23*t0+.02*u(),m=.003+u()*.004,v=k(a0(c)*.729,-.038,s0(c)*.729),K=$(z),B=e.ball(z,i,m,m,m,0,0,0,12),C=e.cyl(z,S,m*.667,m*.32,.038,0,0,0,7),P=e.ball(z,e.lit(13363455,2.63),m*.48,m*.81,m*.36,0,0,0,8),M=e.ring(K,e.lit(9549764,.45),.055,.0017,0,.003,0,29);return M.rotation.x=H*.5,{p:v,bead:B,glint:P,thread:C,splash:K,delay:u(),period:1.16+u()*2.7}}),g=$(r),w=e.mat(8560056,.12,.852);for(let h=0;h<362;h++){const b=t0*u(),c=.0015+.003*u()**4,m=.726+u()*.005;e.ball(g,w,c,.83*c,c,m*a0(b),-.032+.042*u(),m*s0(b),6)}e.batch(g);const y=$(r);for(let h=0;h<169;h++){const b=t0*u(),c=.001+.004*u()**2;e.ball(y,n,c,c*1.29,c,.723*a0(b),-.032,.723*s0(b),7)}return e.batch(y),{lift:r,footing:p,rain:z,play(h,b,c,m=0){if(Qe(r,h,b,c),m>0){const v=1.473*b;r.rotation.x*=1-m,r.rotation.y*=1-m,r.rotation.z+=(v-r.rotation.z)*m,r.position.lerp(k(-.715+.715*a0(v),.05+.718*s0(v),-.016*b),m)}if(r.updateMatrix(),z.visible=b>.02,!!z.visible)for(const v of L){const K=(h/v.period+v.delay)%1;v.bead.position.copy(v.p).applyMatrix4(r.matrix),v.bead.scale.y=v.bead.scale.x*(.6+K*K*3.3);const B=Me(0,(K-.54)*v.period),C=v.bead.position.y,P=.003+.027*f(.21,.54,K);v.bead.position.y-=B*B*4.86+P,v.thread.visible=b>.52&&K<.55,v.thread.position.copy(v.bead.position),v.thread.position.y+=.5*P,v.thread.scale.y=P,v.glint.position.copy(v.bead.position).add(k(.003,.003,.004)),v.bead.visible=v.glint.visible=v.bead.position.y>.016;const M=v.bead.position.x**2+v.bead.position.z**2,A=(B-W0(Me(0,C)/4.86))/.28;v.splash.visible=A>=0&&A<=1&&M>.642,v.splash.visible&&(v.splash.position.set(v.bead.position.x,-.002*A,v.bead.position.z),v.splash.scale.setScalar(.07+A*.98))}}}}const{sin:p0,cos:f0}=Math;function k0(e,t,o,a){const n=[],s=[],i=[];for(let p=0;p<a.length;p++){const[r,l,x=0]=a[p];for(let d=0;d<=96;d++)if(n.push(...Ye(d*t0/96,r,l,x).toArray()),s.push(d/96,p/(a.length-1)*.196),p&&d){const z=p*97+d;i.push(z-96-2,z-96-1,z,z-96-2,z,z-1)}}return Q(t,e.own(nt(n,s,i)),o)}function so(e,t,o,a,n){const s=$(t);e.cyl(s,o,.052,.052,.012,0,0,0,36).rotation.x=H*.5,e.cyl(s,a,.045,.045,.014,0,0,.003,36).rotation.x=H*.5,e.ring(s,o,.046,.0035,0,0,.009,36);const i=$(s,0,0,.011);i.rotation.z=.218;for(let u=-2;u<=2;u++){const p=u*.015,r=2*Math.sqrt(.044**2-p*p);e.box(i,n,.0049,r,.004,p,0,0,9e-4),e.box(i,n,r,.0049,.004,0,p,.0015,9e-4)}return s.scale.setScalar(1.09),s}function ao(e,t,o){const{yellow:a}=o,n=e.mat(13997376,.544,.38),s=e.mat(13143109,.462,.652),i=e.mat(7618855,.651,.036),u=e.mat(4664097,.68,.23),p=e.mat(16764546,.48,.276),r=$(t);r.position.copy(De),r.rotation.copy(We()),r.scale.copy(Oe);const l=Q(r,e.own(new Q0(1,68,28,0,t0,0,H*.5)),a);l.position.y=-.012,l.rotation.z=.222,l.scale.set(.351,.271,.335),k0(e,r,a,[[.331,.066],[.349,.029],[.356,-.026],[.358,-.029,.17],[.368,-.029,.81],[.376,-.032,.946],[.379,-.039,1],[.378,-.048,1],[.374,-.053,.973],[.368,-.054,.893]]),k0(e,r,n,[[.368,-.054,.893],[.355,-.054,.5],[.341,-.05,.147]]),k0(e,r,e.mat(11297585,.82),[[.341,-.05,.147],[.335,-.052,.135],[.328,-.053,.1],[.321,-.055,.04],[.313,-.057],[.287,-.054],[.256,-.048],[.219,-.044],[.18,-.025]]),k0(e,r,i,[[.336,.035],[.352,.033],[.356,.028],[.361,-.023],[.354,-.028]]);const x=e.mat(14652500,.85);for(const w of[-.015,.023]){const y=h=>k(.362*f0(h),w+.083*f0(h)-.023,.3495*p0(h));for(let h=0;h<106;h++){const b=t0*h/106;e.bar(r,x,94e-5,y(b),y(b+.034),4)}}for(const w of[-1,1]){if(w<0){const y=so(e,r,s,u,p);y.position.set(.259,.04,-.248),y.rotation.y=H-.803}for(const y of w>0?[.387,.934,1.57,2.13,2.8]:[.394,1.412,2.13,2.8])e.ball(r,s,.013,.013,.012,.361*f0(y),.005+.083*f0(y)-.023,.35*p0(y)*w,18)}const d=$(r,.336,.103,0);d.scale.setScalar(.884),d.rotation.z=.031;function z(w,y,h,b){e.cyl(d,w,y,y,b,h,0,0,56).rotation.z=-H*.5}e.box(d,i,.074,.143,.093,-.043,-.015,0,.017),z(s,.093,-.013,.109),z(s,.096,-.026,.008),z(n,.096,.018,.008),z(s,.101,.041,.029),z(u,.094,.059,.012),z(p,.082,.064,.008);const S=e.lit(16758617,1.58);e.ball(d,S,.014,.076,.076,.068,0,0,40),e.ball(d,e.lit(16768942,2.26),.011,.042,.042,.075,0,0,28);for(const w of[.092,.079,.066,.055,.045])e.ring(d,w>.078?s:p,w,w>.078?.0028:.00169,w>.076?.067:w>.062?.076:.08,0,0,52).rotation.y=H*.5;e.glow(d,"#ffbd59",.094,0,0,.372,.372,.39);const L=C0(659),g=e.mat(14477549,.12,.48);for(let w=0;w<49;w++){const y=t0*L(),h=.4+1.016*L(),b=.0016+.0038*L()**3,c=k(.35*f0(y)*p0(h),-.011+.273*f0(h),.345*p0(y)*p0(h)),m=k(f0(y)*p0(h),1.38*f0(h),p0(y)*p0(h)).normalize();c.applyAxisAngle(k(0,0,1),.222),e.ball(r,g,b,b*.62,b,...c.toArray(),6).quaternion.setFromUnitVectors(k(0,1,0),m)}return e.batch(r,!1),r}const{sin:A0,cos:Je,abs:Ae}=Math;function Se(e,t,o,a){te(t,o,!0);const n=b0(e,t,a?13400:8600,a?63:636,(s,i,u,p)=>{const r=f(a?.159:.137,a?.039:.063,i);if(!(r<.005))return p.set(.082+u*.88,-1,-.14-1.2*s),[.041*(.44+.56*r),.001012,.8,.526*r,.23,!0]},o);n.material.defines={SABLE:1}}function io(e,t,o){const a=R0(e.mat(12024108,.86)),n=e.mat(10049312,.68,.024),s=e.mat(14064466,.569,.019),i=$(t);i.name="Supporting glove";const u=$(i),p=$(t),r=c0(e,p,[-.149,-.328,-.149],[.149,.288,.149],.009,(c,m,v)=>W(c,m,v,[0,-.18,0],[0,.18,0],.134,.091),(c,m,v)=>D(6372397).multiplyScalar((.38+.59*f(-.131,.004,m))*(1-.43*f(.044,.137,m))));Se(e,r,o,!0),e.cyl(u,a,.117,.126,.086,0,-.081,0,52).scale.z*=.83;for(const c of[-1,1]){const m=e.ring(u,n,.123,.007,0,-.079+c*.035,0,38);m.rotation.x=H*.5,m.scale.y*=.84}for(let c=0;c<33;c++){const m=t0*c/33,v=K=>k(.124*Je(K),-.063,.101*A0(K));e.bar(u,s,.0016,v(m),v(m+.109),5)}const l=(c,m,v,K)=>{const B=c0(e,c,...m,.0051,v,(C,P,M,A)=>D(16777215).multiplyScalar(.52+.48*f(0,.029,v(C+A.x*.03,P+A.y*.03,M+A.z*.03))),{color:14061362,roughness:.87},K);R0(B.material)},x=[[[-.055,.04,.003],[-.064,.124,-.002],[-.06,.166,-.018],.036],[[0,.048,.008],[0,.133,.002],[0,.179,-.015],.037],[[.053,.043,.002],[.064,.119,-.001],[.062,.157,-.02],.035]];l(u,[[-.145,-.131,-.122],[.195,.253,.129]],(c,m,v)=>{let K=N(c,m-.011,v,.103,.117,.074);K=I(K,N(c,m+.034,v,.109,.056,.088),.025);for(const[B,C,P,M]of x){const A=I(W(c,m,v,B,C,M+.008,M+.002),W(c,m,v,C,P,M+.002,M),.007);K=I(K,A,.012)}return K=I(K,W(c,m,v,[.046,-.014,.03],[.115,.067,.016],.054,.039),.018),K},"cover-hand"),e.batch(u,!1);const d=$(t,.468,.1,.553),z=$(t,.368,.059,.401);z.name="Reaching sleeve",z.scale.z=.219;const S=$(z);S.rotation.x=H*.5,S.scale.y=1/.219;const L=c0(e,S,[-.128,-.232,-.128],[.128,.232,.128],.011,(c,m,v)=>W(c,m,v,[0,-.106,0],[0,.126,0],.107,.079),(c,m,v)=>D(6306091).multiplyScalar(.38+.57*f(-.113,.065,m)),{},"reaching-sleeve");Se(e,L,o,!1),z.rotation.y=.54,z.rotation.x=-.32,d.rotation.y=-.57;const g=[-1,0,1].map(c=>[[c*.071-.011,.011,-.038],[c*.079-.012,.011,.062-.019*Ae(c)],[c*.085-.012,-.039,.111-.017*Ae(c)]]);l(d,[[-.211,-.162,-.235],[.181,.124,.211]],(c,m,v)=>{let K=N(c+.009,m-.008,v+.051,.144,.085,.139);for(const[B,C,P]of g){const M=I(W(c,m,v,B,C,.057,.047),W(c,m,v,C,P,.047,.042),.012);K=I(K,M,.012)}return I(K,W(c,m,v,[-.082,-.005,-.052],[-.122,-.044,-.004],.054,.043),.014)},"ledge-hand");const w=k(-.153,-.023,.336),y=k(0,1,0),h=k();function b(c,m,v){Qe(i,c,m,v);const K=1-m;i.position.add(k(.06-.225*K*f(.058,.39,K),-.262,.523+.102*K).applyQuaternion(i.quaternion)),i.position.y-=t.position.y+.271*K*K;const B=k(0,-.081,0).applyQuaternion(i.quaternion).add(i.position);p.position.lerpVectors(w,B,.5),h.subVectors(B,w),p.scale.y=h.length()/.36,p.quaternion.setFromUnitVectors(y,h.normalize())}return{brace:b,paw:d,holder:z}}function go(e,t,o,a){const s=c0(e,t,[-.119,-.227,-.119],[.119,.116,.119],.012,(u,p,r)=>W(u,p,r,[0,-.009,0],[0,-.121,0],.09899999999999999,.079),()=>D(5780777),{},"wrist:"+o);te(s,a,!0);const i=b0(e,s,5200,387+(o==="L"?144:0),(u,p,r,l)=>{if(!(p<-.151||p>.062))return l.set(.041,-1,r*1.31),[.035,998e-6,.845,.44,.25,!0]},a);i.material.defines={SABLE:1}}function ro(e,t,o,a,n=!1){const s=$(t),i=no(e,s,a,n),u=ao(e,s,o);return{head:s,cap:u,...i}}function bo(e,t,o,a){const n=$(t),{head:s,emote:i,attend:u}=ro(e,n,o,a,!0);s.position.set(.132,.339,.197);const{brace:p,paw:r,holder:l}=io(e,n,a);return n.traverse(d=>{d.isMesh&&!d.userData.fibre&&!d.userData.pile&&!d.material.transparent&&(d.castShadow=!0,d.receiveShadow=!0)}),Object.assign((d,z,S,L=!0,g=0)=>{const w=L?(.5+.5*Je(d*1.54-.49))**3*z:0;n.position.y=-.8*(1-z)+S*.032,s.rotation.y=-.272-.071*A0(d*1.7)-.183*(1-z)+.119*w,s.position.x=.143+.036*w-.029*Math.min(1,g*4.5),s.rotation.x=.053*A0(d*1.52)-.147*w+.035*g,s.rotation.z=.037+.023*A0(d*2.47)+.07*(1-z)+.038*w,s.position.y=.335+.007*A0(d*2.4)+.009*w,i(d,.093*w,L?.131-.05*g:0,.032-.173*g,.25*w),p(d,z,S),r.scale.set(.914,.91,.952),r.position.set(.481,.092-.06*(1-z)-S*.028,.553),r.rotation.set(0,-.57,0),l.position.set(.368,.059,.401),l.rotation.set(-.32,.54,0),l.scale.z=.219},{paw:r,head:s,holder:l,attend:u})}export{ho as a,$e as b,bo as c,D as d,f as e,b0 as f,ro as g,go as h,We as i,uo as j,_t as k,vo as l,mo as m,fo as o,Z0 as p,po as u,te as v};
