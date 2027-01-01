var Et=Object.defineProperty;var Gt=(t,o,a)=>o in t?Et(t,o,{enumerable:!0,configurable:!0,writable:!0,value:a}):t[o]=a;var y=(t,o,a)=>Gt(t,typeof o!="symbol"?o+"":o,a);import{G as Mt,B as Nt,h as _t,Q as Bt,E as Xt,C as Ut,V as bt,T as it,c as Ot,d as Wt,i as at,F as T,g as Y,I as jt,q as Q,A as mt,y as zt,Z as $t,ay as Yt,a0 as Zt,a2 as Ht,n as Qt,D as Rt,j as Ct,k as Jt,P as Kt,a5 as te,S as ee,o as oe,a9 as ae,p as se,s as ne,ap as ie,az as re,aA as le}from"./three-B-WG38o_.js";import{h as ce,d as fe,s as ue,C as pe,a as he,c as de}from"./shell-CLkfuxO7.js";import{e as rt,f as me,R as C,r as vt,o as X,G as ve,g as ge,D as W,l as xe,s as ye}from"./geo-LOqsbWt0.js";import{g as gt,s as st,o as we,H as Me}from"./street-BKkz4a_t.js";import"./upload-eW-FCSiN.js";const be=`
float fine(float x, float width, float aa){
  return 1.-smoothstep(width,width+max(.00001,aa),abs(x));
}
vec3 intoPipe(vec2 uv,vec3 eye){
  vec2 p=uv*2.-1.;
  vec2 drift=clamp(vec2(eye.x,eye.y)*-.23,vec2(-.27),vec2(.27));
  vec2 ray=p-drift;
  float film=length(fwidth(p));
  float r2=max(dot(ray,ray),.000001);
  float h=dot(ray,drift);
  float wall=(sqrt(h*h+r2*(1.-dot(drift,drift)))-h)/r2;
  float floorT=(.57+drift.y)/max(-ray.y,.0001);
  float t=clamp(min(floorT,wall),.35,94.);
  vec2 crossSection=drift+ray*t;
  float z=(t-.54)*1.91;
  float a=atan(crossSection.y,abs(crossSection.x));
  float wear=texture2D(grain,vec2(a*2.,z*.56)).r;
  float seam=fwidth(z);
  float blur=clamp(film*t,.001,.36);
  float cell=fract(z*.78-.55);
  float rib=fine(cell-.34,.043,min(.12,seam*.32));
  float lip=fine(cell-.286,.012,min(.063,seam*.17));
  float lights=fine(cell-.65,.184,min(.125,seam));
  float lamp=exp(-abs(cell-.65)*6.);
  float slot=fine(a-.446,.036,blur)*lights;
  float run=exp(-abs(a-.44)*6.);
  vec3 amber=vec3(1.,.406,.106),ice=vec3(.36,.73,.92);
  vec3 pool=mix(amber,ice,smoothstep(-.42,.31,cos(floor(z*.78-.55)*1.4)));
  vec3 wallColour=vec3(.025,.044,.062)+.078*run+wear*.024;
  wallColour+=pool*(.24*run+.09)*lamp;
  wallColour*=1.-rib*.91;
  wallColour+=vec3(.164,.197,.22)*lip*(.26+run+abs(a)*.3);
  wallColour*=1.-.64*fine(a+ .084,.035,blur);
  wallColour+=pool*.29*fine(a+.267,.009,blur);
  wallColour+=.094*ice*fine(a+.31,.028,blur);
  wallColour*=.74+.3*texture2D(grain,vec2(a*.051,z*.068)).r+.17*wear;
  float ducts=mod(a+1.7,.112)-.056;
  wallColour+=smoothstep(.92,1.01,a)*(1.-smoothstep(1.25,1.33,a))*
    (.3+.44*run)*(.29+lamp)*(ice+.64*pool)*
    (fine(ducts,.044,blur)*.27+fine(ducts+.019,.006,blur)*.42);
  float edgeLine=fine(abs(a+.12)-.11,.034,blur)*(1.-rib);
  wallColour+=edgeLine*vec3(.44,.231,.116)*(.42+.35*lamp);
  wallColour+=.19*pool*edgeLine*fine(abs(a+.121)-.12,.006,blur);
  wallColour*=1.-.43*step(.73,a)*fine(cell-.841,.007,.014);
  wallColour+=1.52*pool*slot+vec3(.995)*slot*slot+.47*lamp*run*pool;
  float x=abs(crossSection.x);
  float water=texture2D(grain,vec2(x*.53+z*.013,z*.384)).r;
  vec3 floorColour=vec3(.033,.068,.086)*(.32+water);
  float wet=texture2D(grain,vec2(x*.15,z*.39)).r;
  float smear=texture2D(grain,vec2(x*.24,z*1.16)).r;
  float reflection=exp(-abs(x-.689+.092*smear)*8.)+exp(-abs(x-.055-.137*smear)*13.)*.27;
  floorColour+=pool*(.46*lamp+.23)*(.29+.46*water+.62*wet)*reflection;
  floorColour+=ice*(.8*smear+.25*wet)*.19*(.39+.63*lamp)*exp(-x*x*9.);
  floorColour*=1.-.54*fine(x-.324,.007,blur);
  float rail=fine(x-.429,.022,blur);
  floorColour*=1.-.81*fine(x-.446,.049,blur);
  floorColour+=rail*vec3(.2,.21,.199)*(.46+.51*wear+lamp);
  floorColour+=fine(x-.691,.012,blur)*amber*(.5+lamp);
  floorColour+=pool*fine(x-.8,.053,blur)*.45*lights;
  floorColour*=1.-.43*step(.32,x)*fine(cell-.33,.041,.04);
  floorColour+=.16*amber*(.47+.63*water)*fine(x-.4,.004,blur);
  vec3 c=mix(wallColour,floorColour,smoothstep(-.001,.001,wall-floorT));
  // A staggered second gallery bends away past the signal lamp.
  vec3 mist=mix(vec3(.095,.162,.178),vec3(.044,.089,.13),smoothstep(1.,12.,z));
  c=mix(c,mist,1.-exp(-.153*z));
  c*=1.-.81*smoothstep(9.,40.,z);
  c+=vec3(.14,.42,.53)*.35*exp(-length(ray+vec2(.124,-.03))*8.);
  c+=amber*vec3(1.,1.22,1.77)*(.23+.21*sin(clock*1.34))*exp(-length(ray-vec2(-.1,-.027))*62.);
  c+=.054*vec3(.88,.48,.34)*exp(-abs(length(p)-.922)*12.);
  c+=(hash21(gl_FragCoord.xy)-.5)*.017;
  return c;
}
`,ze=new bt(0,1,0),kt=Math.PI*2,E=1e3*kt,b=(t=0,o=0,a=0)=>new bt(t,o,a),u=(t,o,a)=>b(a*Math.sin(t*.001),o,a*Math.cos(t*.001)),lt=t=>u(t,0,1),Ft=t=>b(Math.cos(t*.001),0,-Math.sin(t*.001));function ke(t){if(t<0)return new Ct().setRGB(t,.1,.13);const o=t>>16&255,a=t>>8&255,e=t&255,s=t>=16777216?3:1;return new Ct().setRGB(o*s/255,a*s/255,e*s/255)}const ut=new Map;function Dt(t){return ut.has(t)||ut.set(t,ke(t)),ut.get(t)}function Se(t,o,a,e=!1){const s=rt(2806),r=Uint8Array.from({length:256*256},()=>Math.round(s()*255)),i=new $t(r,256,256,Yt);return i.magFilter=Zt,i.minFilter=Ht,i.generateMipmaps=!0,i.wrapS=i.wrapT=Qt,i.needsUpdate=!0,new Q({defines:e?{UNDERSEA:1}:{},uniforms:{sun:t,clock:o,opening:a,grain:{value:i}},vertexColors:!0,side:Rt,vertexShader:`
   varying vec3 N,P,V,C,D,L; varying vec2 st;
   uniform float opening;
   void main(){
     vec4 p=vec4(position,1.);
     vec3 a=normal;
     C=color;
     #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      mat3 mat=mat3(instanceMatrix);
      a=mat*(normal/vec3(dot(mat[0],mat[0]),dot(mat[1],mat[1]),dot(mat[2],mat[2])));
     #endif
     #ifdef USE_INSTANCING_COLOR
      C*=instanceColor;
     #endif
     // Only the fault follows the edges of the opening. The mechanical
     // layer stays circular behind it, even partway through the reveal.
     if(C.r<-.5 && C.r> -1.5){
       p.y*=opening;
       float k=1.-smoothstep(.38,1.,opening);
       p.xz*=(1.+.036*(1.-opening*opening))/(1.-.103*k);
     }
     vec4 m=modelViewMatrix*p;
     st=uv; P=p.xyz;V=-m.xyz;
     N=normalize(normalMatrix*a);
     D=normalize(normalMatrix*vec3(p.x,0.,p.z));
     L=normalize(normalMatrix*vec3(0.,1.,0.));
     gl_Position=projectionMatrix*m;
   }
  `,fragmentShader:`
   varying vec3 N,P,V,C,D,L; varying vec2 st;
   uniform vec3 sun;
   uniform float clock,opening;
   uniform sampler2D grain;
   ${ce}
   ${be}
   void main(){
    vec3 v=normalize(V),n=normalize(N)*(gl_FrontFacing?1.:-1.);
    float r=length(P.xz);
    vec2 g=vec2(1000.*atan(P.x,P.z)+r*.42,P.y-r*.56);
    if(C.r< -2.5){
      // Rock face and recessed access lights on the inside of the vault.
      vec2 q=vec2(atan(P.x,P.z)*664.,P.y);
      float bed=fbm(q*vec2(.013,.019)+fbm(q*.005)*1.27);
      float shale=texture2D(grain,q*.00127).r;
      float ridge=.5+.5*sin(.38*q.y+bed*18.+sin(.021*q.x)*3.);
      float lamp=pow(max(0.,.73*cos(.025*q.x-.014*q.y)+.27*cos(q.y*.048+bed)),16.);
      float pits=step(.926,hash21(floor(q*vec2(.046,.132))));
      vec3 rock=mix(vec3(.009,.015,.026),vec3(.112,.168,.236),bed*bed);
      rock*=.59+.28*ridge+.51*shale;
      rock+=vec3(.274,.137,.052)*lamp*(.326+pits);
      rock+=vec3(.014,.022,.037)*(1.-max(0.,dot(n,v)));
      gl_FragColor=vec4(rock,1.);return;
    }
    if(C.r< -1.5){
      vec3 eye=vec3(dot(v,normalize(cross(L,D))),dot(v,L),dot(v,D));
      gl_FragColor=vec4(intoPipe(st,eye),1.);return;
    }
    if(C.r<0.){
      // Fractured, horizontally bedded stone on the lips of the cut.
      vec2 bed=vec2(g.x*.015,P.y*.063+r*.035);
      float q=fbm(bed+fbm(bed*vec2(.24,.42))*1.6);
      float vein=sin(1.18*P.y+q*3.9+sin(.051*g.x)*1.3);
      float z=texture2D(grain,g*.00105).r;
      float t=clamp(.62+.32*dot(n,sun)+.19*dot(n,normalize(vec3(-.24,.35,1.))),.18,1.);
      vec3 rock=mix(vec3(.067,.048,.034),vec3(.34,.286,.25),q);
      rock*=.90+.22*vein+.52*z;
      rock+=vec3(.06,.081,.13)*smoothstep(.61,1.,q);
      rock*=t*(.24+.76*smoothstep(891.,966.,r))*(1.-.56*smoothstep(.25,1.,st.y));
      rock+=vec3(.012,.023,.03)+vec3(.065,.14,.184)*pow(1.-smoothstep(0.,.12,st.y),3.);
      rock+=vec3(.24,.122,.052)*pow(q,3.)*smoothstep(.26,.81,st.y)*
        (.43+.51*cos(g.x*.034-1.4))*(.57+.31*vein);
      rock+=vec3(.014,.025,.039)*max(0.,1.-dot(v,n));
      gl_FragColor=vec4(rock,1.);return;
    }
    if(max(max(C.r,C.g),C.b)>1.08){
       gl_FragColor=vec4(min(vec3(1.),C*.52),1.);
       return;
    }
    float a=texture2D(grain,g*.00031).r;
    float sc=texture2D(grain,g*.00122).r;
    float scar=texture2D(grain,g*.00314).r;
    vec2 fuv=g*.0021;
    vec3 nick=vec3(texture2D(grain,fuv).r,texture2D(grain,fuv+.00054).r,texture2D(grain,fuv-.00054).r);
    n=normalize(n+.165*(nick-.5));
    float lit=dot(v,n);float edge=pow(clamp(1.-lit,0.,1.),3.);
    float cavity=smoothstep(737.,975.,r);
    float occlusion=(.17+.82*cavity)*(.23+.77*smoothstep(12.,119.,235.-abs(P.y)));
    #ifdef UNDERSEA
      cavity=smoothstep(632.,924.,length(P));
      occlusion=.168+.76*cavity;
    #endif
    float theta=atan(P.x,P.z);
    float solar=clamp(.25+.75*dot(D,normalize(vec3(-.54,.06,.56))),0.,1.);
    float temper=.27+.44*solar+.26*pow(cos(5.*theta-3.),2.);
    #ifdef UNDERSEA
      temper=.527+.24*solar+.09*cos(4.*theta);
    #endif
    float pr=sin(theta*9.-.09);
    float lon=cos(theta*9.+2.58);
    vec3 ds=normalize(cross(L,D));
    vec3 lampDelta = L*(-112.-P.y)+ D*(972.-r)+ds*pr*136.;
    vec3 stripDelta= L*(113.-P.y)+ D*(966.-r)+ds*lon*150.;
    float light1=exp(-.011*length(lampDelta))*max(0.,dot(n,normalize(lampDelta)));
    float light2=exp(-.011*length(stripDelta))*max(0.,dot(n,normalize(stripDelta)));
    float gloss=smoothstep(.07,.4,C.b);
    vec3 hsv=C*(.78+a*.22+sc*.25+scar*.24);
    float rust=smoothstep(.738,.955, .41*a+.38*sc+.21*scar);
    hsv=mix(hsv,vec3(.282,.135,.048),rust*.81);
    vec3 exposure=vec3(.122,.207,.32)*(.43+.72*max(0.,n.y*1.32));
    vec3 dir=normalize(vec3(-.41,.75,.55));
    vec3 amber=vec3(1.,.56,.255);
    float diffuse=max(0.,dot(n,dir));
    exposure+=vec3(.87,.933,.99)*(.13+.83*diffuse);
    exposure+=vec3(.68,.78,.95)*max(0.,dot(n,sun))*.41;
    vec3 bounce=normalize(.44*D-.73*L);
    float work=.59+.41*cos(P.x*.025+P.z*.022+P.y*.008);
    exposure+=amber*(.06+.69*work)*max(0.,dot(n,bounce));
    vec3 b=reflect(-v,n);
    float band=pow(max(0.,dot(b,dir)),24.);
    float key=pow(max(0.,dot(b,normalize(vec3(-.74,.29,.6)))),9.);
    float rail=pow(clamp(1.-abs(dot(b,L)-.7),0.,1.),25.);
    float kick=pow(max(0.,dot(b,bounce)),23.);
    float peak=pow(max(0.,dot(b,sun)),14.);
    vec3 spec=vec3(.73,.859,1.)*(band*.95+rail*.49+key*.66+peak);
    spec+=amber*kick*work;
    spec+=vec3(.43,.68,.95)*edge*(.69+.4*max(0.,n.y));
    spec*=(.19+gloss*.83)*(a*.41+sc*.26+scar*.4+.38)*(1.-.87*rust);
    vec3 col=(hsv*exposure+spec*.785)*occlusion*temper;
    col+=hsv*vec3(1.,.435,.104)*light1*2.67;
    col+=hsv*vec3(.463,.756,.95)*light2*1.43;
    col+=amber*pow(max(dot(normalize(lampDelta),b),0.),10.)*.68*gloss*exp(-.008*length(lampDelta));
    col+=vec3(.017,.032,.053)*(1.-cavity);
    col+=vec3(.031,.061,.108)*pow(max(.0,1.-dot(D,v)),1.7);
    #ifdef UNDERSEA
      float grid=.5+.5*cos(g.x*.026+g.y*.034);
      col*=.801+.199*grid;
      col+=amber*pow(grid,8.)*pow(max(.0,dot(b,v)),2.)*.172;
      col+=vec3(.043,.074,.132)*(1.-cavity)*(.531+sc);
    #endif
    col+=(hash21(gl_FragCoord.xy)-.5)*.021;
    gl_FragColor=vec4(col,1.);
   }
  `})}const Pe=new _t,pt=new Bt;function ht(t){return{geo:t,matrix:[],tint:[]}}class Z{constructor(o,a,e,s=!1){y(this,"light");y(this,"clock");y(this,"group",new Mt);y(this,"material");y(this,"random",rt(78236));y(this,"boxBatch",ht(new Nt(1,1,1)));y(this,"cylinders",new Map);y(this,"hoops",new Map);y(this,"verts",[]);y(this,"normals",[]);y(this,"cols",[]);y(this,"uv",[]);y(this,"faces",[]);y(this,"batches",[this.boxBatch]);y(this,"lamps",[]);y(this,"intensity",[]);this.light=o,this.clock=a,this.material=Se(this.light,a,e,s)}stamp(o,a,e,s,r){o.matrix.push(new _t().compose(e,s,r)),o.tint.push(Dt(a))}box(o,a,e,s,r,i=0,c=0,d=0){this.stamp(this.boxBatch,o,a,pt.setFromEuler(new Xt(d,i,c,"YXZ")),b(e,s,r))}slab(o,a,e,s,r,i,c,d=0){this.box(o,u(a,e,s),r,i,c,a*.001,d)}cyl(o,a,e,s,r,i=12){if(!this.cylinders.has(i)){const c=ht(new Ut(1,1,1,i));this.cylinders.set(i,c),this.batches.push(c)}this.stamp(this.cylinders.get(i),o,a,pt.setFromUnitVectors(ze,e),b(s,r,s))}rod(o,a,e,s,r=8){const i=e.clone().sub(a),c=i.length();this.cyl(o,a.clone().lerp(e,.5),i.normalize(),s,c,r)}ring(o,a,e,s,r,i=32){const c=1e3*i+Math.round(100*r/s);if(!this.hoops.has(c)){const d=ht(new it(1,r/s,6,i));this.hoops.set(c,d),this.batches.push(d)}this.stamp(this.hoops.get(c),o,a,pt.setFromUnitVectors(b(0,0,1),e),b(s,s,s))}skin(o,a){const{position:e,normal:s,uv:r}=a.attributes,i=Dt(o),c=this.verts.length/3;for(let p=0;p<e.count;p++)this.verts.push(e.getX(p),e.getY(p),e.getZ(p)),this.normals.push(s.getX(p),s.getY(p),s.getZ(p)),this.uv.push(r?.getX(p)??0,r?.getY(p)??0),this.cols.push(i.r,i.g,i.b);const d=a.index;if(d)for(let p=0;p<d.count;p++)this.faces.push(c+d.getX(p));else for(let p=0;p<e.count;p++)this.faces.push(c+p);a.dispose()}tube(o,a,e,s=32,r=12,i=!1){const c=new Ot(a,i,"centripetal");return this.skin(o,new Wt(c,s,e,r,i)),c}lamp(o,a,e=!0,s=0){this.lamps.push(o.x,o.y,o.z),this.intensity.push(a,e?1:0,s)}finish(){const o=new at;for(const[r,i,c]of[["position",this.verts,3],["normal",this.normals,3],["uv",this.uv,2],["color",this.cols,3]])o.setAttribute(r,new T(i,c));o.setIndex(this.faces),this.group.add(new Y(o,this.material));for(const{geo:r,matrix:i,tint:c}of this.batches){if(!i.length)continue;const d=new jt(r,this.material,i.length);i.forEach((p,l)=>{d.setMatrixAt(l,Pe.copy(p)),d.setColorAt(l,c[l])}),d.computeBoundingSphere(),this.group.add(d)}const a=new at;a.setAttribute("position",new T(this.lamps,3)),a.setAttribute("flare",new T(this.intensity,3));const e=new Q({depthWrite:!1,transparent:!0,blending:mt,uniforms:{clock:this.clock,scale:{value:1}},vertexShader:`
      uniform float scale;
      attribute vec3 flare;
      varying vec3 lamp;
      void main(){
        lamp=flare;
        vec4 p=modelViewMatrix*vec4(position,1.);p.z+=.002;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(scale*flare.x/(-p.z),3.,210.);
      }
    `,fragmentShader:`
     uniform float clock;varying vec3 lamp;
     void main(){
       vec2 p=gl_PointCoord-.5;
       float d=length(p);
       float f=1.07*exp(-d*d*510.)+.48*exp(-d*14.)+.14*exp(-d*6.);
       f+=.16*exp(-abs(p.y)*112.-abs(p.x)*8.);
       f*=1.-smoothstep(.38,.50,d);
       vec3 c=mix(vec3(.32,.71,1.),vec3(1.,.414,.098),lamp.y);
       if(lamp.z>0.)f*=.26+.87*pow(.5+.5*sin(clock*4.4+lamp.z),4.);
       gl_FragColor=vec4(c*f*1.51+smoothstep(.52,1.25,f)*.91,1.);
     }`}),s=new zt(a,e);return s.renderOrder=3,this.group.add(s),this.group.scale.setScalar(.001),{group:this.group,lampSize:e.uniforms.scale}}}function xt(t,o){const e=rt(768+o),s=Array.from({length:768},(l,n)=>{const f=kt*n/768,h=me(f,o),v=55+19*Math.sin(f*9+o)+17*Math.sin(f*5+2.1*o)+9*Math.cos(f*33)+4*Math.sin(f*71)+e()*9;return{y:1e3*Math.sin(h),r:1e3*Math.cos(h),drop:v}}),r=[],i=[],c=[],d=[[6,-6,0],[0,.1,0],[-2,-1,1.3],[-6,-2,3.2],[-10,-.6,2.3],[-14,-4,2.4],[-15,-9,2.7],[-19,-6,3.6],[-24,-10,5.6],[-27,-13,6.7],[-36,-18,8.8],[-42,-22,9.7],[-49,-32,12],[-55,-45,15],[-56,-62,20],[-53,-94,15],[-45,-154,19],[-22,-286,4],[18,-377,0]];for(const[l,[n,f,h]]of d.entries())for(let v=0;v<=768;v++){const{y:m,r:g,drop:w}=s[v%768],M=v%768,L=(Math.sin(M*.162)+Math.sin(M*.397)*.63+Math.sin(M*.723)*.26)*.39,k=Math.cos(M*1.796+l*1.012)+Math.sin(M*.66+l*.62)*.43,x=w/55,A=m+(n>0?n:n*x)+h*(L+.26*k),P=g+f+h*(.57*L+.47*k),_=u(E*v/768,A*o,P);if(r.push(_.x,_.y,_.z),c.push(v/768,Math.abs(n)/55),l&&v){const z=l*769+v,j=z-768-1;o>0?i.push(z-1,z,j-1,j-1,z,j):i.push(z,z-1,j-1,z,j-1,j)}}const p=new at;p.setAttribute("position",new T(r,3)),p.setAttribute("uv",new T(c,2)),p.setIndex(i),p.computeVertexNormals(),t.skin(-1,p)}const qt=["上海","纽约","洛杉矶","巴黎","迪拜","悉尼","里约热内卢","莫斯科"].map(t=>gt[t]),St=t=>[st,gt.纽约,gt.巴黎].includes(t),It=t=>St(t)?-16:6,Lt=t=>St(t)?123:86,yt=st.lng*C;function Ce(t){const o=yt*1e3;for(const a of[-1,1])t.slab(3291458,o+a*59,132,986,7,83,11),t.slab(6713470,o+a*59,149,976,13,7,39);for(const a of[-1,1]){const e=o+a*21;t.tube(4871779,[u(e,165,983),u(e,220,969),u(e,262,961),u(e,327,933)],11.2,12,12);for(let s=0;s<4;s++){const r=184+s*22,i=982-s*5.5;t.slab(2634558,e,r,i,27,8,22),t.slab(13209921,e,r+2,i+12,26,3,4)}}t.tube(32401688,[u(o,161,994),u(o,204,986),u(o,254,968),u(o,303,946),u(o,374,904)],2.45,14,8),t.lamp(u(o,178,997),88,!0,1.7),t.slab(3422273,o,142,999,200,57,24),t.slab(6779004,o,171,1001,205,4,28),t.slab(1844013,o,113,1001,203,4,28);for(const a of[-91,91])for(const e of[121,163])t.slab(11910588,o+a,e,1010,3,3,12)}function De(){const t=document.createElement("canvas");t.width=768,t.height=192;const o=t.getContext("2d"),a=new Jt(t);a.anisotropy=4;const e=new Q({uniforms:{board:{value:a}},vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st;uniform sampler2D board;
   void main(){gl_FragColor=texture2D(board,st);}`}),s=new Y(new Kt(177,46),e);s.rotation.y=yt,s.position.copy(u(yt*1e3,142,1012));let r="";function i(c){if(c.id===r)return;const d=o.createLinearGradient(0,0,0,192);d.addColorStop(0,"#304050"),d.addColorStop(.42,"#101d29"),d.addColorStop(1,"#070f16"),o.fillStyle=d,o.fillRect(0,0,768,192),o.strokeStyle="#daaa62",o.lineWidth=5,o.strokeRect(4,4,760,184),o.fillStyle="#edaa42",o.fillRect(13,14,147,164),o.fillStyle="#14202b",o.font="900 117px Arial",o.textAlign="center",o.textBaseline="middle",o.fillText("A",85,101),o.fillStyle="#fff6dd",o.font='800 125px "PingFang SC","Microsoft YaHei",sans-serif',o.fillText(c.name,460,99,547),o.fillStyle="rgba(255,255,255,.05)";for(let p=7;p<190;p+=6)o.fillRect(6,p,756,1);a.needsUpdate=!0,r=c.id}return i(st),{panel:s,set:i}}const V=9544360,S=3424852,D=1514533,H=527892,F=5793399,q=6583168,J=12010529,ft=10111014,O=13413230,B=12879423,wt=16100917,ct=33530953,nt=29881343,Tt=33501441,K=b(0,1,0),U=t=>Array.from({length:t},(o,a)=>E*a/t),tt=[-1,1];function Ae(t){const o=(a,e,s,r)=>{const i=new it(a,e,8,176).rotateX(Math.PI*.5).translate(0,s,0);t.skin(r,i)};for(const a of tt){xt(t,a);for(const[e,s,r,i]of[[889,6,212,D],[873,4,209,V],[840,10,202,D],[879,11,181,F],[886,3,174,O],[784,11,207,S],[801,5,176,V]])o(e,s,r*a,i);for(const e of U(132))t.slab(F,e+.6,a*189,842,6,67,58)}t.cyl(H,b(),K,706,455,152);for(const a of U(82)){t.slab(F,a,0,718,49,444,14),t.slab(S,a+4,0,767,11,441,118),t.slab(V,a+4,0,818,21,444,9);for(const e of tt){t.slab(F,a+30,e*101,828,10,218,12,e*.245),t.slab(S,a+29,e*150,818,66,16,20);for(let s=0;s<4;s++){const r=t.random(),i=164-83*s;t.slab(r>.53?nt:ct,a+23+e*11,i,801,4+r*12,3,3),r>.8&&t.lamp(u(a+22+e*11,i,806),47,r<=.9)}}}for(let a=0;a<11;a++){const e=(a-5)*35.2;o(757+a%3*12.5,8.5+t.random()*6,e,[V,S,J,q,D,B][a%6])}for(const a of U(48)){const e=(t.random()-.5)*230;t.slab(S,a,e,821,37,80,45),t.slab(D,a,e,844,30,63,4);for(let s=0;s<7;s++)t.slab(q,a,e+s*7-23,849,28,2.9,7)}}function G(t,o,a,e,s,r=220){const i=t.tube(e,U(104).map(o),a,r,a>25?24:12,!0),c=a>23;for(let d=0;d<s;d++){const p=(d+.5)/s,l=i.getPoint(p),n=i.getTangent(p),h=c?[[1.114,c?.449:.46,D,0],[1.183,.126,F,-.116],[1.183,.126,q,.116],[1.041,.081,O,-.566],[1.028,.11,S,.59]]:[[1.14,.55,S,0],[1.2,.206,V,.11]];for(const[v,m,g,w]of h)t.cyl(g,l.clone().addScaledVector(n,a*w),n,a*v,a*m,c?24:12);if(c){const v=b().crossVectors(n,lt(Math.atan2(l.x,l.z)*1e3)).normalize(),m=b().crossVectors(v,n).normalize();for(let g=-4;g<=4;g++){const w=g*.36,M=l.clone().addScaledVector(v,Math.sin(w)*a*1.107).addScaledVector(m,Math.cos(w)*a*1.107);t.cyl(g%2?V:F,M,n,a*.054,a*.497,6)}}}}function Ve(t){const o=s=>Math.sin(s*.007+.7)*22+Math.sin(s*.011)*9,a=s=>u(s,43+o(s),866+14*Math.sin(.009*s)),e=s=>u(s,-89+24*Math.sin(s*.007+.9),876);G(t,a,53,q,31,260),G(t,e,36,ft,38),G(t,s=>u(s,143+o(s)*.49,914),21,F,37),G(t,s=>u(s,164+8*Math.sin(.006*s),870),13,B,27),G(t,s=>u(s,107+o(s),917),6.1,O,39),G(t,s=>u(s,-37+o(s)*.5,926),9.1,S,44),G(t,s=>u(s,-151+8*Math.cos(.007*s),889),17,F,31),G(t,s=>u(s,-178,920),8,B,37);for(let s=0;s<13;s++){const r=E*s/13+130,i=s%3?1:-1,c=[J,V,q,B][s%4],d=t.tube(c,[u(r-152,-226*i,843),u(r-152,-181*i,864),u(r-152,-146*i,941),u(r-135,-109*i,961),u(r-103,-94*i,961),u(r+58,-94*i,961),u(r+100,-78*i,961),u(r+122,-38*i,961),u(r+122,110*i,960),u(r+135,143*i,954),u(r+165,158*i,945),u(r+284,158*i,944),u(r+305,166*i,940),u(r+323,210*i,911)],15,56,14);for(const l of[.17,.33,.568,.764,.91]){const n=d.getPoint(l),f=d.getTangent(l);t.cyl(D,n,f,18.4,14,16),t.cyl(V,n,f,19,6,16)}const p=i>0?-1:1;for(const l of[0,1]){const n=r+235-19*l;t.tube(l?q:B,[u(n-55,-218*i,850),u(n-4,-186*i,931),u(n,-131*i,973),u(n,-22*i,976),u(n+24,-7*i,976),u(n+71,-7*i,971),u(n+101,-34*i,934)],l?4.3:7.2,30,8),t.cyl(S,u(n,-82*i,976),K,l?6:10,18)}t.slab(D,r+137,p*68,957,38,11,9)}}function At(t,o,a,e){for(const[s,r,i]of[[0,6.7,S],[4.8,2.3,V],[32,1.88,O],[21,1.35,B]])t.skin(i,new it(a,r,5,240).rotateX(Math.PI*.5).translate(0,o+s,0));for(const s of U(e)){const r=E/e;if(t.slab(F,s,o,a-23,r*a/1e3+2,8,51),t.slab(q,s,o+18,a,2.8,31,2.8),t.rod(q,u(s,o-2,a),u(s,o-37,a-66),3,6),t.random()<.46){t.slab(D,s,o+40,a,4,58,4),t.slab(S,s,o+69,a-1,11,6,16);const i=t.random()>.19;t.slab(i?ct:nt,s,o+65,a+3,9,4,12),t.lamp(u(s,o+63,a+10),55+t.random()*32,i)}}}function _e(t,o,a,e,s){const r=lt(o),i=Ft(o),c=(l,n=0,f=0)=>u(o,a,l).addScaledVector(i,Math.cos(n)*f).addScaledVector(K,Math.sin(n)*f);t.cyl(S,c(903),r,e*1.04,116,48),t.cyl(D,c(967),r,e*1.013,20,48),t.ring(F,c(977),r,e*.977,e*.082,56),t.ring(V,c(982),r,e*1.031,e*.021,56),t.ring(s,c(989),r,e*.887,e*.079,56),t.cyl(H,c(980),r,e*.845,10,64);const d=c(992),p=new te(e*.789,68).rotateY(o*.001).translate(d.x,d.y,d.z);t.skin(-2,p),t.ring(H,c(992),r,e*.804,e*.039,60),t.ring(q,c(995),r,e*.812,e*.019,60);for(const l of tt){const n=l>0?.435:Math.PI-.435,f=c(1001,n,e*.772);t.box(D,f,e*.1,e*.24,14,o*.001,l*.435),t.box(nt,c(1009,n,e*.772),e*.044,e*.14,5,o*.001,l*.435),t.lamp(c(1015,n,e*.758),e*1.21,!1);const h=l>0?-.605:Math.PI+.605;t.box(D,c(1002,h,e*.776),e*.18,e*.142,12,o*.001),t.box(ct,c(1010,h,e*.775),e*.091,e*.037,3,o*.001),t.lamp(c(1015,h,e*.775),e*.66,!0)}for(let l=0;l<24;l++){const n=l*kt/24;t.cyl(l%3?q:O,c(986,n,.976*e),r,e*.028,12,6),l%3===0&&(t.box(D,c(1001,n,e*.895),e*.108,e*.136,11,o*.001,n),l%6===0&&t.box(O,c(1008,n,e*.895),e*.047,e*.098,3,o*.001,n))}for(const l of tt)t.box(S,c(982,l>0?-.93:Math.PI+.93,1.075*e),.118*e,e*.587,36,o*.001,l*.21),t.box(V,c(989,l>0?.877:2.265,1.12*e),e*.25,e*.16,12,o*.001),t.lamp(c(998,l>0?.877:2.265,1.12*e),e*.79,!0,l>0?.5:2.7)}function je(t,o,a,e){const s=lt(o),r=Ft(o),i=u(o,a,975);t.cyl(S,u(o,a,936),s,e*.99,33,28),t.cyl(B,u(o,a,941),s,e*.57,47,24),t.ring(J,i,s,e,e*.118,32),t.ring(ft,i,s,e*.817,e*.041,32);for(let c=0;c<4;c++){const d=c*Math.PI/4+.23,p=r.clone().multiplyScalar(Math.cos(d)).addScaledVector(K,Math.sin(d));t.cyl(J,i,p,e*.064,e*2,8)}t.cyl(ft,i,s,e*.28,e*.26),t.cyl(V,i.clone().addScaledVector(s,e*.14),s,e*.14,e*.185,6)}function Re(t){for(let o=0;o<16;o++){const a=o*E/16+113;for(const e of tt){const s=a+e*24;t.slab(F,s,0,938,10,392,22),t.slab(S,s,0,949,14,390,7),t.slab(V,s,0,954,3,383,4);for(const r of[-193,-36,132,191]){t.slab(F,s,r,970,29,19,9);for(const i of[-4,4])t.cyl(V,u(s,r+i,977),lt(a),2,5,6)}o%3===1&&(t.cyl(o%2?O:J,u(s,0,965),K,8,403),t.cyl(D,u(s,114,965),K,11,21))}for(let e=0;e<6;e++)t.slab(e%2?D:B,a,(e-2.5)*70,965,6,85,7,e%2?.54:-.54);t.slab(S,a,57,973,49,72,10);for(let e=0;e<4;e++)t.slab(V,a,68-e*5,980,36,2,3);t.slab(ct,a,31,980,24,6,2),t.lamp(u(a,31,987),69,!0),t.slab(Tt,a,180,979,9,5,6),t.lamp(u(a,180,983),61,!0,o+1)}}function Fe(t){for(const[o,a,e,s]of[[993,7,-180,S],[991,2.6,-172,q],[1002,2.1,-173,V],[1e3,2.6,-191,F]])t.skin(s,new it(o,a,6,264).rotateX(Math.PI*.5).translate(0,e,0));for(const o of U(148))t.slab(S,o,-184,970,5.5,10,69),t.rod(F,u(o,-208,923),u(o,-185,994),3.6,6),t.slab(D,o,-179,997,7,8,29)}function qe(t){for(const o of U(5)){for(let s=0;s<3;s++){const r=o-86*s;t.slab(H,r,-166,992,83,5,21),t.slab(D,r,-161,992,89,8,16),t.slab(s===0?wt:V,r,-154,992,81,21,19),t.slab(S,r,-148,992,80.5,7,19.6),t.slab(D,r,-154+10.8,992,52,3,14),t.slab(q,r+13,-141,992,21,3,9),t.slab(J,r,-161,1002,80,3.6,1.5),t.slab(H,r,-151,1002,81,10,2);for(let i=-3;i<=3;i++){const c=r+i*10.7,d=t.random();t.slab(d<.18?F:d<.74?ct:nt,c,-151,992+11.5,7.4,6.6,1.1),d>.85&&t.lamp(u(c,-151,1006),26,!1)}for(const i of tt)t.slab(D,r+i*31,-163,1e3,8,9,6),t.cyl(H,u(r+i*29,-166,1001),lt(r+i*29),4.5,8,10)}t.slab(wt,o+43,-158,992,11,12,20),t.slab(S,o+40,-153,992,8,8,20),t.slab(nt,o+45,-156,1003,8,4,2),t.lamp(u(o+50,-154,1006),135,!1),t.lamp(u(o+62,-154,1007),72,!1),t.slab(Tt,o-212,-158,1003,5,6,2),t.lamp(u(o-214,-158,1004),63,!0)}}function Ie(t,o,a){const e=new Z(t,o,a);Ae(e),Ve(e),Re(e),Fe(e),At(e,-164,943,90),At(e,126,901,86);const s=new Z(t,o,a);for(const l of qt)_e(s,l.lng*C*1e3,It(l),Lt(l),St(l)?wt:ft);Ce(s);const r=De();for(const l of[80,22,174,-16,-96,-158])je(s,l*C*1e3,-23,70);const i=new Z(t,o,a);qe(i);const c=e.finish(),d=s.finish(),p=i.finish();return d.group.scale.setScalar(1),p.group.scale.setScalar(1),d.group.add(r.panel),c.group.add(d.group,p.group),{...c,rotor:d,motor:p,sign:r}}const I=2437178,R=4608094,$=7635084,ot=29124650,dt=b(0,1,0),N=(t,o,a,e,s=!1)=>{for(let r=0;r<e;r++){const i=r/e,c=o.getPointAt(i),d=o.getTangentAt(i);t.cyl(I,c,d,a*1.076,a*.133,s?24:12),s&&t.ring($,c,d,a*1.048,a*.032,23)}};function Le(t,o,a){const e=new Z(t,o,a);xt(e,1),xt(e,-1);const s=rt(8521);e.skin(-3,new ee(664,86,43));const r=n=>Math.sin(6*n+.7)*26+Math.cos(3*n-.92)*32,i=n=>838+Math.cos(n*5+2.63)*78;for(const[n,f,h]of[[0,53,72],[1,35,68],[2,21,46]]){const v=Array.from({length:79},(g,w)=>{const M=w/79*Math.PI*2;return n?u(M*1e3,n===1?113+32*Math.cos(5*M):-124+60*Math.cos(4*M),n===1?750+45*Math.sin(6*M):785+62*Math.cos(6*M)):u(M*1e3,r(M)-14,i(M))}),m=e.tube(n?R:$,v,f,240,n?14:22,!0);N(e,m,f,h,!n)}for(let n=0;n<11;n++){const f=n*E/11+69,h=n%2*2-1,v=u(f,r(f*.001)-14,i(f*.001)),m=e.tube(R,[v,u(f+112,14*h,795),u(f+206,47*h,734),u(f+350,96*h,824),u(f+380,143*h,857),u(f+402,299*h,842)],25,31,12);N(e,m,25,7),e.cyl(I,v,dt,63,137,24);for(const g of[-63,-39,39,61])e.cyl(g===39?ot:R,v.clone().add(b(0,g,0)),dt,69,g===39?3:11,24);e.lamp(v.clone().addScaledVector(v.clone().normalize(),68).add(b(0,39,0)),36,!0,2)}for(let n=0;n<82;n++){const f=n*E/82,h=780+s()*90,v=94+s()*106;if(e.slab(I,f,v,h,64,55,44),e.slab(R,f,v+28,h,67,7,75),n%2)for(let m=0;m<7;m++)e.slab(s()<.66?ot:I,f+7.5*(m-3),v-2,h+23,4.4,9,2);for(const m of[-1,1])e.slab(R,f+m*30,0,h,5,387,11),e.slab($,f+m*30,v-42,h,8,54,14);e.slab(R,f,0,h,5,162,7,.39),n%3===1&&e.lamp(u(f,v+3,h+27),43,!0,n)}for(let n=0;n<39;n++){const f=E*(n+.317)/39,h=f*.001,m=u(f,r(h)-14,i(h)).clone().add(b(0,52,0)),g=m.clone().add(b(0,95,0));e.rod(R,m,g,5),e.rod(11695667,g,g.clone().add(b(4,0,14)),4),e.lamp(g.clone().add(b(4,0,14)),46,!0,n);for(let w=-2;w<=2;w++){const M=u(f+w*18,-112,955);e.cyl(12943675,M.clone().add(b(0,8,0)),dt,1.59,23,5),e.rod(8611395,M.clone().add(b(0,19,0)),u(f+18*(w+1),-93,955),1.23,5)}}const c=new Z(t,o,a,!0);Te(c);for(const[n,f,h,v]of[[-116,936,10,I],[-104,942,2,$],[-129,950,2,R],[-87,954,1.5,12354103]])e.skin(v,new it(f,h,6,220).rotateX(Math.PI/2).translate(0,n,0));for(let n=0;n<118;n++){const f=E*n/118;e.slab(R,f,-165,895,8,158,11),e.slab(R,f,-119,879,9,9,172),e.slab($,f,-106,943,4,35,4),e.rod(R,u(f,-189,894),u(f,-116,949),4),n%3===0&&(e.slab(I,f,-82,953,4,48,4),e.slab(ot,f,-57,954,8,4,5),e.lamp(u(f,-57,958),42,!0,n))}const d=new Z(t,o,a);for(let n=0;n<4;n++){const f=-35*n,h=-92,v=942;d.slab(n?R:14849845,f,h,v,34,17,13),d.slab(I,f,h-9,v,35,3,13),d.slab($,f,h+8,v,33,4,13);for(let m=-2;m<=2;m++)d.slab(ot,f+5.9*m,h+2,v+7,4,4.3,2)}d.lamp(u(19,-90,949),74,!0);const p=e.finish(),l=d.finish();return{interior:p,motor:l,wet:c.finish()}}function Te(t){const o=Math.PI*2,a=(p,l,n)=>b(Math.sin(p)*Math.cos(l)*n,Math.sin(l)*n,Math.cos(p)*Math.cos(l)*n),e=rt(1743),s=(p,l)=>{const n=p.clone().normalize(),f=b(0,1,0).cross(n).normalize(),h=n.clone().cross(f),v=m=>p.clone().addScaledVector(n,m*l);t.cyl(I,p,n,l,1.116*l,20),t.cyl(8148269,v(.123),n,l*1.027,l*.456,20);for(const m of[-.491,-.116,.35,.52])t.cyl(m===.52?R:I,v(m),n,l*1.14,l*.116,22);t.cyl(R,v(.563),n,l*.78,l*.139,20),t.cyl(I,v(.64),n,l*.61,l*.06,20),t.ring(r,v(.674),n,l*.521,l*.037,18),t.ring(30109746,v(.68),n,l*.37,l*.025,18);for(let m=0;m<10;m++){const g=o*m/10,w=v(.117).addScaledVector(f,Math.cos(g)*l*1.035).addScaledVector(h,Math.sin(g)*l*1.035);t.cyl(m%3?ot:6703923,w,n,l*.081,l*.314,5)}t.lamp(v(.741),l*1.5,!0,3),t.rod(3818831,n.clone().multiplyScalar(671),p,l*.371)},r=11707272,i=new Set;for(const p of vt){if(!p.trunk)continue;const l=p.path.map(m=>b(...X(m.lng,m.lat,1,902+13*Math.sin(m.t*Math.PI)))),n=p.path.length,f=n>45?17.71:11.65,h=t.tube(6715269,l,f,Math.max(12,n),12);N(t,h,f,Math.min(25,Math.floor(h.getLength()/62)));for(const[m,g]of[[p.a,l[0]],[p.b,l.at(-1)]])i.has(m.id)||(s(g,34),i.add(m.id));const v=l.map(m=>m.clone().addScaledVector(m.clone().normalize(),f+.827));if(t.tube(n>50?10255175:3752268,v,2.263,n+3,5),n>38)for(let m=1;m<n-3;m+=8){const g=v[m],w=g.clone().normalize();t.lamp(g.clone().addScaledVector(w,4),11.8,!0,m),t.rod(I,w.multiplyScalar(661),g,5,6)}}const c=[b(...X(121.4737,31.2304,1,963)),b(...X(125,22,1,947)),b(...X(121,15,1,941)),b(...X(114,8,1,949)),b(...X(117,2.4,1,941)),u(2.05*1e3,196,903),u(2.024*1e3,100,925),u(1960,58,937),u(1921,24,924),u(1878,-3,922)],d=t.tube(7954757,c,12.74,54,11);N(t,d,12.74,13),t.tube(30831396,c.map(p=>p.clone().addScaledVector(p.clone().normalize(),13.6)),2.745,56,6),s(c[5],38);for(const p of[-1,1]){const l=Array.from({length:112},(h,v)=>{const m=o*(v/112+.031*p),g=p*(.471+.138*Math.sin(5*m+.9)+.063*Math.cos(8*m+.6));return a(m,g,719+14*Math.sin(m*6))}),n=t.tube(6383467,l,16,198,11,!0);N(t,n,16,76);const f=l.map(h=>h.clone().addScaledVector(h.clone().normalize(),17.1));t.tube(10383693,f,1.96,176,5,!0);for(let h=0;h<l.length;h+=4){const v=l[h],m=v.clone().normalize().multiplyScalar(666);t.rod(R,m,v,5,6),t.lamp(f[h],19,!0,h%3?0:1),h%16===0&&s(v,24)}}for(const p of[-1,1]){const l=(n,f)=>{const h=792+23*n+31*Math.sin(f*4+1.31*n);return a(f,p*(.349+n*.329+.119*Math.cos(3*f+2*n)+.049*Math.sin(7*f)),h)};for(let n=0;n<3;n++){const f=Array.from({length:80},(g,w)=>l(n,w*o/80)),h=[18,14,8][n],v=t.tube(n===1?6319740:4871005,f,h,148,h>16?12:9,!0);N(t,v,h,[62,51,32][n]);const m=[11,9,7][n];for(let g=0;g<m;g++){const w=o*(g+.4*n)/m+.192,M=l(n,w);(n===0||g%2)&&s(M,n===0?41:27);const L=(e()*.217+.183)*(g%2?1:-1),k=l(n+1,w+L),x=M.clone().lerp(k,.5).normalize().multiplyScalar(748+44*e()),A=t.tube(n?4739680:6713468,[M,M.clone().lerp(x,.43),x,k.clone().lerp(x,.53),k],n?8:12,23,8);if(N(t,A,n?8:12,6),n===0){const P=u((w-.211)*1e3,p*107,779),_=t.tube(R,[P,a(w-.159,p*.221,818),a(w-.066,p*.265,847),M],19,19,10);N(t,_,19,4)}for(let P=0;P<3;P++){const _=l(n,w+P*.119),z=_.clone().normalize().multiplyScalar(666);t.rod(3489869,z,_,5.19);const j=z.clone().add(b(-24,0,19));t.rod(4344408,j,_,2.8,5),P%2===0&&t.lamp(z.lerp(_,.736),18.7,!1,g)}}}}}const Vt=`
 uniform float opening,asPlan,clock,mag,unit;
 uniform vec2 screen;
 vec3 realPos(vec2 pair, float r){
   float az=pair.x, lat=pair.y;
   if(asPlan>.5)return vec3(az,lat,.00016);
   float d=lat>=0.?1.:-1.;
   float lip=${ve}+.032*sin(3.*az+d)+.024*cos(8.*az-d*2.)+.012*sin(18.*az+3.8*d)+.006*cos(34.*az+d)+.004*sin(52.*az+2.62*d);
   lat+=d*lip*opening*(1.-abs(lat)*.63661977);
   return vec3(sin(az)*cos(lat),sin(lat),cos(az)*cos(lat))*r;
 }
 float facing(vec3 p){
   if(asPlan>.5)return 1.;
   return smoothstep(-.018,.38,dot(normalize(normalMatrix*p),normalize(-(modelViewMatrix*vec4(p,1.)).xyz)));
 }
`;function et(t,o=!1){const a=[],e=[],s=[],r=[];t.forEach(({path:c,trunk:d,a:p,b:l},n)=>{const f=o?2:d?1:0,h=(n*.4188+p.i*.053+l.i*.088)%1,v=Math.max(1,(c.length-1)/64);for(let m=1;m<c.length;m++){let g=c[m-1],w=c[m];const M=(k,x,A)=>{const P=a.length/3;for(const _ of[-1,1])for(const z of[1,-1]){const[j,Pt]=z===1?[k,x]:[x,k];a.push((j.lng+A)*C,j.lat*C,_),e.push((Pt.lng+A)*C,Pt.lat*C,z),s.push(f,j.t,h,A?-v:v)}r.push(P,P+1,P+2,P+2,P+1,P+3)},L=(k,x)=>{M(k,x,0),(k.lng>180||x.lng>180)&&M(k,x,-360),(k.lng<-180||x.lng<-180)&&M(k,x,360)};if(g.lat<0!=w.lat<0){const k=g.lat/(g.lat-w.lat),x={lng:g.lng+(w.lng-g.lng)*k,t:g.t+(w.t-g.t)*k,lat:g.lat>=0?2e-5:-2e-5};L(g,x),L({...x,lat:-x.lat},w)}else L(g,w)}});const i=new at;return i.setAttribute("position",new T(a,3)),i.setAttribute("opposite",new T(e,3)),i.setAttribute("traits",new T(s,4)),i.setIndex(r),i}function Ee(t,o){const a=new Mt,e=new oe,s={value:1},r={value:1},i={value:0},c={value:-1},d={value:0},p={clock:t,opening:o,asPlan:i,mag:r,unit:s,hot:c,routing:d,screen:{value:e}},l=new Q({transparent:!0,blending:mt,depthWrite:!1,side:Rt,uniforms:p,vertexShader:`
   ${Vt}
   attribute vec3 opposite;
   attribute vec4 traits;
   varying vec4 info;
   varying vec3 edge;
   void main(){
     vec3 p=realPos(position.xy,1.0038),q=realPos(opposite.xy,1.0038);
     vec4 a=projectionMatrix*modelViewMatrix*vec4(p,1.);
     vec4 b=projectionMatrix*modelViewMatrix*vec4(q,1.);
     vec2 v=(b.xy/b.w-a.xy/a.w)*screen*opposite.z;
     vec2 axis=v/max(.00001,length(v));
     float w=mix(1.77,3.01+asPlan*1.96,step(.5,traits.x))+step(1.5,traits.x)*2.21;
     w*=mix(1.,.748,asPlan*step(screen.x/unit,690.));
     vec2 offset=(vec2(-axis.y,axis.x)*position.z*w-axis*opposite.z*.072);
     a.xy+=offset*2.*a.w*unit/screen;
     gl_Position=a;
     edge=vec3(position.z,facing(p),position.x);
     info=vec4(traits.xyz,abs(traits.w));
     if(traits.w<0.&&asPlan<.5)gl_Position=vec4(2.,2.,2.,1.);
   }`,fragmentShader:`
   varying vec4 info;varying vec3 edge;
   uniform float clock,mag,asPlan,routing,unit;
   uniform vec2 screen;
   void main(){
     if(asPlan>.5 && abs(edge.z)>3.14159)discard;
     float r=abs(edge.x);
     float trunk=step(.5,info.x),activeRoute=step(1.5,info.x);
     float speed=.155+info.z*.138;
     float u=fract(info.y-clock*speed/info.w+info.z);
     float spark=exp(-u*47.)*trunk;
     float line=exp(-r*r*23.)+.188*exp(-r*r*4.);
     float body=mix(.143+.054*mag+.097*asPlan,.58+.25*asPlan,trunk)+.51*activeRoute;
     vec3 mainTone=mix(vec3(.71,.794,.835),vec3(1.,.55,.17),asPlan);
     vec3 color=mix(vec3(.32,.575,.79),mainTone,trunk);
     color=mix(color,vec3(1.,.46,.066), activeRoute);
     color=color*line*body+spark*vec3(.98,.73,.38)*(.65*line+.61*exp(-r*r*3.8));
     float compact=asPlan*step(screen.x/unit,690.);
     if(asPlan>.5&&trunk>.5){
       float sleeve=smoothstep(.455,.483,abs(fract(info.y*max(1.,floor(10.*info.w)))-.5));
       color+=vec3(1.,.77,.44)*sleeve*exp(-r*r*7.)*.21;
       color*=mix(1.,.36,routing*(1.-activeRoute));
       color+=vec3(.98,.67,.27)*activeRoute*exp(-r*r*3.2)*.41;
     }
     gl_FragColor=vec4(color*edge.y*(1.-compact*.33*(1.-activeRoute)),1.);
   }`});l.forceSinglePass=!0;const n=new Y(et(vt),l);n.frustumCulled=!1,n.renderOrder=4,a.add(n);const f=new Y(et([]),l);f.frustumCulled=!1,f.renderOrder=5,a.add(f);const h=new Y(et([]),l);h.frustumCulled=!1,h.renderOrder=6,a.add(h);const v=new at,m=[],g=[];for(const x of we)m.push(x.lng*C,x.lat*C,Me.includes(x.name)?1:0),g.push(x.i);v.setAttribute("position",new T(m,3)),v.setAttribute("station",new T(g,1));const w=new zt(v,new Q({uniforms:p,transparent:!0,depthWrite:!1,blending:mt,vertexShader:`
   ${Vt}
   uniform float hot;
   attribute float station;
   varying vec3 lamp;
   void main(){
    vec3 p=realPos(position.xy,1.006);
    float on=1.-step(.1,abs(station-hot)),v=facing(p);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=unit*mix(6.+asPlan*3.+min(6.,mag*1.3),21.,position.z)*(1.+on*.5);
    lamp=vec3(position.z,v*(1.-.64*asPlan*step(screen.x/unit,690.)*(1.-position.z)),on);
   }
 `,fragmentShader:`
   varying vec3 lamp;
   uniform float mag,asPlan;
   void main(){
     float r=length(gl_PointCoord-.5);
     float f=exp(-r*r*77.)+.18*exp(-r*r*13.);
     vec3 col=mix(vec3(.48,.709,.819),vec3(1.,.681,.342),lamp.x);
     gl_FragColor=vec4(col*lamp.y*f*mix(min(.95,.52+.06*mag-.09*asPlan),1.8,lamp.x),1.);
   }`}));w.frustumCulled=!1,w.renderOrder=5,a.add(w);let M="";function L(x,A){c.value=x?.i??-1,d.value=x&&A&&x!==A?1:0;const P=(x?.id??"")+"/"+(A?.id??"");if(M===P)return;M=P;const _=x?A&&A!==x?[{a:A,b:x,trunk:!0,path:ge(A,x)}]:vt.filter(j=>(j.a===x||j.b===x)&&j.trunk):[],z=f.geometry;f.geometry=et(_,!0),z.dispose()}function k(x){const A=h.geometry;h.geometry=et(x?[{a:x,b:x,trunk:!0,path:Array.from({length:64},(P,_)=>{const z=_/63;return{lng:x.lng+Math.sin(Math.PI*z)*2.2,lat:x.lat*(1-z)+.001*Math.sign(x.lat)*z,t:z}})}]:[],!0),A.dispose()}return{group:a,mag:r,unit:s,asPlan:i,screen:e,focus:L,lead:k,descent:h,cables:n,active:f}}function We(t,o,a=1,e=1){const s=t/o<.96,r=(s?Math.min(t*.47,o*.325):Math.min(t*.315,o*.475))*a,i=s?t*.5:Math.min(t*.647,t-Math.min(t*.315,o*.475)-Math.max(28,t*.04));return{w:t,h:o,x:i,y:s?o*.444:o*.483,radius:r,density:e}}class $e{constructor(o){y(this,"scene",new ae);y(this,"camera",new se(32,1,.25,12));y(this,"disk",new ne);y(this,"clock",{value:0});y(this,"open",{value:1});y(this,"scanner",fe());y(this,"routes",Ee(this.clock,this.open));y(this,"section",Le(this.scanner,this.clock,this.open));y(this,"unveiled",{value:0});y(this,"cover");y(this,"map");y(this,"background",ue(this.scanner,this.disk,this.clock));y(this,"plane",!1);y(this,"atlas",new Mt);y(this,"world",new pe);y(this,"renderer");y(this,"machine");y(this,"ready");y(this,"active",!0);y(this,"indexed");y(this,"current");y(this,"scratch",new bt);this.renderer=new ie({canvas:o,alpha:!1,antialias:!0,powerPreference:"high-performance"}),this.renderer.setClearColor(198417),this.camera.position.z=W,this.camera.updateMatrixWorld(),this.scene.add(this.background,this.atlas),this.machine=Ie(this.scanner,this.clock,this.open),this.atlas.add(this.machine.group,this.routes.group,this.section.interior.group,this.section.motor.group,this.section.wet.group),this.ready=this.world.ready.then(()=>{this.active&&(this.cover=he(this.world,this.scanner,this.clock,this.open,this.unveiled),this.map=de(this.world,this.scanner,this.clock),this.atlas.add(this.cover,this.map),this.map.visible=!1)})}indexStation(o){o!==this.indexed&&(this.machine.sign.set(o),this.machine.rotor.group.rotation.y=(o.lng-st.lng)*C,this.routes.lead(o),this.indexed=o)}fit(o){const{w:a,h:e,density:s}=o;(!this.current||a!==this.current.w||e!==this.current.h||s!==this.current.density)&&(this.renderer.setPixelRatio(s),this.renderer.setSize(a,e,!1)),this.current=o}position(o,a,e){this.fit(o);const{w:s,h:r,x:i,y:c,radius:d,density:p}=o;this.disk.set(i*p,(r-c)*p,d*p,p),this.camera.aspect=s/r,this.camera.fov=2*Math.atan(r/(2*d*Math.sqrt(W**2-1)))/C,this.camera.updateProjectionMatrix(),this.camera.projectionMatrix.elements[8]=1-2*i/s,this.camera.projectionMatrix.elements[9]=2*c/r-1,this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert(),this.plane=!!a.plan,this.cover&&(this.cover.visible=!this.plane),this.background.visible=!this.plane,this.map&&(this.map.visible=this.plane),this.routes.screen.set(s*p,r*p),this.routes.unit.value=p,this.routes.mag.value=a.zoom??1,this.routes.descent.visible=!this.plane&&!a.menu&&a.opening>.83,this.routes.cables.visible=!a.menu,this.routes.active.visible=!a.menu,this.unveiled.value=a.exposed??0,this.routes.asPlan.value=this.plane?1:0,this.plane?this.atlas.rotation.set(0,0,0,"ZXY"):this.atlas.rotation.set(a.pitch*C,-a.lon*C,a.tilt*C,"ZXY"),this.open.value=xe(a.opening,0,1);const l=.001*(1-.103*(1-ye((this.open.value-.38)/.62)));this.machine.group.scale.set(l,.001,l),this.machine.group.visible=!this.plane&&!a.menu&&this.open.value>.013;const{interior:n,motor:f,wet:h}=this.section;n.group.visible=f.group.visible=!!a.menu&&this.open.value>.013,n.group.scale.set(l,.001,l),h.group.visible=n.group.visible&&this.unveiled.value>.008,h.group.scale.copy(n.group.scale),f.group.scale.copy(n.group.scale),f.group.rotation.y=1.43+e%162*.0388,h.lampSize.value=f.lampSize.value=n.lampSize.value=.001*d*Math.sqrt(W**2-1)*p,this.machine.lampSize.value=.001*d*Math.sqrt(W**2-1)*p,this.machine.rotor.lampSize.value=this.machine.lampSize.value,this.machine.motor.group.rotation.y=1.71+e*.137,this.machine.motor.lampSize.value=this.machine.lampSize.value,this.clock.value=e,this.atlas.updateMatrixWorld()}render(){this.renderer.render(this.scene,this.camera)}project(o,a){const e=this.plane?this.scratch.set(o*C,a*C,0):this.scratch.set(...X(o,a,this.open.value)).applyMatrix4(this.atlas.matrixWorld),s=this.plane?1:e.z;return e.project(this.camera),{x:(1+e.x)*this.current.w*.5,y:(1-e.y)*this.current.h*.5,z:s}}gates(o){if(!this.machine.group.visible)return[];if(this.plane||!this.current||this.open.value<.82)return[];const a=this.current,e=[],s=this.scratch;for(const r of qt){if(o&&(r!==st||!this.indexed)||(s.set(Math.sin(r.lng*C)*992,It(r),Math.cos(r.lng*C)*992),s.applyMatrix4(this.machine.rotor.group.matrixWorld),s.z<.46))continue;const i=s.z;s.project(this.camera);const c=Lt(r)*.001*a.radius*Math.sqrt(W**2-1)/(W-i);e.push({x:(1+s.x)*a.w/2,y:(1-s.y)*a.h/2,r:c,c:o?this.indexed:r})}return e}dispose(){this.active=!1;const o=new Set,a=new Set;this.scene.traverse(e=>{(e instanceof Y||e instanceof zt||e instanceof re)&&(e.geometry.dispose(),e instanceof jt&&e.dispose(),o.add(e.material))});for(const e of o){if(e instanceof Q)for(const s of Object.values(e.uniforms))s.value instanceof le&&a.add(s.value);e.dispose()}for(const e of a)e.dispose();this.world.dispose(),this.renderer.dispose()}}export{$e as Globe,We as framing};
