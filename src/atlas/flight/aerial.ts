import { irradiance } from './sun'

// The two banks follow the same survey. Level 0 is the wet quay. The water is
// 2.4 metres lower, so its occlusion and the ferry drafts agree from every angle.
export const waterY = -2.4
export const west = (z: number) =>
  3.55 + Math.min(0, z + 156) ** 2 * 0.000207 - Math.max(0, z - 300) ** 2 * 0.00021
export const east = (z: number) => west(z) + 428 + 46 * Math.sin(0.0027 * z)
export const dusk =
  irradiance +
  `
vec3 air(vec3 c){
  vec3 dir=pos-cameraPosition;
  float d=length(dir);
  float H=smoothstep(14.,385.,pos.y);
  float distanceFog=1.-exp(-d*(.000645-.00026*H));
  float sea=1.-smoothstep(90.,264.,pos.y);
  float rim=pow(max(0.,dot(dir/max(.001,d),vec3(.315,.079,-.946))),6.);
  float city=clamp(.57-pos.x*.00059,.0,1.);
  vec3 haze=mix(vec3(.339,.454,.621),vec3(.592,.535,.553),city);
  haze+=vec3(.273,.142,.061)*rim*(.4+.6*sea);
  float faraway=smoothstep(1040.,2620.,d);
  float scatter=distanceFog*(.28+.72*distanceFog);
  return mix(c,haze,min(.964,scatter+.30*faraway));
}
`
