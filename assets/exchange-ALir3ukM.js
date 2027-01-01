var ce=Object.defineProperty;var fe=(m,p,e)=>p in m?ce(m,p,{enumerable:!0,configurable:!0,writable:!0,value:e}):m[p]=e;var z=(m,p,e)=>fe(m,typeof p!="symbol"?p+"":p,e);import{t as Y,p as T,v as a,g as O,m as E,d as Q,r as J,a as $,c as W,M as de,K as pe}from"./architecture-C-3ZMDeC.js";import{v as me,a3 as he,Q as ve,b as _,c as xe,d as ge,w as ue,z as ee,P as te,u as G,q as R,C as we,A as oe,a4 as ye,o as L,j as ae,F as be,D as se,a5 as ze,G as ke,a6 as Me,a7 as H,a8 as Se,a9 as Ce,aa as qe}from"./three-B-WG38o_.js";import{s as U,S as je,a as D}from"./construction-Be2WZ9O_.js";import{s as Pe,e as K}from"./street-BKkz4a_t.js";const u=7236198,k=7831173,q=10524289,C=3683638,Te=16757584,B=14848808,V=-6.43,re=[{x:-2.256,y:1.611,r:3.15,s:-1,signY:3.79},{x:4.684,y:1.241,r:2.477,s:1,signY:3.169}];function N(m,p,e,i=""){const n=J(10149);return m.own(Q(1024,316,(t,o,c)=>{const l=t.createLinearGradient(0,0,o,c);l.addColorStop(0,"#225156"),l.addColorStop(.4,"#143e41"),l.addColorStop(.81,"#123337"),l.addColorStop(1,"#215051"),t.fillStyle=l,t.fillRect(0,0,o,c),t.lineWidth=5,t.strokeStyle="#c6be9d",t.strokeRect(14,14,o-28,c-28);for(let r=0;r<6314;r++){const d=n()*o,h=n()*c,x=Math.min(d,h,o-d,c-h)<29;t.fillStyle=n()<.6?"#150d0744":"#e4be8e23",t.fillRect(d,h,n()*(x?14:4),n()*(x?13:4))}t.fillStyle="#fff3d4",t.font='800 194px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',t.textAlign="center",t.textBaseline="middle";const v=[...p].length===2?[...p].join(" "):p,s=e?392:632;i&&(t.fillStyle="#ffd28b",t.font='600 64px "PingFang SC","Microsoft YaHei",sans-serif',t.fillText(i,s,67,602),t.fillStyle="#fff3d4",t.font='800 144px "PingFang SC","Microsoft YaHei",sans-serif'),t.fillText(v,s,i?201:163,626),t.save(),t.translate(e?859:165,164),t.scale(e?1:-1,1),t.beginPath(),t.moveTo(-61,-87),t.lineTo(83,-87),t.lineTo(83,56),t.lineTo(42,56),t.lineTo(42,-16),t.lineTo(-56,81),t.lineTo(-86,49),t.lineTo(12,-45),t.lineTo(-61,-45),t.fill(),t.restore();for(let r=0;r<75;r++){t.strokeStyle=r%3?"#ffecce17":"#0b0b0b36",t.lineWidth=n()*2;const d=n()*o,h=n()*c;t.beginPath(),t.moveTo(d,h),t.lineTo(d+n()*23,h+n()*15),t.stroke()}}))}function Fe(m,p,e,i){return re.map(({x:n,s:f,signY:t},o)=>{const c=f<0?2.36:2.13,l=c*.314,v=N(m,i[o].name,f>0),s=m.own(new _({map:v,color:16774632})),r=O(p,n,t,V+.694),d=m.plane(r,s,c,l);e.box(10061683,c+.091,l+.084,.073,a(n,t,r.position.z-.05));for(const h of[-1,1]){const x=n+h*c*.391;e.bar(u,.027,a(x,t+l*.4,r.position.z),a(x,6.43,r.position.z)),e.bar(q,.046,a(x,t+l*.46,r.position.z),a(x,t+l*.63,r.position.z),10);for(const g of[-1,1]){const w=a(n+h*(c*.5-.07),t+g*(l*.5-.063),r.position.z);e.bar(q,.026,w,w.clone().add(a(0,0,.028)),7)}}return{board:d,city:i[o],width:c,height:l,set(h){h!==this.city&&(this.city=h,s.map?.dispose(),s.map=N(m,h.name,f>0),s.needsUpdate=!0)},highlight(h){s.color.setScalar(h?1.52:.982)}}})}function F(m,p,e,i,n=!1,f=u){const t=l=>p.clone().addScaledVector(e,l*i);if(!n){m.bar(f,i*1.14,t(-.145),t(.145),20),m.bar(q,i*1.193,t(-.081),t(.081),20),m.bar(C,i*1.201,t(-.024),t(.024),20);return}m.bar(C,1.191*i,t(-.034),t(.034),24);for(const l of[-1,1])m.collar(f,p,e.clone().multiplyScalar(l),i,[[.974,.024],[1.166,.024],[1.231,.041],[1.231,.116],[1.206,.144],[1.06,.144],[1.017,.191],[.978,.201],[.974,.024]],24),m.bar(q,i*1.235,t(l*.091),t(l*.113),24);const o=a(0,0,1).cross(e).normalize(),c=o.clone().cross(e);o.lengthSq()||(o.set(1,0,0),c.set(0,1,0));for(let l=0;l<12;l++){const v=Y*(l+.5)/12,s=a().addScaledVector(o,1.132*i*Math.sin(v)).addScaledVector(c,1.132*i*Math.cos(v));m.bar(5985618,.084*i,t(-.162).add(s),t(.162).add(s),8),m.bar(11968641,.064*i,t(-.221).add(s),t(.221).add(s),6)}}function Z(m,p,e=1,i=!1){const n=(t,o,c=0)=>p.clone().add(a(t*e,o*e,c*e)),f=i?11457791:Te;m.bar(f,.074*e,n(0,-.144),n(0,.144),12);for(const t of[-1,1])m.bar(u,.131*e,n(0,.148*t),n(0,.199*t),12),m.bar(u,.091*e,n(0,.058*t),n(0,.067*t),12),m.bar(u,.067*e,n(0,.199*t),n(0,.227*t),12);for(let t=0;t<6;t++){const o=Y*t/6;m.bar(5850679,.008*e,n(.094*Math.sin(o),-.16,.094*Math.cos(o)),n(.094*Math.sin(o),.16,.094*Math.cos(o)),5)}}function Ae(m,p,e,i,n=V){const f=m.own(new ue(p,{depth:.45,bevelEnabled:!1,curveSegments:38}));return E(e,f,i,0,0,n-.384)}function De(m,p,e,i,n){const{x:f,y:t,r:o,s:c}=n,l=(x,g=0,w=0)=>{const j=V-x,b=Math.max(0,-j-10),y=c*(c<0?.017:.018)*b*b;return a(f+y+g,t+w,j)},v=Array.from({length:22},(x,g)=>l(g*1.63)),s=new xe(v);E(p,m.own(new ge(s,68,o,48,!1)),e);const r=a(0,0,1),d=[[1,0],[1,.067],[.982,.085],[.941,.082],[.928,.063],[.928,-.025],[.947,-.039],[.993,-.033],[1,0]],h=[[1,0],[1,.015],[.988,.022],[.977,.013],[.977,0],[1,0]];i.collar(u,l(0),r,o*1.092,d,76),i.collar(q,l(-o*.103),r,o*1.078,h,76),i.collar(6509380,l(-o*.086),r,o*1.028,h,76);for(let x=0;x<46;x++){const g=Y*x/46,w=l(-o*.093,o*1.047*Math.cos(g),o*1.047*Math.sin(g));i.bar(11707533,.057,w,w.clone().add(a(0,0,.063)),6)}for(let x=0;x<9;x++){const g=x*3.26+1;i.collar(x%2?u:C,l(g),r,o*1.018,d,42);for(const w of[-1,1]){const j=w*(o-.64),b=l(g,j,.79-t),y=l(g+3.26,j,.79-t);i.bar(B,.033,b,y),i.bar(B,.023,b.clone().setY(.43),y.clone().setY(.43)),i.bar(k,.056,b,b.clone().setY(.08),6),i.beam(u,.26,.3,b.clone().setY(.133),y.clone().setY(.133))}if(x%2===0){const w=l(g+1.63,c*(o-.591),o*.516);Z(i,w,.977);const j=l(g+.64,-c*(o-.593),o*.224);Z(i,j,.889),i.bar(C,.053,j,l(g+.64,-c*o,o*.224));for(const b of[-1,1]){const y=l(g+.216,b*(o-.756),.167-t);i.box(q,.089,.193,.481,y),i.box(16762226,.092,.103,.311,y.clone().add(a(-b*.039,0,0)))}i.bar(C,.059,w,l(g+1.63,c*o,o*.516)),i.box(9555967,.926,.076,.195,l(g+2.86,0,o-.287))}}for(const x of[-1,1]){const g=x*(o-.495),w=.19,j=y=>l(-.61*Math.sin(y),g,w-.61*(1-Math.cos(y)));for(let y=0;y<9;y++){const A=y*T/18;i.bar(k,.399,j(A-.042),j(A+T/18+.042),20)}const b=j(T/2);i.bar(u,.403,b.clone().setY(0),b,24),F(i,b.clone().setY(.24),a(0,1,0),.403,!0),i.bar(7892324,.124,l(.12,g-.131*x,w+.531),l(-.19,g-.131*x,w+.531),12);for(let y=0;y<14;y++){const A=y*1.696,X=l(A,g,w);i.bar(y%5===1?7557190:k,.403,X,l(A+1.708,g,w),16),i.bar(8081976,.09,l(A,g-.131*x,w+.531),l(A+1.707,g-.131*x,w+.531)),y%2===0&&F(i,X,r,.403,y===0)}}i.bar(3754075,o*1.56,l(30),l(31),28)}function Ye(m,p,e,i){const n=new me;n.moveTo(-12,-4),n.lineTo(12,-4),n.lineTo(12,10),n.lineTo(-12,10),n.closePath();for(const s of re){const r=new he;r.absarc(s.x,s.y,s.r,0,Y,!0),n.holes.push(r),De(m,p,i,e,s)}Ae(m,n,p,i);for(const s of[-1,1])if(m.plane(p,i,19,12,s*8.5,3,-1).rotation.y=T*.5,s===1)for(const r of[4.93,6.42])e.box(u,20,.115,.218,a(0,r>1?r+.87:r,V-.16));m.plane(p,i,20,18,0,7.84,0).rotation.x=T*.5;const f=1.394,t=a(0,1,0);for(const[s,r,d]of[[f,.425,-5.85],[1.974,.122,-5.91],[-6.05,.381,-6.05],[.79,.11,-5.943],[7.981,.317,-5.964],[-5.874,.139,-5.567]]){e.bar(k,r,a(s,-.03,d),a(s,8.6,d),32);for(const h of[.153,.876,3.571,5.322,6.72])F(e,a(s,h,d),t,r,r>.3&&h<4)}const o=a(f,1.986,-5.123);e.bar(u,.099,o.clone().setZ(-5.75),o.clone().setZ(-5.016),12);const c=[[1,.03],[.986,.071],[.926,.088],[.856,.05],[.84,-.039],[.906,-.082],[.976,-.071],[1,.03]];e.collar(12402973,o,a(0,0,1),.413,c,40);for(let s=0;s<6;s++)e.bar(12077857,.025,o,o.clone().add(a(Math.sin(s*T/3)*.376,Math.cos(s*T/3)*.376,0)));e.bar(q,.066,o.clone().setZ(-5.027),o.clone().setZ(-4.983),6);for(let s=0;s<4;s++){const r=[.423,.211,.166,.091][s],d=a(-6,4.644+s*.57,-4.509+.305*s);e.bar(s===2?8737081:k,r,d,d.clone().setX(8.52),24);for(let h=-4;h<=5;h+=2)F(e,d.clone().setX(h-.212),a(1,0,0),r,s===0)}for(let s=0;s<7;s++){const r=1-s*1.12;for(const[d,h,x]of[[4.49,.18,.4],[4.63,2.15,.29],[4.984,2.55,.117]]){const g=a(d,h,r);e.bar(s%2?u:k,x,g,g.clone().setZ(r-1.13),16),s%2===0&&F(e,g,a(0,0,1),x,x>.18)}for(const d of[0,3.934]){e.box(C,2.81,.153,1.146,a(5.677,d+.01,r-.56)),e.box(k,.089,.163,1.138,a(4.271,d-.009,r-.56)),d>0&&(e.box(u,2.8,.139,.082,a(5.677,d-.118,r)),e.box(k,.157,.172,1.12,a(4.717,d-.126,r-.56)),e.box(u,.106,.161,1.12,a(5.469,d-.125,r-.56)),s%2===1&&(e.beam(k,.113,.119,a(4.478,d-.109,r),a(5.841,d-1.093,r)),e.bar(q,.097,a(5.841,-.06,r),a(5.841,d,r)))),e.bar(B,.034,a(4.341,d,r),a(4.341,d+1,r));for(const h of[.57,1])e.bar(B,.029,a(4.341,d+h,r),a(4.341,d+h,r-1.12))}e.bar(k,.043,a(4.485,.914,r),a(4.485,2.01,r))}for(const s of[[.49,2.893,-5.72],[-4.783,2.11,-5.445],[4.23,2.01,-2.176],[-3.11,1.81,-.66],[-2.432,2.63,-.672],[5.5,4.4,-4.52]])Z(e,a(...s),s[0]<-3&&s[1]<2?.824:1);e.bar(C,.022,a(.49,2.893,-5.72),a(.49,2.893,-6.44)),e.bar(C,.042,a(4.23,2.01,-2.176),a(4.63,2.15,-2.176)),e.bar(u,.041,a(-4.783,2.11,-5.445),a(-4.783,2.11,-6.42)),e.bar(u,.044,a(-3.11,1.981,-.66),a(-3.11,3.357,-.66)),e.bar(u,.037,a(-3.11,3.274,-.66),a(-2.69,3.274,-.66)),e.bar(u,.033,a(-2.432,2.833,-.672),a(-2.432,3.347,-.672));for(const s of[-.413,-.207,0,.207,.413]){const r=a(f+s,.274,-5.406+.057*Math.cos(s*4.318));e.box(12943649,.12,.416,.032,r,new ve().setFromAxisAngle(a(0,0,1),-.418))}const l=a(-2.26,3.232,-.43),v=l.clone().setY(0);for(let s=0;s<4;s++)e.collar(s%2?q:u,l.clone().add(a(0,.073*s,0)),t,.844-.049*s,[[1,0],[1,.065],[.899,.071],[.876,.043],[.88,-.021],[.975,-.036],[1,0]],54);e.bar(11263743,.651,l.clone().setY(3.561),l.clone().setY(3.631),52),e.bar(k,.737,l.clone().setY(3.578),l.clone().setY(8.1),36);for(const s of[3.69,4.66,6.94])F(e,l.clone().setY(s),t,.744,s<4);for(let s=0;s<4;s++){const r=[-.73,.484,1.187,1.581][s],d=[.602,.361,.176,.113][s],h=6.34+.492*s;for(let x=0;x<4;x++){const g=a(r,h,-6.52+x*3.143);e.bar(s<2?k:9658950,d,g,g.clone().add(a(0,0,3.15)),20),F(e,g,a(0,0,1),d,x===1)}}for(const s of[-3.87,.29,3.891]){e.box(u,5.618,.116,.166,a(.26,5.594,s));for(const r of[-1.501,2.38])e.bar(k,.035,a(r,5.54,s),a(r,7.871,s)),e.bar(9924937,.086,a(r,5.485,s),a(r,5.58,s),6);e.box(C,1.52,.13,.318,a(.344,5.472,s)),e.box(16767387,1.28,.05,.286,a(.344,5.398,s))}for(let s=0;s<14;s++){const r=Y*s/14,d=l.clone().add(a(.774*Math.sin(r),-.063,.774*Math.cos(r)));e.bar(q,.035,d,d.clone().setY(d.y+.113),7)}for(let s=0;s<2;s++){const r=-2.73+.447*s,d=a(r,3.56,-.247);e.bar(k,.047,d,d.clone().setY(0),12);for(const h of[.113,1.21,2.64])F(e,d.clone().setY(h),t,.051)}for(let s=0;s<12;s++)e.bar(u,.022,a(-2.73,.176+s*.281,-.247),a(-2.282,.176+s*.281,-.247),10);for(let s=-1;s<=1;s+=2){const r=v.clone().add(a(.051*s,.042,0));e.box(C,.109,.063,2.23,r)}for(let s=0;s<28;s++)e.box(q,.24,.056,.027,v.clone().add(a(0,.039,s*.08-1.08)));for(const s of[-2.437,2.474]){e.beam(C,.218,.059,a(s,.006,6.64),a(s,-.011,-4.82));for(let d=0;d<102;d++)e.box(u,.177,.046,.045,a(s,.019,6.582-d*.112));for(const d of[-1,1])e.box(q,.019,.044,11.46,a(s+d*.103,.024,.91));for(let d=0;d<10;d++)e.box(C,.227,.066,.074,a(s,.021,6.62-d*1.268));const r=s<0?-1:1;for(let d=-6;d<4;d++){const h=a(s+r*.74,.088,-.896-d*1.268);e.box(C,.396,.216,1.27,h),e.box(q,.414,.039,1.269,h.clone().setY(.199)),d%2===0&&d>=0&&(e.box(16760169,.019,.108,.334,h.clone().add(a(-r*.201,.021,0))),e.box(u,.411,.034,.482,h.clone().setY(.177)))}}}function Ee(m,p,e,i,n){const f=m.own(new ee),t=new te(1,1);f.index=t.index,f.setAttribute("position",t.getAttribute("position")),f.setAttribute("uv",t.getAttribute("uv"));const o=[],c=[];e.forEach(({origin:s,direction:r,size:d},h)=>{for(let x=0;x<12;x++)o.push(...s.toArray(),d),c.push(...r.toArray(),(x+.31*h)/12)}),f.instanceCount=o.length/4,f.setAttribute("vent",new G(new Float32Array(o),4)),f.setAttribute("flow",new G(new Float32Array(c),4));const l=m.own(new R({uniforms:{clock:i,puffs:{value:n}},transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec4 vent,flow;
      uniform float clock;
      varying vec2 st;
      varying float alpha,seed,age;
      void main(){
        float phase=flow.w+clock*.59;
        float q=fract(phase);
        vec3 axis=flow.xyz;
        vec3 air=vec3(-axis.z,0.,axis.x);
        float phi=flow.w*115.3+clock*.61;
        vec3 loc=vent.xyz+vent.w*(
          axis*(.076+sqrt(q)*.709)+
          air*(q*(.28*sin(phi)+.32*q+.17*cos(clock*2.36+flow.w*67.3)))+
          vec3(0.,q*(.116+.917*q+.137*cos(phi)),0.));
        vec4 view=modelViewMatrix*vec4(loc,1.);
        float rot=1.43*q+.503*cos(phi)+flow.w*7.31;
        float radius=vent.w*(.16+1.44*pow(q,1.27));
        view.xy+=position.xy*radius;
        gl_Position=projectionMatrix*view;
        st=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*(uv-.5);
        alpha=.167*(.43+.57*smoothstep(-.83,.64,cos(clock*1.06+vent.z*.76)));
        alpha*=smoothstep(0.,.109,q)*(1.-smoothstep(.11,.979,q));
        alpha*=smoothstep(1.319,3.52,-view.z)*(1.-smoothstep(16.,35.,-view.z));
        seed=flow.w;
        age=q;
      }`,fragmentShader:`
      uniform sampler2D puffs;
      uniform float clock;
      varying vec2 st;
      varying float alpha,seed,age;
      ${$}
      void main(){
        float edge=1.-smoothstep(.08,.482,length(st));
        vec2 p=st*.663+vec2(seed*.541,seed*1.462-age*.126);
        float whorl=noise(p*9.+age*.643);
        float n=noise(p*16.3+whorl*1.94+vec2(age*.31,0.));
        vec3 mist=texture2D(puffs,p*.54+vec2(-n,whorl)*.108).rgb;
        float density=smoothstep(.167,.817,.32*mist.g+.28*n+.29*whorl+.13*mist.r);
        vec3 color=mix(vec3(.43,.414,.381),vec3(.478,.663,.829),age);
        gl_FragColor=vec4(color,edge*density*alpha);
        ${W}
      }`})),v=E(p,f,l);return v.frustumCulled=!1,v}const We=`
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
}`,Je=`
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
`;function Be(m,p,e,i,n,f,t,o,c=1){const l=m.own(new we(n*1.14,f*1.14,i,32,1,!1));l.translate(0,-i*.5,0);const v=l.getAttribute("position");for(let d=0;d<v.count;d++){const h=-v.getY(d)/i;v.setX(d,v.getX(d)+t.x*h),v.setZ(d,v.getZ(d)+t.y*h)}const s=m.own(new R({uniforms:{clock:e,height:{value:i},radii:{value:new L(n,f)},shift:{value:t},hue:{value:new ae(o?16759399:11065343).multiplyScalar(c)}},transparent:!0,depthWrite:!1,side:ye,blending:oe,vertexShader:`
      varying vec3 eye,exitPoint;
      void main(){
        eye=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz);
        exitPoint=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec3 eye,exitPoint;
      uniform float clock,height;
      uniform vec3 hue;
      uniform vec2 shift,radii;
      ${$}
      void main(){
        vec3 ray=exitPoint-eye;
        float toExit=length(ray);
        ray/=max(.0001,toExit);
        vec2 origin=eye.xz+eye.y/height*shift;
        vec2 across=ray.xz+ray.y/height*shift;
        float velocity=dot(across,across)+.00001;
        float middle=clamp(-dot(origin,across)/velocity,.0,toExit);
        float h=clamp(-(eye.y+middle*ray.y)/height,.0,1.);
        float span=mix(radii.x,radii.y,h);
        vec2 ij=origin+middle*across;
        float chord=sqrt(max(0.,span*span-dot(ij,ij))/velocity);
        float start=max(0.,middle-chord);
        float stop=min(toExit,middle+chord);
        float vapour=noise(vec2(ij.x*2.1+ij.y,h*5.31-clock*.36));
        float sum=0.;
        for(int i=0;i<7;i++){
          float t=mix(start,stop,(float(i)+.5)/7.);
          float q=-(eye.y+ray.y*t)/height;
          vec2 uv=(origin+across*t)/mix(radii.x,radii.y,clamp(q,0.,1.));
          float r=dot(uv,uv);
          vec2 bars=abs(fract(uv*5.+.5)-.5);
          float open=smoothstep(.045,.235+q*.18,bars.x)*smoothstep(.0,.26,bars.y);
          float air=max(0.,1.-q);
          sum+=(.29+.96*open)*(1.-smoothstep(.21,.988,r))*air*air*air*smoothstep(-.05,.061,q)*smoothstep(.065,.93,t);
        }
        float l=sum/7.*min(1.42,(stop-start)/(radii.x*1.36))*(.54+.28*vapour);
        gl_FragColor=vec4(hue,l);
        ${W}
      }`})),r=E(p,l,s);return r.renderOrder=2,r}function Ie(m,p,e,i,n,f,t){const o=J(t),c=[];for(let r=0;r<f;r++){const d=r%11*Y/11+.082*o(),h=n*(.875+.107*o());c.push(Math.cos(d)*h,Math.sin(d)*h,o(),o())}const l=m.own(new ee);l.setAttribute("position",new be([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),l.setIndex([0,1,2,0,2,3]),l.setAttribute("drip",new G(new Float32Array(c),4)),l.instanceCount=f;const v=m.own(new R({uniforms:{clock:e,height:{value:i}},transparent:!0,depthWrite:!1,side:se,forceSinglePass:!0,blending:oe,vertexShader:`
      uniform float clock,height;
      attribute vec4 drip;
      varying float impact,shine;
      varying vec2 q;
      void main(){
        float period=.49+sqrt(2.*height/9.81)+drip.w*.83;
        float life=mod(clock+period*drip.z,period);
        impact=life-sqrt(2.*height/9.81);
        q=position.xy;
        vec3 p=vec3(drip.x,max(.012,height-4.905*life*life)-height,drip.y);
        float size=.0031+.0046*drip.w;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        if(impact<0.){
          eye.xy+=q*vec2(size,size+.023*life);
        }else{
          p.xz+=q*(.041+.53*impact);
          eye=modelViewMatrix*vec4(p,1.);
        }
        shine=(.19+.64*drip.w)*smoothstep(.21,1.67,-eye.z)*(1.-smoothstep(11.,24.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,fragmentShader:`
      varying vec2 q;
      varying float impact,shine;
      void main(){
        float r=length(q);
        float v=exp(-dot(q,q)*3.6)*(.86+.67*q.y);
        if(impact>=0.){
          float u=r-.674;
          float ring=cos(u*36.)*exp(-u*u*19.);
          v=max(.0,.122+.158*ring)*(1.-smoothstep(.73,1.,r))*(1.-smoothstep(.01,.478,impact));
        }
        gl_FragColor=vec4(.58,.804,1.16,v*shine);
        ${W}
      }`})),s=E(p,l,v);return s.frustumCulled=!1,s}const M=8620166,P=11436368,S=3948866,I=2434342,Re=11221278,ie=a(0,0,1),le=[[.88,-.19],[1,-.136],[1,.018],[.974,.064],[.936,.083],[.885,.06],[.861,.037],[.861,-.11],[.88,-.19]];function Ve(m,p,e){const i=m.own(Q(384,384,(o,c,l)=>{o.translate(c/2,l/2);const v=o.createRadialGradient(0,-21,23,0,0,192);v.addColorStop(0,"#f8ead0"),v.addColorStop(.79,"#dac595"),v.addColorStop(.96,"#aa9067"),v.addColorStop(1,"#513922"),o.fillStyle=v,o.fillRect(-192,-192,384,384),o.lineWidth=13,o.strokeStyle="#b03715",o.beginPath(),o.arc(0,0,164,.045*T,.25*T),o.stroke();for(let r=0;r<=50;r++){o.save(),o.rotate((r/50-.5)*1.5*T);const d=r%5===0;o.fillStyle=r>42?"#962b20":"#262521",o.fillRect(d?-4:-2,-169,d?8:4,d?33:17),r%10===0&&(o.font="bold 32px sans-serif",o.textAlign="center",o.textBaseline="middle",o.translate(0,-105),o.rotate(-(r/50-.5)*1.5*T),o.fillText(String(r/5),0,0)),o.restore()}o.font="bold 29px monospace",o.textAlign="center",o.fillStyle="#393128",o.fillText("bar",0,91),o.lineWidth=2,o.strokeStyle="#56452d",o.strokeRect(-39,113,78,12);const s=o.createLinearGradient(-149,-88,90,158);s.addColorStop(0,"#cfefff0e"),s.addColorStop(.19,"#efffff63"),s.addColorStop(.23,"#efffff14"),s.addColorStop(.39,"#98cdff18"),s.addColorStop(.41,"#c6daff00"),o.fillStyle=s,o.fillRect(-192,-192,384,384)})),n=a(1.394,2.827,-5.153),f=o=>n.clone().setZ(n.z+o);e.bar(M,.082,f(-.49),f(-.108),12),e.bar(P,.14,f(-.32),f(-.236),6),e.bar(S,.315,f(-.193),f(-.012),32),e.collar(P,n,ie,.338,le,40),e.bar(I,.301,f(-.019),f(.006),32),E(p,m.own(new ze(.291,48)),m.own(new _({map:i,color:13548971})),n.x,n.y,n.z+.01);const t=new ke;p.add(t),t.position.copy(f(.016)),m.box(t,m.own(new _({color:8589336})),.022,.293,.006,0,.083,0),e.bar(S,.036,f(.015),f(.033),12),e.bar(P,.018,f(.032),f(.04),8);for(const o of[-1,1]){const c=n.clone().add(a(o*.166,-.18,.01));e.bar(S,.011,c,c.clone().add(a(0,0,.019)),6)}return t}function _e(m,p,e,i,n=.021){let f=p;for(let t=1;t<=13;t++){const o=t/13,c=p.clone().lerp(e,o);c.y-=i*4*o*(1-o),m.bar(I,n,f,c,6),f=c}}function Ge(m,p,e){const i=a(1.394,1.986,-5.289);e.bar(S,.226,i.clone().setZ(-5.631),i,24),e.collar(M,i,ie,.236,le,24),e.bar(P,.125,i,i.clone().setZ(-5.188),12);for(let t=0;t<8;t++){const o=Y*t/8,c=i.clone().add(a(.174*Math.cos(o),.174*Math.sin(o),0));e.bar(P,.024,c,c.clone().add(a(0,0,.044)),6)}const n=[1.62,2.968];for(const t of n)e.bar(P,.054,a(1.975,t,-5.94),a(1.975,t,-5.305),12),e.bar(M,.093,a(1.975,t-.131,-5.362),a(1.975,t+.123,-5.362),6),e.bar(Re,.136,a(1.975,t,-5.286),a(1.975,t,-5.221),12),e.bar(P,.047,a(1.975,t,-5.276),a(1.975,t,-5.196),6);e.bar(10534076,.045,a(1.975,n[0],-5.362),a(1.975,n[1],-5.362),12),e.box(11576966,.186,1.189,.033,a(1.978,2.288,-5.432));for(let t=0;t<14;t++)e.box(S,t%3?.028:.05,.016,.013,a(2.047,1.817+t*.074,-5.411));for(const t of[-2.73,-2.283]){e.box(S,.213,.084,.337,a(t,.047,-.247)),e.bar(M,.075,a(t,.056,-.247),a(t,.196,-.247),12);for(const o of[-1,1])e.bar(P,.029,a(t,.074,-.247+o*.118),a(t,.119,-.247+o*.118),6);for(const o of[1,5,9]){const c=a(t,.176+o*.281,-.247);e.bar(13405489,.033,c,c.clone().add(a(t<-2.5?.105:-.105,0,0)),10),e.bar(M,.023,c.clone().add(a(0,0,.038)),c.clone().add(a(0,0,.063)),6)}}for(let t=0;t<3;t++){const o=-.12-2.24*t;e.beam(M,.079,.063,a(4.994,1.912,o),a(4.994,3.826,o)),e.beam(S,.111,.064,a(4.279,1.818,o),a(5.027,1.818,o)),e.beam(M,.061,.066,a(4.523,1.818,o),a(4.992,1.29,o)),e.bar(S,.057,a(4.994,.059,o),a(4.994,1.963,o));for(const c of[.23,1.823,3.703])e.bar(P,.09,a(4.994,c,o),a(4.994,c+.091,o),6);e.box(9402201,.095,.146,.177,a(4.275,3.924,o));for(const c of[3.902,3.961])e.bar(M,.019,a(4.255,c,o),a(4.199,c,o),6);for(const c of[0,3.934])e.box(M,.093,.081,.178,a(4.345,c+.114,o)),e.bar(S,.054,a(4.341,c+.068,o),a(4.341,c+.233,o));for(const[c,l]of[.326,.207].entries())_e(e,a(4.348+.07*c,3.833,o),a(4.348+.07*c,3.833,o-2.24),l+.039*t)}for(const t of[-4.676,-.339,3.241,6.081]){e.box(S,.13,.114,1.324,a(t,4.172,-4.318));for(const o of[-4.949,-4.041])e.bar(M,.034,a(t,4.087,o),a(t,7.85,o)),e.bar(P,.073,a(t,4.052,o),a(t,4.146,o),6)}const f=-5.984;e.box(S,1.097,1.196,.32,a(f,1.679,-5.327)),e.box(5268325,.989,1.084,.059,a(f,1.679,-5.139));for(const t of[-.425,.425])for(const o of[-.457,.457])e.bar(M,.031,a(f+t,1.679+o,-5.152),a(f+t,1.679+o,-5.084),6);for(let t=0;t<6;t++)e.box(I,.654,.034,.036,a(f,1.338+.068*t,-5.089)),e.box(M,.667,.023,.046,a(f,1.363+.068*t,-5.085));for(let t=0;t<3;t++){const o=f-.227+t*.227;e.bar(S,.084,a(o,1.923,-5.171),a(o,1.923,-5.066),12),e.bar([16757856,6763555,4543065][t],.051,a(o,1.923,-5.067),a(o,1.923,-5.041),12),e.bar(I,.035,a(o,2.161,-5.271),a(o,4.216,-5.271)),e.bar(P,.071,a(o,2.251,-5.271),a(o,2.356,-5.271),6),e.bar(S,.042,a(o,4.206,-5.271),a(o,4.206,-6.48))}return e.bar(M,.073,a(f,1.536,-5.267),a(f,1.536,-5.903)),Ve(m,p,e)}const ne=`
uniform sampler2D weathering;
// Local attenuation on the tunnel lining and pipe runs. The repeating
// bracket lights are evaluated in the coordinates of each curved bore.
vec3 lamp(vec3 loc, vec3 n, vec3 eye, float power,vec3 rgb,float wet){
  vec3 to=loc-pos;
  float d2=dot(to,to);
  vec3 l=normalize(to);
  float facing=max(0.,dot(l,n));
  float glint=pow(max(.0,dot(reflect(-eye,n),l)),34.);
  return rgb*(.117+.883*facing+glint*(1.23+wet*3.4))*power/(.616+d2);
}
float axis(float z,float side){
  float a=max(.0,-z-10.);
  return side<0.?-2.256-.017*a*a:4.684+.018*a*a;
}
vec3 light(vec3 n,vec3 eye,float wet){
  const vec3 gold=vec3(1.,.397,.098);
  const vec3 blue=vec3(.394,.718,1.);
  vec3 l=lamp(vec3(-2.13,3.23,-.47),n,eye,5.34,blue,wet);
  l+=lamp(vec3(.49,2.893,-5.72),n,eye,2.97,gold,wet);
  l+=lamp(vec3(-3.11,1.81,-.66),n,eye,1.122,gold,wet);
  l+=lamp(vec3(4.23,2.01,-2.176),n,eye,2.675,gold,wet);
  l+=lamp(vec3(-4.783,2.11,-5.445),n,eye,2.764,gold,wet);
  l+=lamp(vec3(-3.031,.26,-1.23),n,eye,.73,gold,wet);
  l+=lamp(vec3(3.064,.26,-1.23),n,eye,.728,gold,wet);
  l+=lamp(vec3(.341,5.27,-3.553),n,eye,2.07,gold,wet);
  l+=lamp(vec3(.341,5.27,.233),n,eye,1.929,blue,wet);
  if(pos.z< -5.1){
    float s=pos.x<1.?-1.:1.;
    // Each second steel hoop carries a pair of amber cages and a strip.
    float j=max(0.,floor((-pos.z-5.86)/6.52));
    float z=-9.06-j*6.52;
    float r=(s<0.?3.15:2.477);
    float y=s<0.?1.611:1.241;
    l+=lamp(vec3(axis(z,s)+s*(r-.591),y+.516*r,z),n,eye,4.116,gold,wet);
    l+=lamp(vec3(axis(z+.99,s)-s*(r-.593),y+.224*r,z+.99),n,eye,3.591,gold,wet);
    l+=lamp(vec3(axis(z-1.23,s),y+r-.287,z-1.23),n,eye,4.2,blue,wet);
  }
  return l;
}
vec3 air(vec3 c){
  float d=distance(pos,cameraPosition);
  vec3 fog=mix(vec3(.009,.022,.036),vec3(.089,.174,.203),smoothstep(8.,34.,d));
  return mix(c,fog,1.-exp(-d*d*.000834));
}`,Ze=ne+`
void main(){
  vec3 n=normalize(N);
  vec3 eye=normalize(cameraPosition-pos);
  vec3 pits=triPlanar(weathering,pos*.441,n);
  vec3 oxide=triPlanar(weathering,pos*.139+.704,n);
  vec3 textureIron=triPlanar(steel,pos*.162,n);
  float stain=smoothstep(.475,.761,.61*pits.g+.39*oxide.g);
  float rust=smoothstep(.755,.875,.78*pits.g+.27*oxide.g);
  float grain=pits.r-.5;
  float wet=clamp(.31+.34*pits.b+.48*oxide.b-.62*stain,.09,1.);
  n=emboss(pos,n,grain+.083*pits.g+.078*pits.b+.47*textureIron.r,.0046);
  vec3 r=reflect(-eye,n);
  float edge=pow(1.-clamp(abs(dot(eye,n)),.0,1.),2.371);
  vec3 iron=C*C*(vec3(.47,.633,.69)+textureIron*1.04+grain*.62);
  float painted=smoothstep(.14,.28,C.r-C.b);
  iron=mix(iron,C*C*.77,painted);
  iron=mix(iron,vec3(.184,.054,.014),rust*.82);
  iron*=.917-.27*stain;
  vec3 l=light(n,eye,wet);
  vec3 rgb=iron*(vec3(.057,.112,.146)+l*.856+max(.0,n.y)*.109);
  float top=pow(max(.0,r.y),6.);
  float line=pow(max(.0,1.-abs(r.y+.043)),42.);
  float window=pow(max(.0,dot(r,normalize(vec3(-.53,.66,.45)))),12.);
  float under=pow(max(.0,dot(r,normalize(vec3(.65,-.476,.731)))),21.);
  float warm=pow(max(.0,1.-abs(r.y-.259)),19.);
  vec3 rim=vec3(.317,.55,.773)*(.59*top+line*.49+window*.68);
  rim+=vec3(1.,.474,.129)*(under*.37+warm*(.18+.119*cos(pos.x*1.75+pos.z*1.39)));
  rgb+=(rim*(.231+.619*edge)+l*.047)*wet*(.842+grain*.72);
  rgb*=mix(.462,1.,smoothstep(.0,.29,pos.y));
  rgb*=.75+.25*smoothstep(.0,.235,abs(pos.z+6.34));
  // Shadow below each collar of the distribution riser.
  float body=1.-smoothstep(.395,.628,length(pos.xz-vec2(1.394,-5.85)));
  float band=min(abs(pos.y-3.571),abs(pos.y-.876));
  rgb*=1.-.39*body*exp(-abs(band-.061)*19.);
  if(C.r>.978||C.b>.989)rgb=C*C*(C.b>.989?5.47:pos.y>5.?2.53:8.95);
  gl_FragColor=vec4(air(rgb),1.);
  ${W}
}`,$e=ne+`
void main(){
  vec3 n=normalize(N);
  if(!gl_FrontFacing)n=-n;
  vec3 eye=normalize(cameraPosition-pos);
  vec3 grit=triPlanar(stone,pos*.227,n);
  vec3 marks=triPlanar(weathering,pos*.27,n);
  float drip=smoothstep(.421,.766,.7*marks.b+.39*marks.g);
  float seam=smoothstep(.018,.118,grit.r);
  n=emboss(pos,n,grit.r+.136*marks.r+.11*seam,.036);
  vec3 r=reflect(-eye,n);
  vec3 l=light(n,eye,drip);
  vec3 soot=grit*vec3(.64,.729,.776)+vec3(.007,.012,.017);
  soot*=.714+.54*marks.r-.447*drip;
  float ao=.31+.69*smoothstep(.0,1.42,pos.y);
  float cut=abs(min(length(pos.xy-vec2(-2.256,1.611))-3.15,length(pos.xy-vec2(4.684,1.241))-2.477));
  ao*=1.-.58*exp(-cut*3.71);
  ao*=1.-.692*exp(-abs(pos.x-1.394)*2.62);
  ao*=1.-.619*exp(-abs(pos.y-4.644)*1.698);
  vec3 rgb=soot*(vec3(.072,.143,.196)+l*1.235)*ao;
  float shine=pow(max(.0,r.y),7.);
  rgb+=vec3(.203,.488,.698)*drip*shine*.32*seam;
  rgb+=l*drip*seam*.061;
  gl_FragColor=vec4(air(rgb),1.);
  ${W}
}`,Le=`
uniform sampler2D floorMap,cover,weathering;
uniform sampler2D reflectTex;
uniform float now;
uniform bool simple;
uniform vec2 left;
varying vec4 projected;
varying vec3 pos;
${$}
${We}
float stripe(float d,float width,float wear){
  float edge=max(.0011,.86*fwidth(d));
  return (1.-smoothstep(width-edge,width+edge,abs(d)))*smoothstep(.134,.449,wear);
}
void main(){
  vec2 xz=pos.xz;
  vec3 eye=normalize(cameraPosition-pos);
  vec3 steel=texture2D(cover,xz*.26).rgb;
  vec3 tile=texture2D(floorMap,xz*.168).rgb;
  float patchy=noise(xz*.893)*.781+noise(xz*5.91)*.246;
  vec3 pits=texture2D(weathering,xz*.451).rgb;
  float grainy=pits.r;
  float wet=smoothstep(.18,.71,patchy+.158*grainy);
  float d=distance(pos,cameraPosition);
  // Painted branch lines are fitted to the tunnel axes. Break up the edges
  // with the same height field that ripples the wet specular reflection.
  float z=-pos.z;
  float bend=max(0.,z-10.);
  float turn=smoothstep(.05,6.53,z);
  float toLeft=pos.x+mix(.88,2.256,turn)+.017*bend*bend;
  float toRight=pos.x-mix(.817,4.684,turn)-.018*bend*bend;
  float station=z-2.;
  float delta=pos.x-1.24-.128*station;
  float split=max(.0,station*.217);
  float cracked=.21*grainy+.34*pits.g+tile.g*1.04+.12*patchy;
  float yellow=max(stripe(toLeft,.041,cracked),stripe(toRight,.05,cracked));
  float worn=stripe(abs(delta)-split,.033,cracked);
  float hashmark=step(.49,fract(station*2.11-abs(delta)*1.473))*step(abs(delta),split);
  yellow=max(yellow,max(worn,hashmark*.691)*smoothstep(-.45,.15,station)*(1.-smoothstep(3.67,4.77,station)));
  float edgeMark=stripe(abs(pos.x)-2.19,.067,cracked)*step(.451,fract(z*1.79-.773*abs(pos.x)));
  yellow=max(yellow,edgeMark*(1.-smoothstep(1.43,2.672,z))*.884);
  float puddle=smoothstep(.14,.69,patchy);
  vec3 base=mix(tile,steel*.575+tile*.434,.631)*vec3(.284,.339,.394);
  float key=exp(-length(xz-left)*1.43);
  base*=.35+.973*grainy+.276*wet;
  vec2 q=projected.xy/projected.w*.5+.5;
  vec2 seam=vec2(steel.r-.06,tile.b-.145);
  vec2 duv=vec2(noise(xz*6.41)-.5,noise(xz*21.)-.5)*(.016-.012*wet)+seam*vec2(.013,.071);
  vec2 p=xz-left;
  float hit=fract(now*1.17+noise(floor(p*3.721)));
  float edge=length(fract(p*3.721)-.5)-hit*.461;
  duv+=cos(edge*55.)*.016*exp(-abs(edge)*12.)*key*(1.-hit);
  duv+=(pits.rb-.5)*vec2(.007,.017)*(.85-.43*wet);
  vec3 reflected;
  if(simple){
    vec2 ray=-eye.xz/max(.079,eye.y);
    vec2 ripple=duv*vec2(19.,23.);
    vec2 kerb=xz+ray*.214+ripple;
    float feet=filament(vec2(abs(kerb.x)-2.955,mod(kerb.y+2.164,2.536)-1.268),vec2(.115,.312));
    vec2 lamps=xz+ray*2.11+2.6*ripple;
    float hot=filament(lamps-vec2(4.23,-2.176),vec2(.37,.98));
    hot+=filament(lamps-vec2(-4.783,-5.445),vec2(.41,1.07));
    hot+=filament(xz+ray*1.81+2.61*ripple-vec2(-3.11,-.66),vec2(.39,.83));
    hot+=filament(xz+ray*2.89+3.34*ripple-vec2(.49,-5.72),vec2(.31,.89));
    vec2 main=xz+ray*3.45+ripple*2.751;
    float shaft=filament(main-left,vec2(.831,1.241));
    float ceiling=filament(xz+ray*5.399+4.09*ripple-vec2(.34,-3.87),vec2(.964,1.08));
    reflected=vec3(.014,.031,.051)+vec3(1.,.481,.119)*(hot*2.33+feet*2.57);
    reflected+=vec3(.317,.526,.747)*(shaft*1.631+ceiling*2.913);
  } else reflected=wetImage(q+duv,vec2(.81,1.19)/vec2(textureSize(reflectTex,0))*(1.77-wet));
  float warm=exp(-length(xz-vec2(.817,-5.99))*.78)+exp(-length(xz-vec2(4.18,-2.31))*.966);
  warm+=.473*exp(-abs(abs(pos.x)-2.927)*1.21)*(.51+.49*cos((pos.z+.896)*2.475));
  float beat=.5+.5*cos((z-3.)*1.095);
  float light=.36+warm+key*.88+.36*beat;
  base=mix(base*light,vec3(.734,.341,.025)*(.488+grainy*.44)*light,yellow);
  float fresnel=pow(max(0.,1.-eye.y),2.);
  float sheen=(.117+.37*puddle+.173*wet)*(.37+fresnel*.864);
  vec3 c=base*(1.-.533*sheen)+reflected*sheen*(1.-yellow*.517);
  c+=vec3(.153,.232,.371)*key*wet;
  float ring=cos(edge*71.)*exp(-abs(edge)*13.)*(1.-hit);
  c+=vec3(.09,.152,.213)*ring*wet*key;
  c*=1.-.526*exp(-abs(abs(pos.x)-2.457)*19.);
  c+=vec3(.163,.057,.007)*warm*wet;
  c*=1.-.77*exp(-length(xz*vec2(2.7,4.1))*1.29);
  float foot=min(length(xz-vec2(1.394,-5.85)),length(xz-vec2(2.701,-5.814)));
  float shade=min(abs(abs(xz.x)-3.067),abs(abs(xz.x)-2.459));
  c*=1.-.735*(1.-smoothstep(.341,.894,foot));
  c*=1.-.336*exp(-shade*4.4);
  c*=1.-.48*exp(-abs(steel.b)*19.);
  c+=vec3(.067,.187,.273)*key*(.71+pits.b);
  c=mix(c,vec3(.053,.147,.182),1.-exp(-d*d*.00079));
  gl_FragColor=vec4(c,1.);
  ${W}
}`;function Xe(m,p,e,i){const n=new de(m,p,e),f={value:p.weathering},t=U(m,p.sources,i,Ze,{weathering:f}),o=U(m,p.sources,i,$e,{weathering:f},{side:se}),c=m.own(new R({uniforms:{...n.params,weathering:f,now:i,reflectTex:{value:n.target.texture},floorMap:{value:p.sources.bluestone},cover:{value:p.sources.steel},left:{value:new L(-2.29,-.436)}},vertexShader:`
      varying vec3 pos;
      varying vec4 projected;
      uniform mat4 reflectionVP;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pos=p.xyz;projected=reflectionVP*p;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:Le})),l=E(e,m.own(new te(85,96)),c,0,0,-32);l.rotation.x=-Math.PI/2,n.special.push(l);const v=new Me(12379391,2.73);v.position.set(-2.37,4.65,-.771),v.target.position.copy(a(0,.47,0)),v.castShadow=!0,Object.assign(v.shadow.camera,{left:-2.13,right:2.13,top:2.48,bottom:-2.48,near:.18,far:8.5}),v.shadow.camera.updateProjectionMatrix(),v.shadow.normalBias=.0073,v.shadow.mapSize.set(1024,1024);const s=new H(16758361,6.773,6.15);s.position.set(1.8,2.03,-.774);const r=new H(9418726,2.289,5.1);return r.position.set(-1.33,1.616,1.61),e.add(v,v.target,s,r,new Se(10210791,16757848,.64)),e.background=new ae(4350073),e.environmentIntensity=.26,{metal:t,brick:o,mirror:n,key:v}}function He(m,p,e){const i=O(p,-2.26,3.45,-.43);return Be(m,i,e,3.437,.647,1.619,new L(.51,.12),!1,1.19),Ie(m,i,e,3.45,.627,117,710),i}class et{constructor(p,e,i=Pe){z(this,"stage");z(this,"city");z(this,"scene",new Ce);z(this,"k",new pe);z(this,"optics",{focus:4.44,blur:.91,exposure:1.029,shadows:!0,occlusion:1});z(this,"time",{value:0});z(this,"look");z(this,"needle");z(this,"signs");z(this,"age",2);z(this,"looking",.786);z(this,"target",0);z(this,"acknowledge",1);z(this,"motion",0);this.stage=p,this.city=i;const{scene:n,k:f}=this,t=this.look=Xe(f,p,n,this.time),o=new je(f,t.metal);if(Ye(f,n,o,t.brick),this.signs=Fe(f,n,o,K(this.city,e)),this.needle=Ge(f,n,o),o.bake(n),t.mirror.special.push(He(f,n,this.time)),!p.low&&!p.settings.gentle){const l=Ee(f,n,[{origin:a(4.387,2.313,-3.421),direction:a(-.942,0,.337),size:.95},{origin:a(-4.574,2.036,-6.402),direction:a(.737,0,.676),size:.819},{origin:a(1.817,.817,-5.767),direction:a(.864,0,.504),size:.724}],this.time,p.weathering);t.mirror.special.push(l)}const c=f.shadow(n,1.662,.924,.021,.012,.062,.932);t.mirror.special.push(c);for(const l of[-1,1]){const v=f.shadow(n,.357,.656,l*.152,.02,0,.871);t.mirror.special.push(v)}}begin(p,e){this.looking=p?.147:.786,this.target=0,this.age=p&&!this.stage.settings.gentle?0:3.96,this.acknowledge=1,this.destinations(e),this.update(0)}destinations(p){const e=K(this.city,p);this.signs.forEach((i,n)=>i.set(e[n]))}get entering(){return this.age<.73}skip(){this.age=3.96}update(p){const{camera:e,mole:i,settings:n}=this.stage,f=this.age+=Math.min(.083,p),t=this.time.value+=n.gentle?0:p;this.needle.rotation.z=-.42+.085*Math.sin(2.75*t)+.016*Math.sin(19*t);const o=1-D(f,0,.82),c=o*o;this.motion=.51*c;const l=D(1.42-e.aspect,0,.989),v=Math.max(0,.515-e.aspect),s=n.gentle?0:Math.sin(t*.487),r=4.521+l*1.832+v*17.9;e.position.set(-.034+.021*s+l*.161-1.629*c,1.229+.307*l+c*2.012,r+o*.374-c*1.379),e.fov=49.1+l*37.74+o*17,e.rotation.set(.064-.054*l-.603*c,-.004-.077*l-.23*c,.123*c,"YXZ"),this.optics.focus=r+.43+o*1.35,i.root.position.set(.449*l,.012,-.06+o*.218+l*1.26),i.root.scale.setScalar(.957+.427*l),i.root.rotation.y=.097;const d=this.target<0?.893:this.target>0?-.959:.749+.051*s;this.looking+=(d-this.looking)*(n.gentle?1:1-Math.exp(-p*6.24)),this.acknowledge=qe.clamp(this.acknowledge+(this.target?-2.04:1.31)*p,0,1);const h=f%13.6,x=D(h,.62,1.64)*(1-D(h,2.74,3.81)),g=n.gentle?0:x*D(this.acknowledge,0,1),w=f>4?0:g*D(f,1.19,1.73)*(1-D(f,2.39,2.89));i.skate(t,o*2.627,.016*s,!1,this.looking,g,w),g>0&&i.attend(e.position,g,.062*g),e.updateProjectionMatrix(),e.updateMatrixWorld()}align(p){const e=this.stage.camera;this.target=0,this.signs.forEach(({board:i,highlight:n},f)=>{const t=p[f];if(!t)return;i.updateWorldMatrix(!0,!1);const o=a(-.5,.5,0).applyMatrix4(i.matrixWorld).project(e),c=a(.5,-.5,0).applyMatrix4(i.matrixWorld).project(e),l=(2+o.x+c.x)*25,v=(2-o.y-c.y)*25;t.style.left=l.toFixed(3)+"%",t.style.top=v.toFixed(3)+"%",t.style.width=(Math.abs(c.x-o.x)*51.7).toFixed(3)+"%",t.style.height=(Math.abs(c.y-o.y)*52.9).toFixed(3)+"%";const s=t.matches(":hover,:focus-visible");s&&(this.target=f?1:-1),n(s)})}reflective(p,e){p.shadowMap.needsUpdate=!0,this.look.mirror.capture(p,e)}dispose(){this.look.key.shadow.dispose(),this.k.dispose(),this.scene.clear()}}export{et as E,Be as d,N as e,Je as f,Ie as s,We as t,Ee as v};
