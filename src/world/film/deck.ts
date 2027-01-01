// Wet maintenance path, expansion joints, bolted trench lids and eddies.
// Grid in metres, so a curve, a reverse ride and the mirrored camera agree.
export const trackWater = `
float lineMask(float d,float width,float aa){
  return 1.-smoothstep(width-aa,width+aa,abs(d));
}
vec3 wetImage(vec2 projection,vec2 blur){
  vec2 uv=clamp(projection,.003,.997);
  vec3 c=texture2D(reflectTex,uv).rgb*.4;
  c+=.15*(texture2D(reflectTex,uv+blur).rgb+texture2D(reflectTex,uv-blur).rgb);
  vec2 b=blur*vec2(.65,-.52);
  c+=.15*(texture2D(reflectTex,uv+b).rgb+texture2D(reflectTex,uv-b).rgb);
  return c;
}
// Approximate a reflected source on low-end devices by intersecting the
// reflected eye ray with the horizontal plane passing through that source.
// Distances stay in world metres so highlights stay put while the camera moves.
float filament(vec2 at,vec2 radius){
  vec2 q=at/radius;
  float n=dot(q,q);
  return 1./((1.+n)*(1.+n));
}
// Perforations close gradually with distance. Keep the cast rail and the
// long highlight after the individual cross-pieces become subpixel.
vec3 gutter(vec3 under,vec3 flashed,float x,float s,float pits,float age){
  vec2 aa=max(fwidth(vec2(x,s))*.67,.001);
  float cover=lineMask(x,.157,aa.x);
  float lip=lineMask(abs(x)-.135,.018,aa.x);
  float middle=lineMask(x,.009,aa.x);
  float split=abs(mod(s+.75,1.5)-.75);
  float bar=abs(mod(s+.046875,.09375)-.046875);
  float slot=lineMask(bar,.028,min(.025,aa.y));
  slot=mix(slot,.595,smoothstep(.029,.104,aa.y));
  float hole=slot*(1.-middle)*(1.-lip)*smoothstep(.039,.065,split);
  float roundBolt=length(vec2(abs(x)-.133,mod(s+.25,.5)-.25));
  float screw=lineMask(roundBolt,.011,max(aa.x,aa.y));
  float bevel=lineMask(abs(x)-.151,.003,aa.x);
  vec3 iron=mix(vec3(.105,.097,.079),vec3(.052,.041,.03),age);
  vec3 metal=iron*(.46+pits*.58)+flashed*(.23+.14*pits);
  metal*=1.-lineMask(split,.004,aa.y)*.83;
  metal+=vec3(.154,.128,.084)*(lip*.4+screw+bevel);
  metal=mix(metal,vec3(.004,.008,.011)+flashed*.019,hole);
  float shoulder=1.-.42*exp(-abs(abs(x)-.16)*40.);
  return mix(under*shoulder,metal,cover);
}`

export const flowing = `
    vec2 width=max(fwidth(local),vec2(.00001));
    vec3 casting=texture2D(weathering,local*.529).rgb;
    vec3 grime=texture2D(weathering,local*vec2(.21,.134)+.3).rgb;
    float gravel=casting.b;
    float grit=casting.r;
    float field=noise(local*1.61)*.34+grime.g*.26+casting.g*.22+.18*grit;
    float wash=smoothstep(.402,.575,field);
    float offset=sin(s*.143)*.114+.071*sin(s*.56);
    float bed=local.x-(1.68+offset);
    float drain=smoothstep(-.017,.018,bed);
    float channel=mod(s+3.,6.)-3.;
    float floodlight=mod(s+9.,12.)-6.;
    float iris=mod(s+10.,24.)-12.;
    float damp=exp(-.147*floodlight*floodlight);
    float warm=exp(-.287*channel*channel);
    vec3 rust=texture2D(paving,local/vec2(5.46,6.)+vec2(.086,0.)).rgb;

    // Slow gravity flow under the lip, wind shear, then narrow wavelets
    // crossing the current. Independent phase speeds prevent a sliding decal.
    vec2 fluid=local+vec2(sin(s*.6+now*.73)*.061,now*1.07);
    float o1=noise(fluid*vec2(3.34,1.87));
    float o2=noise((fluid+vec2(.51,-now*.53))*vec2(11.3,6.21)+o1);
    float o3=noise((fluid+vec2(-now*.123,.18))*vec2(4.3,19.41)+o1*2.);
    vec2 wet=vec2(casting.b,grit)-.5;
    vec2 ripple=(wet*vec2(.006,.017)+(grime.gb-.5)*vec2(.003,.008))*(1.24-.92*wash);
    ripple+=vec2(rust.r-.096,rust.g-.131)*vec2(.002,.009);
    vec2 driftFlow=vec2(.015*o1+.011*o2-.013,.023*o3+.014*o2-.0185);
    ripple=mix(ripple,driftFlow+wet*.005,drain);
    ripple+=.014*wet*(marks+exp(-atP*7.));
    ripple*=1.-.65*smoothstep(3.5,17.,d);
    vec3 ice=vec3(.323,.646,.91), gold=vec3(1.,.367,.083);
    float still=simple?0.:(1.-smoothstep(.39,1.36,dist))*(1.-drain)*(1.-.72*power);
    ripple*=1.-.67*still;
    vec2 widthUV=(vec2(1.)/vec2(textureSize(reflectTex,0)))*vec2(.92,1.67);
    vec3 reflected;
    if(simple){
      vec2 dx=dFdx(local),dy=dFdy(local);
      float handed=sign(dx.x*dy.y-dx.y*dy.x);
      vec3 tangent=normalize(dFdy(world)*dx.x-dFdx(world)*dy.x)*handed;
      vec3 across=normalize(dFdx(world)*dy.y-dFdy(world)*dx.y)*handed;
      vec3 up=normalize(cross(across,tangent));
      float scale=1./max(.064,abs(dot(E,up)));
      vec2 ray=-scale*vec2(dot(E,across),dot(E,tangent));
      vec2 shear=(vec2(o2,o3)-.5)*(.141+.427*drain)+wet*vec2(.236,.751);
      vec2 roof=local+ray*7.48+shear*3.7;
      vec2 amber=local+ray*3.49+shear*2.14;
      vec2 edge=local+ray*.55+shear;
      float cover=filament(vec2(roof.x,mod(roof.y+10.,24.)-12.),vec2(1.23,1.56));
      float panel=filament(vec2(roof.x,mod(roof.y+9.,12.)-6.),vec2(1.186,.753));
      float bay=filament(vec2(abs(amber.x)-4.09,mod(amber.y+3.,6.)-3.),vec2(.48,1.097));
      float guide=filament(vec2(abs(edge.x)-3.37,mod(edge.y+.84,3.)-1.5),vec2(.204,.39));
      vec2 low=xz-E.xz*scale*.117+shear*.118;
      float contact=filament(low-shoeA,vec2(.084,.14))+filament(low-shoeB,vec2(.084,.14));
      float runner=filament(low-hero,vec2(.197,.323));
      reflected=mix(vec3(.019,.048,.079),mist,.132);
      reflected+=ice*(cover*2.02+panel*1.32)*(.235+.765*lightWell);
      reflected+=gold*(bay*1.971*(.083+.917*lightWell)+guide*1.81*race)*(.45+grit);
      reflected+=gold*(contact*(.32+1.23*power)+.081*runner);
      reflected+=ice*.17*pow(max(.0,1.-abs(E.y-.204)),9.)*(.271+grit);
    } else reflected=wetImage(proj+ripple,widthUV*(1.55-wash*.68-.56*still));
    float water=(.089+.55*fresnel)*(.574+.755*wash);
    water=mix(water,.409+.29*fresnel+.144*wash,still);
    vec3 base=rust*vec3(.638,.753,.825)*(.38+grit*.47+field*.32);
    base*=.29+.73*damp+.37*warm;
    base=mix(base,reflected,water);
    base*=.921+.14*grit;
    base+=ice*(.017+.057*fresnel)*(.21+.91*wash)*(.25+.79*damp);
    base+=gold*.044*warm*wash*(.35+.48*abs(local.x));
    base*=1.-.59*lineMask(channel,.011,width.y*.57);
    float edge=exp(-abs(bed)*8.3)+exp(-abs(local.x-3.28)*7.);
    float foam=o1*.23+o2*.34+o3*.29+grit*.14;
    float froth=smoothstep(.606,.83,foam+.062*edge);
    vec2 curl=fluid*vec2(1.61,.583)+vec2(.052*o2,.137*o1);
    vec3 flake=texture2D(weathering,curl).rgb;
    float bubbles=smoothstep(.713,.859,flake.g+.137*o2)*(.313+.68*o3);
    float meniscus=exp(-abs(bed-.09)*24.);
    vec3 creek=mix(vec3(.006,.026,.033),vec3(.018,.084,.097),o1*.69+o2*.31);
    creek=mix(creek,reflected,.232+fresnel*.622);
    creek+=ice*(.018+(.164+edge*.99)*froth)*(.35+.684*fresnel);
    creek+=ice*edge*(.017+foam*foam*.247);
    creek+=ice*(bubbles*(.079+.274*edge)+meniscus*(.113+.376*o1));
    creek+=gold*(bubbles*.163+.032*o2)*warm;
    creek*=.78+.22*smoothstep(.03,.21,bed);
    base=mix(base,creek,drain);
    float perimeter=1.-smoothstep(2.94,3.52,abs(local.x));
    base*=.51+.49*perimeter;
    vec3 rail=gutter(base,reflected,min(abs(bed+.105),abs(local.x+3.036)),s,grit,casting.g);
    base=mix(base,rail,race);
    vec2 footprint=vec2((local.x+1.17),iris+.374);
    float radius=length(footprint);
    float aperture=1.-smoothstep(1.31,2.47,radius);
    float crossbar=abs(mod(footprint.x+.182,.364)-.182);
    float slat=1.-smoothstep(.038,.134,crossbar);
    float grateShadow=(.72-.38*slat)*aperture*max(.22,grit+.59*wash);
    base+=ice*(.073*exp(-radius*radius*.24)+.21*grateShadow)*lightWell;
`
