import type { Travel } from '../../game/travel'
import type { Line } from '../line'

/** Local coordinates do not slide on bends. Rapids run against the player,
 * while the still reach receives longer, less disturbed light reflections. */
const reach = `
 vec2 drift=local*vec2(1.,-1.)+vec2(0.,now*(.38+fast*3.11));
 drift.x+=sin(s*.76+1.17*now)*(.019+.083*fast)+sin(s*.19)*.19;
 float gyre=noise(drift*vec2(2.72,1.23));
 float sheet=noise(drift*vec2(5.07,2.34)+vec2(gyre,-now))*.41+noise(drift*vec2(12.,3.8)+gyre)*.24+.35*gyre;
 float whorl=noise(drift*vec2(9.2,14.3)+sheet*2.);
 float riverFoam=smoothstep(.51,.824,.58*sheet+.22*whorl+.2*grit);
 vec2 distortion=(vec2(gyre,sheet)-.5)*vec2(.038,.126)+wet*.012;
 vec3 reflection=simple?reflected:texture2D(reflectTex,clamp(proj+distortion*(.59+1.73*fast),.002,.998)).rgb;
 vec3 below=mix(vec3(.047,.026,.011),vec3(.009,.054,.061),fast);
 vec3 light=mix(vec3(1.,.46,.138),vec3(.149,.611,.742),fast);
 vec3 deep=mix(below,reflection*(.83+sheet*.35),.296+.573*fresnel);
 float riverBank=smoothstep(1.53,3.54,abs(local.x));
 float stripe=1.-smoothstep(.012,.055,abs(abs(local.x)-1.54));
 deep+=light*(.041+.46*riverFoam)*(.33+.76*riverBank);
 deep+=vec3(.69,.89,1.)*fast*fast*(.27+riverBank*1.77)*riverFoam*(.27+1.21*grit);
 deep+=.121*stripe*light;
 base=mix(base,deep,.63+.36*riverBank);
 base*=mix(vec3(1.29,.857,.643),vec3(.588,.986,1.213),fast);
`
const oasis = `
 // Voronoi edge distance, perturbed on three scales for eroded sun-baked clay.
 vec2 clay=local*2.2+vec2(.34*noise(local*3.33),.21*noise(local*7.35))+.134*grit;
 vec2 p=floor(clay), cell=fract(clay);
 float first=8.,second=8.,hue=0.;
 for (int u=-1;u<=1;u++)for (int w=-1;w<=1;w++){
   vec2 key=vec2(float(u),float(w));
   float id=hash(key+p);
   vec2 seed=key+.133+.734*vec2(id,hash(key+p+1.37))-cell;
   float d2=dot(seed,seed);
   if (d2<first) {second=first;first=d2;hue=id;}
   else second=min(second,d2);
 }
 float split=smoothstep(.0,.06,second-first);
 float lips=1.-smoothstep(.015,.127,second-first);
 float rill=local.x+.521*sin(s*.271)+.215*cos(s*.66)+.13*field;
 float span=.035+flow*(.91+.26*o1+.37*cos(s*.76));
 float daylight=.18+1.05*pow(.5+.5*cos((s-2.)*.523598776),2.77);
 vec3 dust=mix(vec3(.134,.045,.013),vec3(.422,.186,.067),hue);
 dust*=.38+grit*.81+field*.53;
 dust*=daylight*(.37+.73*split)*(1.+lips*.33);
 float soft=1.-smoothstep(span,span+.343,abs(rill));
 dust*=1.-soft*.51;
 vec3 waterline=mix(vec3(.048,.081,.068),reflected,.39+fresnel*.45);
 waterline+=vec3(1.,.621,.17)*daylight*(.086+smoothstep(.47,.78,foam)*.56);
 float liquid=flow*(1.-smoothstep(span*.83,span+.023,abs(rill)));
 base=mix(dust,waterline,liquid);
`
const cistern = `
  float bay=smoothstep(OPEN-1.,OPEN+5.,s)*(1.-smoothstep(CLOSE-5.,CLOSE+1.,s));
  vec2 flowUV=xz+vec2(now*.273,now*.31);
  float small=noise(flowUV*vec2(7.,17.43)+o1*1.54);
  vec2 distUV=(vec2(o1,small)-.5)*vec2(.011,.026)+wet*.008;
  vec3 glimmer=simple?reflected:texture2D(reflectTex,clamp(proj+distUV,.002,.998)).rgb;
  float contour=length(vec2(mod(abs(xz.x)-8.6+6.75,13.5)-6.75,mod(-xz.y-83.+8.25,16.5)-8.25));
  float plume=exp(-max(0.,contour-2.65)*2.12)*smoothstep(3.,4.,abs(xz.x));
  float rings=.5+.5*sin((contour-now)*28.3+small*1.52);
  float rim=smoothstep(.43,.817,.63*small+.37*grit)*plume;
  vec3 sheet=mix(vec3(.018,.032,.039),glimmer,.35+.62*pow(1.-clamp(abs(E.y),0.,1.),2.2));
  sheet*=.72+.34*small;
  sheet+=vec3(.75,.84,.93)*(rim*.75+plume*.124)*rings;
  vec2 wake=xz-hero;
  sheet+=ice*(.007+.15*smoothstep(.68,.95,foam))*(.25+.85*fresnel);
  sheet+=ice*pow(max(0.,cos(length(wake)*34.-now*6.4+small)),7.)*.36*exp(-length(wake)*1.73)*power;
  base=mix(base,sheet,bay);
`
export function surfaceWater(line: Line, ride: Travel) {
  let code = ''
  if (ride.ochre) code = oasis
  // Keep the two river variants in their own GLSL block. The deck above
  // defines a separate set of terms for skimming water in the side gutter.
  else if (ride.rapid || ride.calm) code = '{float fast=' + (ride.rapid ? '1.;' : '0.;') + reach + '}'
  else if (ride.school || ride.stone)
    code = `
   base=mix(base,base*OLD+.097*reflected,.823);
   float crack=abs(fract(.84*s+.5*floor((local.x+.4)*1.07))-.5);
   float seam=abs(fract((local.x+.4)*1.07)-.5);
   base*=1.-smoothstep(.48,.5,max(seam,crack))*.43;
  `.replace('OLD', ride.school ? 'vec3(.552,.83,1.)' : 'vec3(1.15,.71,.411)')
  if (line.basin && line.type !== 'hall') {
    const cold = line.type === 'glacier'
    const reachTint = cold
      ? 'vec3(.024,.152,.242)'
      : line.type === 'grove'
        ? 'vec3(.013,.089,.051)'
        : line.type === 'oculus'
          ? 'vec3(.007,.104,.148)'
          : 'vec3(.047,.076,.064)'
    code += `{
      float bay=smoothstep(${line.opens - 1}.,${line.opens + 5}.,s)*(1.-smoothstep(${line.closes - 4}.,${line.closes + 1}.,s));
      float grille=smoothstep(3.342,3.411,abs(local.x));
      vec2 flicker=xz+vec2(now*.12,now*.22);
      float fine=noise(flicker*vec2(2.12,8.3)+o1*.5);
      float caustic=pow(abs(cos(7.414*field+3.442*o1+6.3*fine)),19.);
      vec3 plate=${reachTint}*(.596+.513*grit+.362*field);
      vec2 duv=(vec2(o1,fine)-.5)*vec2(.014,.037)+wet*.008;
      vec3 flash=simple?reflected:texture2D(reflectTex,clamp(proj+duv,.002,.998)).rgb;
      plate+=flash*(.326+.733*fresnel);
      plate+=vec3(.225,.571,.688)*(.086*caustic+.016*pow(field,4.));
      ${
        cold
          ? `
      float fracture=noise(local*vec2(1.28,.92))+.31*noise(local*5.31)+.053*grit;
      float fissure=1.-smoothstep(.001,.021,abs(fracture-.51));
      plate+=vec3(.25,.58,.66)*(fissure*(.13+.36*grit)+.135*grit);
      plate*=.86+.25*field;
      `
          : ''
      }
      float wetEdge=exp(-abs(3.45-abs(local.x))*4.2);
      plate+=vec3(.287,.47,.51)*wetEdge*smoothstep(.45,.821,.64*field+.36*fine);
      base=mix(base,plate,bay*mix(${cold ? '.717' : '.441'},1.,grille));
    }`
  }
  if (line.type === 'organ') {
    const start = line.at(line.opens).z
    code += `{
      float x=${start.toFixed(4)}-xz.y;
      float pocket=clamp(floor(x/12.),0.,10.);
      float origin=pocket*12.+6.;
      vec2 foot=vec2(5.492*(1.-2.*mod(pocket,2.)),origin);
      float level=1.-smoothstep(2.126,4.169,abs(${start.toFixed(4)}-hero.y-origin));
      float r=distance(foot,vec2(local.x,x));
      float annulus=r+noise(xz*14.)*.037;
      float arc=pow(.5+.5*cos(annulus*13.317-now*12.),5.8);
      float strength=level*exp(-abs(annulus-1.7)*.598)*(1.-smoothstep(4.21,5.8,abs(x-origin)));
      base+=vec3(1.241,.428,.066)*strength*(arc+.26)*(.73+.84*grit);
    }`
  }
  if (line.type === 'hall')
    code += '{' + cistern.replaceAll('OPEN', line.opens + '.').replaceAll('CLOSE', line.closes + '.') + '}'
  if (line.type === 'gallery')
    code += `
    float amber=1.-smoothstep(.047,.061,abs(abs(local.x)-2.87));
    base=mix(base,base*vec3(.67,.83,.97)+.018, .684);
    base=mix(base,vec3(.62,.33,.037)*(.327+.538*grit),amber);
  `
  return code
}
