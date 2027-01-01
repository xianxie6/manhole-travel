var $0=Object.defineProperty;var E0=(t,p,v)=>p in t?$0(t,p,{enumerable:!0,configurable:!0,writable:!0,value:v}):t[p]=v;var T=(t,p,v)=>E0(t,typeof p!="symbol"?p+"":p,v);import{q as l0,g as $,P as K,z as T0,u as f0,D as c0,a9 as m0,h as H,al as O0,o as x0,W as p0,am as H0,an as X0,a2 as K0,C as r0,Q as a0,E as Q0,F as M0,p as y0,t as J0,A as z0,N as t1,I as u0,ag as e1,V as o1,ad as w0,av as a1,L as s1,S as n1,j as C0,aw as j0,x as B0,a5 as c1,a4 as r1}from"./three-B-WG38o_.js";import{ap as Yt}from"./three-B-WG38o_.js";import{s as R,b as i0,S as U,B as o0,a as I,i as i1,v as l1,R as f1,f as P0}from"./construction-Be2WZ9O_.js";import{h as R0}from"./shell-CLkfuxO7.js";import{v as e,r as W,b as e0,g as O,t as q,d as p1,p as d1,B as v1,K as h1}from"./architecture-C-3ZMDeC.js";import{p as m1}from"./preheat-Ctz9NXtn.js";import{i as Y}from"./index-B_lKmQH2.js";import"./upload-eW-FCSiN.js";import"./geo-LOqsbWt0.js";import"./street-BKkz4a_t.js";function V0(t,p,v,c=!1){const s=t.own(new l0({depthTest:!1,depthWrite:!1,uniforms:{mapTex:{value:c?v["bund-air"]:v.estuaries}},vertexShader:`
      varying vec3 ray;
      void main(){
        vec2 p=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        ray=vec3(p,-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,fragmentShader:`
      varying vec3 ray;
      uniform sampler2D mapTex;
      void main(){
        vec3 r=normalize(ray);
        vec2 tc=${c?"vec2(.198+atan(r.x,-r.z)*.356,.118+asin(r.y)*.772)":"vec2(.5)+vec2(.477,.846)*r.xy/max(.1,-r.z)"};
        float s=2.*(max(tc.x-1.,0.)+min(tc.x,0.));
        float m=tc.x-s;
        vec3 sky=texture2D(mapTex,vec2(m,clamp(tc.y+s*(.08+.445*m),.001,.999))).rgb;
        float w=max(smoothstep(.54,.97,abs(tc.x-.5)),smoothstep(.49,.6,abs(tc.y-.5)));
        float a=smoothstep(-.02,.249,r.y);
        vec3 color=${c?"mix(vec3(.31,.375,.49),vec3(.31,.443,.61),a)":"mix(vec3(.217,.343,.488),vec3(.004,.015,.049),a)"};
        sky=mix(sky,color,w*.989);
        ${c?`
        // The camera rises above the horizon line in the sky photograph.
        // Replace its lower strip with the same scattering as the distant lots.
        vec3 vapour=mix(vec3(.361,.449,.586),vec3(.743,.579,.516),smoothstep(-.67,.537,-r.x+.49));
        float edge=1.-smoothstep(-.082,.071,r.y);
        sky=mix(sky,vapour,.94*edge);
        float light=max(.0,dot(r,normalize(vec3(.289,.173,-.943))));
        sky+=vec3(.21,.118,.053)*pow(light,12.)+vec3(.391,.224,.091)*pow(light,97.);
        sky+=vec3(.614,.539,.432)*pow(light,1399.);
        sky+=vec3(1.,.86,.61)*smoothstep(.999892,.999965,light);
        `:""}
        gl_FragColor=vec4(sky,1.);
      }`})),i=new $(t.own(new K(2,2)),s);i.frustumCulled=!1,i.renderOrder=-22,p.add(i)}function I0(t,p,v,c=!1){const s=W(45416),i=[];if(c)for(let r=0;r<17;r++){const h=r%2?1:-1;i.push([h*(333+s()*410),126+s()*272,298-s()*1642,229+413*s(),44+98*s(),.22+s()*.45])}else{for(let r=0;r<88;r++){const h=20+151*s();i.push([(s()-.34)*h*1.9,-h*(.206+s()*.5)-7.6,-h,8+h*.37,h*(.088+s()*.09),s()*.54+.34])}for(let r=0;r<26;r++)i.push([s()*355-112,-4-46*s(),-220-186*s(),47+117*s(),15+43*s(),.42+s()*.36])}const f=t.own(new T0),o=new K(1,1);f.setAttribute("position",o.getAttribute("position")),f.setIndex(o.getIndex()),f.setAttribute("bank",new f0(new Float32Array(i.flatMap(r=>r.slice(0,3))),3)),f.setAttribute("wh",new f0(new Float32Array(i.flatMap(r=>r.slice(3,6))),3)),f.instanceCount=i.length;const a=t.own(new l0({uniforms:{time:v},transparent:!0,depthWrite:!1,forceSinglePass:!0,vertexShader:`
    attribute vec3 bank,wh;
    uniform float time;
    varying vec2 uv2d;
    varying float strength,seed;
    void main(){
      vec3 w=bank;
      seed=fract(bank.x*.127);
      w.x+=sin(time*.066+seed*6.28)*wh.x*.059;
      vec4 p=modelViewMatrix*vec4(w,1.);
      p.xy+=position.xy*wh.xy;
      uv2d=position.xy;
      strength=wh.z*smoothstep(0.,wh.x*.48,-p.z);
      gl_Position=projectionMatrix*p;
    }`,fragmentShader:`
    varying vec2 uv2d;
    varying float strength,seed;
    uniform float time;
    ${R0}
    void main(){
      vec2 p=uv2d*vec2(5.73,2.21)+24.*seed;
      float h=fbm(p+vec2(.012*time,.018*time));
      float dd=length(uv2d+vec2(.114,.116)*(h-.5));
      float d=clamp(1.-dd*2.,0.,1.);
      float n=fbm(p*3.52+2.71*h);
      float a=smoothstep(.031,.61,d*(.36+.9*h+1.15*(n-.5)));
      vec3 c=mix(vec3(.292,.396,.529),vec3(.907,.91,.932),clamp(h*.46+n*.47+uv2d.y*.85,.0,1.));
      gl_FragColor=vec4(c,a*strength);
    }`})),l=new $(f,a);l.renderOrder=6,l.frustumCulled=!1,p.add(l)}const x1=e(545,151,-948);function Y0(t,p){const v=t.clone().project(p);return{x:(v.x+1)/2,y:(1-v.y)/2}}const u1=16769701,L0=9737364,D0=16759857,E=5530225,d0=3358288,g1=[[.985,-.07],[1.024,-.065],[1.028,-.042],[1.087,-.038],[1.106,-.028],[1.106,-.002],[1.08,0],[1.106,.003],[1.106,.027],[1.095,.038],[1.03,.042],[1.021,.073],[.987,.077]],b1=[[.992,-.021],[1.009,-.014],[1.01,.014],[.992,.021]],y1=[[-16,-5.91,5],[-8.45,-6.1,-5],[-4.08,-7.44,-14],[4.7,-10.8,-31],[13,-14,-52],[16,-16,-82],[22,-14,-113],[61,-13,-160],[114,-3,-204],[139,5,-244],[177,18,-322],[300,67,-551],[540,150,-940]],N0=`
uniform sampler2D matte;
vec3 haze(vec3 rgb){
 float d=distance(pos,cameraPosition);
 float cloud=(1.-smoothstep(-100.,-23.,pos.y));
 float s=(1.-exp(-d*(.00246+.008*cloud)));
 vec3 airColor=mix(vec3(.284,.375,.498),vec3(.759,.812,.87),cloud*.76);
 vec3 result=mix(rgb,airColor,min(.76,s));
 if(d>340.){
   vec3 ray=pos-cameraPosition;
   vec2 tc=vec2(.5)+vec2(.477,.846)*ray.xy/max(1.,-ray.z);
   result=mix(result,texture2D(matte,tc).rgb,smoothstep(340.,945.,d));
 }
 return result;
}
`,F0=`
uniform float hull;
${N0}
void main(){
 vec3 n=normalize(N);
 vec3 v=normalize(cameraPosition-pos);
 vec2 u=vec2(st.x*.076,st.y*2.0);
 vec3 sampleA=vec3(0.);float weld=1., drag=1.,aging=0.;
 if(hull>.5){
  sampleA=texture2D(steel,u).rgb;
  float plate=fract((st.x+.13)/5.);
  float line=min(plate,1.-plate)*5.;
  float seam=abs(fract(st.y*12.+.5)-.5);
  float d=min(line,seam*1.87);
  float a=clamp(fwidth(d),.001,.3);
  weld=.68+.32*smoothstep(.007,.025+a,d)+.14*exp(-abs(d-.03)/(.007+a));
  float bands=texture2D(steel,u*vec2(4.7,.34)+.4).r;
  drag=.83+bands*.65;
  aging=max(0.,.6-bands)*exp(-line*2.5)*.51;
  n=emboss(pos,n,luma(sampleA)+bands*.16+.19*weld,.009);
 }else{
  sampleA=texture2D(steel,(pos.xz+pos.y*vec2(.795,1.04))*.11).rgb;
  n=emboss(pos,n,luma(sampleA),.005);
 }
 vec3 l=normalize(vec3(-.43,.331,-1.));
 vec3 r=reflect(-v,n);
 float fr=pow(max(.0,1.-max(.0,dot(v,n))),3.);
 float day=clamp(.5+.5*r.y,.0,1.);
 float lit=max(.0,dot(n,l));
 float dent=clamp(sampleA.g*2.86,.0,1.);
 float hi=clamp(dot(r,l),0.,1.);
 float sheen=pow(hi,23.)*.33+pow(hi,116.)*.76+pow(hi,346.)*.64;
 vec3 c=hull>.5?vec3(.497,.521,.557):C;
 float ao=mix(1.,.53,smoothstep(5.,18.,pos.y))*(.56+.44*smoothstep(-44.,-5.,pos.y));
 vec3 e=vec3(.155,.182,.229)+(.11+.89*day)*vec3(.434,.51,.614);
 vec3 sky=(vec3(.09,.13,.21)+vec3(.14,.15,.185)*pow(1.-abs(r.y),4.))*smoothstep(-.15,.28,r.y);
 sky+=vec3(.16,.174,.174)*pow(max(0.,dot(r,normalize(vec3(.73,.54,.25)))),7.);
 vec3 spec=vec3(1.,.761,.5)*sheen*(.56+dent*.54);
 vec3 color=c*(e*.67+lit*.44*vec3(1.,.75,.51))*(.48+dent*.59)*ao;
 color+=sky*(.29+fr*.78)*(.4+dent*.59)*(.38+luma(c));
 color+=spec*(.3+luma(c))*.93+vec3(.212,.251,.294)*fr*.59;
 color=mix(color,color*vec3(.93,.476,.288),aging);
 float chroma=pow(max(0.,dot(n,normalize(vec3(.215,.947,.18)))),19.);
 color*=.82+.16*n.y;
 vec3 bronze=vec3(1.,.68,.371);
 float bright=exp(-abs(n.y-.946)*34.)+exp(-abs(n.y+.316)*22.)*.69;
 color+=bronze*(.39*bright+.15*chroma)*(.24+smoothstep(.16,.93,dent))*(.8-.44*smoothstep(24.,127.,length(pos)));
 float shine=pow(max(.0,dot(r,normalize(vec3(-.38,.58,-1.)))),38.)*.37;
 color+=bronze*shine*(.21+dent);
 color*=drag*weld;
 if(hull>.5){
   float d=abs(fract((st.x-6.)/11.+.5)-.5)*11.;
   float glint=exp(-d*d*.61)*pow(max(.0,dot(n,normalize(vec3(.9,.58,.2)))),7.);
   color+=vec3(.7,.376,.096)*glint*(.12+.34*dent);
 }
 gl_FragColor=vec4(haze(color),1.);
}`,w1=`
${N0}
void main(){
 vec3 n=normalize(N);
 vec3 p=pos*vec3(.019,.018,.019);
 vec3 a=triPlanar(basalt,p,n);
 vec3 b=triPlanar(basalt,p*4.+.368,n);
 float h=luma(a)*.77+luma(b)*.23;
 n=emboss(pos,n,h,.086);
 vec3 l=normalize(vec3(-.49,.27,-.91));
 float o=smoothstep(.56,.998,st.y);
 float ndl=max(0.,dot(n,l));
 vec3 c=vec3(.291,.342,.416)*(.081+1.73*h)*(.41+.63*max(0.,n.y)+.31*o);
 c+=vec3(1.,.806,.591)*pow(o,6.)*ndl*(.045+.86*h);
 c+=vec3(1.,.78,.57)*(.41+.51*h)*smoothstep(.886,1.,st.y);
 c*=mix(.61,1.38,smoothstep(.04,.44,h));
 gl_FragColor=vec4(haze(c),1.);
}`;function M1(t,p,v){const c=W(97531);[[[-39,-7,5],[-48,2,-25],[-42,8,-48],[-65,12,-75],[-46,-1,-117],[-19,-5,-167],[7,-8,-186],[26,-5,-235]],[[15,-23,0],[35,-33,-14],[41,-38,-51],[58,-30,-82],[78,-25,-106],[138,-20,-143],[152,-17,-180],[228,-1,-203]],[[-196,19,-135],[-131,8,-138],[-89,1,-163],[-24,3,-199],[44,-9,-212],[75,-22,-250],[126,-41,-270],[170,-28,-330]],[[26,-34,-23],[43,-44,-66],[45,-28,-94],[106,-37,-106],[175,-64,-140],[305,-87,-218]],[[-61,-57,-47],[-21,-46,-56],[1,-42,-92],[28,-52,-125],[54,-66,-136],[88,-90,-191]]].forEach((i,f)=>{const o=new i0(i),a=f<3?320:151,l=[],r=[],h=[];for(let x=0;x<=a;x++){const u=x/a,M=1.8*Math.sin(x*.137)+.84*Math.sin(x*.41)+.35*Math.sin(x*.98),{p:d,x:z}=o.sample(u*o.length);for(let n=-12;n<=12;n++){const m=Math.abs(n)/12,w=1-m,g=Math.sin(x*.182+n*.153)+Math.cos(x*.359-n*.48)*.59+Math.sin(x*1.7+n*.232)*.33,b=Math.sign(n)*(Math.sqrt(m)*5+m*11+2*g+2.1*c())+2.1*M,k=d.clone().addScaledVector(z,b);k.y+=M+g*1.79-.88*c()-m**1.87*(101+45*c());const j=l.length/3;l.push(...k.toArray()),r.push(u,w),x&&n>-12&&h.push(j-26,j-25,j,j,j-1,j-26)}}const C=t.own(e0(l,r,h)),y=new $(C,v);p.add(y)})}function v0(t,p,v,c){const{p:s,a:i,x:f,y:o}=p;if(t.collar(4673628,s,i,v,g1,c>0?64:24),c<=0)return;const a=c===2?32:18;for(let l=0;l<a;l++){const r=(l+.28)*q/a,h=s.clone().addScaledVector(f,Math.cos(r)*v*1.061).addScaledVector(o,Math.sin(r)*v*1.061),C=h.clone().addScaledVector(i,-.036*v),y=h.clone().addScaledVector(i,-.066*v);c===2&&t.bar(3356221,.031*v,C,C.clone().addScaledVector(i,-.012*v),14),t.bar(L0,.024*v,C,y,6),c===2&&t.bar(5396066,.014*v,y,y.clone().addScaledVector(i,-.004*v),10)}}function W0(t,p,v,c){const s=p.sample(v),i=s.xyz(c,-5.6),f=106;for(const o of[-2.8,2.8]){const a=i.clone().addScaledVector(s.x,o),l=a.clone().add(e(o*1.3,-f,0));t.beam(d0,.93,1.32,a,l),t.beam(E,.48,.48,a.clone().add(e(0,-14,0)),s.xyz(c,-5.9,o*2.53))}t.beam(E,2,1.21,s.xyz(c-4,-5.98),s.xyz(c+4,-5.98));for(const o of[-2.5,0,2.5])t.beam(d0,.79,1.32,s.xyz(c+o,-5.87),s.xyz(c+o,0));for(let o=10;o<f-10;o+=11){const a=3+o*.03,l=o%2?1:-1;t.beam(E,.45,.48,i.clone().addScaledVector(s.x,-a*l).add(e(0,-o,0)),i.clone().addScaledVector(s.x,a*l).add(e(0,-o+11,0))),t.beam(E,.63,.6,i.clone().addScaledVector(s.x,-a).add(e(0,-o,0)),i.clone().addScaledVector(s.x,a).add(e(0,-o,0)))}}function z1(t,p,v,c){const i=(f,o=0,a=0)=>v.sample(f).xyz(5.92+o,a-.03);for(let f=0;f<388;f+=2){t.beam(E,2.81,.52,i(f,0,-.316),i(f+2.03,0,-.316));for(let o of[-1,1])if(t.beam(2173241,.189,.71,i(f,o*1.286,-.37),i(f+2.07,o*1.286,-.37)),t.beam(L0,.093,.133,i(f,o*.659,.035),i(f+2.04,o*.659,.035)),f<184){t.bar(D0,.042,i(f,o*1.32),i(f,o*1.32,.94),6);for(const a of[.38,.92])t.bar(D0,.036,i(f,o*1.32,a),i(f+2.07,o*1.32,a),6)}if(f<72)for(let o=f;o<f+1.99;o+=.243)t.beam(1778738,.063,.051,i(o,-1.27,0),i(o,1.27,0));if((f+4)%12===0){const o=i(f,-1.334,2.04);t.bar(d0,.083,i(f,-1.334,-.5),o),t.box(3421755,.62,.32,.31,o),t.box(u1,.58,.158,.329,o.clone().add(e(0,-.04,.011)),0,c),p.add(o.clone().add(e(.1,0,.21)),5.41,16755548,.95),t.beam(E,1.08,.68,i(f,1.81,-.73),i(f,-10.1,-.73)),t.beam(E,.41,.51,i(f,1.52,-.67),i(f,-5.51,-6.12))}f%24===0&&W0(t,v,f,2.28)}}function k1(t,p,v,c,s){const i=O(p),f=new U(t,v),o=new o0;f.box(2369321,2,.47,4.69,e(0,.5,0)),f.box(14980905,1.95,1.76,4.37,e(0,1.461,0)),f.box(2305592,2,.69,4.42,e(0,1.88,0)),f.box(5593692,2.06,.17,4.56,e(0,2.32,0)),f.box(2569538,1.32,.206,1.64,e(0,2.49,-.331)),f.box(15248706,.104,.86,4.47,e(0,1.88,0)),f.box(1053464,2.13,.19,4.69,e(0,.646,0)),f.box(15768123,1.912,.176,4.51,e(0,1.381,0)),f.box(16437610,1.24,.176,.22,e(0,2.45,1.91),0,c),f.box(1382692,1.02,.326,.125,e(0,.99,2.175));for(let r=0;r<3;r++)f.box(10396585,.83,.041,.094,e(0,.88+.099*r,2.209));for(const r of[-1,1])f.bar(1644060,.05,e(r*.61,2.21,2.265),e(r*.39,1.55,2.265)),f.box(16764265,.1,.12,.125,e(r*.853,2.295,2.206),0,c),f.box(15175201,.12,.74,.13,e(r*.87,1.85,2.197));for(let r of[-1,1]){for(let h=-2;h<=2;h++)f.box(15182145,2.026,.746,.071,e(0,1.891,h*.949));for(let h of[-1.45,1.45])f.bar(1120548,.282,e(r*.52,.334,h),e(r*1.047,.334,h),12);f.box(16774363,.38,.203,.071,e(.61*r,1.06,2.193),0,c),o.add(e(.62*r,1.06,2.263),3.73,16757581,1.81),o.add(e(.79*r,2.32,1.72),2.4,16764808,.92),o.add(e(r*.65,1.06,-2.256),2.1,16733225,1)}f.bake(i),o.bake(t,i);let a=-1,l=-1;return r=>{(a<0||r-l>1||r<l)&&(a=r),l=r;const h=46.9-3.49*(r-a)+Math.floor((r-a+46.36)/59)*205.91;i.visible=h>3.4;const{a:C,xyz:y}=s.sample(h);i.position.copy(y(5.92,.03)),i.quaternion.setFromUnitVectors(e(0,0,1),C.negate())}}function C1(t,p,v,c){const s=new i0([[-511,326,776],[-254,261,411],[-192,248,268],[-141,268,193],[-70,314,81],[172,606,-251],[431,791,-551]]),i=R(t,v,c,`
    void main(){
      vec3 n=normalize(N);
      vec3 eye=normalize(cameraPosition-pos);
      vec2 tc=vec2(st.x*.015,st.y*2.);
      if(extent.y>1.)tc=(pos.xz+vec2(pos.y*.5))*.031;
      vec3 tex=texture2D(steel,tc).rgb;
      n=emboss(pos,n,tex.g,.14);
      vec3 r=reflect(-eye,n);
      float spec=pow(max(0.,dot(r,normalize(vec3(.21,.68,-.69)))),19.);
      float bounce=pow(max(0.,dot(r,normalize(vec3(-.47,-.73,-.62)))),21.);
      vec3 c=mix(vec3(.044,.052,.071),tex*.72,.59)*(.79+.37*n.y+.48*n.z);
      if(extent.y>1.) c*=.36+1.31*C;
      if(C.r>.92&&extent.y>1.) c=C*1.21;
      c+=vec3(.723,.31,.078)*max(.0,n.x)*(.147+.61*tex.g);
      c+=vec3(.859,.56,.293)*(spec+.19*bounce)*(.46+.58*tex.g);
      c+=vec3(.107,.216,.385)*pow(max(.0,1.-abs(dot(eye,n))),3.);
      gl_FragColor=vec4(mix(c,vec3(.322,.413,.521),smoothstep(90.,500.,distance(pos,cameraPosition))*.74),1.);
    }`),f=new U(t,i),o=new o0;s.run(t,p,i,22.8,130,48),s.run(t,p,i,1.456,120,10,11.67,-22.14),s.run(t,p,i,2.14,141,14,21.3,11.2),s.run(t,p,i,1.272,141,10,23.7,-4.071);for(let a=51;a<s.length-47;a+=46){const l=s.sample(a);v0(f,l,22.8,a>338&&a<783?2:1);const r=s.sample(a+46);f.beam(5326922,4.21,2.67,l.xyz(0,-25),r.xyz(0,-25)),f.beam(5326922,2.13,1.64,l.xyz(9,-25),r.xyz(9,-25)),f.beam(5326922,2.19,1.38,l.xyz(0,-25),l.xyz(10,-25)),o.add(l.xyz(9,-26.69),17.6,16757577,.971);for(const h of[-9,4,8.6,15])f.beam(4478569,.82,1.177,l.xyz(25.77,h),r.xyz(25.77,h)),f.beam(11965522,.86,.96,l.xyz(20,h),l.xyz(26,h));for(let h=0;h<5;h++){const C=s.sample(a+h*9.2),y=s.sample(a+(h+1)*9.2);f.beam(d0,.573,.838,C.xyz(25.79,3.98),y.xyz(25.79,8.65)),f.beam(16755528,.67,.448,C.xyz(25.9,-9.66),y.xyz(25.9,-9.66)),(h===1||h===4)&&o.add(C.xyz(26.61,-9.84),17.77,16754261,1.27)}if(a%184===51&&a<734){const h=l.xyz(-8,-22.461);for(const C of[-1,1]){const y=h.clone().add(e(C*16,0,0)).setY(0);f.beam(d0,6.22,6.124,y,h);for(let x=1;x<9;x++){const u=h.clone().lerp(y,x*.1),M=h.clone().lerp(y,(x+1)*.1);M.x=2*h.x-M.x,f.beam(E,1.066,1.263,u,M)}}}}f.bake(p),o.bake(t,p)}function j1(t,p,v,c){const s={matte:{value:v.estuaries}},i=R(t,v,c,F0,{...s,hull:{value:1}}),f=R(t,v,c,F0,{...s,hull:{value:0}}),o=R(t,v,c,w1,s,{side:c0}),a=new o0,l=R(t,v,c,"void main(){gl_FragColor=vec4(C*1.53,1.);}"),r=new U(t,f),h=new i0(y1);h.run(t,p,i,4,608,54),h.run(t,p,i,.351,170,12,4.29,.75);for(let y=17.1;y<h.length;y+=y>344?20:11){const x=h.sample(y);if(v0(r,x,4,y<60?2:y<218?1:0),y<225)for(let u=1;u<3;u++){const{p:M,a:d}=h.sample(y+u*3.58);r.collar(5792883,M,d,4,b1,52)}}z1(r,a,h,l);const C=new i0([[-22,-7.46,8.32],[-6,-3.032,8.5],[5.3,.284,8.5],[16,4.04,8.44],[29,12.49,7.26]]);C.run(t,p,i,1.311,66,36);for(const y of[17.4,24.9,31.6,39.2]){const x=C.sample(y);v0(r,x,1.311,2),r.beam(E,.164,.163,x.xyz(0,-1.34),x.xyz(0,-17.4))}for(const[y,x]of[[[-17,-3,0],[-10,.44,-3],[-6.1,4.95,-7],[-2.5,12,-10],[11,21,-16],[27,30,-32]],[[-99,-19,-84],[-44,-17,-119],[2,-20,-184],[66,-27,-139],[136,-46,-82]],[[-64,6,-261],[-31,-4,-220],[9,-18,-197],[81,-14,-209],[164,-25,-238],[239,-29,-261]]].entries()){const u=new i0(x),M=[3.17,2.17,4.7][y];u.run(t,p,i,M,122,36);for(let d=13;d<u.length;d+=12){const z=u.sample(d);v0(r,z,M,d<56&&y===0?2:0);const n=z.xyz(0,-M);r.beam(E,.88,1.3,n,u.sample(d+12).xyz(0,-M)),a.add(n.clone().add(e(0,-.57,0)),3.33),y>0&&d%36===13&&W0(r,u,d,0)}}for(const y of[-1,1]){const x=e(-7.14+y*.56,-5,-7.2+y*1.51);r.beam(E,.525,.544,x,x.clone().add(e(1.85,10.25,-1.12))),r.beam(E,.52,.626,x,x.clone().add(e(-1.01,8.94,0)))}return M1(t,p,o),r.bake(p),a.bake(t,p),k1(t,p,f,l,h)}class P1{constructor(p){T(this,"plate");T(this,"screen",new m0);T(this,"highlights",new m0);T(this,"soft");T(this,"quality","auto");T(this,"unproject",new H);T(this,"lens",new O0(-1,1,1,-1,0,1));T(this,"elapsed",-1);T(this,"last",new H);T(this,"inverse",new H);T(this,"relative",new H);T(this,"size",new x0);T(this,"uniforms");this.plate=p.own(new p0(8,8,{depthTexture:new H0(8,8,X0)})),this.soft=p.own(new p0(4,4,{depthBuffer:!1,generateMipmaps:!0,minFilter:K0})),this.uniforms={fringe:{value:this.soft.texture},scatter:{value:0},depthScale:{value:0},image:{value:this.plate.texture},depth:{value:this.plate.depthTexture},warp:{value:this.relative},px:{value:new x0},age:{value:0},expose:{value:0},alpha:{value:1},veil:{value:0},black:{value:0},grain:{value:0}};const v="varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}",c=p.own(new K(2,2)),s=p.own(new l0({vertexShader:v,depthTest:!1,depthWrite:!1,uniforms:{image:this.uniforms.image,px:this.uniforms.px},fragmentShader:`
      uniform sampler2D image;
      uniform vec2 px;
      varying vec2 st;
      vec3 knee(vec2 p){
        vec3 c=texture2D(image,p).rgb;
        float energy=dot(c,vec3(.329,.579,.092));
        return c*c*smoothstep(.591,.98,energy);
      }
      void main(){
        // Extract after the forward pass. The shutter target is display-referred.
        vec2 d=px*vec2(.79,1.167);
        vec2 e=vec2(d.y,-d.x);
        gl_FragColor=vec4((knee(st+d)+knee(st-d)+knee(st+e)+knee(st-e))*.25,1.);
      }`}));this.highlights.add(new $(c,s));const i=p.own(new l0({depthTest:!1,depthWrite:!1,transparent:!0,uniforms:this.uniforms,vertexShader:v,fragmentShader:`
      uniform sampler2D image,depth,fringe;
      uniform float scatter,depthScale;
      uniform mat4 warp;
      uniform vec2 px;
      uniform float age,expose,alpha,veil,black,grain;
      varying vec2 st;
      ${R0}
      float depthAt(vec2 at){
        return max(1.e-7,1.-texture2D(depth,at).x+depthScale);
      }
      float joint(float invZ,vec2 offset){
        // A pair with opposite slopes cancels on an ordinary flat surface.
        // Do not darken the sky or draw an outline on a disoccluded edge.
        float a=depthAt(st+offset)/invZ-1.;
        float b=depthAt(st-offset)/invZ-1.;
        float u=max(abs(a),abs(b));
        return smoothstep(.003,.053,a+b)*(1.-smoothstep(.102,.311,u));
      }
      void main(){
        vec3 c=texture2D(image,st).rgb;
        float z=texture2D(depth,st).x;
        float invZ=max(1.e-7,1.-z+depthScale);
        float rand=hash21(gl_FragCoord.xy+fract(age*23.411)*571.)-.5;
        if(expose>0.){
          vec4 old=warp*vec4(vec3(st,z)*2.-1.,1.);
          vec2 v=(old.xy/max(old.w,.0002)*.5+.5-st)*expose;
          float speed=length(v/px);
          v*=min(1.,64./max(.01,speed));
          if(speed>1.12){
            vec3 accum=c*c;
            float weight=1.;
            for(int i=0;i<9;i++){
              float t=(float(i)+rand*.671)*.117-.284;
              vec2 coord=clamp(st+v*t,px,1.-px);
              vec3 sampleRGB=texture2D(image,coord).rgb;
              float gap=abs(depthAt(coord)/invZ-1.);
              float coverage=1.-.872*smoothstep(.123,.685,gap);
              float w=coverage*(1.-.631*t*t);
              accum+=sampleRGB*sampleRGB*w;
              weight+=w;
            }
            c=sqrt(accum/weight);
          }
        }
        if(scatter>.0){
          float ao=joint(invZ,px*vec2(3.3,1.3))+joint(invZ,px*vec2(-1.3,3.3));
          ao+=.64*(joint(invZ,px*vec2(7.43,-3.11))+joint(invZ,px*vec2(3.11,7.43)));
          c*=1.-.052*ao*smoothstep(.0000007,.000136,invZ)*scatter;
          vec3 lantern=texture2D(fringe,st,2.14).rgb*.44+texture2D(fringe,st,3.72).rgb*.349+texture2D(fringe,st,5.67).rgb*.211;
          float contact=dot(c,vec3(.234,.624,.142));
          c+=lantern*vec3(.173,.131,.088)*(1.106-.819*contact)*scatter;
          // Gentle compression around the sun leaves cloud colour in the halo.
          c-=max(c-.865,vec3(0.))*.118;
          c+=vec3(.034,.042,.047)*max(.0,.292-contact);
        }
        if(veil>.0){
          vec2 p=st*vec2(3.2,1.93)+vec2(17.2,age*2.31);
          float cloud=fbm(p+fbm(p*.92)*1.9)*.72+fbm(p*3.7)*.28;
          float h=clamp(veil+(cloud-.5)*4.*veil*(1.-veil),.0,1.);
          c=mix(c,vec3(.711,.773,.842)+vec3(.24,.19,.17)*(cloud-.315)+.05*st.y,h);
        }
        c=mix(c,vec3(.012,.019,.031),black);
        c*=1.-.31*dot(st-.5,st-.5);
        gl_FragColor=vec4(c+rand*grain,alpha);
      }`}));this.screen.add(new $(c,i))}invalidate(){this.elapsed=-1}warm(p,v,c){const s=p.getRenderTarget();try{p.compile(this.screen,this.lens),p.compile(this.highlights,this.lens),p.setRenderTarget(this.plate);for(const i of v)p.compile(i,c);return m1(p)}finally{p.setRenderTarget(s)}}draw(p,v,c,s,i=1,f=0,o=0,a=!1){const l=p.getRenderTarget(),r=this.uniforms,{x:h,y:C}=p.getDrawingBufferSize(this.size),y=this.quality==="low",x=Math.min(1,Math.sqrt((y?107e4:this.quality==="high"?331e4:238e4)/(h*C))),u=Math.round(h*x),M=Math.round(C*x),d=!y&&u>M&&(this.quality==="high"||u*M<238e4)&&p.capabilities.maxSamples>=4?2:0;this.plate.samples!==d&&(this.plate.dispose(),this.plate.samples=d,this.elapsed=-1),(this.plate.width!==u||this.plate.height!==M)&&(this.elapsed=-1),this.plate.setSize(u,M),y||this.soft.setSize(Math.max(1,u>>2),Math.max(1,M>>2));const z=s-this.elapsed;this.elapsed=s,this.inverse.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),this.relative.multiplyMatrices(this.last,this.unproject.copy(this.inverse).invert()),this.last.copy(this.inverse),r.px.value.set(1/u,1/M),r.alpha.value=i,r.age.value=s,r.veil.value=f,r.black.value=o,r.grain.value=.011,r.depthScale.value=c.near/(c.far-c.near),r.scatter.value=y?0:1,r.expose.value=z<=0||z>.14||a?0:Math.min(.71,.0095/z)*I(s,0,.18);const n=p.autoClear;try{p.setRenderTarget(this.plate),p.render(v,c),y||(p.setRenderTarget(this.soft),p.render(this.highlights,this.lens)),p.setRenderTarget(l),p.autoClear=i>=1,p.render(this.screen,this.lens)}finally{p.autoClear=n,p.setRenderTarget(l)}}}const g0=-2.4,t0=t=>3.55+Math.min(0,t+156)**2*207e-6-Math.max(0,t-300)**2*21e-5,X=t=>t0(t)+428+46*Math.sin(.0027*t),N=i1+`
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
`,D1=N+`
uniform sampler2D sky;
void main(){
 vec3 normal=normalize(N);
 vec3 ray=reflect(normalize(pos-cameraPosition),normal);
 vec2 grid=vec2(st.x*30.,st.y*16.);
 vec2 axes=vec2(grid.x-grid.y,grid.x+grid.y);
 vec2 w=abs(fract(axes)-.5);
 float fade=1.-smoothstep(.3,1.16,length(fwidth(axes)));
 float stud=1.-smoothstep(.016,.124,min(w.x,w.y));
 vec3 cloud=texture2D(sky,vec2(.25+ray.x*.276,.176+ray.y*.529)).rgb;
 float rim=smoothstep(-.4,.05,ray.y);
 vec3 rgb=mix(vec3(.048,.083,.148),vec3(.137,.253,.359),rim);
 rgb+=cloud*.253+.17*fade*vec3(stud);
 rgb+=vec3(1.,.528,.182)*(.47*exp(-abs(normal.y+.284)*22.)+.795*pow(max(.0,dot(ray,keyAxis)),19.));
 gl_FragColor=vec4(air(rgb),1.);
}`;function F1(t,p,v,c,s){const i=t.kit,f=R(i,v,c,D1,{sky:{value:v["bund-air"]}}),o=16762756,a=W(44173),l=(r,h,C)=>e(X(C-191)+r,h,C-191);for(const[r,h,C,y,x]of[[50,8,147,4,51],[38,11,106,13,48],[33,9,85,21,56]])t.box(5726320,r,h,C,l(x,y,0),.1,s),t.box(11902863,r+.83,1.28,C+1.22,l(x,y+h/2,0),.1),t.box(o,r+.911,.468,C+1.26,l(x,y+h/2-.91,0),.1);for(let r=-11;r<=11;r++){const h=r*5.76;t.bar(12235431,.573,l(26,0,h),l(26.8,8.388,h)),p.add(l(25.2,7,h),10.6,16758617,.923)}for(const[r,h,C]of[[-47.3,20.6,24.29],[41.38,15.11,21.94]]){const y=(x,u=0,M=0)=>l(42.83+Math.sin(u)*M,C+x,r+Math.cos(u)*M);t.ball(4547206,y(0),h,h,h,32,f),t.bar(4279645,h*1.068,y(-C+.4),y(-h*.521),24,s);for(const x of[-.525,-.456,0,.804]){const u=h*Math.sqrt(1-x*x)+.398;t.bar(x===-.456?o:11643290,u,y(h*x-.199),y(h*x+.198),28)}for(let x=0;x<19;x++){const u=q*x/19;t.bar(8881274,.594,y(-C+1,u,h),y(-h*.542,u,h*.981),5),x%3!==0&&p.add(y(-h*.444,u,h),13.9,16755794,1.31)}}for(const[r,h]of[[-599,68],[-103,47],[162,85]]){const C=(x,u,M)=>e(X(r+M)+x,u,r+M),y=Math.atan2(X(r+10)-X(r-10),20);t.box(5457721,16.16,2.61,h,C(-14.5,-1.61,0),y),t.box(9405821,16.67,.481,h+.884,C(-14.5,-.128,0),y);for(const x of[-1,1]){t.beam(6181967,4.779,.581,C(-11,.244,x*h*.31),C(6,.481,x*h*.272));for(const u of[-1,1])t.bar(7826784,.114,C(-10,1.334,x*h*.31+u*1.97),C(5,1.58,x*h*.272+u*1.97),6)}t.box(4603699,6,3.332,h*.851,C(-13.747,1.741,0),y);for(let x=-5;x<=5;x++){const u=x*h*.071;t.box(x===3||x===1?6587546:16761469,.274,1.949,h*.062,C(-16.832,1.957,u),y),t.bar(5458752,.291,C(-20,.156,u),C(-20,4.731,u),5),t.beam(10857387,h*.079,.289,C(-21,4.788,u),C(-9.8,3.861,u)),p.add(C(-20.516,4.381,u),11,15380608,.67)}}for(const[r,h]of[[-425,67],[-285,82],[-99,38],[39,81],[228,104]])for(let C=0;C<36;C++){const y=r+(a()-.5)*h,x=2.5+4.31*a(),u=[3887158,5003063,4281153,3559745][C%4],M=X(y)+20.6+a()*26;t.ball(u,e(M,x*.819+1.933,y),x*1.12,x*.874,x,5)}}function A0(t,p,v){const c=Math.cos(v),s=Math.sin(v);return(i,f,o)=>e(t+c*i+s*o,f,p-s*i+c*o)}const A1=N+`
uniform sampler2D punched, blocks;
void main(){
  vec3 n=normalize(N);
  float w=mix(extent.x,extent.z,step(.49,abs(n.x)));
  float form=hash21(floor(extent.xz+.5));
  vec2 bays=vec2(max(1.,floor(w/(2.88+.96*form))),max(1.,floor(extent.y/3.48)));
  vec2 p=st*bays;
  vec2 col=fract(p);
  vec2 cell=floor(p);
  vec2 uv=vec2(p.x*.167,1.-p.y*.244);
  float lamp=hash21(cell+floor(vec2(extent.xy)));
  float arch=step(.246,col.x)*step(col.x,.749)*step(.16,col.y)*step(col.y,.86);
  vec3 photograph=texture2D(punched,uv).rgb;
  vec3 grout=texture2D(blocks,vec2(pos.x+pos.z,pos.y)*.21).rgb;
  float sun=max(0.,dot(n,keyAxis));
  float ao=.53+.47*smoothstep(.1,19.,pos.y);
  vec3 base=photograph*(.24+C*1.11)*(.71+.41*sun+.12*n.y+.21*(grout.r-.57));
  float antialias=1.-smoothstep(.48,1.048,max(fwidth(p.x),fwidth(p.y)));
  float residential=hash21(floor(extent.yz*1.38));
  float occupancy=hash21(vec2(cell.y,form));
  float rowPower=hash21(vec2(cell.y+.11,form+2.31));
  float corridor=hash21(vec2(floor(cell.x*.36)+.912,cell.y+residential));
  float light=smoothstep(.555,.715,.58*lamp+.211*rowPower+.136*corridor+.073*residential);
  light*=.541+.46*occupancy;
  vec3 tint=mix(vec3(.408,.61,.867),vec3(1.,.69,.338),.44+.56*form);
  vec3 back=tint*mix(.028+.049*residential,light*arch,antialias);
  vec3 c=base*vec3(.83,.923,1.14)*ao+back*(.813+.421*form);
  float lobby=(1.-smoothstep(3.,7.,pos.y))*exp(-.094*max(pos.y,0.));
  c+=vec3(.213,.091,.027)*lobby*(.35+photograph.r)*(.3+.7*residential);
  c=mix(c,(C*.25+grout*.34)*vec3(.93,.935,.96),step(.65,n.y));
  gl_FragColor=vec4(air(c),1.);
}`,S1=N+`
void main(){
  vec3 n=normalize(N);
  vec2 uv=vec2(pos.x+pos.z*.13,pos.z+pos.x*.144);
  vec3 patina=texture2D(basalt,uv*.24).rgb;
  float pitch=dot(keyAxis,n);
  float tile=.77+.111*cos(uv.x*29.)+.117*cos(uv.y*23.);
  float eaves=smoothstep(.01,.41,min(st.y,1.-st.y)*6.);
  vec3 c=C*(.45+.46*patina.g)*(.427+.6*max(0.,pitch)+.29*n.y);
  c*=.54+eaves*.46;
  c*=mix(1.,tile,1.-smoothstep(40.,240.,distance(cameraPosition,pos)));
  gl_FragColor=vec4(air(c),1.);
}`;function q1(t,p,v,c,s){const i=t.kit,f=R(i,v,c,A1,{punched:{value:v.arcade??v.curtain},blocks:{value:v.courses??v.bluestone}}),o=R(i,v,c,S1),a=W(5718),l=[5400966,3621721,6121582,5394003,6647930,6382964,5260357,8026489,4350867],r=[11836292,12890006,9602419,10986142,9792866,8942696,11505015],h=[6706261,5527131,9785145,10770490,5984850,7163205,5264730],C=i.shape("office.C28",()=>new r0(1,1,1,28));function y(u,M,d,z,n,m=0,w=-1){const g=A0(u,M,m),b=a(),k=w>=0?w:n<54?0:b<.14?3:b<.32?2:b<.54?1:4,j=l[Math.floor(a()*l.length)],D=u<1290&&u>-635&&M>-760&&M<455,P=k===0?f:s;function F(S,A,_,V,B=0,G=0){t.box(k?j:r[Math.floor(a()*r.length)],d*S,V,z*A,g(B,_+V*.5,G),m,P)}if(k===3){const S=Math.min(d,z)*.53;if(t.put(C,s,b>.32?5204388:3562413,g(0,n*.486,0),e(S,n*.972,S*.837),m),t.put(C,t.metal,6382697,g(0,n*.99,0),e(.774*S,n*.044,.668*S),m),t.put(C,t.metal,13546119,g(0,n*.973,0),e(1.001*S,.93,.841*S),m),D)for(let A=1;A*28<n*.975;A++)t.put(C,t.metal,7897749,g(0,A*28,0),e(1.01*S,.693,.844*S),m)}else if(k===2)F(.731,.887,0,n,-d*.11),F(.453,.806,0,n*.752,d*.262,z*.031),F(.487,.671,n,n*.089,-d*.213),t.box(6578536,d*.102,n*.923,z*.97,g(d*.096,n*.461,0),m);else if(k===1)F(1,1,0,n*.712),F(.787,.924,n*.712,n*.208),F(.583,.78,n*.92,n*.08),t.box(11575179,d*.842,.91,z*.94,g(0,n*.92,0),m),t.box(10852496,d*1.019,1.05,z*1.02,g(0,n*.713,0),m);else{F(1,1,0,n);const S=Math.min(7,n*.116);if(t.box(b<.37?5723226:6446169,d*(.37+.23*b),S,z*.568,g(0,n+S*.494,0),m),D&&k===4){for(const A of[-1,1]){for(let _=0;_<6;_++){const V=z*(_/5-.5);t.box(7439253,.917,n*.976,1.16,g(A*d*.5,n*.516,V),m)}b>.6&&t.box(8558502,d*.4,n*.968,1.36,g(-d*.294,n*.509,z*.494*A),m)}for(let A=22+b*21;A<n;A+=37+b*8)t.box(5398894,d+.84,2.48,z+.84,g(0,A,0),m)}}if(k&&D){const S=Math.min(22,n*.127);if(t.box(7627609,d*1.119,S,z*1.102,g(0,.5*S,0),m,f),t.box(9602173,d*1.143,.71,z*1.129,g(0,S,0),m),n>107&&b>.5){const A=n*(k===2?1.088:1)+3;t.bar(6446681,.446,g(0,A-6,0),g(0,A+12,0),6),p.add(g(0,A+12,0),14,16730417,.73)}}if(D&&k===0){const S=b>.41&&b<.786;if(S){const A=Math.max(3.31,n*.179);t.box(9404019,d*.711,A,z*.68,g(d*.052,n+A*.5,z*.026),m,f),t.box(6575700,d*.746,.527,z*.714,g(d*.051,n+A,z*.026),m),t.box(8943720,d*.23,A*.491,z*.366,g(-d*.156,n+A*1.238,-z*.073),m)}if(u<0&&M>-519&&M<401){if(u>-295&&!S){const A=Math.min(z*.093,d*.088),_=-d*.284,V=z*.217;if(b<.371){t.bar(6837066,A,g(_,n+.13,V),g(_,n+5.17,V),9);for(let B=0;B<3;B++)t.bar(4603713,A+.137,g(_,n+1.38+B*1.76,V),g(_,n+1.63+B*1.76,V),9);for(let B=-1;B<=1;B++)t.box(B?7964563:12228959,d*.067,.39,z*.168,g(d*(B*.113+.11),n+.417,z*.332),m)}else for(let B=0;B<3;B++){const G=2.2*(B-1);t.box(8671559,1.41,5.91,1.31,g(_+G,n+2.911,V),m),t.box(11374460,1.59,.633,1.54,g(_+G,n+5.89,V),m)}for(const B of[-1,1])t.box(7693140,1.11,1.28,z*.98,g(d*.489*B,n+.451,0),m)}for(const A of[-1,1]){const _=S?n*.781:n*.924;for(let B=1;B<7;B++){const G=(B/7-.5)*d;t.box(B%3===1?5916737:7562072,.732,_,.583,g(G,n*.491,z*.499*A),m)}const V=d*(A*.389-.061);A>0&&t.box(6640457,d*1.026,.691,z*1.04,g(0,n*.837,0),m),b<.61&&(t.box(7951685,1.824,5.721,1.46,g(V,n+2.375,-z*.292),m),t.box(9338475,2.15,.575,1.847,g(V,n+5.28,-z*.292),m));for(const B of[.2,.814])t.box(7758676,1.178,.773,z*.997,g(d*.496*A,n*B,0),m),b+A*B>.743&&p.add(g(d*.501*A,n*B+.586,z*.4),7.89,16760435,.745)}}for(let A=0;A<5;A++){const _=d*(A/6-.343);t.box(A%2?7828082:8945267,.132*d,.425+a()*1.33,z*.13,g(_,n+.28,-z*.377),m)}t.box(7629153,d+1.1,.532,z+1.2,g(0,n,0),m);for(const A of[-1,1])t.box(6706256,d*.997,.49,.51,g(0,n+.47,A*(z/2-.1)),m)}}for(let u=-32;u<13;u++){const M=84*u,d=M<-760?19:15;for(const z of[-1,1]){const n=z===-1?t0(M):X(M);for(let m=0;m<d;m++){const w=n+z*(89+m*83+a()*34),g=M+a()*48-21;if(z>0&&g>-545&&g<202&&w<1244||z<0&&g>-504&&g<685&&w>-437)continue;const b=g<-1414,k=(22+a()**2.31*(z>0?199:142))*(b?1.186:m<2?.593:1),j=(Math.floor(u*.32)+Math.floor(m*.47))*.134;y(w,g,26+a()*36,25+a()*34,k,j),m<4&&a()<.82&&y(w+27,g+36,27,18,10+a()*29,j)}}}const x=W(44778);for(let u=0;u<16;u++){const M=-462+64*u;for(let d=0;d<5;d++){const z=-142-65*d,n=.026+Math.floor(u/3)*.036-.1*d*.31,m=A0(z,M,n);if(x()<.33){y(z,M,37+x()*12,32+x()*11,17+x()**2*61,n);continue}const w=r[Math.floor(x()*r.length)],g=h[Math.floor(x()*h.length)];for(let b=0;b<3;b++){const k=36+x()*18,j=6+Math.floor(x()*4)*3.35,D=10+x()*4,P=18*(b-1),F=D*.5+.41,S=D*.209;t.box(w,k,j,D,m(0,j/2,P),n,f);for(const A of[-1,1]){const _=Math.atan2(S,F)*A,V=new a0().setFromEuler(new Q0(_,n,0,"YXZ"));if(t.box(g,k+.72,.476,Math.hypot(F,S),m(0,j+S*.5,P+A*F*.5),V,o),d<2){t.box(6642010,k+.67,.31,.35,m(0,j-.03,P+A*F),n);for(let B=-2;B<=2;B++)t.box(x()<.27?10384223:6837588,.717,2.79,.717,m(B*k*.197,j+S*.74,P+A*2.441),n)}}t.box(7103330,k+.81,.412,.55,m(0,j+S+.16,P),n)}}}for(const[u,M,d,z,n,m,w]of[[-589,59,33,51,29,2,.087],[-528,51,16,36,47,0,.073],[-487,78,39,56,34,1,.15],[-443,46,8,24,29,0,.16],[-259,93,26,33,51,1,.221],[-188,104,73,54,62,3,.087],[-89,76,38,46,37,2,.394],[-45,48,25,32,36,1,.11],[-5,66,33,50,42,3,.051],[75,71,43,48,31,4,.34],[108,44,17,33,27,0,.072],[155,61,32,41,53,2,.236],[199,94,81,54,54,3,.088],[271,61,25,27,47,0,-.079],[319,54,41,43,29,1,-.031],[369,63,66,51,53,4,.097],[416,87,37,63,27,0,.036]])y(X(u)+M,u,z,n,d,w,m);for(const[u,M,d,z,n]of[[630,-521,156,52,2],[649,-263,139,54,1],[559,-155,95,39,3],[574,-64,175,53,4],[761,-485,196,72,2],[917,-357,245,59,3],[1122,-333,248,71,2],[1179,-451,212,57,4],[722,-26,125,55,3],[802,88,202,74,1],[1077,81,221,68,4],[714,-162,175,53,4],[888,-60,152,60,2],[1049,-434,217,54,3],[569,-233,83,59,4],[1204,11,169,62,2],[867,25,76,61,0],[854,-453,129,46,1],[741,136,78,43,2],[638,68,128,47,4],[1154,-164,189,66,1],[1009,37,112,54,3],[910,174,163,61,1],[678,-418,119,53,3]])y(u,M,z,z*.834,d,a()*.713,n)}function S0(t){return{windows:{value:t.curtain},skyMap:{value:t["bund-air"]},roofMap:{value:t.courts??t.steel}}}const q0=N+`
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
}`,_1=N+`
void main(){
 vec3 n=normalize(N),ray=normalize(pos-cameraPosition);
 float key=visibility(pos,n);
 float l=max(0.,dot(n,keyAxis))*key;
 float spec=pow(max(0.,dot(reflect(ray,n),normalize(vec3(-.44,.13,-.9)))),16.);
 float edge=1.-abs(dot(n,ray));
 float s=texture2D(steel,vec2(pos.x+pos.z,pos.y)*.014).r;
 vec3 rgb=C*(vec3(.238,.29,.36)+l*vec3(.91,.68,.43)+.149*edge+.461*s+.129*key);
 rgb+=vec3(1.,.818,.592)*spec*.474*key;
 rgb*=vec3(.761,.818,.917)+key*vec3(.239,.182,.083);
 if(C.r>.94||C.b>.95)rgb=C*1.26;
 gl_FragColor=vec4(air(rgb),1.);
}`,T1=N+`
void main(){
 vec3 n=normalize(N),ray=normalize(pos-cameraPosition);
 float fres=pow(max(0.,1.-abs(dot(n,ray))),2.);
 vec2 p=st*vec2(49.,22.);
 vec2 panels=vec2(p.x+p.y,p.x-p.y);
 vec2 cell=fract(panels);
 float fade=1.-smoothstep(.21,1.54,length(fwidth(panels)));
 float etch=(1.-smoothstep(.012,.134,min(cell.x,cell.y)))*fade;
 float tint=hash21(floor(panels));
 vec3 reflectance=reflect(ray,n);
 float gleam=pow(max(0.,dot(reflectance,normalize(vec3(.265,.211,-.895)))),15.);
 float sky=smoothstep(-.076,.382,reflectance.y);
 float height=smoothstep(.036,.68,n.y);
 vec3 color=mix(vec3(.112,.042,.055),vec3(.612,.182,.22),.22+height*.63);
 color+=vec3(.611,.445,.321)*etch*(.23+.46*fres);
 color+=vec3(.277,.34,.454)*fres+vec3(.78,.486,.218)*gleam;
 color+=mix(vec3(.11,.012,.036),vec3(.196,.162,.226),sky)*(.48+.45*tint*fade);
 color+=vec3(.397,.128,.067)*exp(-abs(n.y+.333)*10.76);
 color+=vec3(.401,.172,.084)*exp(-abs(reflectance.y)*13.);
 color*=.947+.114*tint*fade;
 gl_FragColor=vec4(air(color),1.);
}`;function B1(t,p,v,c,s){const i=R(t,v,c,q0,S0(v)),f=R(t,v,c,_1),o=R(t,v,c,T1),a=new U(t,f);q1(a,s,v,c,i),F1(a,s,v,c,i);const l=(n,m=0,w=0)=>e(528+Math.sin(m)*w,n,-372+Math.cos(m)*w);for(let n=0;n<3;n++){const m=q*n/3;a.bar(12500675,6.3,l(0,m,11),l(312,m,11),10),a.bar(12813931,6.8,l(0,m,68),l(92,m,15),10),a.bar(14715746,1.33,l(0,m,73),l(86,m,22)),a.bar(9139319,1.18,l(0,m,62),l(89,m,9));for(let w=1;w<12;w++){const g=w*6.75,b=68-53*g/92,k=l(92,m,15).sub(l(0,m,68)).normalize();a.bar(7034969,7.07,l(g,m,b),l(g,m,b).addScaledVector(k,.513))}for(let w=0;w<6;w++){const g=131+20.3*w;a.bar(9271154,.62,l(g,m,16),l(g+20,m+q/3,16)),a.bar(9271154,.62,l(g,m,16),l(g,m+q/3,16))}for(let w=0;w<9;w++){const g=132+w*12;a.box(11310724,4.15,7.33,3.3,l(g,m,17.3),m)}a.bar(14724218,.746,l(128,m,16),l(252,m,16))}for(const[n,m]of[[92,43],[267,33],[337,11]]){a.ball(9907271,l(n),m,m,m,30,o);for(const w of[-.531,-.363,.309]){const g=m*w,b=m*Math.sqrt(1-w*w);if(a.bar(7886171,b*1.062,l(n+g-m*.069),l(n+g+m*.054),48),a.bar(4533305,b*1.063,l(n+g-m*.042),l(n+g+m*.045),48),a.bar(16167298,b*1.072,l(n+g-m*.043),l(n+g-m*.022),48),m>16)for(let k=0;k<38;k++){const j=q*k/38,D=P=>l(n+g+P,j,b*1.063);a.bar(11049609,.281,D(-m*.045),D(m*.052),5),(k+Math.round(n*w))%7!==0&&a.box(16041622,b*.114,.819,.237,D(0),j)}}for(let w=0;w<18;w++)s.add(l(n-m*.3,q*w/18,m),m*.56,16743517,.28)}for(const[n,m,w]of[[290,45,9],[337,44,4.73],[381,28,2.67],[409,24,1.04]])a.bar(13747640,w,l(n),l(n+m)),a.bar(14632254,w*1.09,l(n+m*.5),l(n+m*.74)),s.add(l(n+m),18,16067359,.93);for(let n=0;n<5;n++){const m=133+n*23.9;a.ball(9773896,l(m),13.2,9.6,13.2,14,o),a.bar(15248497,13.7,l(m-3.22),l(m-1.81),16)}for(const[n,m,w]of[[0,78,4],[4,57,6],[10,43,4]]){a.bar(4798006,m,l(n),l(n+w),32),a.bar(16756051,m+.55,l(n+w-1.57),l(n+w-.85),32);for(let g=0;g<29;g++){const b=q*g/29;a.bar(9267027,1.14,l(n,b,m),l(n+w,b,m),5),s.add(l(n+w-1.4,b+.07,m+1.3),21,16750643,.84)}}let r=0;for(let n=0;n<11;n++){const m=49-n*3.49,w=52-n*3.9,g=e(805,r+w*.5,-267);a.box(7694705,m*1.93,w,m*1.7,g,.52,i),a.box(7826787,m*1.93,w,m*1.7,g,-.07,i),a.box(14131318,m*1.96,1.34,m*1.72,e(g.x,r+w,g.z),.52),r+=w}a.bar(13217697,1.11,e(805,r,-267),e(805,r+43,-267)),s.add(e(805,r+43,-267),30,16767879);const h=(n,m,w=0)=>e(953+n*.59+w*.807,m,-217+n*.807-w*.59),C=-.94;a.box(4348020,93,372,59,h(0,186),C,i);for(const n of[-1,1])a.box(5335173,13,48,59,h(40*n,396),C,i),a.bar(9619455,1.24,h(47*n,0,-30),h(47*n,426,-30)),a.bar(9951487,2.37,h(33*n,417,-30),h(24*n,372,-30));for(const n of[372,421])a.box(6656975,94,7,60,h(0,n),C),a.box(8963327,94,2,2,h(0,n,-31),C);const y=(n,m)=>{const w=n*q,g=(67-26*m)*(1+.101*Math.sin(w*3)),b=w+2.11*m;return e(999+g*Math.cos(b),483*m,-124+g*Math.sin(b))},x=[],u=[],M=[];for(let n=0;n<=41;n++)for(let m=0;m<=36;m++){const w=x.length/3;if(x.push(...y(m/36,n/41).toArray()),u.push(m/36,n/41),n*m&&M.push(w-38,w-1,w,w,w-37,w-38),m%12===3&&n&&n%2===0||m&&n===41){const g=n===41?y((m-1)/36,1):y(m/36,(n-2)/41);a.bar(n===41?7054283:10465981,1.18,g,y(m/36,n/41),5)}}const d=t.own(e0(x,u,M));d.setAttribute("color",new M0(x.map((n,m)=>[.26,.35,.467][m%3]),3));const z=R(t,v,c,q0,S0(v),{vertexColors:!0});p.add(new $(d,z));for(let n=2;n<=120;n++){const m=n/120;if(!(n<109&&n%8>0))for(let w=0;w<24;w++)a.bar(n<109?9871271:7576314,n<109?.69:.51,y(w/24,m),y((w+1)/24,m),4)}return a.bar(5341132,40,e(999,477,-124),e(999,482,-124),24),s.add(e(999,484,-124),24,9352703,.92),a.bake(p),{pane:i,body:f}}const G0=t=>(t-1.8)*6.4,U0=[[68,-92,1],[229,-138,-1],[126,-467,1],[337,-772,-1],[286,137,1],[299,-1003,1]],R1=U0.map(([t,p,v])=>"wake("+t+".0,"+p+".0,"+v+".0,pos.xz)").join("+"),V1=N+`
uniform sampler2D reflected;
uniform mat4 projection;
uniform float passage;
float wake(float x,float z,float s,vec2 p){
  float y=(p.y-z)*s-passage;
  float px=abs(p.x-x-3.55-.000207*pow(max(0.,-p.y-156.),2.));
  float bow=smoothstep(-8.,21.,y)*(1.-smoothstep(21.,23.,y));
  float w=px-abs(y-17.)*.211;
  float r=(1.-smoothstep(.271,1.46,abs(w)))*.77;
  r+=(1.-smoothstep(-1.,2.,abs(w+3.41)))*.37;
  r+=exp(-.177*px)*(.67+.2*sin(y*.71+time))*step(y,-11.);
  return (r+.29*bow*(1.-smoothstep(4.,6.,px)))*smoothstep(-165.,9.,y)*step(y,18.);
}
void main(){
  // The river is bounded by the quay. In particular no water may cross the shaft.
  if(pos.x<3.22+min(pos.z+156.,0.)*min(pos.z+156.,0.)*.000207-max(pos.z-300.,0.)*max(pos.z-300.,0.)*.00021)discard;
  vec3 eye=normalize(cameraPosition-pos);
  float d=distance(cameraPosition,pos);
  float angle=abs(eye.y);
  float n=texture2D(basalt,pos.xz*vec2(.079,.231)+time*.0104).r;
  float r=texture2D(basalt,pos.zx*vec2(.218,.056)-time*.0158).b;
  float phase=noise21(pos.xz*vec2(.117,.273)+time*.163);
  float s=noise21(pos.xz*vec2(.156,1.53)-time*.91+phase*1.47);
  float micro=1.-smoothstep(37.,289.,d);
  s=mix(s,.54*s+.46*noise21(pos.xz*vec2(1.9,9.37)+time*2.1),micro);
  vec2 slope=vec2(r-n,s-.5+(n-.32)*.88);
  vec4 q=projection*vec4(pos,1.);
  vec2 uv=q.xy/q.w*.5+.5;
  vec2 ripple=slope*vec2(.015,.059)*min(1.,.51+d*.0019)*(.39+.61*phase);
  ripple+=vec2(phase-.5,r-.356)*vec2(.002,.011);
  uv+=ripple;
  vec3 m=texture2D(reflected,clamp(uv,.002,.998)).rgb;
  vec3 smear=texture2D(reflected,clamp(uv-ripple*1.32,.002,.998)).rgb;
  m=mix(m,smear,.345);
  float spec=pow(max(0.,1.-angle),3.);
  vec3 c=vec3(.036,.092,.118)*(.69+.53*n);
  float column=smoothstep(.441,.737,luma(m));
  vec2 edge=min(uv,1.-uv);
  float coverage=smoothstep(-.004,.044,min(edge.x,edge.y))*smoothstep(5.,18.,d);
  c+=(m*(.25+spec*.448)+m*m*(.045+column*.303))*coverage;
  c+=vec3(.021,.093,.156)*(1.-coverage)*(.74+.73*r);
  c+=pow(max(.0,s),6.)*vec3(.205,.245,.27)*(.27+spec);
  c+=vec3(.069,.11,.136)*(.51*s+r-.26);
  // Low-angle sunlight breaks across the current instead of a screen-space flare.
  vec3 ray=reflect(-eye,normalize(vec3((r-n)*.085,1.,(s-.5)*.124)));
  float sun=max(.0,dot(ray,normalize(vec3(.339,.196,-.921))));
  c+=vec3(1.,.635,.346)*(.088*pow(sun,34.)+.224*pow(sun,490.))*(.271+phase);
  c=mix(c,c*vec3(.956,1.04,.947)+vec3(.018,.053,.027),.35+angle*.419);
  c*=1.-.143*exp(-abs(pos.x-3.1)*.181);
  c+=vec3(.913,.607,.422)*pow(sun,1013.)*smoothstep(.34,.78,s)*.321;
  c-=.168*max(c-.677,vec3(0.));
  {
    // Warm broken columns along the far bank. Reflected light is spread by
    // ripples, with a longer footprint when the camera drops to water level.
    float turn=min(pos.z+156.,0.);
    float dx=431.55+turn*turn*.000207+46.*sin(.0027*pos.z)-pos.x;
    float falloff=exp(-abs(dx)*(.078+.13*angle));
    float hit=abs(fract((pos.z+dx*eye.z/max(.3,abs(eye.x)))*.12+.2*r)-.5);
    float sparkle=exp(-hit*6.)*smoothstep(.368,.97,s);
    c+=vec3(.92,.412,.073)*falloff*(.19+.42*n+sparkle*1.31);
    float foam=${R1};
    c+=vec3(.64,.746,.76)*foam*(.28+.42*r+.41*s);
    c*=1.-.408*exp(-abs(length(vec2((pos.x-71.55)*.218,(pos.z+92.-passage)*.057))-1.13)*4.1);
  }
  gl_FragColor=vec4(air(c),1.);
}`;class I1{constructor(p,v,c,s){T(this,"target");T(this,"pavement");T(this,"dry");T(this,"pavementMatrix",new H);T(this,"camera",new y0);T(this,"ahead",e());T(this,"projection",new H);T(this,"size",new x0);T(this,"plane");T(this,"uniforms");this.target=p.own(new p0(768,432)),this.pavement=p.own(new p0(16,16)),this.dry={reflected:{value:this.pavement.texture},projection:{value:this.pavementMatrix}},this.uniforms={reflected:{value:this.target.texture},projection:{value:this.projection},passage:{value:0}};const i=R(p,v,s,V1,this.uniforms);this.plane=new $(p.own(new K(6200,6200)),i),this.plane.position.set(0,g0,0),this.plane.rotation.x=-Math.PI/2,c.add(this.plane)}draw(p,v,c,s=!1){const i=s?0:g0,f=s?this.pavement:this.target,o=s?this.pavementMatrix:this.projection,a=this.camera,{x:l,y:r}=p.getDrawingBufferSize(this.size),h=Math.min(1,Math.sqrt((s?243e3:532e3)/(l*r)));f.setSize(Math.ceil(l*h),Math.ceil(r*h)),a.copy(v),this.ahead.set(0,0,-1).applyQuaternion(a.quaternion),this.ahead.y*=-1,a.up.set(0,1,0).applyQuaternion(v.quaternion),a.up.y*=-1,a.position.y=i*2-v.position.y,a.lookAt(this.ahead.add(a.position)),a.updateMatrixWorld(),o.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse);const C=p.getRenderTarget(),y=this.plane.visible;try{this.plane.visible=!1,p.setRenderTarget(f),p.render(c,a)}finally{p.setRenderTarget(C),this.plane.visible=y}}}function Y1(t,p,v){const c=W(5220),s=t.kit.shape("slender-bough",()=>new r0(.593,1,1,7)),i=e(0,1,0),f=(o,a,l,r=6575172)=>{const h=a.clone().sub(o),C=e(l,h.length()+.03,l),y=new a0().setFromUnitVectors(i,h.normalize());t.put(s,t.metal,r,o.clone().lerp(a,.5),C,y)};for(let o=-16;o<=27;o++){const a=o*15+3.7+c()*.74,l=Math.abs(a)<77,r=o===0?-9.84:-11.03-c()*2.327,h=.782+c()*.557,C=2.476+c()*1.57,y=e(r,0,a),x=e(r+(c()-.5)*.33,C,a-.2);if(t.box(3749686,2.26,.083,2.27,e(r,.052,a)),l)for(let M=-5;M<=5;M++)t.box(5722186,2.09,.037,.098,e(r,.111,a+M*.181));if(f(y,x,.418*h),l)for(let M=0;M<6;M++){const d=M*q/6;f(e(r+Math.sin(d)*.478,.108,a+Math.cos(d)*.477),y.clone().setY(.87),.152)}const u=l?7:5;for(let M=0;M<u;M++){const d=q*M/u+.35*c(),z=(w,g,b=d)=>e(r+w*h*Math.sin(b),C+g*h,a+w*h*Math.cos(b)),n=z(.79+.551*c(),1+c()*1.24);f(x,n,(.121+.119*c())*h);const m=1.9+c()*2.211;for(let w=0;w<(l?3:2);w++){const g=w===0,b=g?3.88+c()*2.777:2.16+c()*2.573,k=d+(w-1)*(.22+.44*c()),j=z(g?m*.54:m,b,k);f(n,j,(.059+c()*.064)*h,5588280);const D=(.85+.967*c())*h,P=[6385728,3953199,8160323,6580270][(M+w+o+24)%4],F=l?.417:.732;if(t.ball(P,j,F*D,F*D*.86,F*D,6,v),p(j,D),l&&w===2)for(let S=0;S<3;S++){const A=j.clone().add(e((c()-.5)*3.206,(c()-.63)*2.27,(c()-.5)*3.266));f(j,A,.036,5393977),p(A,D*.697,!0)}}}}}function L1(t,p){const v=W(2606),c=t.kit.shape("quay-floret",()=>new J0(1)),s=[14403250,13014936,13725028,11158087,13867364];for(let i=-2;i<=3;i++){const f=15*i+3.7;for(const[o,a,l]of[[1.969,f-11,2.62],[-8.34,f+6.6,5.136]])if(!(o>0&&Math.abs(a)<6)){for(let r=0;r<Math.floor(l*5);r++){const h=e(o+(v()-.5)*.54,.85+.177*v(),a+(v()-.5)*(l-.22));p(h,.194+.11*v(),!0);const C=s[(i+5+Math.floor(r*.37))%5];for(let y=0;y<10;y++){const x=h.clone().add(e((v()-.5)*.29,v()*.124+.039,(v()-.5)*.262)),u=.015+v()*.043;t.put(c,t.metal,C,x,e(u,.84*u,u),y*2.36)}}for(const r of[-1,1]){t.box(5328449,.034,.326,l-.21,e(o+.405*r,.303,a));for(let h=1;h<=4;h++)t.box(7893608,.051,.051,l-.21,e(o+.41*r,.137+h*.067,a))}}}}function N1(t){const p=[],v=[],c=[];for(let f=0;f<t.length;f++){const[o,a,l,r]=t[f],h=[[-a+.09,l],[a-.09,l],[a-.027,l+.012],[a,l+.045],[a,r-.045],[a-.027,r-.012],[a-.09,r],[-a+.09,r],[-a+.027,r-.012],[-a,r-.045],[-a,l+.045],[-a+.027,l+.012]];for(let C=0;C<12;C++){const[y,x]=h[C];p.push(y,o,x),v.push(C/12,o);const u=f*12+C,M=f*12+(C+1)%12;f&&c.push(u-12,u,M,M,M-12,u-12)}}const i=(t.length-1)*12;for(let f=1;f<11;f++)c.push(i,i+f+1,i+f);return e0(p,v,c)}const W1=N+`
void main(){
  vec3 view=normalize(pos-cameraPosition),normal=normalize(N);
  vec3 r=reflect(view,normal);
  float sky=smoothstep(-.17,.81,r.y);
  float fresnel=pow(1.-abs(dot(view,normal)),3.);
  float key=visibility(pos,normal);
  float gloss=pow(max(.0,dot(r,keyAxis)),47.);
  vec3 c=C*(vec3(.29,.353,.433)+max(.0,dot(keyAxis,normal))*vec3(.683,.565,.423)*key);
  bool glass=localP.y>.914&&localP.y<1.373;
  float pillar=1.-smoothstep(.009,.017,abs(localP.z+.05));
  if(glass){
    c=vec3(.066,.089,.122)+vec3(.23,.272,.316)*sky;
    c*=.83+.17*abs(normal.z);
    if(abs(normal.x)>.79)c*=1.-.644*pillar;
  }
  float edge=1.-smoothstep(.0,.018,abs(localP.y-.88));
  c+=.167*edge+vec3(.311,.357,.399)*fresnel;
  c+=vec3(.987,.715,.446)*gloss*.863*key;
  c*=smoothstep(.0,.59,localP.y);
  gl_FragColor=vec4(air(c),1.);
}`;function G1(t,p){const c=(t0(-1326)+X(-1326))*.5,s=(o,a,l=0)=>e(c+o*.92,a,-1326+.39*o+l),i=9202015,f=5264987;for(let o=-1;o<=1;o+=2){const a=173*o;t.box(f,29,6,53,s(a,1),-.392);for(const l of[-1,1]){t.beam(i,7,9,s(a,1,l*19),s(a,51,l*14)),t.beam(i,6,6,s(a,51,l*14),s(a,144,l*1.9)),t.beam(12424318,5,6,s(a,143,l*1.9),s(a,156,l*1.9));for(let r=0;r<18;r++){const h=93+r*3.11;for(const C of[-1,1]){const y=a+C*(23+r*8.17);t.bar(11771277,.536,s(a,h,l*(14-(h-51)*.128)),s(y,45,l*13),4)}}}t.beam(7500154,5.53,9,s(a,55,-15),s(a,55,15)),p.add(s(a,157),24,16737338,.83);for(let l=0;l<3;l++)t.box(f,7.6,43,23,s(o*(252+53*l),20),-.392)}t.beam(f,27,6,s(-413,41),s(413,41));for(const o of[-1,1]){t.beam(13603958,.7,1.41,s(-396,44.4,o*13),s(396,44.4,o*13));for(let a=-24;a<25;a++)p.add(s(15*a,46,o*12),13.85,16760185,.77),a%2===0&&t.bar(f,.33,s(15*a,44,o*12),s(15*a,50,o*12),4)}}function U1(t,p,v,c,s){const i=W(17773),f=t.shape("headlamp-throw",()=>new K().rotateX(-Math.PI*.5)),o=R(t,v,c,`
    void main(){
      float x=abs(st.x-.5)*2.;
      float t=st.y;
      float white=smoothstep(.51,.68,C.g);
      float width=mix(.41,1.,t);
      float a=exp(-6.*pow(max(0.,x-.19)/width,2.))*exp(-3.72*t);
      a*=.77+.36*texture2D(basalt,pos.xz*.266).g;
      gl_FragColor=vec4(C*a*(.34+.26*white),1.);
    }
  `,{},{transparent:!0,depthWrite:!1,blending:z0}),a=[],l=[11049360,2566190,4278358,7041653,13024174,2238003,5658984,9843756,4220776],r=R(t,v,c,W1),h=[0,1].map(y=>t.shape("car-profile"+y,()=>N1([[.143,.417,-.437,.44],[.282,.482,-.489,.489],[.561,.5,-.5,.5],[.736,.498,-.493,.49],[.843,.478,-.468,.377],[.901,.464,y?-.42:-.33,.268],[1.259,.424,y?-.391:-.247,.155],[1.382,.4,y?-.364:-.193,.097],[1.428,.35,y?-.33:-.161,.057]]))),C=R(t,v,c,`
    void main(){
      vec2 p=abs(st-.5);
      float a=1.-smoothstep(.24,.49,max(p.x,p.y));
      gl_FragColor=vec4(.019,.022,.027,.679*a);
    }`,{},{transparent:!0,depthWrite:!1});for(const y of[-1,1])for(let x=0;x<3;x++){const u=-30-y*(1.92+x*3.94),M=O(p,u);M.userData.dynamic=!0,M.userData.speed=y*(12.9-2.41*x),y<0&&(M.rotation.y=Math.PI);const d=new U(t,s),z=new o0;let n=-574+i()*29;for(;n<548;){const m=x===2&&i()<.153,w=!m&&i()<.21,g=m?7702918:w?3115128:l[Math.floor(i()*l.length)],b=m?2.438:1.863+i()*.123,k=m?10.8:4.082+i()*.816,j=(D,P,F)=>e(D,P,n+F);if(d.put(f,C,1118481,j(0,.036,0),e(b*1.58,1,k*1.338)),m){d.box(g,b,1.311,k,j(0,.851,0)),d.box(2437435,b*.983,1.519,k*.992,j(0,2.192,0)),d.box(14077889,b,.239,k,j(0,3.047,0)),d.box(8884629,b*.732,.354,k*.56,j(0,3.22,-.64));for(let D=-4;D<=4;D++)for(const P of[-1,1])d.box(D%4===0?7495251:9667442,.024,.978,.995,j(P*b*.498,2.094,D*1.117)),d.box(3488064,.027,.093,.998,j(P*b*.5,2.368,D*1.117))}else{const D=!w&&g%3===0;if(d.put(h[+D],r,g,j(0,0,0),e(b,1,k)),Math.abs(n)<146){d.box(1513761,.837,.221,.046,j(0,.472,k*.501)),d.box(5337225,.427,.126,.035,j(0,.543,-k*.501));for(const P of[-1,1])d.ball(g,j(P*b*.525,.999,k*.216),.122,.086,.108,6),d.box(9867398,.027,.045,.188,j(P*b*.496,.794,.22))}w&&d.box(16769963,.883,.185,.363,j(0,1.556,0))}for(const D of[-1,1]){const P=b*.375*D;if(d.box(16772547,.393,.153,.127,j(P,.71,k*.5)),d.box(16724257,.34,.139,.108,j(P,.74,-k*.5)),z.add(j(P,.696,k*.5+.117),4.62,16772553,.96),z.add(j(P,.744,-k*.5-.08),3.881,16730667,.85),Math.abs(n)<303)for(const F of[-1,1]){const S=m?.477:.328;d.bar(1578778,S,j(D*b*.513,S,F*k*.333),j(D*b*.394,S,F*k*.333),9),d.bar(6711153,S*.536,j(D*b*.519,S,F*k*.333),j(D*b*.512,S,F*k*.333),9)}}d.put(f,o,16768428,j(0,.039,.5*k+4.891),e(5.971,1,9.8)),d.put(f,o,15676961,j(0,.044,-.5*k-1.056),e(3.63,1,2.11),Math.PI),n+=k+7.8+Math.pow(i(),.77)*38}d.bake(M),z.bake(t,M),a.push(M)}return y=>{for(const x of a)x.position.z=(y-2.64)*x.userData.speed}}const Z1=N+`
uniform sampler2D arcade,wallBlock;
void main(){
  vec3 n=normalize(N);
  vec3 ray=normalize(pos-cameraPosition);
  float broad=step(.55,abs(n.x));
  float wd=mix(extent.x,extent.z,broad);
  float seed=hash21(floor(extent.xz+.491));
  float nBay=clamp(floor(wd/4.52+.6),2.,14.);
  float floorCount=clamp(floor(extent.y/4.46+.56),1.,12.);
  vec2 g=st*vec2(nBay,floorCount);
  vec2 cell=floor(g),f=fract(g);
  vec2 uv=f-.5;
  vec2 blockUV=vec2((pos.z+pos.x)*.208,pos.y*.231);
  vec3 block=texture2D(wallBlock,blockUV).rgb;
  vec3 face=texture2D(arcade,vec2(g.x*.1778,1.-g.y*.229)).rgb;
  float variation=hash21(cell+floor(extent.xz));
  float atrium=smoothstep(.764,.854,variation);
  float spandrel=(1.-smoothstep(.22,.30,abs(uv.x)))*(1.-smoothstep(.31,.389,abs(uv.y)));
  vec3 c=face*(C*1.31+.12)*(block*.51+.618);
  float top=step(.62,abs(n.y));
  c=mix(c,block*C*1.07,top);
  float sun=visibility(pos,n);
  float key=max(0.,dot(n,keyAxis))*sun;
  float ao=smoothstep(-.1,6.,pos.y);
  vec3 body=c*(vec3(.347,.399,.526)+vec3(.857,.575,.292)*key+.2*abs(n.y))*(.53+.47*ao);
  vec3 reflected=mix(vec3(.122,.207,.278),vec3(.836,.487,.238),pow(max(0.,dot(reflect(ray,n),keyAxis)),8.));
  float window=spandrel*(1.-smoothstep(.194,.481,face.g));
  body+=window*(reflected*.36+vec3(1.,.677,.299)*atrium*(.47+variation*.23))*(1.-top);
  // The fittings are pitched upwards from the ledges. Each bay gets a
  // separate pool of light with a narrow occlusion directly under the lip.
  float h=mod(pos.y+1.433,10.48);
  float shaft=pow(max(.0,.5+.5*cos(g.x*6.283)),1.+(9.-h)*.045);
  float uplight=(.21+.84*shaft)*(.31+.75*exp(-h*.2));
  float cornice=1.-smoothstep(.04,2.8,(1.-st.y)*extent.y);
  vec3 tungsten=vec3(1.,.533,.198);
  float intensity=(.628+.894*seed)*(.41+.58*max(0.,n.x+.21*n.z));
  body+=tungsten*c*(.07+uplight*1.52+cornice*.833)*intensity*(1.-top);
  body+=vec3(.052,.045,.033)*window;
  gl_FragColor=vec4(air(body),1.);
}`,$1=N+`
uniform sampler2D wallBlock;
void main(){
  vec3 n=normalize(N);
  vec3 ashlar=triPlanar(wallBlock,pos*.196,n);
  vec3 rough=triPlanar(basalt,pos*.73,n);
  vec3 bronze=triPlanar(steel,pos*.071,n);
  float copper=step(1.04*C.r,C.g);
  float sun=visibility(pos,n);
  vec3 normal=emboss(pos,n,(ashlar.g*.061+rough.r*.064+bronze.b*.041),.65);
  vec3 eye=normalize(pos-cameraPosition);
  float rim=pow(1.-abs(dot(eye,normal)),3.);
  vec3 reflected=reflect(eye,normal);
  float shine=pow(max(0.,dot(reflected,keyAxis)),18.);
  float hit=max(0.,dot(normal,keyAxis))*sun;
  vec3 base=mix(ashlar*1.28,bronze*1.24+rough*.38,copper);
  vec3 c=C*base*(vec3(.39,.452,.552)+vec3(.821,.632,.456)*hit+.25*n.y);
  c+=sun*vec3(.871,.585,.323)*shine*(.27+.34*copper);
  c+=rim*vec3(.26,.334,.424)*(.29+.54*copper);
  float ledge=exp(-.19*abs(mod(pos.y-6.3,19.)-1.));
  c+=vec3(.53,.317,.124)*(.26+.68*ledge)*(.73+.27*n.x)*(.81-.49*copper);
  // Cool zinc crowns and warm limestone blocks have different roughness.
  float oxide=smoothstep(.52,.882,bronze.r*.76+rough.g*.441);
  c*=mix(vec3(1.),mix(vec3(.628,.912,.958),vec3(.476,1.146,1.149),oxide),copper*.674);
  c+=vec3(.248,.319,.366)*copper*rim*rim*(.26+.67*oxide);
  gl_FragColor=vec4(air(c),1.);
}`;function E1(t,p,v){const c={arcade:{value:p.arcade??p.curtain},wallBlock:{value:p.courses??p.bluestone}};return{facade:R(t.kit,p,v,Z1,c),carved:R(t.kit,p,v,$1,c)}}function Z0(t,p,v,c=1,s=!1){const i=(r,h=0,C=0)=>v.clone().add(e(h*c,r*c,C*c)),f=(r,h,C,y,x=h)=>t.box(r,h*c,C*c,x*c,i(y),0,p),l=s?7427909:4941661;f(6903880,10.12,.31,.56),f(13482134,9.684,.41,.897),f(6903880,9.88,.236,4.823),f(13482134,10.29,.391,5.124);for(const r of[-1,1]){for(const h of[-1,1])t.box(13482134,.58*c,3.661*c,.58*c,i(2.918,r*4.504,h*4.772),0,p);for(const h of[-2.44,0,2.44]){const C=(y,x)=>i(y,h,x*r);t.box(4274478,1.657*c,2.784*c,.13*c,C(2.95,4.972),0,p),t.box(12092496,1.32*c,2.48*c,.112*c,C(2.95,5.045));for(let y=0;y<4;y++)t.box(6903880,1.351*c,.077*c,.139*c,C(2.01+y*.576,5.116),0,p);t.box(6903880,.096*c,2.527*c,.145*c,C(2.95,5.114)),t.box(13482134,2.01*c,.198*c,.432*c,C(1.467,5.103),0,p)}}for(const[r,h,C]of[[5.33,4.94,.43],[5.76,4.69,.18],[8.99,1.704,.195],[9.16,1.084,.278]])t.bar(r===5.76?6903880:13482134,h*c,i(r),i(r+C),24,p);t.ball(l,i(5.677),4.58*c,3.517*c,4.587*c,24,p);for(let r=0;r<14;r++){const h=r*q/14,C=y=>{const x=4.618*Math.cos(y*.197);return i(5.689+3.575*Math.sin(y*.197),x*Math.cos(h),x*Math.sin(h))};for(let y=0;y<7;y++)t.bar(r%2?9208156:7692874,.069*c,C(y),C(y+1),5,p)}t.bar(10716759,.367*c,i(9.164),i(9.954),8,p),t.ball(13607522,i(9.997),.431*c,.436*c,.431*c,9,p),t.bar(10322008,.083*c,i(10.14),i(12.273),6,p)}function O1(t,p,v,c,s,i,f,o,a){const l=(a+15)%4,r=[12887676,12890775,12235175,11438450][l],h=14271912,C=6705216,y=9795424,x=v.carved,u=c+i*.5,M=a===2||a===-1||a===-3,d=a>-6&&a<7,z=M?10:l===1?8:12,n=f/z,m=o-3.45;t.box(r,i,o,f,e(c,o*.5,s),0,v.facade);for(const[w,g,b,k]of[[.77,1.22,1.18,y],[6.6,1.127,.71,h],[m,1.79,.64,r],[o,1.46,.71,h]])t.box(k,i+g,b,f+g,e(c,w,s),0,x),d&&(t.box(C,i+g+.083,b*.151,f+g+.083,e(c,w-b*.578,s),0,x),t.box(y,i+g+.577,b*.27,f+g+.577,e(c,w+b*.39,s),0,x));!M&&(a<-4||a>6)&&(t.box(r,i*.61,2.91,f*.46,e(c-2,o+1.43,s),0,v.facade),t.box(7431777,i*.63,.61,f*.483,e(c-2,o+3.12,s),0,x));for(const w of[-1,1]){const g=e(c,o-.68,s+w*(.5*f+.826));t.box(12421978,i+1.73,.37,.281,g,0,x);for(let b=0;b<8;b++)p.add(g.clone().add(e(i*(b/8-.422),.16,w*.31)),7.03,16757602,.59);if(d){t.box(r,i*.958,o*.767,2.31,e(c,o*.44,s+w*(f*.5+.495)),0,v.facade);for(let b=-4;b<=4;b++){const k=c+b*i*.104;t.box(y,.65,m-6.4,.6,e(k,(m+6.4)*.5,s+w*(f*.5+1.71)),0,x),t.box(h,1.061,.7,.87,e(k,m-.51,s+w*(f*.5+1.849)),0,x)}}}for(let w=0;w<=z;w++){const g=s+n*(w-z/2),b=e(u+.79,m-.72,g),k=e(u+.79,7.22,g),j=w<2||w>z-2;if(M||l===1&&!j?t.bar(r,j?.756:.585,k,b,d?12:6,x):t.box(j?h:y,l===0?1.93:1.39,m-6.384,j?1.478:.67,e(u+.486,(m+6.4)/2,g),0,x),d){if(t.box(h,1.76,.63,1.53,b,0,x),t.box(C,1.428,.18,1.38,b.clone().add(e(0,-.35,0)),0,x),t.box(r,1.73,.636,1.79,k,0,x),t.box(y,1.38,6.03,1.269,e(u+.51,3.241,g),0,x),M&&w<z){const D=P=>{const F=P*Math.PI/9;return e(u+.917,3.82+Math.sin(F)*n*.39,g+n*.5+Math.cos(F)*n*.424)};for(let P=0;P<9;P++)t.beam(P===4?h:y,.411,.374,D(P),D(P+1),x);t.box(6375736,2.71,.248,n*.733,e(u+1.354,3.312,g+n*.5),0,x)}for(const D of[6.14,m-.44])t.box(14995373,.84,.62,.887,e(u+1.418,D,g),0,x),t.box(8673080,1.257,.19,.972,e(u+1.264,D-.37,g),0,x)}p.add(e(u+1.64,7.375,g),7.6,16753488,.716),w%2===0&&p.add(e(u+1.425,o-.917,g),10.6,16755796,.872)}if(d&&l===0&&!M)for(const w of[-1,1]){const g=e(u-5,o+2.6,s+w*(f*.5-5.9));t.box(r,9.4,5.126,9.8,g,0,v.facade),Z0(t,x,e(g.x,o,g.z))}if(a===-3||a===4||a===-8){const w=a===-3?39:17,g=u-16.5,b=P=>e(g,o+P,s),k=4485222;t.box(r,23,w,25,b(w*.5),0,v.facade);for(const P of[-1,1])for(const F of[-1,1]){const S=b(w*.472).add(e(11.43*P,0,12.25*F));t.box(y,1.89,w*.925,2.27,S,0,x),t.box(h,1.281,w*.926,1.46,S.clone().add(e(.515*P,0,.512*F)),0,x),p.add(S.clone().setY(o+w*.89),10.3,16757353,.75)}for(let P=0;P<3;P++)t.box(P===1?y:h,27-P*1.46,1.01,28-P*.96,b(w-.231+P*.91),0,x);const j=t.kit.shape("copper-pyramid",()=>new r0(.097,1,1,4)),D=a===-3?22.31:10;t.put(j,x,k,b(w+2+D*.5),e(17.02,D,17.4),Math.PI*.25);for(let P=0;P<4;P++){const F=q*(P+.5)/4,S=b(w+2).add(e(17.12*Math.sin(F),0,17.53*Math.cos(F)));t.bar(9729618,.237,S,b(w+2+D).add(e(1.64*Math.sin(F),0,1.661*Math.cos(F))),6,x)}t.bar(9140567,.21,b(w+D),b(w+D+10),6,x),p.add(b(w+D+9),9.4,16740952,.68)}}function H1(t,p,v,c,s,i,f,o,a,l,r,h){if(o<-4||o>6)return!1;const C=16760691,y=5002328,x=8941645,u=11638896,M=(g,b,k)=>e(v+g,f+.86+b,c+k),d=(g,b,k,j,D,P,F,S=t.metal)=>t.box(g,D,P,F,M(b,k,j),0,S),z=(g,b,k,j)=>{d(6705219,g,.17,b,k,.56,j),d(7959909,g,.511,b,k+.09,.178,j+.056);const D=Math.round(k/1.163);for(let P=0;P<D;P++){const F=g+(P-(D-1)/2)*1.161;t.ball(P%2?3630395:4609338,M(F,.907,b),.88,.604+.274*Math.cos(13*P),j*.739,5,h),P%3===0&&p.add(M(F,.911,b+.82),3.267,15906400,.521)}},n=(g,b,k,j,D,P)=>{const F=j*.259,S=Math.hypot(j*.5,F),A=Math.round(k/1.72);d(y,g,D+.143,b,k+.79,.273,j+.833),d(5726835,g,D+.5*P,b,k,P,j);for(const _ of[-1,1]){const V=Math.atan2(F,j*.5)*_,B=new a0().setFromAxisAngle(e(1,0,0),V),G=b+j*.501*_,Z=k/A;for(let L=0;L<=A;L++){const Q=g+L*Z-k*.5,s0=(L+o*5+65)%5===1;if(L<A){const b0=M(Q+Z*.5,D+P+F*.5,b+j*.25*_);t.box(s0?12095336:L%2===1?5664380:6653335,Z,.129,S,b0,B,r),d(s0?16761997:4542817,Q+Z*.5,D+P*.5,G,Z*.871,P*.76,.155)}t.bar(y,.091,M(Q,D+P,G),M(Q,D+P+F,b),5),d(3552308,Q,D+P*.5,G,.127,P,.13)}for(let L=1;L<=3;L++)d(y,g,D+P+L*F*.25+.094,b+(4-L)*j*.125*_,k+.31,.148,.13)}for(const _ of[-1,1])for(let V=0;V<4;V++)d(y,g+k*.5*_,D+P+(V+.5)*F*.25,b,.23,F*.268,j*(1-.25*V));d(x,g,D+P+F+.16,b,k+.39,.142,.21)},m=(g,b,k)=>{d(9785141,g,k*.5,b,2.149,k,1.511,l),d(11967355,g,k,b,2.49,.433,1.973,a);for(const j of[-1,1]){const D=g+.474*j;t.bar(7423801,.318,M(D,k,b),M(D,k+1.622,b)),t.bar(4405299,.369,M(D,k+1.099,b),M(D,k+1.61,b))}},w=(g,b,k)=>{for(let j=0;j<k;j++){const D=g+j*3.273;d(4274740,D,.26,b,3.114,.521,3.895),d(j%2===0?7434865:7894646,D,1.13,b,2.817,1.562,3.573),t.bar(2697251,.962,M(D,1.907,b),M(D,2.015,b),11);for(let P=-2;P<=2;P++)d(y,D+.319*P,2.031,b,.093,.119,1.792);t.bar(y,.238,M(D+.582,.619,b-1.728),M(D+.582,.619,b-4.885),6)}d(5261640,g+(k-1)*1.664,.69,b-4.82,3.17*k,.692,1.074)};if(o===2){for(let g=0;g<24;g++){const b=q*g/24,k=(D,P,F)=>M(6+Math.cos(D)*F,P,Math.sin(D)*F),j=b+q/24;t.bar(x,.082,k(b,20.296,5.702),k(b,21.523,5.702),5);for(const D of[20.801,21.498])t.bar(x,.075,k(b,D,5.702),k(j,D,5.702),5);t.bar(5653041,.142,k(b,23.792,4.48),k(b,25.133,4.318),6),t.bar(8807994,.122,k(b,24.273,4.488),k(j,24.273,4.488),6),g%3===0&&t.box(C,.788,1.577,.094,k(b+q/48,22.101,3.863),Math.PI*.5-b-q/48)}return w(-22,-8,2),m(-20,15,4.28),!0}if(o===-1||o===-3||o===4){const g=-s*.5+7.84,b=i*.542;d(9729890,g,1.54,0,8.338,3.136,b,l),d(6443593,g,3.208,0,8.829,.263,b+.57);for(const k of[-1,1])n(g,k*b*.244,6.81,7.239,3.337,1.472);w(g-2.924,i*.372,3);for(const k of[-1,1])m(g+4.368,k*i*.311,5.81),z(1.812,k*i*.428,11.671,1.196);return!0}if(o===1||o===-4){const g=s*.655;d(12100995,-3.966,1.938,-6.933,g,3.811,14.691,l),d(7364688,-3.96,3.882,-6.93,g+.614,.624,15.22,r),n(-3.91,-7.16,g*.85,10.336,4.14,1.251),d(9002824,-1.192,.163,9.96,g+.918,.32,15.245,r),z(1.228,18.46,g*.827,1.153);for(let b=-1;b<=1;b++){const k=3.849+b*8.443,j=9.045+Math.abs(b)*2.318;t.bar(10847073,.1,M(k,.12,j),M(k,3.582,j),6),t.bar(8414272,.794,M(k,.918,j),M(k,1.12,j),12);const D=t.kit.shape("awning-8",()=>new r0(.061,1,.362,8));t.put(D,t.metal,b===0?10962482:12823949,M(k,3.524,j),e(3.23,3.144,3.23),Math.PI/8);for(let P=0;P<4;P++){const F=q*P/4;d(4669237,k+1.557*Math.cos(F),.918,j+1.557*Math.sin(F),.589,1.34,.619)}p.add(M(k,1.517,j),5.59,16756568,.816)}for(const b of[-1,1]){const k=(j,D)=>M(11.076+b*1.938,j,D);t.bar(y,.168,k(0,2.26),k(3.828,2.26)),t.bar(y,.168,k(0,15.961),k(3.828,15.961)),t.beam(u,.291,.266,k(3.693,1.946),k(3.693,16.368))}for(let b=0;b<11;b++)d(x,11.076,3.9,2.212+b*1.371,4.618,.216,.207);return m(-14.567,12.36,5.33),!0}if(o===0||o===5){d(9134922,-4.29,.871,-1.474,s*.583,1.682,31.461,l);for(let g=0;g<3;g++){const b=-11.716+g*10.16;n(-4.37,b,s*.567,8.911,1.681,1.022+g*.383),d(11177593,s*.272,1.11,b,3.124,1.931,8.349)}w(3.329,18.715,4);for(const g of[-1,1])m(-s*.332,g*16.986,6.377);return!0}if(o===-2||o===3||o===6){const g=W(10887+o);d(10056541,-4.593,1.174,0,s*.57,2.327,i*.684,l),d(6903624,-4.593,2.331,0,s*.58,.291,i*.689,r);const b=.55;for(const k of[-1,1]){const j=s*.144,D=j*Math.tan(b);t.box(5666149,j*2/Math.cos(b),.477,i*.716,M(-4.593+k*j,2.673+D,0),new a0().setFromAxisAngle(e(0,0,1),-k*b),r);for(let P=-4;P<=4;P++){const F=P*i*.082;if(t.bar(4478040,.118,M(-4.593,2.86+2*D,F),M(-4.593+k*2*j,2.954,F),5),Math.abs(P)%2===1){const S=-4.593+k*1.73*j;d(4608337,S,3.33,F,4.341,3.226,3.277),d(5071709,S,4.973,F,4.579,.283,3.841),d(g()<.61?C:9081500,S+k*2.175,3.695,F,.109,1.836,2.421)}}}for(const k of[-1,1])m(-3.827,k*i*.252,12.251);return z(4.249,i*.41,14.495,1.08),!0}return!1}function X1(t,p,v,c){const s=W(32923),i=3553858;for(let f=-12;f<=13;f++){const a=f*15+3.7,l=a-3.19,r=(u,M=0)=>e(-7.96,u,l+M);t.bar(i,.078,r(0),r(3.16),7),t.bar(5390390,.161,r(.041),r(.53)),t.bar(8874566,.214,r(.023),r(.128));for(const u of[-1,1])t.bar(i,.052,r(2.63),r(3.26,u*.56),6),t.bar(i,.05,r(3.19),r(3.26,u*.56),6),t.bar(16761975,.174,r(3.27,u*.5),r(3.74,u*.5),7),t.bar(i,.224,r(3.74,u*.5),r(3.83,u*.5),7),p.add(r(3.51,u*.5),7.16,16759900,1.34);const h=a+2.08;for(const u of[-1,1])t.box(i,.59,.39,.097,e(-7.96+.51,.199,h+u*.89)),t.box(i,.067,.82,.08,e(-7.96+.231,.466,h+u*.89));for(let u=0;u<5;u++)t.box(u%2?10844754:9527877,.093,.042,2.21,e(-7.96+.32+.109*u,.417,h));for(let u=0;u<3;u++)t.box(9856578,.046,.106,2.21,e(-7.96+.237,.562+.13*u,h));for(const[u,M,d]of[[-8.34,a+6.6,5.136],[1.97,a-11,2.62]]){if(u>0&&M>-6&&M<6)continue;t.box(7694675,.816,.53,d,e(u,.281,M),0,c),t.box(9930359,.907,.089,d+.09,e(u,.54,M),0,c),t.box(4601388,.771,.051,d-.095,e(u,.586,M));const z=Math.floor(d*2.7);for(let n=0;n<z;n++){const m=M+((n+.5)/z-.5)*d;t.ball(n%2?4808759:6845246,e(u+s()*.27-.13,.71,m),.42,.19+.197*s(),.359,5,v),n%2===1&&Math.abs(M)>42&&t.ball(n%3?13527380:11836519,e(u+.111,.966,m),.163,.089,.136,4)}}if(a>1&&a<48||s()<.37)continue;const C=s()<.5?2:1,y=s()<.5?1:-1,x=-1.11-s()*2.7;for(let u=0;u<C;u++){const M=x+.89*u,d=a-1.7+s()*.9,z=.92+.123*s(),n=(w,g,b=0)=>e(M+w,g*z,d+y*b),m=[11966580,3818840,10116931,3293506,5526631,2698555][Math.floor(s()*6)];t.ball(m,n(0,1.106),.244,.416*z,.161,7),t.ball(10056282,n(0,1.591,.02),.124,.156*z,.126,6),t.ball(3352863,n(0,1.669,-.014),.13,.116*z,.135,6);for(const w of[-1,1]){const g=n(w*.097,.428,.104*w+.057),b=n(w*.105,.073,.189*w);t.bar(3684166,.09,n(.093*w,.867),g,5),t.bar(3684166,.071,g,b,5),t.ball(3354154,b,.077,.062,.118,5),t.bar(m,.071,n(w*.198,1.314),n(w*.263,.857,-.183*w),5)}}}}function K1(t,p,v,c,s,i,f,o,a,l,r,h){const C=W(407+o),y=[5589317,4869719,6509906,4345168][Math.abs(o)%4];t.box(y,s*.97,.451,i*.97,e(v,f+.631,c),0,a);for(const z of[-1,1]){const n=v+z*s*.486;t.box(12032375,.416,1.03,i-.237,e(n,f+1.025,c)),t.box(7890777,.511,.213,i+.06,e(n,f+1.576,c)),t.box(9338989,s-.5,1.087,.43,e(v,f+1.064,c+z*i*.494));for(const m of[-1,1]){const w=e(n,f+1.46,c+m*i*.46);t.box(9930359,1.781,2.19,1.782,w),t.box(5325364,1.987,.48,1.99,w.clone().setY(f+2.66)),p.add(w.clone().setY(f+2.9),9,16755280,.55)}}if(H1(t,p,v,c,s,i,f,o,l,r,a,h))return;const x=Math.floor(C()*4)+2;for(let z=0;z<x;z++){const n=v+(z+.5-x/2)*3.68,m=f+1.866,w=c+i*(.26+C()*.088);t.box(3815476,2.679,.306,3.591,e(n,f+.938,w)),t.box(6185314,2.39,1.702,3.33,e(n,m,w)),t.bar(3026737,.896,e(n,m+.837,w),e(n,m+.947,w));for(const g of[-1,1])t.bar(7696229,.097,e(n+g,m-.39,w),e(n+g,m-.39,c+.9))}const u=2+Math.abs(o)%2,M=o%2===0?-1.36:1.23;t.box(7035987,2.38*(u*2+1),.664,6.174,e(v+M,f+3.698,c-1.63)),t.box(3225146,2.39*(u*2+1),.244,5.883,e(v+M,f+4.096,c-1.63));for(let z=-u;z<=u;z++){const n=e(v+2.324*z+M,f+4.39,c-1.63);t.box(3358281,2.16,.61,5.53,n),t.box(o%2===0&&z===1?15974013:9015452,1.963,.66,5.14,n);for(let m=-1;m<=1;m++)t.box(4209721,2.164,.087,.119,n.clone().add(e(0,.357,1.4*m)))}if(o%3===1){for(const z of[-1,1]){const n=m=>e(v-s*.25,f+m,c+i*.311+z*1.936);t.box(8804163,2.373,5.481,1.757,n(3.542)),t.box(11115665,2.621,.521,2.097,n(6.363));for(const m of[-1,1])t.bar(8869959,.379,n(6.619).add(e(m*.554,0,0)),n(7.764).add(e(m*.554,0,0)))}return}const d=e(v-7,f+3.386,c+6.5);t.bar(7694170,.119,d,d.clone().setY(f+12),5);for(let z=0;z<3;z++)t.bar(6510405,.046,d.clone().add(e(-1.61,6.1+z*.64,0)),d.clone().add(e(1.61,6.1+z*.64,0)),4)}function Q1(t,p){for(let v=0;v<60;v++){const c=q*v/60;t.bar(2498073,v%5===0?.146:.071,p(c,v%5===0?3.61:4.29),p(c,4.66),5)}t.ball(3417625,p(0,0),.529,.529,.529,6)}function J1(t){const p=W(56802),v=[],c=[],s=[];for(let f=0;f<3;f++)for(let o=0;o<15;o++){const a=o*2.39996+f*1.73,l=.11+p()*.344,r=.066+p()*.078,h=e(Math.sin(a)*l,(p()-.31)*.37,Math.cos(a)*l),C=e(Math.sin(a),p()-.42,Math.cos(a)).normalize().multiplyScalar(r),y=e(Math.cos(a),p()-.51,-Math.sin(a)).multiplyScalar(r*.62),x=v.length/3,u=.576+p()*.71;for(const[M,d,z]of[[-.47,0,0],[.37,.83,.04],[.26,0,.255],[.53,-.96,0],[1.11,0,-.23]]){const n=h.clone().addScaledVector(C,M).addScaledVector(y,d);v.push(n.x,n.y+z*r,n.z),s.push(u*.57,u*.635,u*.39)}c.push(x,x+2,x+1,x,x+3,x+2,x+1,x+2,x+4,x+2,x+3,x+4)}const i=t.own(e0(v,void 0,c));return i.setAttribute("color",new M0(s,3)),i}function tt(t,p,v,c){const s=W(1684),i=t.own(p1(512,512,x=>{function u(M,d,z,n,m){const w=M+Math.cos(z)*n,g=d+Math.sin(z)*n;x.strokeStyle="#544b33",x.lineWidth=Math.max(1,m*1.52),x.beginPath(),x.moveTo(M,d),x.lineTo(w,g),x.stroke();for(let b=0;b<6-m;b++){if(s()<.2)continue;const k=5+s()*12;x.save();const j=1+s()*.6;x.translate(w+(s()-.5)*36,g+(s()-.5)*36),x.rotate(s()*q),x.fillStyle="rgb("+Math.round(58*j)+","+Math.round(67*j)+","+Math.round(31*j)+")",x.beginPath(),x.moveTo(0,-k),x.lineTo(k*.55,-.33*k),x.lineTo(k*.67,-k*.751),x.lineTo(k*.65,k*.244),x.lineTo(k*.78,k*.29),x.lineTo(0,k),x.lineTo(-k*.65,.18*k),x.lineTo(-k*.72,-k*.54),x.lineTo(-k*.31,-k*.32),x.fill(),x.restore()}if(m!==0)for(let b=-1;b<2;b++)u(w,g,z+.662*b+(s()-.5)*.42,n*(.54+s()*.32),m-1)}for(let M=0;M<8;M++)u(256,256,M*q/8,59+s()*14,3)}));i.colorSpace=t1;const f=l1.replace("  pos=(modelMatrix*p).xyz;",`
  vec3 centre=instanceMatrix[3].xyz;
  float gust=sin(time*1.95+centre.z*1.24+centre.y*.52);
  float breeze=sin(time*3.62+centre.x*1.48+centre.y);
  p.xz+=vec2(gust,breeze)*vec2(.057,.031)*smoothstep(1.5,5.5,p.y);
  pos=(modelMatrix*p).xyz;`),o=J1(t),a=N+`
   vec3 sunlitLeaf(vec3 pigment){
      float vein=noise21(pos.xz*2.75+pos.y*.87);
      float up=clamp(.38+.081*(pos.y-3.)+.23*vein,.1,1.);
      vec3 n=normalize(N);
      float sky=visibility(pos,n);
      float sun=sky*max(.0,dot(n,keyAxis));
      vec3 gaze=normalize(pos-cameraPosition);
      float scatter=pow(max(.0,dot(gaze,keyAxis)),3.);
      float light=sky*scatter*(.17+.72*vein);
      vec3 c=pigment*(vec3(.29,.415,.49)+vec3(.81,.83,.692)*(.42*up+sun*.55));
      c+=pigment.g*(vec3(.518,.277,.044)*light+vec3(.23,.134,.073)*sun);
      c+=vec3(.048,.026,.009)*max(0.,n.y)*light;
      return air(c);
   }
  `,l=`uniform float time;
`+f,r=R(t,v,c,a+`
  void main(){gl_FragColor=vec4(sunlitLeaf(C),1.);}
  `,{},{vertexShader:l,side:c0,vertexColors:!0}),h=W(2334),C=R(t,v,c,a+`
    uniform sampler2D sprigs;
    void main(){
      vec4 leaf=texture2D(sprigs,st);
      // Avoid the hard, straight edge of a bough seen edge-on.
      float edge=abs(dot(normalize(N),normalize(pos-cameraPosition)));
      float tip=1.-smoothstep(.42,.494,length(st-.5));
      if(leaf.a*tip*smoothstep(.016,.168,edge)<.407)discard;
      gl_FragColor=vec4(sunlitLeaf(leaf.rgb*C),1.);
    }`,{sprigs:{value:i}},{side:c0,vertexShader:l}),y=t.shape("tree-bough",()=>new K);return(x,u,M=!1)=>{if(Math.abs(x.z)>201)return;const d=Math.abs(x.z)<64,z=M?6:d?16:7;if(d&&M)for(let n=0;n<(x.y<1.7?1:3);n++){const m=x.y<1.7?.836:1.529,w=x.clone().add(e((h()-.5)*u,(h()-.5)*u,(h()-.5)*u));p.put(o,r,n===0?12560251:7571816,w,e(m*u,m*u,m*u),h()*q)}for(let n=0;n<z;n++){const m=n*2.399,w=n/z*2-1,g=e(Math.sin(m)*Math.sqrt(1-w*w),w,Math.cos(m)*Math.sqrt(1-w*w)),b=new a0().setFromUnitVectors(e(0,0,1),g),k=u*(d?.897:1.135)*(.88+s()*1.155);p.put(y,C,M?11913368:n%4?9482391:13347449,x.clone().addScaledVector(g,u*(.49+.473*s())),e(k,k,1),b)}}}function et(t,p,v){return R(t,p,v,`
    float line(vec2 q){
      float d=abs(q.x);
      float a=abs(q.x-abs(q.y-.33)*.69);
      return min(d,min(a,abs(abs(q.x)-.71*abs(q.y+.078))));
    }
    void main(){
      vec2 p=st-.5;
      float d=line(p);
      float vein=1.-smoothstep(.0,.016,d);
      float light=smoothstep(0.,.061,d);
      vec3 tex=texture2D(basalt,st).rgb;
      vec3 n=emboss(pos,normalize(N),tex.r*.009+vein*.0011,.61);
      float glint=pow(max(0.,dot(reflect(normalize(pos-cameraPosition),n),normalize(vec3(-.32,.75,-.39)))),13.);
      vec3 c=C*(.57+tex.r*(1.-light*.21))*(.63+.31*n.y+.13*n.z);
      c+=vein*vec3(.113,.086,.042)+vec3(.481,.391,.31)*glint;
      if(C.r<.17)c=vec3(.051,.046,.038);
      gl_FragColor=vec4(c,1.);
    }`,{},{side:c0})}const ot=N+`
void main(){
  vec3 n=normalize(N);
  vec2 q=pos.xz+pos.y;
  vec3 leaf=texture2D(basalt,q*.327).rgb;
  float a=.44+leaf.g*1.2;
  vec3 c=C*(.236+.43*max(0.,dot(n,keyAxis))+.228*n.y+.037*n.x)*a;
  c+=vec3(.997,.62,.222)*pow(max(0.,dot(n,normalize(vec3(.52,-.14,.91)))),5.)*a*.274;
  gl_FragColor=vec4(air(c),1.);
}`,at=N+`
void main(){
 vec2 uv=pos.xz*.053;
 vec3 t=texture2D(basalt,uv).rgb;
 float d=abs(pos.x+30.);
 float sun=visibility(pos,vec3(0.,1.,0.));
 float width=max(.01,fwidth(d))*.44;
 float w=mod(d,3.94);
 float path=1.-smoothstep(.14,.43,abs(abs(w-1.92)-.76));
 float wet=clamp(.17+.76*t.r+path*.16,.0,.95);
 vec3 c=t*.219+vec3(.096,.115,.168)*(.59+.41*sun);
 c*=1.-.13*path;
 float divider=1.-smoothstep(.042,.084+width,abs(d-.156));
 c+=divider*vec3(.418,.301,.098)*(.593+.64*t.r);
 float dashed=1.-smoothstep(.012,.084+width,min(w,3.94-w));
 float stripe=step(.56,fract((pos.z+12.)*.105));
 c+=dashed*stripe*vec3(.252,.223,.187)*step(.4,d)*(1.-smoothstep(.26,1.74,width));
 float s=length(vec2(d-11.,(fract(pos.z/29.+.5)-.5)*29.));
 c+=vec3(.42,.229,.106)*exp(-.142*s);
 float zebra=step(.56,fract(pos.x*.72))*step(.936,fract(pos.z/96.));
 c+=zebra*.19;
 vec3 eye=normalize(pos-cameraPosition);
 vec3 r=reflect(eye,normalize(vec3(.017*(t.g-.33),1.,.03*(t.b-.31))));
 c+=wet*vec3(.071,.089,.114)*pow(1.-max(.0,-eye.y),2.);
 c+=vec3(.946,.711,.373)*pow(max(.0,dot(r,keyAxis)),83.)*.427*wet;
 c*=vec3(.683,.712,.821)+sun*vec3(.423,.324,.2);
 gl_FragColor=vec4(air(c),1.);
}`;function st(t,p,v,c,s,i){const f=W(31548),o=new U(t,i),a=E1(o,v,c),{facade:l,carved:r}=a,h=R(t,v,c,ot),C=tt(t,o,v,c),y=R(t,v,c,N+`
  void main(){
    vec3 n=normalize(N);
    float grain=triPlanar(basalt,pos*.921,n).g;
    float cut=abs(fract((pos.z+.26)*.957)-.5);
    float seam=smoothstep(.002,.021,cut);
    vec3 p=emboss(pos,n,.006*seam+.009*grain,.67);
    vec3 r=reflect(normalize(pos-cameraPosition),p);
    float wet=pow(max(.0,dot(r,normalize(vec3(.16,.71,-.68)))),9.);
    vec3 c=C*(.51+.81*grain)*(.51+.29*p.y+.14*abs(p.z));
    c+=vec3(.56,.684,.872)*(.116*max(0.,r.y)+.2*wet);
    c+=vec3(.624,.343,.18)*exp(-length(vec2(pos.z+3.39,pos.x-3.35))*.97);
    gl_FragColor=vec4(air(c*(.22+.78*seam)),1.);
  }`),x=R(t,v,c,at),u=R(t,v,c,N+`
  uniform sampler2D district;
  void main(){
   if(length(pos.xz-vec2(1.82,0.))<1.)discard;
   vec3 c=texture2D(basalt,pos.xz*.015).rgb;
   float n=noise21(pos.xz*.042);
   vec2 uv=mat2(.982,.19,-.19,.982)*pos.xz*.0021;
   vec3 aerial=texture2D(district,uv).rgb;
   c=vec3(.036,.058,.086)*(.63+.61*n)+aerial*vec3(.751,.811,.892);
   float bank=smoothstep(12.,102.,abs(pos.x));
   c*=.734+.266*bank;
   // Pools of light follow the gaps between city blocks and the bend
   // of the Pudong bank. Far offices get the same light in the reflection.
   float dz=min(0.,pos.z+156.);
   float east=431.55+dz*dz*.000207+46.*sin(.0027*pos.z);
   float x=pos.x-east;
   c*=.61+.39*smoothstep(0.,30.,abs(x));
   float quay=exp(-abs(x-26.)*.129);
   float path=abs(fract(pos.z/25.+.04)-.5);
   float pool=(.32+.68*exp(-path*path*23.))*exp(-abs(x-24.)*.082);
   c+=vec3(.857,.423,.092)*pool;
   c+=vec3(1.,.772,.345)*quay*exp(-abs(fract(pos.z*.125)-.5)*13.);
   vec2 roads=abs(fract(vec2(x,pos.z)/vec2(85.,84.)+.19)-.5);
   float fine=exp(-min(roads.x,roads.y)*32.)*step(2.,x)*.45;
   c+=vec3(.673,.294,.101)*fine*(.36+.93*n);
   gl_FragColor=vec4(air(c),1.);
  }`,{district:{value:v.courts??v.basalt}});for(const d of[-1,1]){const z=[],n=[];for(let m=0;m<=155;m++){const w=-2876+25*m,g=(d<0?t0:X)(w),b=z.length/3;z.push(g,-.107,w,g+1982*d,-.12,w),m&&(d<0?n.push(b-2,b-1,b+1,b+1,b,b-2):n.push(b-2,b,b+1,b+1,b-1,b-2));const k=(d<0?t0:X)(w+25),j=e(g,-1.58,w),D=e(k,-1.58,w+25);if(o.beam(5000272,.43,2.92,j,D),d<0&&w>-186&&w<268?(o.beam(5657683,.637,.196,j.clone().setY(.015),D.clone().setY(.015),y),o.beam(6775392,.673,.047,j.clone().setY(.134),D.clone().setY(.134),y)):o.beam(9077363,.51,.39,j.clone().setY(.015),D.clone().setY(.015)),d>0||w<-175||w>243){const P=e(g+d,6,w);o.bar(4605269,.171,e(g+d,0,w),P,5),o.ball(16767626,P,.35,.63,.35,6),s.add(P,14,16753748,1.07)}if(d>0){o.beam(8483945,18,.39,e(g+8,.026,w),e(k+8,.026,w+25));for(let F=0;F<4;F++){const S=3+3.1*f();o.ball(5398597,e(g+13+f()*4,4,w+6*F),S,S,S,6,h)}const P=(F,S)=>e(g+(k-g)*F/25+.28,S,w+F);if(o.beam(15769681,.63,.72,P(0,-.51),P(25,-.51)),s.add(e(g+1,.4,w+10),13,16756321,1.08),w>-1610&&w<570){for(let F=0;F<3;F++){const S=P(4+8*F,1.82);s.add(S,21.1,16750135,.89+.33*Math.cos(w)),s.add(S.clone().add(e(18.2,4.96,2)),23,16758088,1.05)}if(w%7===0||w%7===-2){const F=P(11,4.93).add(e(34,0,0));o.box(4801617,16,10,22,F),o.box(16755288,16.4,1.61,22.5,F.clone().add(e(0,2.1,0))),o.box(6841186,17,.93,23.4,F.clone().add(e(0,4.83,0)))}}}}p.add(new $(t.own(e0(z,void 0,n)),u))}o.box(5068642,25,.11,1400,e(-30,-.026,71),0,x);for(let d=-15;d<23;d++){const z=29*d;for(const n of[-1,1])o.bar(4539981,.112,e(-30+n*11,0,z),e(-30+n*11,8,z),5),o.bar(4539981,.101,e(-30+n*11,8,z),e(-30+n*8,8,z),5),s.add(e(-30+n*8,7.81,z),14.83,16756039,1.43)}G1(o,s),Y1(o,C,h),L1(o,C),X1(o,s,h,y);const M=16761452;for(let d=-14;d<=11;d++){const z=d*57-35,n=d===-1,m=d===2,w=n||m?55:38+12*f(),g=n?29:m?25:18+f()*18,b=-47-w*.5,k=46+f()*7;if(O1(o,s,a,b,z,w,k,g,d),K1(o,s,b,z,w,k,g,d,y,r,l,h),m){const j=D=>e(b+6,g+D,z);o.bar(12031855,19,j(0),j(8),32,r),o.ball(5863270,j(8),17.8,13,17.8,48,r);for(const[D,P,F]of[[7.8,19.98,1.31],[9.14,18.15,.57],[18.66,9.76,.48],[20.47,5.92,.97],[23.85,4.94,.62]])o.bar(12691849,P,j(D),j(D+F),40,r),o.bar(6575432,P+.12,j(D),j(D+.28),40,r);for(let D=0;D<18;D++){const P=q*D/18,F=(A,_)=>j(A).add(e(Math.sin(P)*_,0,Math.cos(P)*_)),S=A=>F(8+13.24*Math.sin(A),17.96*Math.cos(A));for(let A=0;A<9;A++)o.bar(11766104,.231,S(.151*A),S(.151*(A+1)),6,r);for(let A=1;A<11;A++){const _=17.847*Math.cos(A*.098),V=8.126+13.073*Math.sin(A*.098),B=P+q/18,G=P+q/36,Z=L=>j(V).add(e(_*Math.sin(L),0,_*Math.cos(L)));o.bar(6124385,.085,Z(P),Z(G),5,r),o.bar(6124385,.085,Z(G),Z(B),5,r)}o.bar(7361848,.493,F(20,4.1),F(24,4.1),6),o.bar(4537141,.741,F(1,18.31),F(7.75,18.31),6),o.box(16760162,1.21,2,.66,F(5.56,18.97),P)}for(const D of[-1,1]){const P=j(0).add(e(19,0,D*21));o.box(12231559,5.555,3.503,5.772,P.clone().setY(g+1.765),0,r),Z0(o,r,P.clone().setY(g+.391),.59,!0),s.add(P.clone().setY(g+7.681),6.511,16759635,.647)}o.bar(12552272,3.72,j(20),j(25),18,r),o.ball(5730400,j(25),4.45,3.46,4.45,24,r),o.collar(11371594,j(28.1),e(0,1,0),1,[[1.31,0],[1.29,.25],[.827,.437],[.79,.759],[.54,1.125],[.373,3.36],[.698,3.55],[.691,3.843],[.416,4.128],[.194,5.31]],16,r),o.ball(11636306,j(32.819),.8,.855,.8,12,r),o.bar(5721410,.082,j(33.227),j(36.14),6),o.bar(4667694,.066,j(34.289).add(e(-1.327,0,0)),j(34.289).add(e(1.35,0,0)),6);for(let D=0;D<18;D++){const P=q*D/18,F=j(8).add(e(Math.sin(P)*18,0,Math.cos(P)*18));s.add(F,23,16623427,.84),o.bar(15123352,.931,F.clone().setY(g+1),F)}s.add(j(24),26,16753741,.83)}else if(n){const j=D=>e(-57,D,z);o.box(13019004,19,54,18,j(27),0,l),o.box(11634261,15,14,15,j(61));for(const D of[-1,1])for(const P of[-1,1])o.box(15123864,1.61,15.32,1.61,j(59.87).add(e(7.472*D,0,7.472*P))),o.box(8411193,1.83,.68,1.82,j(64.823).add(e(7.472*D,0,7.472*P)));for(const D of[34,46,53,66]){o.box(14398083,21,1.3,20,j(D));for(const P of[-1,1])s.add(j(D+.71).add(e(10.55,0,P*9)),17,16756308,.91)}for(let D=0;D<4;D++){const P=q*D/4,F=A=>j(60).add(e(A*Math.cos(P),0,A*Math.sin(P))),S=(A,_)=>F(8.2).add(e(Math.sin(P)*_*Math.cos(A),Math.sin(A)*_,-Math.cos(P)*_*Math.cos(A)));o.bar(3681058,5.5,F(7.453),F(7.87),48),o.bar(16768929,4.85,F(7.87),F(8.13),48),Q1(o,S),o.bar(1051912,.215,F(8.2),S(2.25,3.9),5),o.bar(1051912,.275,F(8.2),S(.82,2.57),5)}o.box(9466197,18.1,.91,18.1,j(67.53),0,r),o.box(5523781,16.9,1.09,16.9,j(68.3),0,r),o.bar(7824980,6.9,j(67),j(73),8,r);for(let D=0;D<16;D++){const P=q*D/16,F=S=>j(S).add(e(6.994*Math.sin(P),0,6.994*Math.cos(P)));o.bar(14926490,.528,F(68.82),F(73.79),8,r),s.add(F(70.42),5.16,15308612,.62)}o.bar(11243640,7.67,j(73.4),j(74.68),8,r),o.ball(5663844,j(74.91),6.67,3.28,6.67,12,r),o.bar(M,.814,j(77.977),j(78.42)),o.bar(13809013,.17,j(75),j(87)),s.add(j(78.6),9,16757811,.69)}}return o.bake(p),U1(t,p,v,c,i)}function nt(t){const p=t.count,v=t.instanceColor,c=t.instanceMatrix,s=c.array.slice(),i=v.array.slice(),f=new Float32Array(p*4),o=new H,a=new e1,l=new o1;t.geometry.boundingBox||t.geometry.computeBoundingBox(),t.boundingSphere||t.computeBoundingSphere();for(let y=0;y<p;y++)t.getMatrixAt(y,o),a.copy(t.geometry.boundingBox).applyMatrix4(o),a.getCenter(l),l.toArray(f,y*4),f[y*4+3]=l.distanceTo(a.max)+.158;const r=Int32Array.from({length:p},(y,x)=>x);v.setUsage(w0),c.setUsage(w0);const h=new H,C=new a1;return y=>{C.setFromProjectionMatrix(h.multiplyMatrices(y,t.matrixWorld));let x=0,u=!1;const M=C.planes;t:for(let d=0;d<p;d++){const z=f[d*4],n=f[d*4+1],m=f[d*4+2],w=-f[d*4+3];for(let g=0;g<6;g++){const b=M[g],k=b.normal;if(k.x*z+k.y*n+k.z*m+b.constant<w)continue t}if(r[x]!==d){const g=d*16,b=x*16;for(let k=0;k<16;k++)c.array[b+k]=s[g+k];for(let k=0;k<3;k++)v.array[x*3+k]=i[d*3+k];r[x]=d,u=!0}x++}if(t.count=x,u)for(const d of[c,v]){const z=Math.max(d.updateRanges[0]?.count??0,x*d.itemSize);d.clearUpdateRanges(),d.addUpdateRange(0,z),d.needsUpdate=!0}}}function ct(t){const p=[];t.traverse(c=>{!(c instanceof u0)||!c.userData.stock||c.count<22||!c.instanceColor||c.morphTexture||Object.values(c.geometry.attributes).some(s=>s instanceof f0)||p.push(nt(c))});const v=new H;return c=>{v.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);for(const s of p)s(v)}}const{sin:J,cos:h0,max:_0,sqrt:rt}=Math;function it(t,p,v){const c=new U(t,v),s=10,i=(o,a,l)=>{const r=(o+a)*q/s,h=.644*l*(1-.033*J(Math.PI*a));return e(J(r)*h,.974-.24*l*l-.044*l+.034*J(Math.PI*a)*l*l,h0(r)*h)},f=t.shape("umbrella-gore",()=>{const o=[],a=[];for(let l=0;l<7;l++)for(let r=0;r<6;r++){o.push(...i(0,r/5,l/6).toArray());const h=l*6+r;l!==6&&r!==5&&a.push(h,h+6,h+1,h+1,h+6,h+7)}return e0(o,void 0,a)});c.bar(3024933,.008,e(0,-.106,0),e(0,1.035,0)),c.bar(7951173,.018,e(0,-.161,0),e(0,.07,0)),c.ball(10847328,e(0,1.013,0),.017,.046,.017,6);for(let o=0;o<s;o++){c.put(f,v,[11811369,9451304,11879732,10763822][o%4],e(),e(1,1,1),o*q/s);for(let a=0;a<6;a++)c.bar(7939352,.004,i(o,0,a/6),i(o,0,(a+1)/6),5),c.bar(14649957,.004,i(o,a/6,1),i(o,(a+1)/6,1),5);c.bar(5323320,.006,e(0,.534,0),i(o,0,.72),5),c.ball(4339514,i(o,0,1),.01,.019,.01,5)}c.bake(p)}function lt(t,p,v,c){const s=R(t,v,c,N+`
  void main(){
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    float sun=visibility(pos,n);
    float direct=max(0.,dot(n,keyAxis));
    float rim=pow(1.-abs(dot(n,normalize(cameraPosition-pos))),3.);
    vec3 c=C*(vec3(.36,.412,.504)+vec3(.944,.727,.493)*sun*direct+n.y*.086);
    c+=C*vec3(.732,.453,.129)*max(0.,dot(-n,keyAxis))*.44;
    c+=vec3(.619,.393,.22)*rim*max(.13,direct);
    gl_FragColor=vec4(air(c),1.);
  }`,{},{side:c0}),i=O(p);i.userData.dynamic=!0;const f=O(i),o=O(f),a=O(o,-.15,1.104,-.147);it(t,a,s);const l=12032884,r=3027774,h=2630698,C=9987408,y=new U(t,s),x=[[.04,.597],[.212,.597],[.218,.621],[.193,.853],[.159,1.087],[.185,1.229],[.191,1.312],[.167,1.353],[.093,1.407],[.08,1.431]],u=t.shape("trench-coat",()=>new s1(x.map(([P,F])=>new x0(P,F)),18));y.put(u,s,l,e(),e(1,1,.723)),y.ball(C,e(0,1.53,-.021),.096,.131,.108),y.ball(3746339,e(0,1.567,.018),.108,.132,.114),y.ball(h,e(.04,1.509,.116),.059,.059,.054,7),y.ball(9979703,e(0,1.396,0),.136,.072,.111),y.ball(6439988,e(0,1.049,0),.167,.04,.121),y.bar(5915186,.017,e(-.134,1.369,.074),e(.156,.93,.13)),y.ball(5584937,e(.176,.882,.119),.105,.137,.067),y.box(7750449,.188,.086,.045,e(.178,.908,.166)),y.box(14127444,.031,.027,.044,e(.166,.878,.169)),y.bar(l,.072,e(-.166,1.304,0),e(-.246,1.019,.026)),y.bar(l,.064,e(-.246,1.019,.026),e(-.157,1.097,-.139)),y.ball(C,e(-.148,1.102,-.147),.043,.054,.043),y.bake(o);const M=O(o,.178,1.298,0),d=new U(t,s);d.bar(l,.069,e(),e(.05,-.286,.021)),d.ball(l,e(.05,-.281,.02),.069,.082,.071),d.bar(l,.059,e(.05,-.277,.021),e(.063,-.509,-.081)),d.ball(C,e(.057,-.565,-.101),.036,.068,.047),d.bake(M);const z=t.own(new u0(t.shape("wool-trousers",()=>new r0(.91,.65,1,10)),s,4)),n=t.own(new u0(t.shape("loafers",()=>new n1(1,9,6)),s,2));f.add(z,n);for(let P=0;P<4;P++)z.setColorAt(P,new C0().setHex(r,j0)),P<2&&n.setColorAt(P,new C0().setHex(h,j0));for(const P of[z,n])P.boundingSphere=new B0(e(0,.5,0),.96),P.instanceMatrix.setUsage(w0);const m=new H,w=new a0,g=e(1,0,0),b=e(0,1,0),k=(P,F,S,A)=>{const _=F.clone().sub(S),V=_.length();m.compose(F.clone().lerp(S,.5),w.setFromUnitVectors(b,_.normalize()),e(A,V+.034,A)),z.setMatrixAt(P,m)},j=R(t,v,c,`
   void main(){
    vec2 d=st-.5;
    float a=1.-smoothstep(.0,.5,length(d));
    gl_FragColor=vec4(.023,.015,.019,.47*a);
   }`,{},{transparent:!0,depthWrite:!1}),D=new $(t.own(new K(1.18,1.09)),j);return D.rotation.x=-Math.PI/2,D.position.y=.017,f.add(D),P=>{const F=P-3.55;f.position.set(-3.644+.091*J(F),0,1.083-F*1.287);const S=F*1.018;o.position.y=.019*J(S*q*2-.43),o.rotation.y=.082*J(S*q),M.rotation.x=.286*h0(S*q),a.rotation.z=-.191+.042*J(P*4.3),a.rotation.x=.107+.043*h0(S*q);for(let A=0;A<2;A++){const _=(S+A*.5+8)%1,V=_0(0,(_-.55)/.45),B=_<.55?(_-.275)*1.264:.3476*h0(V*Math.PI),G=.128*J(V*Math.PI),Z=A?.086:-.086,L=e(Z,.818+o.position.y,0),Q=e(Z,.082+G,B),s0=Q.clone().sub(L),b0=rt(_0(1e-5,.424**2-s0.lengthSq()*.25)),k0=Q.clone().lerp(L,.5).addScaledVector(e(0,-s0.z,s0.y).normalize(),b0);k(A*2,L,k0,.097),k(A*2+1,k0,Q,.076),m.compose(e(Z,.061+G,B-.046),w.setFromAxisAngle(g,-.43*J(V*Math.PI)),e(.064,.062,.139)),n.setMatrixAt(A,m)}n.instanceMatrix.needsUpdate=z.instanceMatrix.needsUpdate=!0}}function ft(t,p,v,c){const s=[],i=[],f=[],o=(u,M,d,z)=>(s.push(u,M,d),f.push(z,z*.986,z*.977),s.length/3-1),a=[[.352,.033,.112,.008,.547],[.19,.01,.062,.036,.728],[.08,.011,.08,.079,.743],[-.041,.018,.092,.086,.946],[-.112,.046,.064,.063,.873],[-.172,.081,.054,.054,.896],[-.216,.085,.046,.043,.96],[-.235,.079,.017,.018,.38],[-.308,.075,.004,.005,.21]];for(const[u,[M,d,z,n,m]]of a.entries())for(let w=0;w<9;w++){const g=w*q/9,b=o(z*Math.sin(g),d+n*Math.cos(g),M,m);u&&w&&i.push(b-10,b-1,b,b,b-9,b-10),u&&w===8&&i.push(b-9,b,b-8,b-8,b-17,b-9)}const l=[[.047,-.099,.163,.031,.782],[.182,-.116,.145,.049,.717],[.317,-.119,.104,.081,.672],[.405,-.152,.077,.081,.792],[.473,-.107,.049,.047,.824],[.555,-.049,.063,.024,.819],[.624,.018,.096,-.013,.57],[.708,.082,.143,-.036,.12],[.777,.149,.164,-.024,.156]];for(const u of[-1,1])for(const[M,[d,z,n,m,w]]of l.entries())for(let g=0;g<3;g++){const b=o(u*d,m+(g===1?.021:0),z+(n-z)*g*.5,g===2?w*.91:w);!M||!g||(u===1?i.push(b-4,b-3,b,b,b-1,b-4):i.push(b-4,b-1,b,b,b-3,b-4))}const r=t.own(e0(s,void 0,i));r.setAttribute("color",new M0(f,3));const h=R(t,v,c,N+`
    void main(){
      vec3 n=normalize(N);
      float direct=abs(dot(n,keyAxis));
      vec3 c=C*(vec3(.47,.498,.567)+vec3(.943,.837,.683)*direct);
      c+=vec3(.286,.173,.072)*smoothstep(.33,.9,direct);
      gl_FragColor=vec4(air(c),1.);
    }
  `,{},{side:c0,vertexColors:!0,vertexShader:`
    attribute vec4 flight;
    uniform float time;
    varying vec3 pos,N,C,localP,extent;
    varying vec2 st;
    mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      float dt=time-2.72;
      float p=flight.x*dt+flight.y;
      float thrust=.25+.75*smoothstep(.04,.74,cos(4.9*dt+flight.y));
      float elbow=.145+.537*sin(p)*thrust;
      float wrist=-.154+(.431*sin(p-1.276)-.137)*thrust;
      vec3 point=position,n=normal;
      float side=sign(point.x);
      if(abs(point.x)>.124){
        if(abs(point.x)>.408){
          vec2 pivot=vec2(side*.405,.081);
          point.xy=turn(wrist*side)*(point.xy-pivot)+pivot;
          n.xy=turn(wrist*side)*n.xy;
        }
        point.xy=turn(elbow*side)*point.xy;
        n.xy=turn(elbow*side)*n.xy;
      }
      float roll=flight.z+.134*sin(dt*4.17+flight.y);
      point.xy=turn(roll)*point.xy;
      n.xy=turn(roll)*n.xy;
      point.y+=dt*flight.w+.043*sin(p-2.211);
      point.z-=dt*12.1;
      localP=position;extent=vec3(1.);st=uv;C=color;
      mat4 m=modelMatrix*instanceMatrix;
      pos=(m*vec4(point,1.)).xyz;
      N=normalize(mat3(m)*n);
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`}),C=[[-23.7,40.91,65.48,-.721,1.081,.172],[-17.33,44.76,59.3,-.913,1.051,-.171],[-10.11,41.83,53.2,-.683,.93,.074],[-10.17,47.18,55.1,-.876,1.03,.219],[.692,8.728,27.479,-.423,1.085,-.23],[3.811,10.95,25.43,-.521,1.092,.157],[7.12,13.11,16.2,-.394,.976,.132],[17.52,18.21,12.11,-.443,1.02,-.23]],y=t.own(new u0(r,h,C.length)),x=[];C.forEach(([u,M,d,z,n,m],w)=>{const g=new a0().setFromAxisAngle(e(0,1,0),z),b=new H().compose(e(u,M,d),g,e(n,n,n));y.setMatrixAt(w,b),x.push(17.45+Math.cos(w*4.07)*1.855,w*1.334-2.67,m,1.21*Math.sin(7.1*w)-.551)}),r.setAttribute("flight",new f0(new Float32Array(x),4)),y.userData.dynamic=!0,y.boundingSphere=new B0(e(3,26,37),76),p.add(y)}function pt(t){const p=[[-18.4,3.01],[-17,3.96],[-14,4.346],[-3,4.465],[9,4.379],[12,4.143],[15,3.346],[17,2.013],[18.4,.96],[19.48,.083]],v=(s,i,f)=>{const[o,a]=p[s],l=Math.max(0,(o-9)*.098)**2,r=a*[.743,.952,1,1.014,.99][f];return e(i*r,[-1.23,.24,1.526,1.737,1.946][f]+l*.916,o-(f===0?2.08:f===1?1.27:0)*l)},c=[7940641,2110792,10307877,14140838,8942950];for(let s=0;s<5;s++){let i=function(a,l,r,h){for(const C of[a,l,r,a,r,h])f.push(C.x,C.y,C.z)};const f=[];for(let a=1;a<p.length;a++)if(s===4)i(v(a-1,-1,4),v(a,-1,4),v(a,1,4),v(a-1,1,4));else for(const l of[-1,1]){const r=l===1?a-1:a,h=l===1?a:a-1;i(v(r,l,s),v(r,l,s+1),v(h,l,s+1),v(h,l,s))}s===4&&i(v(0,1,0),v(0,-1,0),v(0,-1,4),v(0,1,4));const o=t.kit.shape("hull"+s,()=>e0(f));t.put(o,t.metal,c[s],e(),e(1,1,1))}for(const s of[-1,1])for(let i=1;i<p.length;i++){const f=v(i,s,4),o=v(i-1,s,4);t.bar(1844269,.127,f,o,6),t.bar(12302244,.055,f,o.clone().setY(o.y+.851),5);for(const a of[.487,.911])t.bar(13351077,.069,f.clone().setY(f.y+a),o.clone().setY(o.y+a),5);t.bar(13156016,.063,f,f.clone().setY(f.y+.934),5)}}function dt(t,p,v){const c=U0.map(([s,i,f],o)=>{const a=O(p,t0(i)+s,g0,i);a.userData.dynamic=!0;const l=new U(t,v),r=new o0,h=[12565939,14210757,11975615][o%3],C=[4547190,1790559,8139045][o%3],y=2568765,x=[16764561,13079125,5391679,13997138,16768921];pt(l),l.box(h,7.086,2.326,26.992,e(0,3.062,-1.135)),l.box(y,7.164,1.177,26.213,e(0,3.223,-.887)),l.box(C,7.352,.211,27.117,e(0,2.69,-1.078)),l.box(h,7.827,.291,27.851,e(0,4.25,-1.109)),l.box(7433832,7.221,.125,24.486,e(0,4.439,-1.694)),l.box(h,6.117,2.088,10.594,e(0,5.292,4.719)),l.box(y,6.221,1.042,10.461,e(0,5.694,4.957)),l.box(h,6.718,.186,11.254,e(0,6.29,4.687)),l.box(C,6.772,.127,11.381,e(0,6.394,4.695)),l.box(C,5.96,.373,11.222,e(0,5.238,-6.787));for(const u of[-1,1]){for(let d=-6;d<=6;d++){const z=d*1.867-1.247,n=x[(d+17+o)%5];l.box(n,.067,.918,1.467,e(u*3.612,3.262,z)),l.box(h,.139,1.315,.109,e(u*3.61,3.213,z+.881)),(n===16764561||n===16768921)&&r.add(e(u*3.723,3.261,z),4.827,16493914,.627)}for(let d=0;d<7;d++){const z=.516+d*1.462;l.box(d%3?8561839:14464377,.032,.714,1.277,e(u*3.121,5.62,z)),l.box(h,.083,1.06,.079,e(u*3.154,5.743,z+.701))}l.box(16702097,.074,.068,27.419,e(u*3.901,4.182,-.993));for(let d=0;d<8;d++)l.bar(h,.056,e(u*2.865,4.348,-12+d*1.49),e(u*2.91,5.186,-12+d*1.49),5);for(let d=0;d<3;d++){const z=-11+d*9.413,n=m=>e(u*3.749,3.203+.349*Math.cos(m),z+.349*Math.sin(m));for(let m=0;m<12;m++)l.bar(m%3?12801564:15325108,.107,n(m*q/12),n((m+1)*q/12),5)}const M=u<0?16732209:6748593;l.ball(M,e(u*3.174,6.653,8.216),.156),r.add(e(u*3.174,6.69,8.216),4.265,M,.679)}for(let u=-2;u<=2;u++)l.box(u%2?8874834:15646343,1.032,.832,.064,e(u*1.2,5.622,10.225)),l.box(h,.112,1.169,.078,e(u*1.2+.557,5.693,10.307));return l.bar(11710631,.127,e(0,6.4,4),e(0,10.65,4)),l.bar(h,.068,e(-1.106,9.419,4),e(1.106,9.419,4)),l.bar(h,.076,e(0,6.446,2.517),e(0,8.113,2.517)),l.box(13421251,1.48,.204,.188,e(0,8.23,2.517),.48),l.ball(14670548,e(.974,6.857,1.492),.464,.489,.462),l.ball(15334143,e(0,10.67,4),.144),r.add(e(0,10.741,4),6.723,11459583,.917),l.bake(a),r.bake(t,a),u=>{const M=i+G0(u)*f,d=(t0(M+1)-t0(M-1))*.5;a.rotation.set(.0047*Math.sin(1.62*u+i),(f<0?d1:0)+Math.atan(d),.016*Math.sin(1.73*u+s),"YXZ"),a.position.set(t0(M)+s,g0+.097*Math.sin(2.13*u+s),M)}});return s=>c.forEach(i=>i(s))}const vt=`
uniform sampler2D casting;
void main(){
  vec3 eye=normalize(cameraPosition-pos);
  vec3 norm=normalize(N);
  vec2 uv=st;
  vec2 dx=vec2(.0028,0.);
  vec2 relief=texture2D(casting,uv).rg;
  float h=relief.r;
  float a=texture2D(casting,uv-dx).r;
  float b=texture2D(casting,uv+dx).r;
  float d=texture2D(casting,uv-dx.yx).r;
  float e=texture2D(casting,uv+dx.yx).r;
  // Sample the bevel in the local tangent frame. Its highlights then follow
  // the hinged plate, including the backs of the letters near grazing angles.
  vec3 dp=dFdx(pos),dq=dFdy(pos);
  vec2 ds=dFdx(uv),dt=dFdy(uv);
  float orient=sign(ds.x*dt.y-ds.y*dt.x);
  vec3 tangent=normalize(dp*dt.y-dq*ds.y)*orient;
  vec3 bitangent=normalize(dq*ds.x-dp*dt.x)*orient;
  float m=texture2D(steel,uv*1.377).r;
  vec3 granite=texture2D(basalt,uv*1.88).rgb;
  float wear=granite.r*1.31+m*.72;
  vec3 n=emboss(pos,norm,wear*.009,.83);
  vec3 slope=tangent*(a-b)+bitangent*(d-e);
  n=normalize(n+slope*1.17);
  vec3 r=reflect(-eye,n);
  float patina=clamp(wear*.94-.19+h*.47,.0,1.);
  vec3 iron=mix(vec3(.036,.047,.068),vec3(.318,.253,.211),patina);
  iron+=vec3(.376,.276,.158)*relief.g;
  float ao=clamp(1.+(h*4.-a-b-d-e)*1.12,.106,1.11);
  float fres=pow(max(.0,1.-max(.0,dot(n,eye))),2.);
  float key=max(.0,dot(n,normalize(vec3(-.07,.44,-.91))));
  float glint=pow(max(0.,dot(r,normalize(vec3(-.237,.49,-.42)))),17.);
  float sky=pow(max(0.,dot(r,normalize(vec3(.318,.826,.368)))),7.);
  vec3 c=iron*ao*(.392+key*.449+.141*abs(n.y)+.641*h);
  c+=vec3(.993,.607,.247)*(.638*glint+max(.0,dot(n,vec3(-.57,.35,-.164)))*.167)*(.092+h)*ao;
  c+=vec3(.554,.667,.876)*(.08*max(.0,r.y)+fres*.149+sky*.31)*(.27+wear)*ao;
  c*=1.-.29*smoothstep(.397,.49,length(uv-.5));
  c+=.126*relief.g*vec3(.983,.687,.32);
  gl_FragColor=vec4(c,1.);
}`,ht=`
void main(){
 vec3 n=normalize(N),eye=normalize(cameraPosition-pos);
 float s=triPlanar(basalt,pos*3.,n).g;
 vec3 g=triPlanar(steel,pos*.732,n);
 n=emboss(pos,n,s*.0015+g.r*.0044,.83);
 vec3 r=reflect(-eye,n);
 float f=pow(max(.0,1.-dot(n,eye)),2.);
 float a=max(.0,dot(r,normalize(vec3(-.332,.919,-.51))));
 float t=max(.0,dot(r,normalize(vec3(.4,-.3,-.471))));
 float inside=1.-smoothstep(-.62,.0,pos.y);
 vec3 base=C*(.312+g.r*.912+s*.766)*(.673+.167*n.y+.122*n.z);
 base+=vec3(.446,.567,.796)*(.235*max(0.,r.y)+pow(a,9.)*.523+f*.185);
 base+=vec3(1.,.529,.146)*(.76*pow(t,8.)+.103*max(0.,r.z));
 base=mix(base,base*(vec3(.223,.287,.362)+.49*vec3(1.,.533,.227)*exp(-abs(mod(-pos.y+.31,2.51)-1.255)*1.661)),inside);
 if(C.r>.943)base=C*1.52;
 gl_FragColor=vec4(base,1.);
}`;function mt(t,p,v,c,s,i){const f=O(p,.902,.046,0),o=O(f,-.902,0,0),a=e(0,1,0),l=v1(t),r=R(t,v,c,vt,{casting:{value:l}}),h=new U(t,s),C=new U(t,s);h.bar(5523776,.867,e(0,-.034,0),e(0,.035,0),96);for(const y of[-1,1]){const x=new $(t.shape("engraving",()=>new c1(.856,100)),r);x.position.y=y*.036,x.rotation.x=-y*Math.PI/2,y<0&&x.rotateZ(Math.PI-.701),o.add(x);for(let u=0;u<12;u++){const M=(u+.5)*q/12,d=e(.758*Math.sin(M),.037*y,.758*Math.cos(M));h.bar(9793618,.0192,d,d.clone().addScaledVector(a,.0122*y),6)}h.collar(6707270,e(0,.036*y,0),a,.851,[[.99,-.006],[1,-.006],[1,.006],[.989,.008],[.98,0],[.99,-.006]],88)}h.bake(o),C.collar(5523001,e(),a,1,[[1.055,-.123],[1.055,.003],[1.037,.019],[.906,.019],[.883,.012],[.849,-.017],[.838,-.117],[.87,-.16],[1.055,-.123]],108),C.collar(16745240,e(),a,1,[[.851,-.003],[.849,-.008],[.844,-.006],[.844,.002],[.851,-.003]],108),C.collar(3419429,e(),a,1,[[.969,.019],[.968,.021],[.962,.021],[.961,.019]],108);for(let y=0;y<24;y++){const x=q*y/24,u=.999,M=e(Math.sin(x)*u,.018,Math.cos(x)*u);C.bar(11901030,.025,M,M.clone().setY(.038),6),y%2===0&&i.add(e(.841*Math.sin(x),-.01,.841*Math.cos(x)),.313,16740633,.177)}for(const y of[-1,1])C.box(5654594,.201,.034,.147,e(.961,.044,.208*y)),C.bar(9008220,.053,e(.903,.052,.15*y),e(.903,.052,.287*y),16),C.bar(4668982,.041,e(.903,.052,.287*y),e(.903,.052,.307*y),8),C.bar(9201477,.059,e(.903,.052,.134*y),e(.903,.052,.153*y),16);return C.bar(7427130,.041,e(.903,.052,-.225),e(.903,.052,.225),18),C.bake(p),f}const n0=e(1.82,0,0),xt=N+`
uniform mat4 projection;
uniform sampler2D reflected;
uniform float lampView;
void main(){
  vec2 p=pos.xz-vec2(1.82,.0);
  float radius=length(p);
  if(radius<.922)discard;
  vec3 eye=normalize(cameraPosition-pos);
  float dist=distance(pos,cameraPosition);
  vec3 stoneRGB=texture2D(stone,(p.yx+.629)/4.8).rgb;
  vec3 grit=texture2D(basalt,p*1.92).rgb;
  float h=luma(stoneRGB);
  float rain=noise21(p*1.11)*.69+noise21(p*6.1)*.16+.19*grit.r+.134*noise21(p*16.);
  float lantern=1.-smoothstep(.42,1.41,length(p-vec2(.18,-1.7)));
  rain+=lantern*.42;
  float wet=smoothstep(.389,.662,rain);
  float seam=smoothstep(.068,.33,h);
  vec2 cell=p*1.31;
  vec2 seed=floor(cell);
  vec2 f=fract(cell)-.3-.33*vec2(hash21(seed),hash21(seed+91.5));
  float age=fract(time*.885+hash21(seed-23.));
  float drop=length(f)-age*.29;
  float wave=cos(drop*179.)*(1.-smoothstep(0.,.079,abs(drop)))*(1.-age)*.0031;
  float ht=(h-.38)*(.014-.0131*wet)+.0036*grit.g*(1.-.91*wet)+wave*wet;
  vec3 n=emboss(pos,vec3(0,1,0),ht,.826);
  vec3 r=reflect(-eye,n);
  float fres=pow(1.-max(0.,dot(eye,n)),2.);
  vec3 base=stoneRGB*vec3(.338,.364,.424)*(.85+grit.g);
  vec4 coord=projection*vec4(pos,1.);
  vec2 uv=coord.xy/coord.w*.5+.5;
  float pool=smoothstep(.27,.591,noise21(p*.4));
  vec3 reflection=texture2D(reflected,clamp(uv+n.xz*(.27-.19*wet),.002,.998)).rgb;
  float polished=.12+.581*wet+.171*lantern+fres*.31;
  vec3 c=base*(.99-.57*wet)+reflection*lampView*seam*polished*(.95-.29*pool);
  float sun=visibility(pos,vec3(0.,1.,0.));
  c*=mix(vec3(.61,.711,.831),vec3(1.),sun);
  float light=0.;
  float i=floor((pos.z+13.89)/21.);
  vec3 lamp=vec3(3.372,1.504,21.*i-3.39);
  vec3 ray=normalize(lamp-pos);
  float a=distance(lamp,pos);
  float glint=max(.0,dot(r,ray));
  light+=(pow(glint,197.)*.54+pow(glint,33.)*.33+1./(a*a+2.)*2.7);
  light+=pow(max(0.,dot(r,normalize(vec3(.41,.77,-.5)))),38.)*.67;
  float close=1.-smoothstep(.05,12.,dist);
  c+=vec3(.958,.443,.107)*(light*(.33+.49*wet)*(.34+grit.g)*seam);
  c+=vec3(.263,.376,.53)*max(.0,r.x)*(.13+wet*.17)*close*seam;
  c+=vec3(.92,.34,.044)*.27*exp(-abs(radius-1.)*9.1);
  c*=smoothstep(.892,1.127,radius);
  c*=1.-.78*(1.-smoothstep(.27,.937,length(p-vec2(.442,1.18))));
  c*=.54+.46*smoothstep(2.18,3.22,6.-pos.x);
  c+=vec3(.721,.411,.176)*pow(max(0.,dot(r,normalize(vec3(-.21,.67,-.77)))),33.)*.39*seam;
  c=mix(c,stoneRGB*vec3(.277,.316,.417)+vec3(.627,.34,.12)*max(.0,1.-a*.108),smoothstep(17.,83.,dist));
  float walkway=mod(pos.z+6.99,15.)-7.5;
  float s=length(vec2(pos.x+7.96,walkway));
  c+=vec3(.537,.314,.111)*exp(-s*.38)*(.89+grit.g);
  vec2 planter=vec2(abs(pos.x-1.97)-.428,abs(mod(pos.z-.21,15.)-7.5)-1.41);
  float bed=(1.-smoothstep(.0,.52,length(max(vec2(0.),planter))))*smoothstep(4.,5.5,abs(pos.z));
  vec2 bench=vec2(abs(pos.x+7.46)-.34,abs(mod(pos.z+1.72,15.)-7.5)-1.11);
  float shade=exp(-length(max(bench,vec2(0.)))*2.4);
  c*=(1.-.52*bed-.39*shade)*(1.-.62*exp(-s*3.5));
  c+=vec3(1.,.632,.337)*sun*(.031+.135*pow(max(0.,dot(r, keyAxis)),18.))*(.27+wet)*seam;
  float tactile=abs(pos.x+5.65);
  c+=vec3(.134,.086,.032)*(1.-smoothstep(.323,.381,tactile))*step(.431,fract(pos.z*3.028));
  gl_FragColor=vec4(air(c)*vec3(.87,.852,.928),1.);
}`,ut=`
void main(){
 float depth=-pos.y;
 vec2 q=st*vec2(1.,5.62);
 vec3 tile=texture2D(stone,q).rgb;
 float grit=texture2D(basalt,q*2.73).b;
 float moisture=noise21(st*vec2(112.,1.522));
 vec3 n=emboss(pos,-N,tile.r*.03+.003*grit,.682);
 vec3 r=reflect(normalize(pos-cameraPosition),n);
 float a=6.2831853*st.x;
 float diff=length(vec2(sin(a)+.346,cos(a)+.781));
 float nearY=mod(depth+.31,2.51)-1.255;
 float lamp=1./(.051+diff*diff+nearY*nearY);
 float glint=pow(max(.0,dot(r,normalize(vec3(.391,.907,-.25)))),6.);
 vec3 c=tile*vec3(.368,.425,.512)*(.273+1.83*exp(-depth*1.82))*(.571+1.2*grit);
 c+=vec3(.449,.561,.766)*glint*moisture*.43;
 c+=vec3(.973,.502,.122)*(.026+tile.r*.16)*lamp*(.36+grit+moisture*.41);
 float seep=smoothstep(.519,.717,moisture+.068*grit);
 c+=vec3(.106,.164,.214)*seep*pow(max(.0,r.y),8.);
 c*=.96-.31*seep;
 c*=.65+.35*smoothstep(0.,.046,abs(fract(5.*st.y)-.5));
 c=mix(c,vec3(.018,.027,.044),smoothstep(4.6,19.,depth)*.946);
 gl_FragColor=vec4(c,1.);
}`;function gt(t,p,v,c,s,i){const f=new U(t,s),o=R(t,v,c,ut,{},{side:r1}),a=new $(t.own(new r0(.863,.863,25,96,1,!0)),o);a.position.y=-12.5,p.add(a),f.bar(1314058,.87,e(0,-24,0),e(0,-23,0),24);for(const u of[-1,1]){f.bar(5195326,.027,e(-.701,-.089,u*.219),e(-.701,-23,u*.219),12);for(let M=0;M<21;M++){const d=e(-.704,-.146-M*1.116,u*.219);f.bar(7693388,.038,d,e(-.826,d.y,d.z))}}for(let u=0;u<69;u++){const M=-.199-u*.334;f.bar(7365205,.023,e(-.695,M,-.22),e(-.695,M,.22),9)}for(let u=0;u<9;u++){const M=-.945-u*2.51,d=e(-.271,M,-.713),z=(n,m,w)=>d.clone().add(e(n,m,w));f.collar(4800308,e(0,M-.88,0),e(0,1,0),1,[[.872,0],[.819,0],[.81,-.041],[.82,-.065],[.87,-.065],[.87,0]],64),f.bar(7754298,.024,z(0,-1.332,-.098),z(0,u===0?.893:1.179,-.098)),f.bar(16757070,.061,z(0,-.102,0),z(0,.102,0),12);for(const n of[-1,1])f.bar(5718315,.091,z(0,n*.102,0),z(0,n*.136,0),12),f.bar(5323043,.077,z(0,n*.039,0),z(0,n*.047,0),12);for(let n=0;n<6;n++){const m=q*n/6,w=.071*Math.sin(m),g=.071*Math.cos(m);f.bar(5652011,.005,z(w,-.122,g),z(w,.123,g),5)}i.add(z(.047,0,.096),1.12,16749627,.93)}f.bake(p);const l=W(773),r=t.own(new T0),h=new K;r.setAttribute("position",h.getAttribute("position")),r.setIndex(h.getIndex());const C=[];for(let u=0;u<103;u++){const M=u%21*q/21+l()*.018,d=.783-.102*l();C.push(d*Math.cos(M),d*Math.sin(M),l(),l())}r.setAttribute("drip",new f0(Float32Array.from(C),4)),r.instanceCount=C.length/4;const y=t.own(new l0({transparent:!0,depthWrite:!1,blending:z0,uniforms:{time:c},vertexShader:`
      attribute vec4 drip;
      uniform float time;
      varying float gain;
      varying vec2 screen;
      void main(){
        float u=fract(drip.z+time*.61);
        float y=u*u*13.174;
        vec4 p=modelViewMatrix*vec4(drip.x,-.106-y,drip.y,1.);
        p.xy+=position.xy*vec2(.006+.013*drip.w,.016+u*.218);
        float flicker=.52+.42*sin(u*27.+drip.w*12.);
        gain=flicker*(.214+.661*drip.w)*(1.-smoothstep(1.4,8.,y));
        screen=position.xy;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying float gain;
      varying vec2 screen;
      void main(){
        float a=exp(-dot(screen,screen)*13.);
        gl_FragColor=vec4(vec3(.781,.81,.846)*a*gain,1.);
      }`})),x=new $(r,y);x.frustumCulled=!1,p.add(x)}function bt(t,p,v,c){const s=new U(t,v),i=3.372;for(const f of[.263,.615,.992])s.bar(4273969,f>.842?.048:.022,e(i,f,-176),e(i,f,245),10);for(let f=-84;f<=116;f++){const o=2.1*f-3.39,a=f%10===0;s.bar(5391931,a?.063:.036,e(i,0,o),e(i,a?1.295:1.027,o),10);for(const[l,r,h]of[[.119,.03,.11],[.081,.14,.27],[.062,.928,1.04]])s.bar(5653815,l,e(i,r,o),e(i,h,o),12);if(a){for(const l of[.323,.389,1.039,1.204])s.bar(6637877,.092,e(i,l,o),e(i,l+.038,o),14);s.bar(4601386,.196,e(i,1.246,o),e(i,1.324,o),10),s.bar(16759907,.168,e(i,1.324,o),e(i,1.696,o),10),s.bar(6309937,.239,e(i,1.696,o),e(i,1.761,o),10),s.ball(5850162,e(i,1.788,o),.183,.196,.183,10);for(let l=0;l<6;l++){const r=q*l/6;s.bar(6440243,.011,e(i+Math.sin(r)*.18,1.32,o+Math.cos(r)*.18),e(i+Math.sin(r)*.19,1.7,o+Math.cos(r)*.19),5)}c.add(e(i-.166,1.492,o),6.5,16756047,1.38),c.add(e(i+.149,1.492,o),6.5,16759894,.88)}for(let l=1;l<=3;l++)s.bar(5324338,.016,e(i,.239,o+l*.525),e(i,1,o+l*.525),6)}s.bake(p)}function yt(t,p,v){const c=W(6173),s=new U(t,v),i=[0,.024,0],f=[.5,.5],o=[],a=[[-.015,.417],[-.25,.35],[-.193,.197],[-.494,.094],[-.375,.006],[-.44,-.156],[-.206,-.108],[-.15,-.271],[-.1,-.219],[0,-.482],[.111,-.256],[.19,-.305],[.229,-.107],[.46,-.189],[.39,.015],[.52,.096],[.171,.173],[.267,.373],[.026,.364],[.01,.61],[-.021,.61]];for(const[r,[h,C]]of a.entries())i.push(h,c()*.106,C),f.push(.5+h,.5+C),o.push(0,1+(r+1)%a.length,r+1);const l=t.own(e0(i,f,o));for(let r=0;r<42;r++){const h=1.121+c()**1.18*3.32,C=c()*q,y=.087+c()**1.3*.139,x=e(h*Math.cos(C),.003,h*Math.sin(C));if(x.z<-1.38||x.x>.796&&x.z>-.8&&x.z<.7)continue;const u=q*c();s.put(l,v,2170649,x,e(y*1.14,.001,y*1.13),u),s.put(l,v,[13008424,8867099,14063160,11955990][r%4],x.clone().setY(.007),e(y,y,y),u)}s.bake(p)}function wt(t,p,v,c,s){const i={value:0},f=R(t,v,c,xt,{...s.dry,lampView:i}),o=new $(t.own(new K(21,440)),f);o.rotation.x=-Math.PI/2,o.position.set(-7,0,38),p.add(o);const a=R(t,v,c,ht),l=O(p,n0.x);l.rotation.y=-1.115-.116;const r=new o0,h=new o0;bt(t,p,a,r),r.bake(t,p),gt(t,l,v,c,a,h),yt(t,l,et(t,v,c));const C=mt(t,l,v,c,a,h);h.bake(t,l);const y={value:1},x=R(t,v,c,`
    uniform float intensity;
    void main(){
      float d=2.*length(st-.5);
      float w=exp(-abs(d-.491)*48.)*1.89+exp(-abs(d-.51)*8.)*.56+exp(-d*3.)*.78+exp(-d*d*67.)*1.67;
      gl_FragColor=vec4(vec3(1.42,.721,.123)*w*intensity*.925,1.);
    }`,{intensity:y},{transparent:!0,depthWrite:!1,blending:z0}),u=new $(t.own(new K(1,1)),x);return u.position.copy(n0),u.renderOrder=7,p.add(u),{reflect(M,d){const z=d.position.y;if(!(z<.5)){i.value=1-I(z,8,16),o.visible=!1,l.visible=!1,u.visible=!1;try{s.draw(M,d,p),i.value>0&&s.draw(M,d,p,!0)}finally{l.visible=!0,u.visible=!0,o.visible=!0}}},update(M,d){s.uniforms.passage.value=G0(M);const z=I(M,Y.unlock,Y.open);C.rotation.z=-2.123*z-.028*Math.sin(z*2.995),y.value=(.087+.497*(1-I(M,2.26,3.17)))*(1-I(M,3.5,3.864)),u.quaternion.copy(d.quaternion);const n=d.position.distanceTo(n0);u.scale.setScalar(Math.max(1.02,n*.0473)),u.position.copy(n0).lerp(d.position,.085)}}}function Mt(t){const p=t.map((v,c)=>v.map((s,i)=>{const f=t[c-1],o=t[c+1],a=f?(s-f[i])/(v[0]-f[0]):0,l=o?(o[i]-s)/(o[0]-v[0]):0;return c===0?l:a*l<=0?0:2*a*l/(a+l)}));return v=>{let c=0;for(;c<t.length-2&&t[c+1][0]<v;)c++;const s=t[c],i=t[c+1],f=i[0]-s[0],o=Math.max(0,Math.min(1,(v-s[0])/f));return s.map((a,l)=>a+(i[l]-a)*o*o*(3-2*o)+f*o*(1-o)*((1-o)*p[c][l]-o*p[c+1][l])).slice(1)}}const zt=Mt([[Y.cloud,774,-348,1047,-.597,.445,.199,70],[1.435,446,-216,658,-.416,.506,.154,63],[1.76,259,-136,425,-.241,.555,.075,60.5],[2.021,180,-105,300,-.169,.58,.047,59],[2.283,118,-82,202,-.174,.59,.015,59.4],[Y.roof,89,-69,162,-.205,.551,-.019,60.7],[2.639,54.8,-47.3,105,-.264,.453,-.08,64],[2.81,37.2,-31.5,73,-.31,.384,-.104,66.5],[3,20.3,-15.7,48,-.301,.322,-.073,68.5],[Y.quay,10.6,-6.7,32.7,-.216,.235,-.023,68.9],[3.428,4.49,-3.15,19.8,-.098,.208,.02,67.7],[3.626,2.92,-2.65,12.4,-.128,.258,.028,66.3],[Y.unlock,2.637,-2.31,6.61,-.283,.413,.008,65],[4.037,2.506,-1.787,3.306,-.508,.658,-.014,63],[4.235,2.28,-1.253,1.611,-.733,.923,-.006,61],[Y.open,2.162,-1.135,1.168,-.825,1.067,.009,60.8],[4.608,2.116,-1.139,1.039,-.849,1.19,.018,61.1],[Y.drop,1.908,-1.028,.754,-.935,1.264,.005,62.2],[5.003,.894,-.22,.1,-1.314,1.415,-.073,68.3],[Y.under,-.97,-.031,.02,-1.55,1.465,-.154,75],[Y.finish,-6.61,-.013,0,-1.56,1.537,-.304,83]]);class kt{constructor(p,v,c){T(this,"scene",new m0);T(this,"sun");T(this,"traffic");T(this,"walkers");T(this,"ferries");T(this,"quay");const s=this.scene;this.sun=new f1(p),V0(p,s,v,!0),C1(p,s,v,c);const i=new o0,{body:f}=B1(p,s,v,c,i);this.traffic=st(p,s,v,c,i,f),i.bake(p,s),this.walkers=lt(p,s,v,c),ft(p,s,v,c),this.ferries=dt(p,s,f);const o=new I1(p,v,s,c);this.quay=wt(p,s,v,c,o),I0(p,s,c,!0);const a=ct(s);s.onBeforeRender=(l,r,h)=>a(h)}compose(p,v,c,s){const[i,f,o,a,l,r,h]=zt(v);p.aspect=c/s;const C=I(1.54-p.aspect,0,1.117),y=1-I(v,Y.drop,5.054),x=I(v,3.537,Y.open)*y,u=I(v,1.45,1.87)*(1-I(v,2.031,2.432)),M=I(v,2.064,2.595)*(1-I(v,2.736,3.51)),d=I(.596-p.aspect,0,.19);p.fov=h+C*(12.2+x*(17.13+d*3.18)),p.near=Math.max(.013,Math.min(1.23,i*.0021)),p.far=1350+2640*I(i,.2,2.45);const z=(.583+.264*d)*C*y,n=1+z*I(v,3.383,4.146),m=i+Math.min(2.16,Math.max(i,0))*z*I(v,3.046,3.727);return p.position.set(n0.x+f*n,m,o*n),p.rotation.set(a-C*.019*x,-(l+.192*u*C-.322*M*C+.013*C*x),r,"YXZ"),p.updateProjectionMatrix(),p.updateMatrixWorld(),this.quay.update(v,p),this.ferries(v),this.walkers(v),this.traffic(v),Y0(n0,p)}invalidate(){this.sun.invalidate()}mirror(p,v){this.sun.capture(p,this.scene),this.quay.reflect(p,v)}}async function Bt(){const t={},v=(await Promise.allSettled(["steel","bluestone","basalt","estuaries","bund-air","curtain"].map(async c=>{t[c]=await P0(c)}))).find(c=>c.status==="rejected");if(v?.status==="rejected"){for(const c of Object.values(t))c.dispose();throw v.reason}return await Promise.all(["courses","courts","arcade"].map(async c=>{try{t[c]=await P0(c)}catch{}})),t}class Rt{constructor(p){T(this,"maps");T(this,"kit",new h1);T(this,"valley",new m0);T(this,"camera",new y0(60,16/9,.115,3200));T(this,"clock",{value:0});T(this,"shutter",new P1(this.kit));T(this,"train");T(this,"city");T(this,"generation",0);T(this,"primed",!1);T(this,"live",!0);this.maps=p;const v=this.kit;V0(v,this.valley,p),this.train=j1(v,this.valley,p,this.clock),I0(v,this.valley,this.clock)}prepare(){return this.city??(this.city=new kt(this.kit,this.maps,this.clock))}invalidate(){this.generation++,this.primed=!1,this.city?.invalidate(),this.shutter.invalidate()}prime(p){if(this.primed||p.getContext().isContextLost())return;this.primed=!0;const v=this.generation,c=this.prepare();if(p.extensions.has("KHR_parallel_shader_compile")){const s=new y0;c.compose(s,1.58,192,108),this.shutter.warm(p,[this.valley,c.scene],s).then(i=>{if(!i||!this.live||v!==this.generation||p.getContext().isContextLost())return;const f=p.getRenderTarget(),o=new p0(192,108);try{c.mirror(p,s),p.setRenderTarget(o),p.render(c.scene,s)}finally{p.setRenderTarget(f),o.dispose()}}).catch(()=>{})}}compose(p,v,c,s=0,i=0,f=0,o=0){const a=this.camera;this.clock.value=c,this.train(c),a.aspect=p/v,a.clearViewOffset();const l=I(1.7-a.aspect,0,1.21),r=I(s,0,1.37),h=229*r*r;a.near=.16,a.far=3200,a.fov=60+l*12.7+9*r+i*2.9;const C=(1-r)*(1-i);a.position.set(-.4*f*C+i*8.4+h*.2+I(h,43,135)*6,.11*o*C+i*3-9.4*r-8*r*r,i*14.7-h);const y=I(i,.163,.721);a.rotation.set(-.171*r-.669*y+.01*o*C,-.247*r+.052*i+.019*f*C,.205*r-.071*i,"YXZ"),a.updateProjectionMatrix();const x=a.projectionMatrix.elements;return x[8]=l*(.466/Math.max(.22,a.aspect))*C,a.projectionMatrixInverse.copy(a.projectionMatrix).invert(),a.updateMatrixWorld(),Y0(x1,a)}frame(p,v,c,s,i=0,f=0,o=0,a=0){if(i>=Y.cloud){this.clock.value=i;const r=this.prepare(),h=r.compose(this.camera,i,v,c);return r.mirror(p,this.camera),this.shutter.draw(p,r.scene,this.camera,i,1,1-I(i,Y.cloud,Y.clear),I(i,Y.under,Y.finish),i<Y.cloud+.057),h}const l=this.compose(v,c,s,i,f,o,a);return f>0||i>0?this.shutter.draw(p,this.valley,this.camera,f>0?.794*(1-f):i,1-I(f,.642,.749),I(i,.923,Y.cloud),0):p.render(this.valley,this.camera),l}dispose(){this.live=!1,this.kit.dispose(),Object.values(this.maps).forEach(p=>p.dispose())}}export{Rt as Flight,Yt as WebGLRenderer,Bt as loadMaps};
