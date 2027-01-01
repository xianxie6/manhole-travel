import { dusk } from './aerial'
import type { SceneMaps } from './construction'

// The two dimensional window schedule is anchored to the floor plates, not the
// camera. A smooth footprint filter trades the individual lights for integrated
// office bands before they can flicker at subpixel sizes.
export function facadeMaps(maps: SceneMaps) {
  return {
    windows: { value: maps.curtain },
    skyMap: { value: maps['bund-air'] },
    roofMap: { value: maps.courts ?? maps.steel }
  }
}

export const glass =
  dusk +
  `
uniform sampler2D windows,skyMap,roofMap;
float boxFilter(float tc, float edge, float width){
  return smoothstep(edge-width*.49, edge+width*.49+.001, min(tc,1.-tc));
}
void main(){
  vec3 n=normalize(N);
  vec3 ray=normalize(pos-cameraPosition);
  float d=distance(pos,cameraPosition);
  float fres=pow(max(0.,1.-abs(dot(n,ray))),2.);
  float bundled=1.-smoothstep(-80.,397.,pos.x);
  float cylinder=step(.637,C.b)*step(C.r,.33)*step(.499,extent.x);
  vec2 grid=vec2(mix(extent.z,extent.x,step(.48,abs(n.z))),extent.y);
  if(cylinder>.5)grid.x=extent.x*5.97;
  if(extent.x<1.5)grid=vec2(329.,483.);
  vec2 stamp=floor(extent.xy*.37+.5)+floor(C.xz*213.+.5);
  float s=hash21(stamp);
  float energy=hash21(stamp.yx+62.);
  vec2 tc=st*max(vec2(1.),floor(grid/vec2(1.76+.51*energy,3.54+.55*s)));
  if(extent.x<1.5) tc=st*vec2(149.,125.);
  vec2 cell=floor(tc),u=fract(tc);
  vec2 footprint=clamp(fwidth(tc),.018,2.1);
  float subpixel=smoothstep(.44,1.22,max(footprint.x,footprint.y));
  float blind=hash21(cell+s*25.);
  float office=hash21(vec2(floor(cell.x*.196),cell.y)+s);
  float floorLight=hash21(vec2(cell.y,s));
  float lit=smoothstep(.682,.768,.46*office+.415*floorLight+.125*blind+(energy-.52)*.082);
  float glassPart=boxFilter(u.x,.074,footprint.x)*boxFilter(u.y,.163,footprint.y);
  glassPart=mix(glassPart,.581,subpixel);
  float height=smoothstep(3.,134.,pos.y);
  float darken=.61+.39*height;
  // Window bays have a slight change in normal. A passing glint moves
  // continuously over the rounded towers and the twisted Shanghai crown.
  vec3 refl=reflect(ray,normalize(n+vec3(.016,.012,-.008)*(blind-.5)*(1.-subpixel)));
  float a=atan(refl.x,-refl.z);
  vec2 skyUV=vec2(.028+abs(a*.302),.137+clamp(refl.y*.76,-.126,.79));
  vec3 sky=texture2D(skyMap,skyUV).rgb;
  float dawn=pow(max(0.,dot(refl,normalize(vec3(.351,.203,-.89)))),18.);
  vec2 ts=tc*vec2(.0385,.072)+vec2(s*4.,energy);
  vec3 room=texture2D(windows,ts).rgb;
  float film=.7+.23*floorLight+.07*blind;
  float rimLight=smoothstep(-.48,.61,dot(n,keyAxis));
  float turned=.45+.53*s;
  vec3 base=C*vec3(.229,.272,.302)*(.42+.42*rimLight+.157*film);
  float block=smoothstep(-.17,.19,refl.y+.032*floorLight-.015);
  float sheet=.15+.28*height+.16*fres+.09*energy;
  base+=sky*(.48+.52*block)*(.76+.24*rimLight)*sheet*vec3(.825,.937,1.);
  base+=room*vec3(.23,.261,.281);
  base+=vec3(1.,.56,.337)*dawn*(.17+.28*energy)*height;
  // Deep spandrels or narrow silver string courses, according to each facade.
  float stripe=1.-boxFilter(u.y,.118,footprint.y);
  float fin=1.-boxFilter(fract(tc.x*.2),.036,footprint.x*.2);
  float bevel=step(.514,energy);
  base*=mix(.61+.39*glassPart,.918,turned);
  base+=(.075*fin*bevel+.067*stripe*(1.-bevel))*(.276+.724*rimLight)*(1.-subpixel);
  base*=darken*(.75+.25*film);
  vec3 hue=mix(vec3(1.,.725,.425),vec3(.753,.879,1.),smoothstep(.13,.869,s+.084-.37*bundled));
  vec3 lamp=max(room-vec3(.302,.367,.432),0.)*vec3(1.39,1.2,1.04);
  lamp*=mix(hue*1.05,vec3(1.),.52);
  vec3 light=lamp*(.66+.59*energy)+hue*mix(lit*glassPart*(.43+.5*blind),(.019+.042*energy),subpixel);
  float lobby=1.-smoothstep(7.,15.,pos.y);
  light+=vec3(.857,.49,.198)*(.17+.51*floorLight)*lobby*(.371+.629*glassPart);
  float apron=1.-smoothstep(.072,1.465,grid.y*(1.-st.y));
  light+=hue*apron*(.38+.36*s)*step(.636,s);
  vec2 lip=abs(abs(st-.5)-.5)*grid;
  vec3 top=C*.26+texture2D(roofMap,pos.xz*.024+stamp*.05).rgb*vec3(.52,.522,.467);
  top+=vec3(.253,.191,.113)*(1.-smoothstep(.23,.92,min(lip.x,lip.y)));
  vec3 c=mix(base+light,top,step(.68,n.y));
  gl_FragColor=vec4(air(c),1.);
}`
