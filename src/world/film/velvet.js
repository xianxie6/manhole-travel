// Both the dense undercoat and the flyaway fibres use this wrap lighting.
// Keep the large light shapes continuous across the fur, even at the lower
// quality level where there are fewer individual ribbons.
export const velvetLight = `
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
`

// Combed undercoat in head space, independent of output resolution. Use
// continuous texture coordinates rather than screen-space noise so that
// hairs stay anchored when turning or dollying past the courier.
export function velvetSkin(skin, lights, limb = false) {
  const mat = skin.material
  if (limb) {
    // Keep the original cylindrical coordinates while the elbow bends.
    // Sampling the deformed position instead makes the nap crawl in rings.
    skin.geometry.setAttribute('napRest', skin.geometry.attributes.position.clone())
    mat.defines = { ...mat.defines, ARM_PILE: 1 }
  }
  mat.customProgramCacheKey = () => (limb ? 'courier-arm-pile' : 'chestnut-brushed-nap')
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, lights)
    sh.vertexShader =
      `
   varying vec3 pilePoint,pileNormal,pilePosition;
   #ifdef ARM_PILE
    attribute vec3 napRest;
   #endif
  ` +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   #ifdef ARM_PILE
     pilePoint=napRest;
   #else
     pilePoint=position;
   #endif
   pileNormal=normalize((normalMatrix*normal)*mat3(viewMatrix));
   pilePosition=(modelMatrix*vec4(transformed,1.)).xyz;
  `
      )
    sh.fragmentShader =
      velvetLight +
      `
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
  ` +
      sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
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
  `
      )
  }
}
