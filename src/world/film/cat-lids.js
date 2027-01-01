// Shared by the cornea and by the moving occlusion in the fur around it.
// Eyes open from the smile seam, with a slightly higher outside corner.
export const catOrbit = { h: 0.001, z: 0.101, w: 0.0467, r: 0.0472 }
export const catLids = `
vec2 eyelids(float x,float side,vec2 mood) {
  float arc=sqrt(max(0.,1.-x*x));
  float bias=.082*x*side;
  float seam=.317*arc*arc-.118+.42*bias;
  float upper=(.947-.133*mood.y)*arc+.82*bias-.004+.033*arc*arc;
  float lower=(-.968+.229*mood.y)*arc+.63*bias+.081*arc*arc;
  return mix(vec2(upper,lower),vec2(seam),mood.x);
}
`
