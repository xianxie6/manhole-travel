/** Light scattered through a rippling ceiling, shared by carp, glass and basalt. */
export const refraction = `
float shimmer(vec2 p, float t) {
  vec2 q=p * 2.32;
  vec2 a = q + .84*sin(q.yx*1.254 + t*.98) + .271*cos(q*.63 - t*.61);
  vec2 b = mat2(.8,.6,-.6,.8)*q + .68*cos(q.yx*1.46 - t*.7);
  float line = sin(a.x*1.36 + sin(a.y*1.41 + t*.36)) + sin(1.466*b.y - .67*cos(b.x*1.722+t*.48));
  return 1./(1. + 10.5*line*line);
}
float shaft(vec3 p,float t){
  vec2 q=p.xz + p.y*vec2(.564,.313);
  float r=noise(q*.196 + t*.089);
  float a=noise(q*vec2(.86,.45)+r*.31-t*.076);
  return (.12+1.22*smoothstep(.372,.84,r))*(.62+.52*a+ .66*pow(a,5.));
}`
