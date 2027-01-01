import type { Line } from '../line'
import { grain, colors } from '../wet'

// Rounded, broken mortar lines stay the same physical size across portals. A
// relief value is differentiated in view space to avoid UV tangent seams at bends.
export const courses = `
vec3 courses(vec2 q,vec2 size,float erosion) {
 vec2 w=(q+.028*vec2(noise(q*7.2),noise(q*3.81))+.007*erosion)/size;
 float row=floor(w.x);
 w.y+=.5*mod(row,2.)+.17*hash(vec2(19.,row));
 vec2 edge=(.5-abs(fract(w)-.5))*size;
 float d=min(edge.x,edge.y)-.012*erosion;
 float fillet=smoothstep(-.01,.04,d);
 float dirt=hash(floor(w));
 float crease=smoothstep(.0,.082,d);
 return vec3(fillet,dirt,crease);
}
vec3 relief(vec3 pos,vec3 axis,float z){
 vec3 U=dFdx(pos),V=dFdy(pos);
 vec3 a=cross(V,axis),b=cross(axis,U);
 float d=dot(U,a);
 vec3 bump=dFdx(z)*a+dFdy(z)*b;
 return normalize(axis-sign(d)*bump/max(abs(d),.00000017));
}
float streaks(vec2 st) {
  return .41*noise(st*vec2(.41,5.33))+.25*noise(st*vec2(.842,11.6))+.15*noise(st*vec2(3.99,45.9))+.19*noise(st*vec2(.24,1.54));
}
`

const lamps = `
varying vec2 st;
varying vec3 P,N;
uniform vec3 lamp,mist, tint,nextTint;
uniform float fogPower,limit,time,oldA,oldB;
uniform sampler2D steel,brick,shoal,giant;
`

/** Sydney, Montréal and the underground irrigation gallery use light caught
 * in carved surfaces. Do not bake the projected fish into the stone albedo. */
const catacomb =
  lamps +
  grain +
  courses +
  `
void main(){
 vec2 uv=vec2(st.x*4.72,st.y);
 float level=st.y;
 float a=abs(st.x);
 vec3 view=normalize(cameraPosition-P);
 float d=distance(cameraPosition,P);
 vec3 n=normalize(N);
 if(dot(n,view)<0.) n=-n;
 float grit=noise(uv*72.)*.46+noise(uv*184.)*.27+noise(uv*36.)*.27;
 float rugged=grit*.23+noise(uv*7.92)*.27+noise(uv*3.73)*.33+noise(uv*1.137)*.17;
 float cut=noise(vec2(uv.x*27.22,uv.y*3.3)+.91*rugged);
 float grooves=streaks(uv);
 float roof=mod(level+6004.,12.)-6.;
 float ring=abs(mod(level+6006.,12.)-6.);
 float inlet=mod(level+6010.,24.)-12.;
 vec3 stone=texture2D(brick,uv*vec2(.31,.23)).rgb;
 vec3 stain=texture2D(steel,uv*vec2(.137,.096)+.73).rgb;
 float iron=dot(stain,vec3(.5,.31,.19));
 float limestone=dot(stone,vec3(.36,.5,.14));
 vec3 col=vec3(.0);
 float point=length(lamp-P);
 float glimmer=exp(-.26*point);
 float floorFade=smoothstep(-.29,1.21,P.y);
 #ifdef OASIS
 vec2 q=uv+vec2(.2*sin(uv.y*1.34)+.152*noise(uv*.78),.156*noise(uv*1.21));
 float strata=sin(q.x*5.73+noise(q*vec2(.881,.421))*9.27+uv.y*.214);
 float ridge=pow(1.-abs(strata),3.);
 float fold=noise(q*vec2(4.83,1.32))*.21+.44*noise(uv*1.22)+.35*noise(q*vec2(1.52,3.67));
 float height=.36*fold+.021*cut+.066*rugged+.012*grit-.016*ridge;
 vec3 bn=relief(P,n,height);
 float occlusion=clamp(.11+fold*1.36+cut*.34,0.,1.)*(1.-ridge*.397);
 vec3 rust=mix(vec3(.166,.039,.015),vec3(.76,.339,.114),smoothstep(.27,.77,fold+.116*strata));
 rust*=.31+grit*.68+.39*limestone+iron*.86+.14*cut;
 vec3 beam=normalize(vec3(0.,8.76,0.)-vec3(4.71*sin(st.x),P.y,0.));
 float opening=exp(-.194*roof*roof);
 float well=exp(-.062*roof*roof-2.13*a*a);
 float diffuse=max(.0,dot(bn,beam));
 float side=dot(bn,normalize(lamp-P));
 vec3 scatter=vec3(.25,.161,.094)+vec3(.53,.42,.36)*(.27+.73*diffuse);
 col=rust*occlusion*(scatter*.64+vec3(1.,.743,.478)*(opening*(.46+3.44*diffuse)+glimmer*(.55+max(0.,side)*3.14)));
 col+=vec3(1.,.652,.296)*well*(.036+pow(well,4.)*.77)*(.23+grit*.87);
 col*=.121+.154*floorFade;
 #else
 vec3 block=courses(uv,vec2(.486,1.05),rugged);
 float height=.027*block.x+.036*block.z+.011*block.y+.011*grit+.047*rugged+.014*cut;
 vec3 bn=relief(P,n,height);
 vec3 back=reflect(-view,bn);
 float halo=pow(max(0.,1.-abs(dot(bn,view))),3.);
 float moisture=clamp(.57*grooves+.33*iron+.21*grit+.3*(1.-floorFade),0.,1.);
 float bulb=exp(-.382*ring*ring-.691*pow(abs(abs(uv.x)-7.121),2.));
 float spill=exp(-.187*ring*ring-.063*pow(abs(abs(uv.x)-6.29),2.));
 float sun=exp(-.199*inlet*inlet-1.09*a*a);
 float cool=exp(-.073*roof*roof-.47*a*a);
 vec3 rock=mix(vec3(.318,.129,.049),vec3(.55,.339,.183),block.y)*(.34+.68*limestone+.37*grit+.46*iron);
 rock*=.44+.52*rugged+.29*cut+.21*block.z;
 rock*=.336+.664*block.x;
 #ifdef SHOAL
 rock*=vec3(.069,.18,.27);
 vec2 u=vec2((level-time*5.144)*.03125,.54+st.x*.203+.059*sin(.37*level+time*1.52));
 vec3 light=texture2D(shoal,u).rgb;
 float bank=step(0.,st.x);
 float path=level+time*(2.78+bank*.712)+bank*16.03;
 float school=fract(path/31.);
 float body=1.-school*2.137;
 float trail=(1.-clamp(body,.0,1.));
 float tail=.134*trail*trail*sin(3.684*time-level*.614);
 float rise=.191*sin(level*.143+.91*time+bank*2.78);
 float len=.5+(1.366-a)*.94+rise+tail;
 vec2 fish=clamp(vec2(body,len),.001,.999);
 vec3 sturgeon=texture2D(giant,fish).rgb;
 vec3 lightFish=mix(sturgeon,sturgeon*vec3(1.63,.62,.92)+vec3(.244,.0,.12)*sturgeon.g,bank*.782);
 float haloFish=exp(-13.*(body-.5)*(body-.5)-8.*(len-.5)*(len-.5));
 light*=1.-.89*haloFish;
 light+=lightFish*1.36+vec3(.051,.351,.692)*.3*haloFish;
 float swell=sin(uv.x*.8-level*.47+time*.734+noise(uv*.53));
 float river=.5+.5*sin(uv.x*.561+.73*time+level*.367+swell);
 float rays=pow(abs(sin(swell*1.75+river*2.03+level*.73+time*.52)),24.);
 vec3 glow=mix(vec3(.044,.529,.817),vec3(.27,.064,.57),river);
 col=rock*(.41+spill*3.2+glow*river*2.);
 col+=glow*(.062+.21*rays)*(.14+.36*halo+.28*grit)*(.54+block.x*.46);
 col+=light*(.543+.923*grit+.26*block.x)*(.49+.64*block.x);
 col+=vec3(.67,.195,.043)*bulb*(.24+moisture*.78);
 col+=vec3(.21,.62,.86)*pow(max(0.,back.y),7.)*.246*moisture;
 #else
 float bounce=pow(max(0.,dot(bn,normalize(lamp-P))),2.);
 vec3 sky=vec3(.312,.449,.567);
 vec3 gold=vec3(1.,.567,.186);
 col=rock*(vec3(.231,.182,.159)+sky*(.36+cool*1.74+max(0.,bn.y)*.45)+gold*(.17+bulb*4.41+spill*1.92+sun*3.638+glimmer*2.46*bounce));
 col+=gold*(.27*bulb+.61*pow(bulb,3.)+.38*sun+glimmer*.28)*(.36+moisture*1.65)*(.37+block.x*.63);
 col+=sky*(.12+.67*halo)*(.058+pow(max(0.,back.y),3.))*moisture;
 col*=.12+.134*floorFade;
 #endif
 col*=.55+.56*smoothstep(.0,.62,ring);
 #endif
 col*=.72+.6*grit;
 gl_FragColor=vec4(mix(col,mist,1.-exp(-fogPower*fogPower*d*d)),1.);
 ${colors}
}`

/** Light on the liner follows the actual city change and the radius of the
 * lighting fixtures. The old Shanghai/Suzhou treatment stays available verbatim. */
export function wallFinish(line: Line, dry: boolean, fish: boolean, liner: string) {
  const { art } = line
  if (art.heritage) return (dry ? '#define OASIS\n' : fish ? '#define SHOAL\n' : '') + catacomb
  return liner
}
