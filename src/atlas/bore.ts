// Perspective cut through the steel: find the first surface hit by a ray
// entering the cylindrical pipe. Floor, rails and ribs share that depth.
// This keeps the rear wall and any neighbouring solid meshes out of the bore.
export const bore = `
float fine(float x, float width, float aa){
  return 1.-smoothstep(width,width+max(.00001,aa),abs(x));
}
vec3 intoPipe(vec2 uv,vec3 eye){
  vec2 p=uv*2.-1.;
  vec2 drift=clamp(vec2(eye.x,eye.y)*-.23,vec2(-.27),vec2(.27));
  vec2 ray=p-drift;
  float film=length(fwidth(p));
  float r2=max(dot(ray,ray),.000001);
  float h=dot(ray,drift);
  float wall=(sqrt(h*h+r2*(1.-dot(drift,drift)))-h)/r2;
  float floorT=(.57+drift.y)/max(-ray.y,.0001);
  float t=clamp(min(floorT,wall),.35,94.);
  vec2 crossSection=drift+ray*t;
  float z=(t-.54)*1.91;
  float a=atan(crossSection.y,abs(crossSection.x));
  float wear=texture2D(grain,vec2(a*2.,z*.56)).r;
  float seam=fwidth(z);
  float blur=clamp(film*t,.001,.36);
  float cell=fract(z*.78-.55);
  float rib=fine(cell-.34,.043,min(.12,seam*.32));
  float lip=fine(cell-.286,.012,min(.063,seam*.17));
  float lights=fine(cell-.65,.184,min(.125,seam));
  float lamp=exp(-abs(cell-.65)*6.);
  float slot=fine(a-.446,.036,blur)*lights;
  float run=exp(-abs(a-.44)*6.);
  vec3 amber=vec3(1.,.406,.106),ice=vec3(.36,.73,.92);
  vec3 pool=mix(amber,ice,smoothstep(-.42,.31,cos(floor(z*.78-.55)*1.4)));
  vec3 wallColour=vec3(.025,.044,.062)+.078*run+wear*.024;
  wallColour+=pool*(.24*run+.09)*lamp;
  wallColour*=1.-rib*.91;
  wallColour+=vec3(.164,.197,.22)*lip*(.26+run+abs(a)*.3);
  wallColour*=1.-.64*fine(a+ .084,.035,blur);
  wallColour+=pool*.29*fine(a+.267,.009,blur);
  wallColour+=.094*ice*fine(a+.31,.028,blur);
  wallColour*=.74+.3*texture2D(grain,vec2(a*.051,z*.068)).r+.17*wear;
  float ducts=mod(a+1.7,.112)-.056;
  wallColour+=smoothstep(.92,1.01,a)*(1.-smoothstep(1.25,1.33,a))*
    (.3+.44*run)*(.29+lamp)*(ice+.64*pool)*
    (fine(ducts,.044,blur)*.27+fine(ducts+.019,.006,blur)*.42);
  float edgeLine=fine(abs(a+.12)-.11,.034,blur)*(1.-rib);
  wallColour+=edgeLine*vec3(.44,.231,.116)*(.42+.35*lamp);
  wallColour+=.19*pool*edgeLine*fine(abs(a+.121)-.12,.006,blur);
  wallColour*=1.-.43*step(.73,a)*fine(cell-.841,.007,.014);
  wallColour+=1.52*pool*slot+vec3(.995)*slot*slot+.47*lamp*run*pool;
  float x=abs(crossSection.x);
  float water=texture2D(grain,vec2(x*.53+z*.013,z*.384)).r;
  vec3 floorColour=vec3(.033,.068,.086)*(.32+water);
  float wet=texture2D(grain,vec2(x*.15,z*.39)).r;
  float smear=texture2D(grain,vec2(x*.24,z*1.16)).r;
  float reflection=exp(-abs(x-.689+.092*smear)*8.)+exp(-abs(x-.055-.137*smear)*13.)*.27;
  floorColour+=pool*(.46*lamp+.23)*(.29+.46*water+.62*wet)*reflection;
  floorColour+=ice*(.8*smear+.25*wet)*.19*(.39+.63*lamp)*exp(-x*x*9.);
  floorColour*=1.-.54*fine(x-.324,.007,blur);
  float rail=fine(x-.429,.022,blur);
  floorColour*=1.-.81*fine(x-.446,.049,blur);
  floorColour+=rail*vec3(.2,.21,.199)*(.46+.51*wear+lamp);
  floorColour+=fine(x-.691,.012,blur)*amber*(.5+lamp);
  floorColour+=pool*fine(x-.8,.053,blur)*.45*lights;
  floorColour*=1.-.43*step(.32,x)*fine(cell-.33,.041,.04);
  floorColour+=.16*amber*(.47+.63*water)*fine(x-.4,.004,blur);
  vec3 c=mix(wallColour,floorColour,smoothstep(-.001,.001,wall-floorT));
  // A staggered second gallery bends away past the signal lamp.
  vec3 mist=mix(vec3(.095,.162,.178),vec3(.044,.089,.13),smoothstep(1.,12.,z));
  c=mix(c,mist,1.-exp(-.153*z));
  c*=1.-.81*smoothstep(9.,40.,z);
  c+=vec3(.14,.42,.53)*.35*exp(-length(ray+vec2(.124,-.03))*8.);
  c+=amber*vec3(1.,1.22,1.77)*(.23+.21*sin(clock*1.34))*exp(-length(ray-vec2(-.1,-.027))*62.);
  c+=.054*vec3(.88,.48,.34)*exp(-abs(length(p)-.922)*12.);
  c+=(hash21(gl_FragCoord.xy)-.5)*.017;
  return c;
}
`
