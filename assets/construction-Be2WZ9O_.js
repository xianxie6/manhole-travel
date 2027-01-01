var N=Object.defineProperty;var W=(n,t,e)=>t in n?N(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var l=(n,t,e)=>W(n,typeof t!="symbol"?t+"":t,e);import{al as _,V as S,am as O,an as U,W as j,O as E,D as Q,o as P,h as V,Q as D,B as H,C as X,S as $,L as J,I as K,ax as Y,q as F,j as Z,aw as tt,c as et,g as st,i as at,F as C,A as ot,y as rt,s as it}from"./three-B-WG38o_.js";import{l as nt}from"./upload-eW-FCSiN.js";import{v as p,b as ct}from"./architecture-C-3ZMDeC.js";import{a as lt}from"./geo-LOqsbWt0.js";import{h as ht}from"./shell-CLkfuxO7.js";const q=new WeakMap;function pt(n){return q.get(n)?.uniforms}class bt{constructor(t){l(this,"shadow");l(this,"depth");l(this,"lens",new _(-122,122,82,-82,.5,626));l(this,"ready",!1);l(this,"uniforms");const e=new S(-42,22,29),s=new S(.455,.411,-.841).normalize(),o=2048,a=1536,r=new O(o,a,U);this.shadow=t.own(new j(o,a,{depthTexture:r})),this.depth=t.own(new E({side:Q,colorWrite:!1})),this.lens.position.copy(e).addScaledVector(s,311),this.lens.lookAt(e),this.lens.updateMatrixWorld(),this.uniforms={shadowFilm:{value:r},lightPV:{value:new V().multiplyMatrices(this.lens.projectionMatrix,this.lens.matrixWorldInverse)},sunPixel:{value:new P(1/o,1/a)}},q.set(t,this)}invalidate(){this.ready=!1}capture(t,e){if(this.ready)return;const s=t.getRenderTarget(),o=e.overrideMaterial,a=[],r=t.autoClear;try{e.traverse(i=>{const c=i.material;i.visible&&(i.userData.dynamic||c&&(!c.depthWrite||c.transparent||c.uniforms?.projection||c.uniforms?.sprigs))&&(i.visible=!1,a.push(i))}),e.overrideMaterial=this.depth,t.autoClear=!0,t.setRenderTarget(this.shadow),t.render(e,this.lens),this.ready=!0}finally{t.autoClear=r,e.overrideMaterial=o;for(const i of a)i.visible=!0;t.setRenderTarget(s)}}}const Mt=`
uniform sampler2D shadowFilm;
uniform mat4 lightPV;
uniform vec2 sunPixel;
const vec3 keyAxis=vec3(.4369,.3946,-.8075);
float visibility(vec3 point,vec3 normal){
  float bias=1.-max(0.,dot(normal,keyAxis));
  vec3 p=point+normal*(.093+.108*bias);
  vec3 q=(lightPV*vec4(p,1.)).xyz*.5+.5;
  vec3 crop=abs(q*2.-1.);
  float w=1.-smoothstep(.81,.996,max(crop.x,max(crop.y,crop.z)));
  if(w<.001)return 1.;
  vec2 o=sunPixel*(1.+bias*.55);
  float z=q.z-.00017-.00025*bias;
  vec4 depths=vec4(texture2D(shadowFilm,q.xy+o*vec2(.33,.72)).x,
                   texture2D(shadowFilm,q.xy+o*vec2(-.72,.33)).x,
                   texture2D(shadowFilm,q.xy+o*vec2(.72,-.33)).x,
                   texture2D(shadowFilm,q.xy+o*vec2(-.33,-.72)).x);
  float light=dot(smoothstep(vec4(z-.0004),vec4(z+.0003),depths),vec4(.25));
  return mix(1.,light,w);
}
`,R=n=>Math.min(1,Math.max(0,n)),mt=(n,t,e)=>R((n-t)/(e-t)),zt=(n,t=0,e=1)=>{const s=mt(n,t,e);return s*s*(3-2*s)};function St(n){return nt(lt(n)).then(t=>(t.wrapS=t.wrapT=Y,t.anisotropy=4,t))}const g=p(0,1,0),A=p(0,0,1),x=new D,k=new D,T=n=>new Z().setHex(n,tt);class Ct{constructor(t,e){l(this,"kit");l(this,"metal");l(this,"batches",new Map);this.kit=t,this.metal=e}put(t,e,s,o,a,r=k){const i=t.uuid+e.uuid;let c=this.batches.get(i);c||(c={shape:t,material:e,transforms:[],color:[]},this.batches.set(i,c));const h=typeof r=="number"?x.setFromAxisAngle(g,r):r;c.transforms.push(new V().compose(o,h,a)),c.color.push(T(s))}box(t,e,s,o,a,r=k,i=this.metal){this.put(this.kit.shape("stock-box",()=>new H),i,t,a,p(e,s,o),r)}bar(t,e,s,o,a=8,r=this.metal){const i=o.clone().sub(s);this.put(this.kit.shape("stock-bar"+a,()=>new X(1,1,1,a)),r,t,s.clone().lerp(o,.5),p(e,i.length(),e),x.setFromUnitVectors(g,i.normalize()))}beam(t,e,s,o,a,r=this.metal){const i=a.clone().sub(o),c=i.length();i.z<0&&i.negate(),this.box(t,e,s,c,o.clone().lerp(a,.5),x.setFromUnitVectors(A,i.normalize()),r)}ball(t,e,s,o=s,a=s,r=10,i=this.metal){this.put(this.kit.shape("stock-ball"+r,()=>new $(1,r,Math.ceil(r*.62))),i,t,e,p(s,o,a))}collar(t,e,s,o,a,r=36,i=this.metal){const c=this.kit.shape("stock-ring"+r+":"+a.join(":"),()=>new J(a.map(([m,v])=>new P(m,v)),r).rotateX(Math.PI/2));this.put(c,i,t,e,p(o,o,o),x.setFromUnitVectors(A,s))}bake(t){for(const e of this.batches.values()){const s=this.kit.own(new K(e.shape,e.material,e.color.length));e.transforms.forEach((o,a)=>{s.setMatrixAt(a,o),s.setColorAt(a,e.color[a])}),s.userData.stock=!0,s.computeBoundingSphere(),t.add(s)}this.batches.clear()}}const ut=`
varying vec3 pos,N,C,localP,extent;
varying vec2 st;
void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  localP=position;
  extent=vec3(1.);
  st=uv;
  C=vec3(1.);
  #ifdef USE_COLOR
    C=color;
  #endif
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 i=mat3(instanceMatrix);
    extent=vec3(length(i[0]),length(i[1]),length(i[2]));
    n/=vec3(dot(i[0],i[0]),dot(i[1],i[1]),dot(i[2],i[2]));
    n=i*n;
    #ifdef USE_INSTANCING_COLOR
      C*=instanceColor;
    #endif
  #endif
  pos=(modelMatrix*p).xyz;
  N=normalize(mat3(modelMatrix)*n);
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`,dt=`
varying vec3 pos,N,C,localP,extent;
varying vec2 st;
uniform sampler2D steel,stone,basalt;
uniform float time;
${ht}
vec3 triPlanar(sampler2D map,vec3 p,vec3 n){
  vec3 w=n*n;w*=w;w=w/max(.00001,w.x+w.y+w.z);
  return texture2D(map,p.yz).rgb*w.x+texture2D(map,p.zx).rgb*w.y+texture2D(map,p.xy).rgb*w.z;
}
vec3 emboss(vec3 p,vec3 n,float h,float strength){
  vec3 s=dFdx(p), t=dFdy(p);
  vec3 r1=cross(t,n),r2=cross(n,s);
  float d=dot(s,r1);
  vec3 u=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);
  return normalize(n*max(.000000001,abs(d))-strength*u);
}
float luma(vec3 c){return dot(c,vec3(.27,.6,.13));}
`;function At(n,t,e,s,o={},a={}){return n.own(new F({vertexShader:ut,fragmentShader:dt+s,uniforms:{steel:{value:t.steel},stone:{value:t.bluestone},basalt:{value:t.basalt},time:e,...pt(n),...o},...a}))}class kt{constructor(t,e=!1){l(this,"curve");l(this,"length");this.curve=new et(t.map(s=>p(...s)),e),this.curve.arcLengthDivisions=900,this.length=this.curve.getLength()}sample(t){const e=R(t/this.length),s=this.curve.getPointAt(e),o=this.curve.getTangentAt(e),a=o.clone().cross(g).normalize(),r=a.clone().cross(o).normalize();return{p:s,a:o,x:a,y:r,xyz:(c=0,h=0,m=0)=>s.clone().addScaledVector(a,c).addScaledVector(r,h).addScaledVector(o,m)}}run(t,e,s,o,a,r,i=0,c=0){const h=[],m=[],v=[],w=[];for(let f=0;f<=a;f++){const b=this.length*f/a,{x:B,y:I,xyz:G}=this.sample(b),L=G(i,c);for(let d=0;d<=r;d++){const M=d/r*Math.PI*2,z=B.clone().multiplyScalar(Math.cos(M)).addScaledVector(I,Math.sin(M)),u=h.length/3;h.push(...L.clone().addScaledVector(z,o).toArray()),w.push(...z.toArray()),m.push(b,d/r),d*f&&v.push(u-r-2,u-1,u,u,u-r-1,u-r-2)}}const y=new st(t.own(ct(h,m,v,w)),s);return e.add(y),y}}class Pt{constructor(){l(this,"p",[]);l(this,"rgba",[])}add(t,e,s=16756313,o=1){this.p.push(...t.toArray()),this.rgba.push(...T(s).multiplyScalar(o).toArray(),e)}bake(t,e){const s=t.own(new at);s.setAttribute("position",new C(this.p,3)),s.setAttribute("lamp",new C(this.rgba,4));const o=t.own(new F({transparent:!0,depthWrite:!1,blending:ot,vertexShader:`attribute vec4 lamp; varying vec3 tint;
      uniform float size;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float rad=lamp.w*projectionMatrix[1][1]*size/max(.001,-p.z);
        gl_PointSize=clamp(rad,2.5,225.);
        tint=lamp.xyz*min(1.,rad*.4)*smoothstep(.0,lamp.w*.21,-p.z);
      }`,fragmentShader:`varying vec3 tint;
      void main(){
        vec2 q=gl_PointCoord-.5; float r=dot(q,q);
        float a=exp(-r*29.)*.15+exp(-r*179.)*.45+exp(-r*1100.)*1.35;
        gl_FragColor=vec4(tint*a,1.);
      }`,uniforms:{size:{value:480}}})),a=new rt(s,o),r=new it;a.onBeforeRender=i=>{o.uniforms.size.value=i.getCurrentViewport(r).w*.5},a.renderOrder=2,e.add(a)}}export{Pt as B,bt as R,Ct as S,zt as a,kt as b,St as f,Mt as i,At as s,ut as v};
