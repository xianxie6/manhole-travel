// View-space, scene-scale contact shadows. Resolve at half resolution and
// reject neighbours across depth discontinuities before shading the full image.
// All distances are metres in the game camera. No history to smear on a turn.
export const contactPass = `
uniform sampler2D depth;
uniform vec2 pixel, frustum;
uniform float nearClip,farClip;
varying vec2 st;
float rangeAt(vec2 p){
 float d=texture2D(depth,p).x;
 return nearClip*farClip/(farClip-d*(farClip-nearClip));
}
vec3 pointAt(vec2 p) {
 float z=rangeAt(p);
 return vec3((p-.5)*frustum,1.)*z;
}
vec3 slope(vec3 p,vec2 delta){
 vec3 f=pointAt(st+delta)-p;
 vec3 b=p-pointAt(st-delta);
 return abs(f.z)<abs(b.z)?f:b;
}
void main(){
 vec3 p=pointAt(st);
 if(p.z>32.) { gl_FragColor=vec4(1.,p.z,0.,1.); return; }
 vec3 x=slope(p,vec2(pixel.x,0.));
 vec3 y=slope(p,vec2(0.,pixel.y));
 vec3 n=normalize(cross(y,x)+vec3(0.,0.,-1.e-12));
 // A fixed spiral remains stable as the camera stops next to a valve.
 float a=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec2 h=vec2(cos(a),sin(a));
 float scale=clamp(.105+.062*p.z,.18,.72);
 float footprint=p.z*pixel.y*frustum.y;
 float bias=.0025+footprint*.47;
 float sum=0.;
 for(int i=0; i<14; i++){
   float w=(float(i)+.75)/14.;
   float r=scale*(.043+.955*w*w);
   vec2 delta=h*max(footprint*2.2,r)/(frustum*p.z);
   vec3 v=pointAt(clamp(st+delta,pixel,1.-pixel))-p;
   float d2=dot(v,v)+.000001;
   float falloff=max(0.,1.-d2/(scale*scale));
   sum+=clamp((dot(n,v)-bias)*inversesqrt(d2)-.061,0.,1.)*falloff;
   h=mat2(-.73737,.67549,-.67549,-.73737)*h;
 }
 float ao=1.-min(.68,sum*(2.15/14.))*(1.-smoothstep(16.,32.,p.z));
 gl_FragColor=vec4(ao,p.z,.0,1.);
}`

export const contactRead = `
uniform sampler2D shadowField;
uniform float occlusion;
float contact(vec2 pos,float z){
 if(occlusion<=0.||z>32.)return 1.;
 ivec2 dim=textureSize(shadowField,0);
 vec2 f=pos*vec2(dim)-.5;
 ivec2 center=ivec2(floor(f+.5));
 vec2 sum=vec2(.017);
 float tolerance=.007+.008*z;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   ivec2 cell=clamp(center+ivec2(i,j),ivec2(0),dim-1);
   vec2 sampleAO=texelFetch(shadowField,cell,0).rg;
   float dz=(sampleAO.g-z)/tolerance;
   vec2 delta=vec2(cell)-f;
   float weight=max(.0,1.-dot(delta,delta)*.265)/(1.+dz*dz);
   sum+=vec2(sampleAO.r,1.)*weight;
 }
 return mix(1.,sum.x/sum.y,occlusion);
}`
