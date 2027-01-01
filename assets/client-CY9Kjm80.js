var a0=Object.defineProperty;var n0=(n,s,t)=>s in n?a0(n,s,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[s]=t;var V=(n,s,t)=>n0(n,typeof s!="symbol"?s+"":s,t);import{a6 as so,a8 as No,a9 as Eo,p as Re,V as ao,b as wt,M as Nt,a5 as vo,q as H,P as fo,D as G,t as Lo,F as pt,a as ge,o as So,L as i0,A as dt,i as Mt,ab as Fo,y as qt,G as L,J as re,a4 as Io,S as r0,ac as _o,a7 as St,Q as Do,s as c0,x as qo,h as Yt,g as me,I as ho,j as Et,Y as l0,c as po,z as f0,u as ce,C as We,ad as Be,ae as Ne,v as Ee,a3 as Le,af as Ie,E as Ye,ag as h0,ah as p0,T as d0}from"./three-B-WG38o_.js";import{v as M,g as _,K as Yo,p as j,d as kt,r as st,m as Y,t as N,C as u0,S as m0,e as v0,f as y0,h as g0,s as be,i as Ho,j as b0,k as x0,l as w0,n as to,b as it,o as M0,q as z0,a as Q,c as X,u as k0,M as Oe,w as S0,x as P0,y as j0,z as q0,A as A0}from"./architecture-C-3ZMDeC.js";import{w as C0,e as Ue,a as T0,b as Xe,g as $0,c as V0,t as Go,Q as go,s as $t}from"./stage-ojG-74Xi.js";import{R as Ya,S as Oa}from"./stage-ojG-74Xi.js";import{m as F0,b as _0,k as D0,e as E,o as R0}from"./characters-CwLaDjPc.js";import{c as J,G as W0,J as B0,v as le,K as Dt,u as ot,d as Ze,b as He,p as N0,M as Qo,x as E0,N as xe,O as bo,P as L0,a as Ko,W as I0,L as Y0,Q as Vo,n as O0}from"./street-BKkz4a_t.js";import{i as we,b as Jo,c as U0}from"./geo-LOqsbWt0.js";import{p as Me,a as eo,b as X0,c as Ge,d as Z0}from"./index-B_lKmQH2.js";import{v as H0,e as G0,t as Q0,f as K0,d as J0,s as ts}from"./exchange-ALir3ukM.js";import{E as Xa}from"./exchange-ALir3ukM.js";import"./upload-eW-FCSiN.js";import"./preheat-Ctz9NXtn.js";import"./wardrobe-D-c-2ahu.js";import"./construction-Be2WZ9O_.js";import"./shell-CLkfuxO7.js";const Bo=class Bo{constructor(s,t){V(this,"root");V(this,"actor");V(this,"coat");V(this,"paw");V(this,"hairs",[]);V(this,"target",M());V(this,"pad");V(this,"forward",M());V(this,"look",M());this.root=_(t);const a=this.actor=F0(s,this.root,{},Bo.light);this.coat=C0(s,a),this.paw=_0(s,a.body,"studio-paw","answer","tuck",`
      uniform vec2 answer;
      vec3 tuck(vec3 p){
        float front=1.-smoothstep(.45,.635,p.x);
        float nearLeg=smoothstep(.024,.113,p.z);
        float joint=(1.-smoothstep(.122,.311,p.y))*front*nearLeg;
        float turn=answer.x*joint;
        vec2 d=p.xy-vec2(.387,.196);
        float a=-turn*.54;
        p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*d-d;
        p.y+=.042*turn;
        p.z+=.022*turn;
        return p;
      }
    `),a.parent.position.set(-.446,2e-4,0),a.parent.rotation.set(0,0,0),a.parent.traverse(o=>{o.userData.fibre&&this.hairs.push(o)}),s.shadow(a.parent,1.367,.767,.527,.004,0,.681),s.shadow(a.parent,.78,.59,.114,.006,0,.365);for(const[o,e]of[[.243,.135],[.476,-.135],[.866,.13],[.866,-.13]]){const l=_(a.parent,o,0,e);o===.243&&(this.pad=l),s.shadow(l,.45,.309,0,.007,0,1),s.shadow(l,.25,.169,0,.004,0,.914)}}pose(s,t,a,o,e,l,i,p,r,c){p&&D0(s)>.03&&(s+=.343),this.coat.switch(t);const{actor:h,root:f}=this,u=E(.013,.257,c)*(1-E(.42,.89,c)),d=p?0:E(.077,.239,c)*(1-E(.451,.678,c));this.paw.set(u,0),this.pad.scale.setScalar(1-.684*u),f.visible=!0,f.rotation.y=a-Math.PI*.5-.528,f.scale.setScalar(1.424);for(const k of this.hairs)k.geometry.instanceCount=Math.floor(k.userData.fibre*(r?.58:1));h.play(s,1),this.coat.sway(s,0);const v=h.head,m=.5+.5*Math.cos(a),w=.5+.5*Math.sin(1.85*s+.32);v.position.y+=.059+.023*w+.011*u,v.rotation.y+=(t?.18:.16)*m+.057*u+.056*Math.sin(s*1.91)-.219*i*l.x,v.rotation.z-=.1+.042*w+.095*u+.117*i*l.y,v.rotation.x+=.113*Math.sin(1.31*s+(t?.996:.21))+.121*i*l.x+(t?-.19:.191)*u,h.tail.rotation.x=.356*Math.sin(1.79*s+.8)-.196+.258*u,h.tail.rotation.z=.186+.087*Math.sin(2.45*s-.2);const g=E(1,1.856,e);return v.localToWorld(this.forward.set(-.135,0,0)),h.parent.localToWorld(this.target.set(-.091,.471,.029)),this.target.lerp(this.forward,.261),this.target.x*=g,this.target.z*=g,this.target.y=.743+g*(this.target.y-.695),o.lookAt(this.target),this.look.set(4.12*l.x,3.1*l.y,0).applyQuaternion(o.quaternion).add(o.position),h.features.attend(this.look,.819*m,(t?.107:.038)+.086*i+.193*u,d),o.position.distanceTo(this.forward)-.07}};V(Bo,"light",{amber:{value:M(2.1,3.7,-2.63)},cool:{value:M(-2.87,2.26,1.49)},keyLight:{value:1}});let fe=Bo;const te={courier:"小小送信员",orange:"苏州橘猫",white:"杭州白猫"};function ze(n){return n==="orange"||n==="white"?n:"courier"}const ke=1.63;function os(n,s){const t=n.own(new H({depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}",fragmentShader:`varying vec2 st;
    void main(){
     vec3 paper=mix(vec3(.463,.522,.413),vec3(.416,.49,.335),st.y);
     vec2 q=(st-vec2(.172,.613))*vec2(1.52,1.);
     paper+=vec3(.614,.539,.412)*exp(-dot(q,q)*2.);
     paper=mix(paper,vec3(1.01,.913,.642),smoothstep(.2,.834,1.-st.y)*.61);
     gl_FragColor=vec4(paper,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`})),a=Y(s,n.own(new fo(2,2)),t);a.frustumCulled=!1,a.renderOrder=-100}function es(n,s){const t=_(s),a=n.own(new wt({map:n.softMap(),transparent:!0,opacity:.52,color:4339236,depthWrite:!1})),o=n.plane(t,a,3.362,2.633,-.113,-.017,.158);o.rotation.x=-j/2,o.renderOrder=-2;const e=n.own(kt(768,768,(h,f,u)=>{h.fillStyle="#5e6561",h.fillRect(0,0,f,u);const d=st(186),v=(w,g,k,z,x)=>{h.fillStyle=x,h.beginPath(),h.roundRect(w-k/2,g-z/2,k,z,6),h.fill()};for(let w=-7;w<=7;w++)for(let g=-6;g<=6;g++){const k=g*62+w%2*31,z=w*41;Math.hypot(k,z)>.413*f||(v(f/2+k,u/2+z+2,43,26,"#9b8970"),v(f/2+k,u/2+z,42,23,"#22292b"),v(f/2+k,u/2+z+2,40,18,"#414745"))}for(let w=0;w<58640;w++)h.fillStyle=d()>.65?"#ffd09e29":"#30271e39",h.fillRect(d()*f,d()*u,1+d()*2,1+d()*1.3);const m=(w,g,k,z)=>{const x=f*(.5+w/1.232),y=u*(.5+g/1.232),b=h.createRadialGradient(x,y,0,x,y,k*f);b.addColorStop(0,"rgba(37,20,12,"+z+")"),b.addColorStop(.35,"rgba(30,26,22,"+z*.73+")"),b.addColorStop(1,"rgba(33,26,18,0)"),h.fillStyle=b,h.fillRect(0,0,f,u)};m(.102,.006,.328,.42),m(-.184,-.185,.263,.26);for(const w of[-1,1])for(const g of[-.165,.077])m(.147+.077*w-.309*g,.017+.025*w+.951*g,.079,.84)})),l=n.own(new Nt({map:e,bumpMap:e,bumpScale:.004,roughness:.788,metalness:.297})),i=n.mat(9728340,.73,.541),p=n.mat(5391677,.861,.348);n.cyl(t,p,.639,.642,.014,0,-.008,0,124);const r=Y(t,n.own(new vo(.616,128)),l);r.rotation.x=-j/2,r.receiveShadow=!0;for(const h of[.554,.615,.638]){const f=n.ring(t,h===.615?p:i,h,h===.554?.003:.006,0,-.001,0,128);f.rotation.x=j/2}for(let h=0;h<10;h++){const f=.234+N*h/10;n.cyl(t,i,.014,.017,.007,.584*Math.cos(f),.003,.584*Math.sin(f),20)}n.batch(t,!1),n.shadow(t,2.733,1.937,-.122,.009,.048,.387);const c=_(t);n.shadow(c,.82,.54,.142,.012,.006,.587),n.shadow(c,.62,.509,-.217,.01,-.257,.33);for(const h of[-.081,.081])for(const f of[-.165,.077]){const u=.147+.951*h-.309*f,d=.017+.309*h+.951*f;n.shadow(c,.263,.152,u,.006,d,.982)}return Object.assign(t,{footsteps:c})}class ss{constructor(s){V(this,"stage");V(this,"scene",new Eo);V(this,"camera",new Re(22,1,.06,40));V(this,"optics",{focus:4.78,blur:1.91,exposure:1.02,shadows:!0});V(this,"actor");V(this,"companion");V(this,"subject","courier");V(this,"touched",-10);V(this,"glancingAt",new ao);V(this,"stimulus",new ao);V(this,"eyeMotion",new ao);V(this,"releaseTime",0);V(this,"previousTime",0);V(this,"k",new Yo);V(this,"letter");V(this,"cover");V(this,"key",new so(16772314,1.726));this.stage=s;const{k:t,scene:a,key:o}=this;a.environmentIntensity=.318,this.actor=s.mole.duplicate(s.paint),a.add(this.actor.root),this.letter=Ue(t,this.actor.root,!0),this.cover=es(t,a),os(t,a);const e=new so(16768150,4.488);e.position.set(-1.923,2.27,2.446);const l=new so(16772044,2.643);l.position.set(3.56,1.859,2.623),o.position.set(2.617,3.471,-3.183),o.target.position.set(0,.85,0),o.castShadow=!0,o.shadow.mapSize.setScalar(s.low?512:1024),Object.assign(o.shadow.camera,{left:-1.29,right:1.29,top:1.29,bottom:-1.29,near:.12,far:9}),o.shadow.camera.updateProjectionMatrix(),o.shadow.normalBias=.007,o.shadow.bias=-51e-5,a.add(o,o.target,e,l,new No("#fff6ea","#efc6ad",1.372))}pet(s){!this.stage.settings.gentle&&s-this.touched>.897&&(this.touched=s)}select(s){this.subject=s,s!=="courier"&&(this.companion??(this.companion=new fe(this.k,this.scene))),this.resetAttention()}notice(s,t,a){this.stage.settings.gentle||(this.stimulus.set(s,t,1),this.releaseTime=a+1.55)}resetAttention(){this.previousTime=this.releaseTime=0,this.touched=-10,this.stimulus.set(0,0,0),this.eyeMotion.copy(this.stimulus)}draw(s,t=0,a=0,o=1,e=0,l=0,i=0,p=!1){const{stage:r,camera:c,actor:h}=this;this.scene.environment=r.studio,c.aspect=r.canvas.width/r.canvas.height,c.position.set(0,1.414+a*1.314,-5.5),c.lookAt(0,.822+(o-1)*.285,0);const f=r.canvas.width,u=r.canvas.height,d=Math.max(.525,1-l-i),v=this.subject==="courier"?.758:.929+.223*Math.abs(Math.sin(t-.528));c.fov=360/j*Math.atan(1.027*Math.max(1/d,v/c.aspect)/5.5),c.setViewOffset(f,u,0,(i-l)*.5*u,f,u),c.zoom=o,h.root.rotation.y=t,this.cover.rotation.y=t,h.setQuality(r.low);const m=Math.max(0,Math.min(.08,s-this.previousTime));this.previousTime=s,s>this.releaseTime&&this.stimulus.set(0,0,0),this.eyeMotion.lerp(this.stimulus,1-Math.exp(-m*(this.stimulus.z?15:6)));const{x:w,y:g,z:k}=this.eyeMotion;this.glancingAt.set(3.27*w,2.59*g,0).applyQuaternion(c.quaternion).add(c.position);const z=this.subject==="courier";this.cover.footsteps.visible=h.root.visible=z,this.cover.scale.setScalar(z?1:1.31),this.companion&&(this.companion.root.visible=!z),z?(this.optics.focus=4.78,h.portrait(p?R0(s):s,this.letter,this.glancingAt,k,s-this.touched,p)):this.optics.focus=this.companion.pose(s,this.subject==="white",t,c,o,this.eyeMotion,k,p,r.low,s-this.touched),this.key.shadow.needsUpdate=!0,r.renderer.shadowMap.needsUpdate=!0,r.frame(c,e,this)}dispose(){this.key.shadow.dispose(),this.actor.dispose(),this.k.dispose()}}class Ba{constructor(s,t,a,o,e,l){V(this,"stage");V(this,"mode");V(this,"label");V(this,"walker");V(this,"toast");V(this,"camera",new Re);V(this,"yaw",0);V(this,"tilt",0);V(this,"frame",0);V(this,"root");V(this,"zoom");V(this,"stops");V(this,"saving",!1);V(this,"dead",!1);V(this,"sitter");V(this,"portrait",!1);V(this,"current","courier");V(this,"subjects");V(this,"time",ke);V(this,"previous",0);V(this,"snapshot",{yaw:0,tilt:0,zoom:1,stops:0});V(this,"animate",s=>{if(!this.portrait||this.dead||this.stage.renderer.getContext().isContextLost())return;const t=s-this.previous;if(document.hidden||t<1e3/30-1){this.frame=requestAnimationFrame(this.animate);return}this.previous=s,this.time+=Math.min(.075,t*.001),this.draw()});V(this,"request",()=>{!this.frame&&!this.dead&&(this.frame=requestAnimationFrame(()=>this.draw()))});this.stage=t,this.mode=a,this.label=o,this.walker=e,this.toast=l,s.innerHTML='<section class="viewfinder" aria-label="定格取景"><div class="compose-surface"></div><div class="compose-head"><strong>'+we("photo","gold")+'<span></span><select aria-label="选择拍照角色" class="compose-subject" hidden>'+Object.entries(te).map(([v,m])=>'<option value="'+v+'">'+m+"</option>").join("")+"</select></strong>"+Jo("picture:portrait","paw","角色照","compose-portrait")+U0("back","close","退出取景")+'</div><div class="compose-tools"><p>拖动换角度　·　轻点画面隐藏或显示工具</p><div><label>变焦<input aria-label="变焦" type="range" id="photo-zoom" min="1" max="2.4" step=".05" value="1"><output for="photo-zoom"></output></label><label>曝光<input aria-label="曝光" type="range" id="photo-light" min="-.85" max=".85" step=".05" value="0"><output for="photo-light"></output></label><div class="compose-actions">'+Jo("picture:reset","turn","复位")+Jo("picture:save","down","保存照片","primary")+"</div></div></div></section>";const i=this.root=s.querySelector(".viewfinder");i.querySelector("strong span").textContent=o,this.subjects=i.querySelector(".compose-subject"),a==="home"&&(this.current=ze(new URL(location.href).searchParams.get("model"))),this.subjects.onchange=()=>{this.toast(""),this.current=ze(this.subjects.value),this.caption(),this.sitter?.select(this.current),this.subjects.blur(),this.action("reset")},i.querySelector(".compose-portrait").setAttribute("aria-pressed","false"),this.zoom=i.querySelector("#photo-zoom"),this.stops=i.querySelector("#photo-light");for(const v of[this.zoom,this.stops])v.oninput=this.request,v.onpointerup=()=>v.blur();const p=i.querySelector(".compose-surface");let r=-1,c=0,h=0,f=0,u=0,d=!1;p.onpointerdown=v=>{r!==-1||v.button!==0||(p.setPointerCapture(v.pointerId),r=v.pointerId,c=v.clientX,h=v.clientY,f=this.yaw,u=this.tilt,d=!1,v.preventDefault())},p.onpointermove=v=>{if(r===-1&&this.portrait&&v.pointerType==="mouse"&&v.buttons===0){this.notice(v);return}if(v.pointerId!==r)return;const m=v.clientX-c,w=v.clientY-h;if(!d&&Math.hypot(m,w)<4)return;d=!0;const g=m/Math.min(800,innerWidth);this.yaw=this.portrait?f+g*1.52:J(f-g*1.23,-1,1),this.tilt=J(u+w/Math.min(740,innerHeight)*1.72,-1,1),this.request()},p.onpointerup=v=>{r===v.pointerId&&(r=-1,d||(this.portrait&&(v.pointerType!=="mouse"&&this.notice(v),this.sitter?.pet(this.time)),this.action("hide")))},p.onlostpointercapture=p.onpointercancel=v=>{r===v.pointerId&&(r=-1)},p.addEventListener("wheel",v=>{v.ctrlKey||(v.preventDefault(),this.zoom.value=String(this.zoom.valueAsNumber-v.deltaY*.0017),this.request())},{passive:!1}),a==="home"?this.changeSubject():this.draw()}notice(s){this.sitter?.notice(J((s.clientX-.5*innerWidth)/Math.min(.46*innerWidth,.67*innerHeight),-1,1),J((.314-s.clientY/innerHeight)*2.2,-1,1),this.time)}caption(){const{root:s,current:t,portrait:a}=this;s.querySelector("strong span").textContent=a?te[t]:this.label;const o=s.querySelector(".compose-tools p");!a||this.stage.settings.gentle?o.textContent="拖动换角度　·　轻点画面隐藏或显示工具":o.textContent=t==="courier"?"拖动换角度　·　轻点让它眨眼，再点显示工具":"拖动换角度　·　轻点摸摸它，再点显示工具"}changeSubject(){this.toast(""),this.portrait=!this.portrait;const{root:s,portrait:t}=this;s.classList.toggle("portrait-view",t);const a=s.querySelector(".compose-portrait");if(a.setAttribute("aria-pressed",String(t)),a.querySelector("span").textContent=t?"回到现场":"角色照",this.mode==="home"&&(a.setAttribute("data-act","back"),a.removeAttribute("aria-pressed"),a.innerHTML=we("globe")+"<span>全球管网</span>",s.querySelector(".compose-head .circle")?.remove()),this.subjects.hidden=!t,this.subjects.value=this.current,this.caption(),t)this.snapshot={yaw:this.yaw,tilt:this.tilt,zoom:this.zoom.valueAsNumber,stops:this.stops.valueAsNumber},this.sitter??(this.sitter=new ss(this.stage)),this.sitter.select(this.current),this.action("reset");else{const{yaw:o,tilt:e,zoom:l,stops:i}=this.snapshot;this.yaw=o,this.tilt=e,this.zoom.valueAsNumber=l,this.stops.valueAsNumber=i,this.draw()}}draw(s=!1){if(cancelAnimationFrame(this.frame),this.frame=0,this.dead||this.stage.renderer.getContext().isContextLost())return;const{stage:t,mode:a,walker:o}=this,e=this.zoom.valueAsNumber,l=this.stops.valueAsNumber;if(this.root.querySelector("output[for=photo-zoom]").textContent=e.toFixed(2)+"×",this.root.querySelector("output[for=photo-light]").textContent=(l>0?"+":"")+l.toFixed(2),this.portrait){let v=0,m=0;!s&&!this.root.classList.contains("unobstructed")&&innerWidth<innerHeight*1.3&&(v=this.root.querySelector(".compose-portrait").getBoundingClientRect().bottom/innerHeight,m=1-this.root.querySelector(".compose-tools p").getBoundingClientRect().top/innerHeight),this.sitter.draw(this.time,Math.PI*this.yaw,this.tilt,e,l,v,m,s),t.settings.gentle||(this.frame=requestAnimationFrame(this.animate));return}const i=a==="look"||o?.atPane,p=a==="walk"&&o&&!o.tracking&&!i,r=a==="ride"||a==="junction"||a==="fault"||a==="reward",c=this.camera.copy(t.camera,!1),h=i?0:Math.min(4.6,t.sceneSet?.optics?.focus??2),f=c.position.clone(),u=c.getWorldDirection(new ao).multiplyScalar(h).add(f),d=i?.092:r?.275:a==="dock"?.21:p?.48:.39;if((this.yaw||this.tilt)&&(c.rotateY(d*this.yaw),c.rotateX(this.tilt*(i?.062:this.tilt<0?.238:.106)),c.position.copy(u).addScaledVector(c.getWorldDirection(new ao),-h),!i)){const v=p?o.layout.height(c.position.x,c.position.z)+.34:.135;if(c.position.y=Math.max(c.position.y,Math.min(f.y,v)),p){const m=c.position.clone().sub(u),w=Math.hypot(m.x,m.z);if(w>.001){const g=o.layout.cameraRange(u,u.y,m.x/w,m.z/w,m.y/w,w);g<w&&c.position.copy(u).addScaledVector(m,g/w)}}}c.zoom*=e,t.frame(c,l)}action(s){if(!this.dead){if(s==="portrait")this.changeSubject();else if(s==="hide")this.root.classList.toggle("unobstructed"),this.portrait&&this.draw(),this.toast("");else if(s==="reset")this.time=ke,this.previous=performance.now(),this.sitter?.resetAttention(),this.yaw=this.tilt=0,this.zoom.value="1",this.stops.value="0",this.draw();else if(s==="save"&&!this.saving){if(this.stage.renderer.getContext().isContextLost())return;this.saving=!0;const t=this.portrait?te[this.current]:this.label.replaceAll(" ",""),a=o=>{if(this.saving=!1,!o){this.toast("照片未能保存，请重试。");return}const e=document.createElement("a"),l=new Date().toISOString().replace(/[-:T.Z]/g,"");e.download="井盖旅行社-"+t+"-"+l+".png",e.href=URL.createObjectURL(o),document.body.append(e),e.click(),e.remove(),setTimeout(()=>URL.revokeObjectURL(e.href),15e3),this.dead||this.toast("已生成无界面照片",1700)};try{this.draw(!0),this.stage.canvas.toBlob(a,"image/png"),this.portrait&&this.draw()}catch{a(null)}}}}dispose(){this.dead=!0,cancelAnimationFrame(this.frame),this.sitter?.dispose(),this.sitter=void 0,this.root.remove(),this.stage.renderer.getContext().isContextLost()||this.stage.frame(),this.toast("")}}class as{constructor(s,t,a,o){V(this,"k");V(this,"stage");V(this,"layout");V(this,"group");V(this,"stone");V(this,"iron");V(this,"wood");V(this,"tile");V(this,"tint");V(this,"windows");V(this,"canopies");V(this,"signs",new Map);V(this,"eastern");V(this,"soft",[]);V(this,"seed");V(this,"lamps");V(this,"ferry");this.k=s,this.stage=t,this.layout=o,this.group=_(a),this.seed=st(530+o.city.i*571);const e=o.city.style;this.canopies=new u0(s),this.windows=new m0(s,t,a,o),this.eastern=this.windows.type==="machiya"||e==="canal"||e==="lake"||e==="garden",this.wood=s.mat(5385764,.75,.03),this.iron=s.mat(2109760,.37,.61),this.tile=s.mat(this.eastern?2635849:5465458,.46,.15,t.sources.steel),this.stone=s.mat(13418160,.78,.07,t.sources.bluestone),this.tint=s.mat(11512218,.88,.03),this.lamps=s.lit(16760425,3.3),o.shops.forEach(l=>this.build(l)),this.windows.finish(this.group),this.walkway(),this.vegetation(),this.markets(),(o.city.name==="墨西哥城"||o.city.name==="布宜诺斯艾利斯")&&this.fiesta(),["上海","纽约","温哥华","开普敦","孟买"].includes(o.city.name)&&this.riverBoat(a),s.batch(this.group)}fiesta(){const{k:s,group:t,layout:a}=this,o=a.city.name==="墨西哥城",e=[14174529,16433990,1280409,5529783,15300001];for(const l of[-39,-27,-14,-5,5,16.75,35,49]){const i=l>0?1:-1,p=l%2===0?20:17,r=c=>M(-9+10*c,6.74-1.23*Math.sin(c*j),l+i*4*c);s.tube(t,this.iron,.019,Array.from({length:9},(c,h)=>r(h/8)),4,14);for(let c=0;c<p;c++){const h=r(c/p);if(s.ball(t,this.lamps,.053,.089,.053,h.x,h.y-.084,h.z,6),!o||c%2!==0)continue;const f=r((c+.88)/p),u=s.lambert(e[(c+p)%5]);u.side=G;const d=_(t,f.x,f.y,f.z);d.rotation.y=-i*.38,s.box(d,u,.77,.61,.023,0,-.33,0);for(const v of[-.278,0,.278])s.ball(d,u,.129,.14,.018,v,-.602,0,8),s.ball(d,s.lit(16767870,1.11),.047,.047,.022,v,-.36,0,6)}}}build(s){const{k:t,group:a,layout:o,eastern:e,wood:l,iron:i,tile:p,windows:r}=this,c=_(a,s.front,0,s.z);c.rotation.y=s.side*j/2;const h=s.d,f=s.h,u=s.w,d=s.index,v=e?l:i,m=o.city.name==="布宜诺斯艾利斯",w=["mansard","terrace","colonial"].includes(r.type);r.shell(c,s),t.box(c,this.stone,h+.08,.66,u+.11,0,.31,-u/2);const g=Math.abs(s.front)<=27,k=Math.max(2,Math.floor(f/3)),z=f/k;for(let x=0;x<k;x++){const y=e?2:3;for(let b=0;b<y;b++){const S=(h-1.36)/y,P=(b-(y-1)*.5)*S;v0(t,c,s,r,l,i,x,b,y,P,z,S,g)}if(g){if(t.box(c,v,h,.18,.46,0,z*(x+1)-.13,.15),x===1&&w){t.box(c,this.tint,h,.128,.94,0,z+.25,.405),t.box(c,i,h,.064,.085,0,z+1.16,.83);for(let b=0;b<23;b++)t.box(c,i,.047,.935,.047,h*(b/22-.5),z+.704,.833);if(m){const b=t.lambert(12466218);for(let S=0;S<8;S++)t.box(c,b,.126,f,.084,h*(S/7-.5),f/2,.211);for(let S=-2;S<=2;S++){t.box(c,this.wood,1.1,.31,.51,S*1.64,z+.44,.52);for(let P=-1;P<=1;P++)t.ball(c,S%2?16667241:16762414,.18,.166,.15,S*1.64+P*.266,z+.627,.52,6)}}}if(x>0&&e){t.box(c,l,h,.12,.66,0,z*x+.28,.325),t.box(c,l,h,.08,.14,0,z*x+1.04,.59);for(let b=0;b<=16;b++)t.box(c,l,.056,.74,.057,(h-.15)*(b/16-.5),z*x+.68,.58)}}}for(let x of[-1,1]){t.box(c,e?l:this.tint,.28,f,.23,x*(h/2-.18),f/2,.08);for(let y=0;y<(g?k:1);y++)t.box(c,this.tint,u*.93,.24,.06,0,z*(y+1)-.05,-u-.08)}if(g){y0(t,c,s,r,i,l,z,k);const x=_(c,0,0,-u-.09);x.rotation.y=j,t.box(x,v,2.5,2.94,.15,-h*.212,1.45,.03),r.opening(x,s,0,9,2.21,2.68,-h*.212,1.46,.12,0,!0),t.box(x,this.stone,2.89,.146,.516,-h*.212,.069,.157),t.box(x,p,3.07,.154,.83,-h*.212,2.86,.258).rotation.x=.26;for(let y=0;y<k;y++){const b=y*z,S=y===0?[1]:[-1,1];for(const P of S){const T=P*h*.224;t.box(x,v,2.29,1.71,.088,T,b+1.62,.034),r.opening(x,s,y,P+1,2.11,1.56,T,b+1.62,.093),t.box(x,this.tint,2.49,.121,.324,T,b+.792,.168)}t.box(x,p,h,.167,.176,0,b+z-.21,.074)}t.cyl(x,i,.077,.077,f,h*.416,f*.5,.16,8),t.box(x,v,.31,.113,.6,.02,2.681,.22),t.cyl(x,this.lamps,.107,.142,.386,.022,2.43,.397,7),this.soft.push(t.glow(x,"#ff933a",.02,2.44,.49,1.43,1.91,.78))}if(g0(t,c,s,r.type,i,l,p,z),e){for(let x of[-1,1]){const y=-u/2+x*(u/4+.31);t.box(c,p,h+.91,.25,u*.55+.61,0,f+.65,y).rotation.x=x*.287,t.box(c,l,h+1.13,.17,.18,0,f-.065,-u*.5+x*(u*.5+.619))}if(t.cyl(c,p,.202,.202,h+1,0,f+1.32,-u*.5).rotation.z=j/2,g){t.box(c,p,h+.9,.175,1.24,0,z+.04,.571).rotation.x=.27;for(let x=-10;x<=10;x++)t.cyl(c,p,.085,.085,1.31,h*x/20,z+.118,.59,7).rotation.x=j/2+.27;this.lantern(c,-h*.32,z-.65,1.062,.9),d%3===1&&this.lantern(c,h*.32,z-.65,1.062,.9),this.label(c,be(o.city,Ho(o.city,d)),.1,z-.53,.533)}}else{if(t.box(c,this.tint,h+.7,.291,u+.56,0,f,-u/2),t.box(c,p,h-.362,1.288,u-.368,0,f+.44,-u/2),g&&(r.type==="mansard"||r.type==="terrace")){for(const x of[-1,0,1])t.box(c,this.tint,1.58,1.61,1.26,x*h*.282,f+.89,-.61),t.box(c,i,1.1,1.08,.23,x*h*.282,f+.94,.05),t.box(c,this.lamps,.853,.85,.16,x*h*.282,f+.92,.12),t.cyl(c,p,.211,1.387,.84,x*h*.282,f+2.11,-.61,4).rotation.y=j/4;o.city.name==="莫斯科"&&t.box(c,15464191,h,.19,u,0,f+1.39,-u*.5)}g&&(this.canopies.shade(c,h,z,d,r.type,Ho(o.city,d),i),this.label(c,be(o.city,Ho(o.city,d)),0,z-.448,1.399))}}label(s,t,a,o,e){const{k:l}=this;let i=this.signs.get(t);if(!i){const p=l.own(kt(256,96,(r,c,h)=>{r.fillStyle="#2d1b11",r.fillRect(0,0,c,h),r.strokeStyle="#ebbc76",r.lineWidth=4,r.strokeRect(5,5,c-10,h-10),r.font='700 55px "Songti SC",serif',r.textBaseline="middle",r.textAlign="center",r.fillStyle="#ffd58d",r.fillText(t,128,52,229)}));i=l.own(new wt({map:p})),this.signs.set(t,i)}l.box(s,this.wood,1.56,.583,.076,a,o,e-.038),l.plane(s,i,1.51,.55,a,o,e+.002)}lantern(s,t,a,o,e=1){const{k:l}=this,i=_(s,t,a,o);i.scale.setScalar(e),l.ball(i,l.lit(16661271,1.65),.327,.398,.333,0,0,0,16);for(let p of[-1,1])l.cyl(i,this.wood,.17,.17,.065,0,p*.365,0,12),l.cyl(i,this.lamps,.18,.18,.027,0,p*.32,0,12);l.cyl(i,this.wood,.018,.018,.58,0,.653,0),l.cyl(i,11739409,.05,.063,.34,0,-.523,0,8);for(let p=-2;p<=2;p++)l.ring(i,12788755,.32*Math.sqrt(1-(p*.28)**2),.009,0,p*.113,0,16).rotation.x=j/2;this.soft.push(l.glow(i,"#ff3513",0,0,.22,1.72,1.68,.67))}walkway(){const{layout:s,k:t,group:a}=this;if(b0(t,a,s,this.stone),!s.canal)return;x0(t,a,s,this.stone,this.soft);const o=_(a,11.3,-.34,-5.2);t.ball(o,this.wood,1.01,.41,3.58,0,-.1,0,20),t.box(o,this.wood,1.69,.31,5.09,0,.155,0);for(const e of[-.78,.78])for(const l of[-1.83,1.83])t.cyl(o,this.wood,.059,.059,1.35,e,.94,l);t.box(o,this.tile,2.18,.24,4.42,0,1.56,0),t.box(o,this.lamps,1.37,.32,3.46,0,.63,0),this.lantern(o,.69,1.11,1.45,.48)}riverBoat(s){const{k:t,lamps:a,iron:o}=this,e=this.ferry=_(s,24,-.21,-10),l=t.mat(16772287,.28,.33),i=t.mat(2506847,.17,.43);t.ball(e,o,1.62,.72,6.22,0,-.09,0,20),t.box(e,l,2.81,.32,9.39,0,.388,0);for(let p=0;p<2;p++){const r=p*.78+.595,c=7.94-p*2.25;t.box(e,i,2.34,.75,c,0,r+.32,.22),t.box(e,l,2.82,.128,c+.56,0,r+.72,.17),t.box(e,a,2.84,.063,c+.563,0,r+.687,.17);for(const h of[-1,1])for(let f=0;f<7;f++)t.box(e,p===0?a:t.lit(8056831,2.43),.041,.41,c*.111,1.17*h,r+.36,(f-3)*c*.14+.22)}t.cyl(e,o,.06,.11,1.4,0,2.686,-1.48),t.ball(e,t.lit(16719937,4),.094,.093,.093,0,3.39,-1.48,8);for(let p=0;p<5;p++)t.box(e,t.lit(8316647,1.23),.068,.04,1.1+p*.45,-1.06-p*.25,-.124,5+p*.75).rotation.y=-.31;t.batch(e,!1)}vegetation(){const{layout:s,k:t,seed:a,group:o}=this,e=s.city.name==="莫斯科"?[15463679,12044763,7770540,9547201]:s.city.name==="洛杉矶"?[8733066,12479942,7613313,7683941]:["巴黎","温哥华","纽约"].includes(s.city.name)?[11228197,14719288,13728312,9790253]:s.city.style==="sun"?[7373880,10462522,5668967,7050064]:[2318402,6522689,4027694,8165703],l=e.map(y=>t.lambert(y)),i=t.lambert(4929065),p=this.eastern,r=t.shape("leaf-bush",()=>new Lo(1,0)),c=st(92114),h=t.own(kt(256,256,y=>{y.lineCap="round";const b=(S,P,T,C,A)=>{const $=S+Math.cos(T)*C,F=P+Math.sin(T)*C;if(y.lineWidth=Math.max(1,A*1.6),y.strokeStyle="#99948a",y.beginPath(),y.moveTo(S,P),y.lineTo($,F),y.stroke(),A)for(let R=-1;R<=1;R++)b($,F,T+R*(.53+c()*.43),C*(.51+c()*.36),A-1);if(A<2)for(let R=0;R<13;R++){const B=c()*21,q=c()*N,D=108+Math.floor(c()*145);y.fillStyle="rgb("+D+","+D+","+D+")",y.beginPath(),y.ellipse($+B*Math.cos(q),F+Math.sin(q)*B,3+c()*3.7,5+c()*9,q,0,N),y.fill()}};for(let S=0;S<6;S++)b(128,128,S*N/6,32,3)})),f=[],u=[],d=[],v=[],m=(y,b,S,P,T)=>{const C=M(y,b,S),A=M(.24*a(),.26+a()*.57,.42*(a()-.5)),$=N*a(),F=M(.84*Math.cos($),.41*a()-.2,.84*Math.sin($)),R=.64+a()*.64;for(const[B,q]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const D=C.clone().addScaledVector(A,q*P).addScaledVector(F,B*P),W=(1.16+.37*q)*R;f.push(D.x,D.y,D.z),u.push((B+1)*.5,(q+1)*.5),d.push(.34*Math.sin($),.9,.34*Math.cos($)),v.push(W*T.r,W*T.g,W*T.b)}},w=[],g=[],k=[],z=(y,b,S,P,T,C)=>{const A=N*a(),$=P*Math.cos(A),F=P*Math.sin(A);for(const[R,B]of[[0,0],[-1,.36],[.23,1],[.23,1],[1,.41],[0,0]])w.push(y+$*R,b-T*B,S+F*R),g.push(Math.sin(A)*.7,.76,Math.cos(A)*.67),k.push(C.r*(1.25-.54*B),C.g*(1.25-.54*B),C.b*(1.25-.54*B))},x=new w0(t,o,s,this.soft);if(s.decor.forEach(({x:y,z:b},S)=>{if(s.city.style==="stone"&&y<1&&b>=-27&&b<23||!s.lake&&S%3!==1){x.put(y,b);return}const T=3.7+a()*1.2,C=_(o,y,0,b),A=M((a()-.5)*1.3,T,(a()-.5)*1.3);t.bar(C,i,.37,M(),A,9,.18),t.cyl(C,i,.34,.52,.47,0,.235,0,8);const $=Math.abs(y)>24;for(let F=0;F<7;F++){const R=F*2.4,B=a()*1.67+1.25,q=M(B*Math.sin(R),T+a()*1.84+.44,B*Math.cos(R));t.bar(C,i,.139,A.clone().multiplyScalar(.63+a()*.33),q,8,.048);for(let D=0;D<($?2:4);D++){const W=q.clone().add(M((a()-.5)*1.8,a()*1.41,(a()-.5)*1.86)),I=W.clone().add(M((a()-.5)*.72,.16+a()*.44,(a()-.5)*.72));$||t.bar(C,i,.052,q,I,5,.022);const K=Y(C,r,l[(D+S+F)%4],W.x,W.y,W.z);K.scale.set(.53+a()*.33,.41+a()*.28,.55+a()*.37),K.rotation.set(R*.67,R,a());const tt=to(e[(D+S+F)%4]);for(let U=0;U<($?3:8);U++)m(y+W.x+(a()-.5)*1.87,W.y+(a()-.3)*1.17,b+W.z+(a()-.5)*1.8,1.03+a()*.96,tt)}if(!$)for(let D=0;D<(p?22:8);D++){const W=y+q.x+a()*2.4-1.2,I=b+q.z+a()*2.4-1.2,K=p?11+Math.floor(13*a()):6,tt=to(e[Math.floor(a()*4)]);for(let U=0;U<K;U++){const ct=U*.164;z(W+Math.sin(ct)*.31,y<1&&Math.abs(b-s.wells.A.z)<9?Math.max(4.07+ct*.13,q.y+.12-ct):q.y+.12-ct,I+.24*Math.cos(2*ct),.036+a()*.064,.38,tt)}}}}),f.length){const y=t.own(it(f,u,void 0,d));y.setAttribute("color",new pt(v,3)),Y(o,y,t.own(new ge({map:h,vertexColors:!0,side:G,alphaTest:.33,alphaToCoverage:!0})))}if(x.finish(),w.length){const y=t.own(it(w,void 0,void 0,g));y.setAttribute("color",new pt(k,3)),Y(o,y,t.own(new ge({vertexColors:!0,side:G})))}}markets(){const{layout:s,k:t,eastern:a,group:o,seed:e}=this;if(M0(t,o,s,a),s.lake){const l=[3432241,4287026,7115579].map(i=>t.lambert(i));for(let i=0;i<85;i++){const p=1.48+e()*13,r=e()*81-34;if(t.cyl(o,l[i%3],.34,.33,.012,p,-.42+e()*.03,r,9),i%3===0)for(let c=0;c<7;c++){const h=c*N/7;t.ball(o,16755648,.053,.133,.091,p+Math.cos(h)*.109,-.257,r+Math.sin(h)*.109,8).rotation.set(.57*Math.sin(h),0,-.57*Math.cos(h))}}}for(const l of s.barriers.filter(i=>i.h<2))t.shadow(o,l.w*2.3,l.d*2.3,l.x,.014,l.z,.64)}update(s,t=0){var a;this.ferry&&(this.ferry.position.z=(t*3.24+106)%240-143,this.ferry.position.y=-.26+.04*Math.sin(t*1.65),this.ferry.rotation.z=.032*Math.cos(t*.86));for(const o of this.soft){const e=(a=o.userData).anchor??(a.anchor=o.getWorldPosition(M()));o.visible=s.distanceToSquared(e)<1600}}}const{sin:Ft,cos:xo}=Math;function ns(n,s,t,a){const o=n.mat(5318425,.48,.06),e=n.mat(8856595,.442,.15),l=n.mat(1200209,.4,.14),i=n.mat(2304300,.359,.41),p=n.mat(11365411,.39,.628),r=n.mat(16761437,.267,.76),c=n.own(new Nt({color:13865270,roughness:.327,metalness:.635,side:G}));T0(c,122,.42);const h=[[0,-.15],[.107,-.17],[.163,-.215],[.188,-.271],[.19,-.307],[.205,-.348],[.211,-.426],[.213,-.531],[.221,-.563],[.246,-.629],[.282,-.686],[.319,-.722],[.343,-.738],[.352,-.764],[.341,-.793],[.301,-.782],[.263,-.745],[.212,-.658],[.164,-.52],[.142,-.35],[0,-.229]].map(([d,v])=>new So(d,v)),f=n.own(new i0(h,56)),u=t.layout.sites.map((d,v)=>{const m=_(s,-.427,0,d.z);m.rotation.y=-1.41;const w=n.mat(9340276,.661,.25);for(const q of[-1,1]){const D=q*.78;n.cyl(m,o,.087,.097,2.651,D,1.312,0,12),n.cyl(m,w,.143,.178,.265,D,.122,0,8);for(const W of[.221,.292,2.091,2.192,2.486])n.cyl(m,p,.12,.121,.041,D,W,0,10);n.box(m,l,.318,.081,.272,D,2.263,0),n.box(m,e,.455,.073,.31,D,2.331,0),n.box(m,r,.407,.018,.326,D,2.312,0),n.bar(m,o,.037,M(D,2,0),M(D-q*.315,2.41,0),8),n.box(m,i,2.198,.067,.463,0,2.626,q*.154).rotation.x=q*.34,n.bar(m,i,.055,M(-1.104,2.541,q*.367),M(1.104,2.541,q*.367));for(let W=-6;W<=6;W++){const I=W*.157;n.bar(m,i,.033,M(I,2.729,0),M(I,2.574,q*.396),7),n.ball(m,p,.035,.038,.028,I,2.574,q*.398,7)}n.tube(m,i,.055,[M(q*.706,2.685,0),M(q*1.048,2.771,0),M(q*1.17,2.938,0)]),n.ball(m,r,.057,.079,.057,q*1.172,2.949,0,9)}n.box(m,o,2.163,.169,.263,0,2.452,0),n.box(m,l,1.499,.158,.311,0,2.457,0);for(const q of[2.402,2.519])n.box(m,p,1.577,.022,.331,0,q,0);n.cyl(m,p,.038,.061,.206,0,2.342,0,8),n.batch(m,!1);const g=_(m,0,2.324,0);n.ring(g,p,.083,.025,0,-.117,0,24),Y(g,f,c);for(const[q,D,W]of[[.137,-.19,.013],[.191,-.302,.011],[.201,-.345,.009],[.213,-.529,.012],[.227,-.582,.011],[.259,-.655,.008],[.319,-.722,.009],[.348,-.761,.012]])n.ring(g,r,q,W,0,D,0,32).rotation.x=j/2;for(let q=0;q<24;q++){const D=N*q/24;n.ball(g,r,.009,.009,.009,.233*Ft(D),-.604,.233*xo(D),6),n.ball(g,r,.008,.008,.008,.197*Ft(D),-.322,.197*xo(D),6),q%3===0&&(n.ring(g,p,.066,.006,.217*Ft(D),-.435,.217*xo(D),12).rotation.y=D)}n.batch(g,!1);const k=_(g,0,-.295,0);n.cyl(k,i,.013,.014,.577,0,-.277,0,8),n.ball(k,p,.079,.131,.079,0,-.539,0,14),n.cyl(k,e,.041,.023,.232,0,-.737,0,8),n.ring(k,r,.034,.006,0,-.807,0,16).rotation.x=j/2,n.batch(k,!1);const z=n.own(kt(128,330,(q,D,W)=>{q.fillStyle=["#146d71","#1f5368","#aa371f"][v],q.fillRect(0,0,D,W),q.strokeStyle="#e9be62",q.lineWidth=4,q.strokeRect(8,8,D-16,W-16),q.fillStyle="#fff5c7",q.font='bold 91px "Kaiti SC","Songti SC",serif',q.textAlign="center",q.fillText(["风","水","暮"][v],64,128),q.fillText("铃",64,244),q.fillRect(57,273,14,14)})),x=n.own(new Nt({side:G,map:z,roughness:.628,emissiveMap:z,emissive:7692364}));n.box(k,x,.182,.474,.018,0,-1.076,0);const y=n.own(new wt({color:16758074})),b=n.ring(g,y,.213,.009,0,-.51,0,44);b.rotation.x=j/2;const S=n.glow(g,"#ffba41",0,-.714,.122,1.5,1.5,.56),P=n.glow(g,"#fff4a8",.05,-.817,.073,.75,.69,.91),T=n.own(new wt({transparent:!0,color:16763750,opacity:.7,blending:dt,depthWrite:!1})),C=n.ring(m,T,1,.009,0,1.437,0,64);C.rotation.x=j/2;const A=st(658+v),$=[];for(let q=0;q<122;q++){const D=N*A(),W=.143+A()*1.431;$.push(W*Ft(D),A()*1.726,W*xo(D))}const F=n.own(new Mt);F.setAttribute("position",new pt($,3));const R=n.own(new Fo({color:16764214,map:n.softMap(),size:.164,transparent:!0,depthWrite:!1,blending:dt})),B=new qt(F,R);return m.add(B),(q,D)=>{if(m.visible=Math.hypot(D.pos.x-d.x,D.pos.z-d.z)<37,!m.visible)return;const W=D.letter.chapter==="reply"&&W0(D.letter)===B0[v],I=!!(D.letter.bells&1<<v),K=D.ringing===v||!D.shot&&a===3&&!["reply","reading","landed"].includes(D.letter.chapter),tt=K&&D.ringing!==v?.29*(v+1):0,U=D.shot==="send"&&D.shotTime>.6+v*.78?D.shotTime-.6-v*.78:K?2-D.flash-tt:8,ct=U<0||U>=1.9?0:1-E(.13,1.938,U),bt=.033*Ft(q*1.354+v);g.rotation.x=bt+ct*.53*Ft(U*10),g.rotation.z=bt*.7+ct*.22*Ft(U*12),k.rotation.x=.06*Ft(q+v)-ct*.44*Ft(U*11),k.rotation.z=.078*xo(q*2.04+v)-ct*.29*Ft(U*9),S.visible=I||W||ct>.001,P.visible=I||ct>.04,b.visible=S.visible;const ut=.467+1.488*ct+(W?.63+.45*Ft(q*4):I?.85:0);S.scale.setScalar(ut*1.39),P.scale.setScalar(.6*ut),y.color.set(W?16758845:16763733).multiplyScalar(1.3+ut*1.4),C.visible=B.visible=ct>.01,C.scale.setScalar(.22+U*1.723),C.position.y=1.52+U*.254,T.opacity=.39*ct*ct,R.opacity=1.19*ct,B.scale.setScalar(.144+U*.69),B.position.y=1.532+U*.29,B.rotation.y=q*.47}});return(d,v)=>u.forEach(m=>m(d,v))}function is(n,s){const t=_(s),a=n.mat(16775400,.86,.012),o=n.mat(2500398,.74,.06),e=n.mat(14980379,.62,.14),l=n.own(new Nt({color:16775138,side:G,roughness:.86})),i=new L;n.ball(i,a,.107,.119,.342,0,0,0,9),n.ball(i,a,.102,.064,.224,0,.026,.211,9),n.tube(i,a,.049,[M(0,0,-.138),M(0,.023,-.337),M(0,.162,-.294),M(0,.165,-.416)],7,9),n.ball(i,a,.055,.061,.116,0,.168,-.421,9),n.bar(i,e,.026,M(0,.167,-.499),M(0,.144,-.726),7,.003);for(const d of[-1,1])n.ball(i,o,.012,.012,.016,d*.05,.184,-.455,6),n.bar(i,o,.013,M(d*.048,-.043,.13),M(d*.046,-.063,.641),5,.009),n.bar(i,o,.009,M(d*.046,-.063,.641),M(d*.073,-.086,.721),5,.005);n.batch(i,!1);const p=n.own(it([0,0,-.127,0,0,.253,.241,.038,-.193,.242,.03,.181,.446,0,-.169,.446,0,.165],void 0,[0,1,2,1,3,2,2,3,4,3,5,4])),r=[],c=[];for(let d=0;d<9;d++){const v=d/8,m=-.169+.334*v,w=.369-.132*v+.076*Math.sin(v*3.144),g=r.length/3;r.push(0,0,m-.012,0,0,m+.062,w*.66,.041,m-.054+.163*v,w,.053,m+.021+.19*v,w*.68,.04,m+.083+.15*v),c.push(g,g+1,g+2,g+2,g+1,g+4,g+2,g+4,g+3)}const h=n.own(it(r,void 0,c)),f=st(1409),u=Array.from({length:7},(d,v)=>{const m=i.clone();t.add(m);const w=[-1,1].map(x=>{const y=_(m,x*.029,.031,-.023);y.scale.x=x;const b=Y(y,p,l),S=Y(b,h,l,.446);return{shoulder:b,elbow:S}}),g=f(),k=.154*v+.192*f(),z=f()*6.28;return m.scale.setScalar(.783+f()*.376),{wings:w,body:m,spread:g,delay:k,phase:z}});return d=>{if(t.visible=d.shot==="send"&&d.ringing>=0,!t.visible)return;const v=d.layout.sites[d.ringing].z;for(const[m,{body:w,wings:g,spread:k,delay:z,phase:x}]of u.entries()){const y=d.shotTime-z,b=E(.04,1.28,y),S=y*(11.2+1.7*k)+x,P=E(1.75,2.18,y);w.position.set(10.7+1.19*m+y*1.24,.46+.39*k+y*(.71+.78*k)+.556*b-.069*Math.sin(S),v+11.36+k*4.61-7.674*y),w.rotation.set(.201-.133*b,-.162,.152*Math.sin(x+y),"YXZ");for(const{shoulder:T,elbow:C}of g)T.rotation.z=.203+(.88-.67*P)*Math.sin(S),C.rotation.z=-.24+(.64-.55*P)*Math.sin(S-1.43)}}}function rs(n,s,t){const a=_(s),o=st(3354),e=n.own(kt(1024,384,(m,w,g)=>{m.fillStyle="#fff1c5",m.fillRect(0,0,w,g);const k=m.createLinearGradient(0,0,0,g);k.addColorStop(0,"#d4d1ad00"),k.addColorStop(.67,"#ccac7f12"),k.addColorStop(1,"#785b36c1"),m.fillStyle=k,m.fillRect(0,0,w,g);for(let z=0;z<18;z++){const x=z*59-42,y=301+9*(z%2);m.strokeStyle="#2754598b",m.lineWidth=2.6;for(let b=0;b<6;b++)m.beginPath(),m.arc(x,y,6+b*6.3,Math.PI,Math.PI*2),m.stroke()}for(const z of[.5]){const x=w*z;m.save(),m.translate(x,239),m.rotate(z-.54),m.strokeStyle="#bb4525",m.fillStyle="#ba3217",m.lineWidth=4.6,m.beginPath(),m.arc(0,0,26,0,Math.PI*2),m.stroke(),m.textAlign="center",m.font='bold 35px "Songti SC",serif',m.fillText("苏",0,12),m.restore()}for(let z=0;z<36e3;z++)m.fillStyle=o()>.78?"#8b78523b":"#e4c7902c",m.fillRect(o()*w,o()*g,1.7+o()*4,.7+o()*1.4)})),l=n.own(new Nt({map:e,bumpMap:e,bumpScale:.0019,roughness:.826,side:G,vertexColors:!0,emissive:12154934,emissiveIntensity:.129})),i=n.mat(14929305,.791,.007);i.side=G;const p=n.mat(9974539,.449,.062),r=[],c=[],h=[],f=(m,w,g,k,z)=>{for(const x of[m,w,g]){r.push(x.x,x.y,x.z),c.push(.5-.371*x.z*z,.215+x.y*1.034);const y=k*(.607+.483*Math.min(1,x.y*3.47));h.push(y,y,y)}},u=.199;for(const m of[-1,1]){const w=M(.502*m,.244,0),g=M(.317*m,-.081,0),k=M(.323*m,u,0);for(const z of[-1,1]){const x=M(.016*m,.639,1.304*z),y=M(.142*m,-.062,.776*z),b=M(.381*m,.328,.592*z),S=M(.224*m,u,.624*z);f(w,b,g,1,m),f(g,b,y,.83,m),f(y,b,x,1.067,m),f(w,k,b,.729,m),f(b,k,S,.673,m),f(b,S,x,.721,m),f(S,x,M(0,u,.643*z),.869,m),f(y,M(0,-.068,.776*z),x,.74,m);for(const[P,T]of[[w,b],[b,x]])n.bar(a,p,.0086,P,T,7),n.bar(a,i,.0041,P.clone().add(M(0,.005,0)),T.clone().add(M(0,.005,0)),6);f(k,S,M(0,u,.643*z),.783,m),f(k,M(0,u,.643*z),M(0,t?u:.615,0),.916,m),f(M(0,.641,z*1.304),x,M(0,u,.643*z),.78,m),f(M(0,-.068,.776*z),x,M(0,.641,z*1.304),.817,m)}}const d=n.own(it(r,c));d.setAttribute("color",new pt(h,3));const v=Y(a,d,l);return v.castShadow=v.receiveShadow=!0,t||a.scale.setScalar(.48),a}class cs{constructor(s,t,a,o){V(this,"k");V(this,"scene");V(this,"walker");V(this,"count");V(this,"paperBoat");V(this,"voyage",Me(0,0,-1));V(this,"wake",{value:0});V(this,"run",()=>{});this.k=s,this.scene=t,this.walker=a,this.count=o;const e=a.layout.city.name;e==="苏州"?this.canal():e==="杭州"?this.lake():this.fountain()}canal(){const{k:s,scene:t,count:a}=this,o=this.paperBoat=rs(s,t,a===3);this.run=(e,l)=>{const i=this.voyage=Me(a,e,l.time-l.boardingAt);this.wake.value=i.wake,o.position.set(i.x,i.y,i.z),o.rotation.set(i.pitch,i.yaw,i.roll,"YXZ")}}lake(){const{k:s,scene:t,count:a,walker:o}=this,e=_(t,1.64,1.18,5.33),l=s.mat(7684650,.67),i=s.mat(15575897,.27,.68),p=s.mat(4138006,.6),r=_(e);s.bar(e,p,.151,M(-1.03,-1.71,-.47),M(-1.03,.21,0)),s.bar(e,p,.151,M(-1.03,-1.71,.47),M(-1.03,.21,0)),s.cyl(e,p,.14,.14,2.78).rotation.z=j/2;for(const f of[-1,1]){s.ring(r,l,1.68,.074,.49*f).rotation.y=j/2,s.ring(r,i,1.47,.042,.49*f).rotation.y=j/2;for(let u=0;u<10;u++){const d=u*j/5;s.bar(r,l,.073,M(f*.49,0,0),M(.49*f,1.68*Math.sin(d),1.68*Math.cos(d)),7)}}for(let f=0;f<20;f++){const u=N*f/20;s.box(r,l,1.24,.369,.065,0,Math.sin(u)*1.698,Math.cos(u)*1.698).rotation.x=-u}s.batch(r);const c=ns(s,t,o,a),h=is(s,t);this.run=(f,u)=>{r.rotation.x=a>=2?f*.64:a===1?.106*Math.sin(2*f):0,c(f,u),h(u)}}fountain(){const{k:s,scene:t,count:a,walker:o}=this,e=[6736342,16758884,13139868],l=o.layout.sites.map((d,v)=>{const m=e[v],w=_(t,d.x,0,d.z),g=s.mat(10056014,.411,.627),k=s.mat(2765624,.449,.682);s.cyl(w,k,.841,.865,.047,0,.021,0,48);for(const b of[.835,.724,.311,.183])s.ring(w,g,b,.017,0,.047,0,48).rotation.x=j*.5;s.ring(w,s.lit(m,1.47),.691,.014,0,.049,0,48).rotation.x=j*.5;for(let b=0;b<36;b++){const S=b*N/36;s.box(w,g,.032,.014,.28,.494*Math.sin(S),.053,.494*Math.cos(S)).rotation.y=S,b%4===0&&(s.cyl(w,g,.049,.064,.056,.144*Math.sin(S),.063,.144*Math.cos(S),8),s.cyl(w,s.lit(m,1.782),.018,.028,.078,.144*Math.sin(S),.071,.144*Math.cos(S),8))}s.batch(w);const z=s.cyl(t,s.lit(a<2?5793911:m,1.4),.264,.281,.022,d.x,.054,d.z,24),x=_(t,d.x,.082,d.z),y=z0(s,x,m,v+o.layout.city.i*199);return s.glow(x,"#"+m.toString(16),0,.097,0,1.028,.823,.312),{g:x,nozzle:z,update:y}}),i=_(t,o.layout.sites[1].x,0,o.layout.sites[1].z),p=(d,v)=>M((d-.5)*(4.65+v*.091),(3.68+.13*v)*4*d*(1-d),v*.215);let r=-1;if(a===3)for(let d=-3;d<=3;d++){const v=e[(d+3)%3],m=s.own(new wt({transparent:!0,opacity:.62,color:v,depthWrite:!1,blending:dt}));s.tube(i,m,.024,Array.from({length:17},(w,g)=>p(g/16,d)),6,32);for(const w of[0,1]){const g=p(w,d);s.ring(i,s.lit(v,2.8),.118,.015,g.x,.034,g.z,16).rotation.x=j/2,s.glow(i,"#"+v.toString(16),g.x,.138,g.z,.61,1.56,.57)}}const c=new Float32Array(a===3?756:0),h=s.own(new Mt),f=new re(c,3);h.setAttribute("position",f);const u=new qt(h,s.own(new Fo({color:12319487,size:.143,transparent:!0,opacity:.95,map:s.softMap(),blending:dt,depthWrite:!1})));u.frustumCulled=!1,a===3&&i.add(u),this.run=(d,v)=>{const m=a===3&&v.pressed.size===3;if(i.visible=m,m){if(r<0){const g=v.layout.sites[v.ringing]??v.layout.sites[1];i.position.z=g.z+(Math.cos(v.yaw)>0?-5.65:5.65),r=d}const w=J((d-r)*1.75,0,1);i.scale.y=(.01+.99*w*(2-w))*(.95+Math.sin(d*2)*.033);for(let g=0;g<f.count;g++){const k=le(g*.19843+d*(g%2?.68:-.64),1),z=.047+.128*Math.abs(k-.5),x=g%7-3;f.setXYZ(g,(k-.5)*(4.65+x*.091)+z*Math.sin(3*d+g*7.3),(3.68+x*.13)*4*k*(1-k)+z*Math.sin(g*2.47-d),x*.215+z*Math.cos(g*2.1+d))}f.needsUpdate=!0}l.forEach(({nozzle:w,g,update:k},z)=>{k(d);const x=v.ringing===z&&v.flash>0;g.visible=a>=1,g.scale.y=(a===1?.074:x?1.73:.55)*(.88+.26*Math.sin(d*3.34+z*1.4)),w.material=s.lit(a<2?5793911:e[z],v.pressed.has(z)?3.6:.917)})}}}function ls(n,s){const t=_(s),a=_(t,0,.172,0),o=n.mat(4410464,.75,.14),e=n.mat(9278892,.8,.06),l=n.mat(1799543,.22,.38),i=n.mat(11354164,.64),p=n.mat(1778485,.9),r=_(a,0,.194,-.143);n.ball(a,e,.118,.128,.212,0,.029,-.014,20),n.ball(a,o,.11,.134,.097,0,.103,-.145),n.ball(a,l,.101,.103,.093,0,.141,-.154),n.ball(r,o,.095,.097,.1,0,0,-.034,22),n.ball(r,p,.031,.017,.071,0,-.024,-.149).rotation.x=-.14,n.ball(r,16175526,.026,.022,.033,0,-.01,-.112);const c=[];for(const h of[-1,1]){n.ball(r,n.lit(14644533,1.08),.023,.023,.02,h*.073,.011,-.085),n.ball(r,659216,.016,.016,.017,h*.082,.011,-.091),n.ball(r,n.lit(16768939,2),.005,.005,.006,h*.093,.018,-.101),n.bar(t,i,.011,M(h*.04,.013,.03),M(h*.039,.114,-.01));for(const u of[-1,0,1])n.bar(t,i,.006,M(h*.04,.011,.03),M(h*.04+.034*u,.01,-.041));const f=_(a,h*.078,.082,-.057);c.push(f),n.ball(f,o,.061,.09,.175,0,-.03,.128);for(let u=0;u<5;u++){const d=n.ball(f,u===1||u===3?p:e,.024,.025,.146,.037*h,-.069+.028*u,.184+.01*u,9);d.rotation.x=-.097}n.ball(a,p,.049,.022,.151,h*.033,.03,.186,12).rotation.x=-.15,n.batch(f,!1)}return n.batch(r,!1),{root:t,head:r,wings:c}}function fs(n,s,t){const a=ls(n,s),{A:o}=t.layout.wells,e=M(-.17,.961,24.6),l=M();let i=0;return(p,r,c,h,f)=>{const{root:u,head:d,wings:v}=a,m=r==="walk"||t.well==="A";if(u.visible=m,!m)return;const w=r==="rise"||r==="sink";let g=0;if(w)h.updateWorldMatrix(!0,!1),u.position.copy(h.localToWorld(l.set(1.288,.04,.047))),u.rotation.y=-1.24-t.layout.facing,u.scale.setScalar(.87),d.rotation.x=-.57-.18*Math.sin(p*3.4),g=Math.min(1,Math.max(0,1-Math.abs(c-.69)*3));else{u.scale.setScalar(1.12),r==="walk"&&Dt(t.pos,o)>2.46&&(i=Math.max(i,Math.min(43,28-t.pos.z+4.5)));const k=Math.floor(i/4.92)*4.92,z=e.z-k,x=r==="look"?J(c/.98,0,1):r==="climb"?J(c/.65,0,1):1;g=1-x,r!=="walk"?(u.position.lerpVectors(M(o.x+.08,1.17,o.z-1.13),e,x),u.position.y+=Math.sin(j*x)*.552):(u.position.x=e.x,u.position.z=ot(u.position.z||z,z,1-Math.exp(-f*2.8)),g=J((u.position.z-z)*.68,0,1),u.position.y=e.y+g*(.62+.2*Math.sin(p*4.87))),u.rotation.y=2.36*(1-g),d.rotation.x=-.106+.16*Math.sin(p*5.31)}d.rotation.y=.48*Math.cos(p*2.53);for(const[k,z]of v.entries()){const x=k?1:-1;z.rotation.y=x*g*1.19,z.rotation.z=x*g*Math.sin(p*19)*1.247,z.rotation.order="ZXY"}}}class hs{constructor(s,t,a){V(this,"people",[]);const{layout:o}=a,e=st(o.city.i*2251+2),l=s.mat(3154205,.87),i=s.mat(2629148,.52,.23),p=s.lambert(2503496),r=s.mat(4478821,.49,.35),c=s.lambert(11311483),h=o.canal?[-6.28,-6.72,20.68,20.23,-20.5,-22.3,0,0]:o.lake?[-6.2,-5.95,-8.24,-12.91,-19.72,-8.1]:[-6.19,-6.62,-18.62,-20.89,-24.39,-4.24];for(let f=0;f<h.length;f++){const u=_(t),d=_(u,0,.81,0),v=o.city.name==="上海"&&f===5,m=s.lambert(v?15491377:[9585710,3621470,12556381,4419705,11430017,5532491][(f+o.city.i)%6]),w=s.mat([15515286,12748137,14723720,12088922][f%4]);if(s.cyl(d,m,.205,.243,.665,0,.196,0,10),s.ball(d,m,.228,.145,.184,0,.469,0),s.cyl(d,w,.083,.084,.163,0,.582,0),s.ball(d,w,.143,.17,.144,0,.76,-.014),s.ball(d,l,.156,.129,.15,0,.811,.009),s.ball(d,l,.143,.144,.092,0,.768,.074),s.cyl(d,f%2?c:p,.176,.194,.103,0,.539,0,10),v){s.ball(d,s.mat(16760905),.171,.124,.168,0,.872,0),s.ball(d,m,.17,.024,.191,0,.867,-.086),s.box(d,s.mat(1480128),.33,.378,.188,0,.257,.205,.072);for(const x of[-.065,.065])s.ball(d,2628115,.018,.021,.022,x,.759,-.147)}const g=f%3!==1&&!v;for(const x of[-1,1]){const y=x>0&&g,b=M(.286*x,.186,-.094),S=y?M(.174,.31,-.34):M(x*.244,-.051,-.106);s.bar(d,m,.087,M(.146*x,.499,0),b,9,.078),s.bar(d,m,.078,b,S,9,.066),s.ball(d,w,.051,.079,.053,S.x,S.y,S.z,9)}if(g){const x=_(d,.16,.28,-.31);x.rotation.x=.164,s.cyl(x,c,.012,.012,1.14,0,.566,0,6),s.cyl(x,r,.066,.72,.255,0,1.01,0,10),s.cyl(x,r,.461,.76,.126,0,.93,0,10,!0);for(let y=0;y<10;y++){const b=N*y/10;s.bar(x,c,.006,M(0,1.15,0),M(.76*Math.sin(b),.875,.76*Math.cos(b)),4)}}s.batch(d,!1);const k=[],z=[];for(const x of[-1,1]){const y=_(u,.111*x,.825,0),b=_(y,0,-.74,0);s.cyl(y,p,.091,.069,.747,0,-.355,0,8),s.box(b,i,.154,.124,.257,0,-.014,-.043,.04),k.push(y),z.push(b)}s.shadow(u,1.39,1.06),u.scale.setScalar(v?.685:.85+.17*e()),this.people.push({root:u,legs:k,shoes:z,coat:d,lane:h[f],start:[46,61,24,73,19,80,8,13][f],speed:(.77+.48*e())*(f%2?-1:1),bridge:o.canal&&f>5,index:f})}}update(s,t,a){for(const o of this.people){const{root:e,lane:l,index:i,speed:p,bridge:r}=o;if(i===5&&t.layout.city.name==="上海"){const g=le(s*1.6,8),k=g<4?g:8-g,z=k%1,x=J((z-.15)/.76,0,1),y=Math.sin(j*x),b=20.82-(Math.floor(k)+x)*.94,S=-2.39+.176*Math.sin(k*j/2),P=J((2.94-Dt({x:S,z:b},t.pos))/1.48,0,1);e.position.set(S+P*.67,.34*y,b);const T=Math.acos(J(3.2*Math.sin(g*j/4),-1,1)),C=Math.atan2(S-t.pos.x,b-t.pos.z)-T;e.rotation.y=T+.17+P*Math.atan2(Math.sin(C),Math.cos(C)),e.visible=Dt(e.position,a.position)>1.5&&Dt(e.position,t.pos)<36,o.coat.rotation.x=-.12*y,o.coat.rotation.z=.087*Math.sin(g*j),o.legs[0].rotation.x=y*.44,o.legs[1].rotation.x=-y*.32,o.shoes[0].rotation.x=-y*.36,o.shoes[1].rotation.x=y*.45;continue}const c=r?18.4:95,h=le(o.start+s*p,c*2),f=h>c?c*2-h:h,u=(h>c?-1:1)*Math.sign(p),d=r?f-2.25:l,v=r?i===6?10:-21:46-f,m=e.position.set(d,r?Ze(d):0,v);if(e.visible=Dt(m,t.pos)>1.35&&Dt(m,t.pos)<38&&Dt(m,a.position)>1.92,!e.visible)continue;e.rotation.y=r?-u*j*.5:u>0?0:j;const w=Math.sin(s*5.75*Math.abs(p)+i*1.73);o.coat.position.y=.81+.033*Math.abs(w),o.coat.rotation.y=.092*w,o.coat.rotation.z=.04*w;for(let g=0;g<2;g++){const k=(g?1:-1)*w*.36;o.legs[g].rotation.x=k,o.shoes[g].rotation.x=-k}}}}const he=M(.81,.147,-.568).normalize(),{cos:wo,sin:Xt,pow:ps}=Math;function ds(n,s,t){const a=Y(n,t.own(new r0(269,48,26)),t.own(new H({side:Io,depthWrite:!1,uniforms:{clouds:{value:s.sources.evening},sun:{value:he}},vertexShader:`varying vec3 dir;
    void main(){
      dir=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:`
      varying vec3 dir;
      uniform sampler2D clouds;
      uniform vec3 sun;
      ${Q}
      void main(){
        vec3 n=normalize(dir);
        vec2 uv=vec2(atan(n.z,n.x)*.159155+.5,.548+asin(clamp(n.y,-.999,.999))*.356);
        vec3 cumulus=texture2D(clouds,uv).rgb;
        vec2 c=n.xz/max(.071,n.y+.044);
        float f=noise(c*1.2)*.56+noise(c*2.7)*.27+noise(c*6.2)*.12+noise(c*13.7)*.05;
        float range=length((sun-n)*vec3(.94,1.,.94));
        float hot=exp(-range*2.76);
        float height=max(.0,n.y);
        float light=dot(cumulus,vec3(.36,.42,.22));
        float spread=pow(1.-smoothstep(.03,.413,height),1.66);
        vec3 zenith=mix(vec3(.144,.41,.76),vec3(.018,.107,.302),smoothstep(.23,.77,height));
        vec3 lavender=mix(vec3(.84,.509,.451),vec3(1.55,.619,.232),hot);
        vec3 air=mix(zenith,lavender,spread);
        float streak=smoothstep(.32,.71,.4*f+.6*light);
        vec3 edge=mix(vec3(1.2,.653,.407),vec3(.57,.63,.815),smoothstep(.13,.49,height));
        edge*=.48+1.1*light;
        air=mix(air,edge,streak*.84);
        air+=vec3(1.,.434,.113)*hot*(.57+1.1*streak+.57*light);
        air+=vec3(1.,.392,.143)*exp(-abs(n.y-.065)*14.)*.363;
        air+=vec3(1.,.478,.159)*exp(-range*12.)*2.21;
        air+=vec3(1.,.75,.431)*(1.-smoothstep(.026,.028,range))*12.;
        air+=vec3(1.,.407,.157)*exp(-range*54.)*3.;
        gl_FragColor=vec4(air,1.);
        ${X}
      }`})));a.renderOrder=-6,n.background=null;const o=st(67);for(let e=0;e<4;e++){const l=[],i=[],p=184-e*26,r=976,c=13;for(let f=0;f<=r;f++){const u=N*f/r,d=e*17.43,v=.68+.23*Xt(8*u+d)+.15*Xt(13*u-2*d)+.109*wo(24*u+d)+.09*wo(6*u-4*d)+.046*Xt(49*u+3*d)+.016*Xt(92*u+d),m=ps(Math.max(0,wo(u-.951)),27),w=[44,30,20,11][e]*(1-.497*m);for(let g=0;g<=c;g++){const k=g/c,z=-2.67+w*v*(1-k*k)+(.4+o())*(e===3?.76:.43),x=p-(15+3*wo(6*u+d)+3*Xt(14*u+3*d))*k+(2+Xt(37*u+d))*Xt(10*u+k*1.3+d);if(l.push(x*Xt(u),z,-x*wo(u)),!f||!g)continue;const y=f*(c+1)+g;i.push(y,y-1,y-c-1,y-1,y-c-2,y-c-1)}}const h=Y(n,t.own(it(l,void 0,i)),t.own(new H({side:G,uniforms:{sun:{value:he},band:{value:e}},vertexShader:`varying vec3 wp,norm;
      void main(){
        norm=normal;wp=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      ${Q}
      uniform vec3 sun;uniform float band;
      varying vec3 wp,norm;
      void main(){
        vec3 d=normalize(wp-cameraPosition);
        float f=1.-band*.333;
        float heat=exp(-length(d-sun)*3.7);
        float low=exp(-max(0.,wp.y)*.157);
        vec2 cell=wp.xz+wp.y*vec2(.271,.3);
        float detail=.42*noise(cell*.31)+.38*noise(cell*1.6)+.2*noise(cell*4.5);
        float side=.7+.16*sin(wp.z*.38+noise(cell*.26)*1.27)+.12*abs(dot(norm,sun))+.23*detail;
        vec3 ink=mix(vec3(.024,.081,.103),vec3(.332,.254,.312),pow(f,1.43))*side;
        ink+=vec3(.076,.056,.03)*detail*detail*detail;
        vec3 haze=mix(vec3(.24,.318,.36),vec3(1.26,.51,.214),heat);
        float mist=clamp(.087+.22*f+.34*low+.11*detail*low,0.,.83);
        vec3 o=mix(ink,haze,mist);
        o+=vec3(1.34,.543,.17)*heat*(.11+.45*f);
        gl_FragColor=vec4(o,1.);
        ${X}
      }`})));h.renderOrder=-4+e}}function us(n,s){Object.assign(n.uniforms,{sun:{value:he},launch:{value:s}}),n.fragmentShader=`
    uniform sampler2D reflectTex;
    uniform vec3 sun,launch;
    uniform bool simple;
    uniform float now;
    varying vec4 projected;
    varying vec3 world;
    ${Q}
    void main(){
      vec3 eye=cameraPosition-world;
      float d=length(eye);
      vec3 V=normalize(eye);
      vec2 p=world.xz;
      vec2 q=vec2(p.x*.625+p.y*.78,p.x*.78-p.y*.625);
      float fade=1./(1.+d*.039);
      float a=noise(q*vec2(.694,3.15)+now*vec2(.16,.902))-.5;
      float b=noise(q*vec2(1.286,8.145)-now*vec2(.29,1.37))-.5;
      float c=noise(q*vec2(2.167,17.56)+now*.916)-.5;
      float f=noise(p*vec2(18.41,32.17)+now*1.311)-.5;
      float r=length((p-launch.xz)*vec2(.79,1.));
      float wake=sin(12.44*r-now*3.11)*exp(-max(0.,r-1.4)*.64);
      vec2 rip=vec2(.013*a+.009*b,.041*b+.028*a+.021*c+.008*f+.014*wake)*(.4+fade);
      vec2 uv=projected.xy/projected.w*.5+.5;
      vec3 R=reflect(-V,normalize(vec3(.09*b+.035*c,1.,.091*a+.063*b+.047*c)));
      vec3 horizon=mix(vec3(.261,.448,.598),vec3(1.,.443,.173),exp(-length(R-sun)*3.41));
      vec3 reflected=simple?horizon:texture2D(reflectTex,clamp(uv+rip,.002,.998)).rgb;
      float water=.267+.19*a+.142*b+.094*c;
      vec3 bed=vec3(.016,.122,.147)*(.43+water);
      float fresnel=pow(1.-abs(V.y),2.3);
      vec3 col=mix(bed,reflected,.324+.49*fresnel);
      float along=dot(normalize(-V.xz),normalize(sun.xz));
      float lane=exp(-max(0.,1.-along)*113.);
      float fleck=smoothstep(.17,.71,b+.71*c+.36*f+.16*a);
      float glint=pow(max(0.,dot(R,sun)),172.)*.69+lane*fleck*3.7;
      col+=vec3(1.,.431,.108)*(glint+.17*lane)*(.17+.83*fresnel);
      col+=vec3(.29,.53,.482)*pow(max(0.,a+b*.65+c*.49),4.)*.29;
      col=mix(col,vec3(.247,.353,.413)+vec3(.76,.28,.068)*lane,1.-exp(-.000038*d*d));
      col*=.71+.29*smoothstep(0.,1.18,world.x);
      gl_FragColor=vec4(col,1.);
      ${X}
    }`}function ms(n,s,t){const{leather:a,aged:o,iron:e,steel:l}=s.paint,i=_(t),p=_(i,0,-.311,-.14),r=_(i,0,.366,-.051),c=st(237);n.cyl(p,e,.501,.522,.071,0,0,0,96),n.cyl(p,l,.49,.502,.009,0,.032,0,96);for(const[f,u]of[[.514,.029],[.501,.037],[.47,.034]])n.ring(p,e,f,.009,0,u,0,86).rotation.x=j*.5;for(let f=0;f<64;f++){const u=f*j/64-j*.5,d=Math.sin(u),v=-Math.cos(u);n.box(p,e,.016,.011,.028,d*.492,.04,v*.492).rotation.y=-u,f%3===0&&n.cyl(p,o,.008,.009,.003,d*.478,.044,v*.478,7);for(let m=0;m<3;m++){const w=7e-4+.0048*c()**2,g=.435+c()*.079;n.ball(p,l,w,w*.59,w,d*g,.046,v*g,7)}}r.rotation.x=-.124,n.cyl(r,e,.573,.561,.044,0,0,0,102);for(const f of[.547,.529,.473,.432,.396])n.ring(r,e,f,.009,0,-.023,0,88).rotation.x=j*.5;for(let f=0;f<17;f++){const u=f*j/16-j*.5,d=Math.sin(u),v=-Math.cos(u);n.box(r,e,.021,.03,.392,d*.348,-.034,v*.348).rotation.y=-u,n.cyl(r,l,.014,.014,.012,d*.499,-.056,v*.499,6),c()<.5&&n.ball(r,l,.004,.013,.004,d*.516,-.052,v*.516,8)}n.batch(i);const h=[-1,1].map(f=>{const u=_(t);u.rotation.set(-.14,-f*.22,.054*f),n.ball(u,a,.097,.053,.074,0,-.024,.039,28);for(let d=-1;d<=1;d++){const v=d*.052*f,m=-.006*d**2,w=_(u,v,m,-.016+d*.004);w.rotation.set(-.346,.082*f*d,f*.18),n.ball(w,a,.029,.041,.058,0,.015,0,25),n.ball(w,a,.029,.023,.043,0,-.012,-.035,22),n.tube(w,o,.0018,[M(-.029,.014,.009),M(-.014,.044,.016),M(0,.053,.023),M(.014,.045,.018),M(.029,.02,.012)],7,8)}return n.ball(u,a,.038,.037,.057,-f*.068,-.034,.038,26).rotation.y=-f*.54,n.batch(u,!1),{hand:u,s:f}});return(f,u)=>{const d=Math.tan(u.fov*j/360);t.scale.setScalar(1);const v=Math.min(2.75,u.aspect)*d;i.scale.set(v/.737,d/.492,1),p.position.y=-.327,r.position.y=.337+.003*Math.sin(2.4*f);const m=Math.min(1,.64*u.aspect+.243);for(const{hand:w,s:g}of h)w.position.set(.373*v*g,-d*(.484+.004*Math.sin(2.14*f+g)),-.538),w.scale.setScalar(m)}}class vs{constructor(s){V(this,"contacts",Array.from({length:7},()=>M(0,99,0)));V(this,"drops");V(this,"clock",{value:0});V(this,"phase",[!1,!1]);V(this,"next",0);const t=st(927),a=[],o=[];for(let i=0;i<4;i++){this.contacts[3+i].y=-100;for(let p=0;p<55;p++){const r=t()*N,c=.19+.78*t();a.push(Math.cos(r)*c,.14+1.13*t(),Math.sin(r)*c),o.push(i,t(),t())}}const e=s.own(new Mt);e.setAttribute("position",new pt(a,3)),e.setAttribute("pulse",new pt(o,3));const l=s.own(new H({uniforms:{now:this.clock,spots:{value:this.contacts.slice(3)}},transparent:!0,blending:dt,depthWrite:!1,vertexShader:`
      uniform vec3 spots[4];
      uniform float now;
      attribute vec3 pulse;
      varying float shine;
      void main(){
        vec3 hit=spots[int(pulse.x)];
        float t=now-hit.y-.042*pulse.y;
        vec3 p=vec3(hit.x,.011,hit.z)+position*t;
        p.xz+=.079*normalize(position.xz);
        p.y-=4.84*t*t;
        vec4 q=modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp((4.+pulse.z*10.)/max(1.,-q.z),1.,8.);
        gl_Position=t<0.||p.y<.008?vec4(1.,1.,-2.,1.):projectionMatrix*q;
        shine=.29+1.98*pulse.y;
      }`,fragmentShader:`
      varying float shine;
      void main(){
        vec2 d=gl_PointCoord-.5;
        gl_FragColor=vec4(mix(vec3(.561,.776,1.),vec3(1.411,.851,.368),step(1.76,shine)),shine*exp(-dot(d,d)*16.));
        ${X}
      }`}));this.drops=new qt(e,l),this.drops.frustumCulled=!1}update(s,t,a,o,e){this.clock.value=s,this.contacts[2].copy(t);for(let l=0;l<2;l++){const i=this.contacts[l];o?i.copy(a[l]):i.set(0,99,0);const p=i.y<.023;p&&!this.phase[l]&&e>.49&&(this.contacts[3+this.next].set(i.x,s,i.z),this.next=(this.next+1)%4),this.phase[l]=p}this.drops.visible=o}}const{sin:ht,cos:Bt,max:Mo,exp:oe}=Math,ys={A:-.305,B:-Math.PI-.32};class gs{constructor(s,t,a,o,e,l){V(this,"view");V(this,"optics",{focus:2.3,blur:5.71,exposure:1.02,shadows:!0});V(this,"sun",new so(16765850,1.37));V(this,"ember",new St(16750899,.18,.69));V(this,"origin",M());V(this,"focusPoint",M());V(this,"a",0);V(this,"e",0);V(this,"zoom",1);V(this,"step",0);V(this,"lastEye",M(1e5,0,0));V(this,"lastDir",new Do);V(this,"lastMirror",-100);V(this,"lastWell");V(this,"lastMode");V(this,"descend",!1);V(this,"landing",M());V(this,"jumpFrom");V(this,"leapDir",0);V(this,"lastAspect",0);V(this,"lastZoom",1);V(this,"hands");V(this,"foot");V(this,"cast");V(this,"letter");V(this,"light");this.view=s;const{scene:i,k:p,stage:r,mirror:c,walker:h}=s,{sun:f}=this;this.cast=r.cast,this.cast.restore(),this.cast.coat.switch(this.lake),this.letter=Ue(p,i),this.letter.visible=!1,this.light=l,i.environmentIntensity=.19,i.fog=new _o(6980762,.012),c.planeY=0,o.position.set(3,4,-4),o.color.set(15969903),o.intensity=1.11,e.color.set(12245503),e.groundColor.set(5452860),e.intensity=.76,i.add(this.ember,f,f.target),f.castShadow=!0,f.shadow.mapSize.set(1024,1024),f.shadow.bias=-16e-5,f.shadow.normalBias=.002,this.lake?(ds(i,r,p),i.fog=new _o(14788729,.0067),e.color.set(14806527),e.groundColor.set(6964800),o.color.set(16756324),o.position.set(7.4,3.4,-5.21),o.intensity=1.746,c.planeY=-.09):Xe(i,r,p);const{A:u}=h.layout.wells,d=_(i,u.x,0,u.z);d.rotation.y=this.facing("A"),d.updateMatrixWorld(),this.hands=ms(p,r,s.firstPerson),this.foot=new vs(p),i.add(this.foot.drops),c.special.push(this.foot.drops);for(const v of new Set([t,a]))v.uniforms.tone.value.set(9015987),$0(v,d,s.district.c.pools,this.foot.contacts);c.special.push(...this.cast.skip),i.add(this.cast.root),this.anchor(h.well)}get lake(){return this.view.walker.layout.city.name==="杭州"}facing(s){return this.lake?s==="A"?-.623:-j-.19:ys[s]}anchor(s){if(this.lastWell===s)return;const{walker:t,lids:a}=this.view,o=t.layout.wells[s];this.origin.set(o.x,0,o.z);const e=this.cast.root;e.position.copy(this.origin),e.rotation.y=this.facing(s),e.updateMatrixWorld(),this.lastWell=s;for(const l of["A","B"])a[l].parent.visible=l!==s;this.focusPoint.copy(this.local(s==="A"?.658:.129,.482,.192))}local(s,t,a){return M(s,t,a).applyMatrix4(this.cast.root.matrixWorld)}orbit(s,t){this.a=J(this.a+s*.47,-.49,.53),this.e=J(this.e-t*.49,-.137,.42)}magnify(s){this.zoom=J(this.zoom*oe(s*85e-5),.77,1.27)}closeCamera(s){const{camera:t}=this.view.stage,a=this.a+this.cast.root.rotation.y,o=(2.338+.36*(1-s))*this.zoom,e=this.focusPoint;t.position.copy(e).addScaledVector(M(ht(a)*Bt(this.e),ht(this.e),Bt(a)*Bt(this.e)),o),t.position.y+=.085,t.fov=360/j*Math.atan(Math.tan(34.1*j/360)*Mo(1,1.52/t.aspect)),t.lookAt(e),this.optics.focus=o-.054}prepareDescent(){const{pos:s,facing:t}=this.view.walker;this.jumpFrom=M(s.x,0,s.z),this.leapDir=t}stepOut(){const{walker:s}=this.view,t=this.landing.copy(this.origin);if(this.jumpFrom&&this.descend)return t.copy(this.jumpFrom);const a=M(ht(s.yaw),0,-Bt(s.yaw));for(const o of[1.28,1.07,.92])if(t.copy(this.origin).addScaledVector(a,o),s.layout.legal(t.x,t.z))return t;return t.copy(this.origin)}land(){const{walker:s}=this.view,t=this.stepOut();s.pos.x=t.x,s.pos.z=t.z}clearBridge(s,t){let a=s.y;for(const o of He)if(!(Math.abs(t.z-o)>8||t.x<-8||t.x>22))for(let e=1;e<=22;e++){const l=e/22,i=ot(t.x,s.x,l),p=Math.abs(ot(t.z,s.z,l)-o),r=E(-3.44,-2.61,i)*(1-E(16.61,17.4,i));if(r<.001)continue;const c=1-E(.226,.777,Math.abs(p-Ko+.144)),h=1-E(Ko-.21,Ko+.34,p),f=Ze(i)+.271+1.247*c,u=t.y+.604,d=u+(f-u)/Math.max(.245,l),v=Math.min(t.y+3.57,d);a=Math.max(a,ot(s.y,v,r*Math.max(c,h)))}s.y=a}shadows(s,t){const{sun:a}=this,o=a.shadow.camera,e=this.local(.575,.18,.21);a.target.position.copy(e).lerp(t,s),a.position.copy(this.local(.947,2.79,1.89)).lerp(t.clone().add(M(-2.94,8.58,3.47)),s);const l=ot(1.75,6.8,s),i=ot(1.58,6.8,s);l!==o.right&&(Object.assign(o,{left:-l,right:l,top:i,bottom:-i,near:.16,far:ot(6.7,21,s)}),a.shadow.normalBias=ot(.002,.009,s),o.updateProjectionMatrix())}colour(s,t,a){const{view:o,cast:e}=this,{hero:l,rim:i,stage:p,walker:r}=o,c=1-s,h=p.mole.root.position,f=(p.mole.root.visible?h:this.origin).clone().add(M(0,.78,0));l.position.lerp(this.local(.678,.784,.906),c),l.color.set(16766123),l.intensity=ot(.885,6.35,s),l.distance=ot(2.8,8,s),i.position.lerp(this.local(.01,1.39,-.61),c),i.color.set(this.lake?16760695:10013439),i.intensity=ot(2.36,6.9,s),i.distance=ot(4,6,s),this.ember.position.copy(this.local(.596,.606-.8*(1-t),.327)),this.ember.intensity=.18*c,this.light.position.lerp(this.local(.844,1,-.154),c),this.light.color.set(16757095),this.light.intensity=ot(1.52,21+1.3*ht(a*1.327),s),this.light.distance=ot(2,8,s);const u=e.pivot.getWorldPosition(M());e.lights.amber.value.copy(this.local(.718,.686,.323)).lerp(u.clone().add(M(-1.84,2.17,.38)),s),e.lights.cool.value.copy(this.local(.31,1.04,-.868)).lerp(u.clone().add(M(1.77,3,-3.5)),s),this.shadows(s,f),r.well==="B"&&(e.cat.visible=s>.28)}feline(s,t,a,o){const{view:e,cast:l}=this,{walker:i,story:p}=e,{pivot:r,kitten:c}=l;c.play(s,o);const h=this.local(1.599,0,.181),f=this.lake?N0.white:i.layout.sites[0],u=p.voyage,d=u.aboard,v=M(f.x,.004,f.z),m=!this.lake&&i.flash>0?ht(j*i.flash*.5)*(1-u.turn):0;v.x-=.44*m,v.z+=.71*m,p.paperBoat&&d>0&&(v.lerp(p.paperBoat.position,d),v.y+=.207*d+u.air);const w=this.lake&&a>0?E(27,21.1,i.pos.z):0,g=i.well==="A"?Mo(w,J(a/(this.lake?4.26:4.92),0,1)):1,k=E(0,1,g),z=h.clone().lerp(v,k);z.x-=ht(j*k)*(this.lake?-.449:.531),z.z-=ht(j*k)*2.217*(1-g);const x=E(.025,.19,g);let y=ht(j*g)**.57,b=(this.lake?61:41)*k,S=1.418*E(.12,.31,g)*(1-E(.87,.99,g))-.17*m;const P=-j*.5-.041,T=this.lake&&i.byWhite?Math.atan2(i.pos.z-f.z,f.x-i.pos.x):1.27+.24*ht(s*1.4);let C=ot(l.root.rotation.y,P,x);if(C+=Qo(T,P)*E(.795,1,g),u.turn>0){C=ot(C,j*(1-u.bow),u.turn);const A=u.yaw+j*.5;C+=Qo(A,j)*d*(1-u.bow)}if(i.together&&a>0){const A=i.companion;z.set(A.x,.004,A.z),y=A.haste,b=A.stride,C=A.yaw;const $=Math.sin(s*2.56)*.5+.5,F=i.shot==="send"?E(.23,1.36,i.shotTime):0;S=-.148+(1-F)*.749*y*$+.435*F,c.head.rotation.z-=.148+.247*F,c.head.position.y+=.082+.071*F}l.coat.sway(s,y+u.air,b+u.air*3.31),r.position.copy(l.root.worldToLocal(z)),r.rotation.set(-u.pitch*d,C-l.root.rotation.y,-.305*u.flight+.151*u.crouch-u.roll*d,"YXZ"),r.scale.y=1-.156*u.crouch,l.pace.set(b+u.air*3.31,y+u.air),V0(c,s,b,y+.66*u.air,S-.31*ht(1.479*s)*d),c.head.position.y+=d*(.097+.019*ht(1.378*s)),c.head.rotation.z-=.127*d,l.contact.visible=d===0;for(const A of l.fur)A.material.uniforms.furBase.value=Math.min(0,z.y);l.cat.visible=!0,this.optics.blur=ot(5.28,2.14,t)}onRiver(s){const{stage:t,story:a}=this.view,o=t.camera,e=this.cast.pivot.getWorldPosition(M()),{z:l,x:i,aboard:p}=a.voyage,r=E(4.6,16,l),c=ot(4.352,i+.375+1.858*r,p);o.position.set(c,.506+.363*r+.041*ht(s),l+3.143),e.y+=.322,o.fov=35+14*J(1.45-o.aspect,0,1),o.lookAt(e),this.optics.focus=o.position.distanceTo(e),this.optics.blur=3.133,this.shadows(1,e)}mailBeat(s){const{view:t,cast:a,letter:o,optics:e}=this,{walker:l,stage:i,shadow:p,clock:r}=t,{mole:c,camera:h}=i,{head:f,tail:u}=a.kitten,d=l.shotTime;o.visible=!1;const v=(w,g,k,z,x)=>{h.position.copy(w),h.fov=360/j*Math.atan(Math.tan(k*j/360)*Mo(1,z/h.aspect)),h.lookAt(g),e.focus=w.distanceTo(g),e.blur=x},m=()=>f.localToWorld(M(-.244,-.094,.013));if(l.invited&&l.well==="A"&&(s==="rise"||s==="peek")){const w=l.shot==="accept"?E(.05,.81,d):0,g=l.shot==="accept"?E(.81,1.91,d):0,k=a.raise.paw;k.position.add(M(.167,.139,-.182).multiplyScalar(w));const z=E(.78,1.43,d);k.position.add(M(-.299*z,-.434*g,-.115*z));const x=a.raise.holder,y=M(.255,-.026,.234),b=k.position.clone().sub(y);x.position.lerpVectors(y,k.position,.48),x.scale.z=.62*b.length(),x.quaternion.setFromUnitVectors(M(0,0,1),b.normalize()),k.rotation.set(.234*w,-.57+w*.61,.094*w),a.raise.head.rotation.z-=w*.088+.117*g,f.rotation.z-=.138+.232*g,f.position.y+=.047+g*.037,f.rotation.y+=.217*w+.263*g,f.rotation.x-=.107*g,f.rotation.z+=.137*g,o.visible=g<.99;const S=m(),P=k.localToWorld(M(.114,.059,-.007));if(o.position.copy(S).add(this.local(-.044,-.081,.073).sub(this.origin)).lerp(P,E(.58,1.09,d)),o.rotation.set(-.306-.35*w-.42*g,a.root.rotation.y+.124,.223-.374*w,"YXZ"),l.shot==="accept"&&!i.settings.gentle){const T=E(0,.72,d)*(1-E(1.14,2.08,d));h.fov*=1-.079*T}}if(l.shot==="handoff"){const w=E(.2,1.33,d),g=E(.13,1.23,d)*(1-E(2.05,3.39,d)),k=E(1.49,2.14,d);c.root.visible=!0,c.root.rotation.y=-1.974,p.visible=!0;const z=c.offer(r,w,g),x=E(1.77,2.81,d);f.rotation.y+=.118+.162*w+.214*k+.083*x,f.rotation.x-=.114*x,f.position.x+=.037*x,f.rotation.z-=.28-.132*w+.073*k,f.position.y+=.112-.076*w+.048*k,f.position.x-=.054*w,u.rotation.z+=.15*k;const y=m();o.visible=!0,o.position.copy(z).add(M(.081,-.014,.023)).lerp(y.clone().add(M(-.068,-.068,.055)),k),o.rotation.set(-.643+.281*g-.132*k,-.436,-.081-.124*g+.391*k,"YXZ");const b=E(.016,.291,d)*(1-E(1.57,2.043,d));c.attend(f.localToWorld(M(-.127,.029,.081)).lerp(o.position,b),.928,.277*k-.14*b);const S=E(.19,.838,d)*(1-E(1.86,2.61,d)),P=E(2.436,2.713,d)*(1-E(2.812,3.147,d));a.kitten.features.attend(c.eyeLine().lerp(o.position,S),.94,.26*k-.165*S,P);const T=i.settings.gentle?0:E(.05,3.56,d);v(M(-4.283+.42*T,.768-.23*T,21.263-.24*T),M(-2.993,.643-.125*w,18.432),37.4,1.48,4.47),t.hero.position.copy(h.position).add(M(-.284,1.6,-.494)),t.hero.intensity=2.39,t.rim.position.set(-1.285,1.913,17.77),t.rim.color.set(16757090),t.rim.intensity=4.66,this.shadows(.63,y)}if(l.shot==="send"){const w=l.layout.sites[l.ringing],g=i.settings.gentle?.33:E(0,3.8,d),k=J(1.49-h.aspect,0,1),z=M(-.84,1.139+.452*g,w.z-.26),x=M(-5.824-.92*g,.731+.48*g,w.z+1.652-.896*g);c.root.visible=p.visible=!0,c.root.position.set(-2.549,0,w.z+1.64-.53*k),c.root.rotation.y=-.434-.297*g,c.listen(r,g),p.position.copy(c.root.position),p.position.y=.018,v(x,z,46.5,1.071,1.794),this.shadows(1,z),e.exposure=1.144}if(l.shot==="answer"){a.atWell.visible=!1,a.cover.play(r,0,0);const w=E(.16,1.18,d)*(1-E(2.61,3.41,d)),g=E(2.78,3.66,d);let k=0;for(const y of[.65,1.43,2.21])k+=d>y?Math.sin((d-y)*17)*oe(-5.47*(d-y)):0;a.cover.lift.position.y+=.038*k;const z=.034*ht(r*2.09);a.pivot.position.set(1.284,.006,.13),a.pivot.scale.y=1-.214*w,a.pivot.rotation.y=.044,f.position.y+=.032*w+.106*g+.031*k,f.position.x-=.049*w,f.rotation.z+=.222*w-.448*g-.164*k,f.rotation.x+=-1.214*w+.144*g,f.rotation.y+=.045+.49*g,u.rotation.z+=-.64*w+.19*g;const x=i.settings.gentle?.5:E(0,6.78,d);v(this.local(-.86+x*.57,.723-.221*x+z*.23,1.976-.187*x),this.local(.56,.251+g*.166,.186),35.42,1.36,4.04),this.ember.intensity=.058+.269*Math.abs(k),this.light.intensity=.49,this.optics.exposure=.968,this.shadows(0,f.getWorldPosition(M()))}}update(s,t){var B;const{view:a,cast:o}=this,{clock:e,stage:l,walker:i,shadow:p}=a,{camera:r,mole:c,settings:h}=l,{root:f,cover:u}=o;this.anchor(i.well),c.carry(E0(i.letter)&&i.shot!=="handoff");const d=s==="rise"||s==="peek",v=s==="sink",m=h.gentle;v&&this.lastMode!=="sink"&&(this.descend=this.lastMode==="walk");const w=v&&this.descend,g=s==="climb"||w,k=g?J(w?1-t/.56:t/1.16,0,1):s==="walk"?1:0,z=s==="look",x=m?2:v?a.retractFrom*(1-E(0,.56,t)):d&&s==="rise"?t:e+1.31,y=E(.14,1.29,x),b=x<.97||m?0:ht((x-.97)*12)*oe(-(x-.97)*4.11),S=d||v&&!w,P=z||s==="walk"?1:g?E(.03,.84,k):0,T=g&&k<.206;if(o.atWell.visible=S||T,this.optics.exposure=1.02+.121*P,o.rain(e),u.lift.visible=!z,S){const q=i.invited?i.shot==="accept"?.21+.79*E(.25,.81,i.shotTime)*(1-E(1.69,2.08,i.shotTime)):.21:0;o.raise(e,y,b,i.well==="A",q),Go(o.fibres,l.low?.58:1),u.play(e,y,b),c.root.visible=!1,p.visible=!1,this.closeCamera(y)}else if(z)u.play(e,1,0),this.hands(e,r),this.optics.focus=4.2;else{const q=i.pos,D=i.layout.height(q.x,q.z),W=ht(j*E(.245,.955,k)),I=E(.407,.939,k),K=E(.763,.989,k),tt=g?this.stepOut().clone():M(q.x,D,q.z),U=this.origin.clone().lerp(tt,I),ct=E(.045,.337,k);if(u.play(e,1-K,.045*ht(47*k),ct),T&&(o.raise(e,1-E(.019,.206,k),0),Go(o.fibres,l.low?.58:1)),g){const at=E(.199,.557,k),xt=ht(j*J((k-.253)/.694,0,1));c.root.position.copy(U),c.root.position.y=-1.58*(1-at)+xt*.491;const vt=w?this.leapDir:i.yaw;c.root.rotation.y=-vt+Qo(f.rotation.y-1.425,-vt)*(1-E(.293,.891,k)),c.walk(e,-.982,1.949*W),c.arms.forEach((Vt,Ct)=>{Vt.rotation.z+=(Ct?1:-1)*.818*W})}else{const at=Math.min(...Object.values(i.layout.wells).map(xt=>Math.hypot(xt.x-q.x,xt.z-q.z)));c.root.position.y=D+.107*(1-E(.48,.88,at))}const bt=c.root.position;p.position.set(bt.x,D+.021,bt.z);const ut=i.yaw,mt=M(ht(ut),0,-Bt(ut)),Rt=M(Bt(ut),0,ht(ut)),At=J((1.46-r.aspect)/.9,0,1),It=i.pitch-.06,Wt=U.clone().add(M(0,1.139+.347*W,0)),gt=i.together?At:0,Pt=(3.62+.55*At+.667*gt)*Bt(It);let rt=i.layout.cameraRange(U,Wt.y,-mt.x,-mt.z,Math.tan(It),Pt);const co=!this.lake&&xe(q.x,q.z),Uo=!this.lake&&q.z>bo.inside-.4&&q.z<bo.rail+2.42&&q.x>bo.foot-3.7&&q.x<bo.edge+.47;co&&mt.x<-.08&&(rt=Math.min(rt,Math.max(0,(q.x+9.51)/mt.x)));const yo=(this.lake?1.021-.245*At:.829-.69*At)*E(.94,2.97,rt)*(Uo?.074:1),Z=Wt.clone().addScaledVector(mt,-rt).addScaledVector(Rt,yo*.67);if(Z.y=Mo(D+.39,Wt.y+.083+Math.tan(It)*rt),!this.lake&&xe(Z.x,Z.z)&&(Z.y=Mo(Z.y,L0(Z.x)+1.34)),co&&(Z.y=Math.min(Z.y,bo.rise+2.22)),this.lake||this.clearBridge(Z,U),Wt.addScaledVector(Rt,yo+.173*gt).addScaledVector(mt,.69),r.position.copy(Z),r.fov=46+At*12+gt*5.6,r.lookAt(Wt),c.root.visible=rt>(co?1.76:.94)&&!T,this.optics.focus=c.root.visible?rt:2.63,g){const at=E(.019,.937,k),xt=r.quaternion.clone(),vt=r.fov;this.closeCamera(1),r.position.lerp(Z,at),r.position.y+=.196*ht(j*at),r.position.addScaledVector(Rt,-.243*ht(j*at)),r.quaternion.slerp(xt,at),r.fov=ot(r.fov,vt,at)+8.74*ht(j*at),this.optics.focus=ot(this.optics.focus,rt,at)}}const C=g?k:s==="walk"?1+i.time:0;this.feline(e,P,C,y),this.foot.update(e,o.pivot.getWorldPosition(M()),c.contact,s==="walk",i.speed),this.colour(P,y,e),s==="walk"&&i.tracking&&this.onRiver(e);const A=i.atPane?m?1:E(.017,.761,i.time-i.openedAt):0;if(a.district.shutters(A),s==="walk"&&i.atPane){c.root.visible=p.visible=!1;const q=.748+i.pan,D=.404+i.tilt;r.position.set(-8.207,4.83,33.41),r.lookAt(r.position.clone().add(M(ht(q)*Bt(D),-ht(D),-Bt(q)*Bt(D)))),r.fov=65.4+J((1.42-r.aspect)*25,0,24),this.optics.focus=ot(1.76,7.12,A),this.optics.blur=ot(3.21,1.85,A)}this.mailBeat(s);const $=o.pivot.getWorldPosition(M()).distanceTo(r.position),F=i.shot==="handoff",R=F||i.tracking?1:1-.94*E(3.6,11,$);if(Go(o.fur,R*(l.low?F?.64:.58:1)),(B=o.cat).visible&&(B.visible=$<52),S&&i.well==="A"){const q=o.kitten.head.localToWorld(M(-.136,.021,.087)),D=i.invited?i.shot==="accept"?(.24+.76*E(.016,.22,i.shotTime))*(1-E(1.36,1.936,i.shotTime)):.13+.29*E(.3,.82,.5+.5*ht(e*2.42)):0;D>0&&q.lerp(this.letter.position,D),o.raise.attend(q,.88*y,.18*y-.19*D);const W=o.raise.head.localToWorld(M(.297,-.012,0));this.letter.visible&&W.lerp(this.letter.position,D*.71);const K=i.shot==="accept"?E(1.239,1.483,i.shotTime)*(1-E(1.582,1.831,i.shotTime)):0;o.kitten.features.attend(W,y,.117*y+.18*K-.226*D,K)}else if(s==="walk"&&!i.shot&&c.root.visible&&$<11){const q=c.eyeLine(),D=1-E(1.83,4.55,q.distanceTo(o.kitten.head.getWorldPosition(M())));o.kitten.features.attend(q,.82*D,.137*D)}this.lastMode=s,this.step++}capture(s,t){const a=this.view.clock,o=t.position.distanceToSquared(this.lastEye)>1e-5||this.lastDir.angleTo(t.quaternion)>5e-4||this.lastAspect!==t.aspect||this.lastZoom!==t.zoom;(o||a-this.lastMirror>.067||a<this.lastMirror)&&(this.view.mirror.capture(s,t),this.lastMirror=a,this.lastEye.copy(t.position),this.lastDir.copy(t.quaternion),this.lastAspect=t.aspect,this.lastZoom=t.zoom),s.shadowMap.needsUpdate=o||this.step%2===0}dispose(){this.cast.root.parent===this.view.scene&&this.cast.root.removeFromParent(),this.sun.shadow.dispose()}}function bs(n,s,t,a){Object.assign(n.uniforms,{ferry:{value:s},paper:{value:t},waveStrength:a,bridges:{value:new c0(...He)}}),n.fragmentShader=`
  uniform vec3 paper, ferry;
  uniform vec4 bridges;
  uniform float now, waveStrength;
  uniform bool simple;
  uniform sampler2D reflectTex;
  varying vec4 projected;
  varying vec3 world;
  ${Q}
  const vec3 amber=vec3(1.0,.376,.103);
  const vec3 pearl=vec3(.719,.941,1.);
  vec3 street(vec3 R){
    vec3 c=mix(vec3(.291,.337,.413), vec3(.071,.195,.364),smoothstep(.02,.19,R.y));
    float dd=(R.x<0.?-8.42:23.)-world.x;
    float d=abs(dd)/max(.0001,abs(R.x));
    if(d<64.){
      vec2 p=world.zy+R.zy*d;
      vec2 cell=p*vec2(.37,.47);
      float eaves=.5+.5*sin(.736*p.x);
      if(p.y<5.2+1.5*eaves){
        c=vec3(.053,.086,.137)*(.62+eaves);
        vec2 panel=abs(fract(cell)-.5);
        float lit=hash(floor(cell));
        float window=(1.-smoothstep(.31,.388,panel.x))*(1.-smoothstep(.256,.319,panel.y));
        c+=amber*window*lit*lit*1.82;
        float torch=length(vec2(fract(p.x*.27)-.5,p.y-2.2));
        c+=vec3(1.,.127,.019)*exp(-6.33*torch)*2.61;
        if(p.y<.69)c*=.21;
      }
    }
    for(int i=0;i<4;i++){
      float z=bridges[i];
      float t=((z-world.z)*sign(R.z)-2.43)/max(.001,abs(R.z));
      if(t<=0.||t>min(47.,d))continue;
      vec2 hit=world.xy+R.xy*t;
      float arch=abs(hit.x-7.);
      float rise=pow(max(0.,cos(arch*.1570796)),1.55)*2.37;
      float span=2.88*sqrt(max(0.,1.-arch*arch/52.3))-1.169;
      if(arch<10.&&hit.y>=span&&hit.y<rise+1.19){
        d=t;
        float glow=length(vec2(mod(arch+1.666,3.333)-1.666,hit.y-rise-.66));
        c=vec3(.048,.061,.092)+amber*(.67*exp(-1.94*glow)+4.7*exp(-11.*glow));
      }
    }
    vec2 m=ferry.xz-world.xz;
    vec2 view=normalize(R.xz);
    float a=dot(m,view);
    vec2 delta=m-view*a;
    float h=world.y+R.y*a;
    if(a>0.&&a<d+1.65&&abs(delta.x)<1.06&&abs(delta.y)<2.13&&h<1.5){
      c=vec3(.031,.016,.013)+amber*smoothstep(.16,.39,h)*(1.-smoothstep(1.,1.27,h))*2.22;
    }
    return c;
  }
  // Disturbances are attached to the two hulls, including their vertical loading.
  float wake(vec2 p,float phase,float size){
    float r=length(p*vec2(1.,.49))/size;
    float wave=sin(17.7*r-phase)*.683+.317*sin(28.2*r-phase*1.419);
    return wave*exp(-max(0.,r-.256)*1.23);
  }
  void main(){
    vec3 view=world-cameraPosition;
    float dist=max(.01,length(view));
    vec3 V=view/dist;
    vec2 p=world.xz;
    float a=noise(p*vec2(2.134,6.24)+now*vec2(.54,.92))-.5;
    float b=noise(p*vec2(1.107,15.78)+now*vec2(-.634,.774))-.5;
    float c=noise(p*vec2(9.51,3.456)-now*vec2(.138,.763))-.5;
    float fine=noise(p*vec2(23.41,26.97)+now*.812)-.5;
    float rip=waveStrength*wake(p-paper.xz,now*6.27,.758)+wake(p-ferry.xz,now*4.071,1.678);
    float tilt=.693*a+.411*b+.202*fine+.31*rip;
    vec2 slope=vec2(.584*a+.628*c+.106*fine+.27*rip,tilt);
    vec3 R=reflect(V,normalize(vec3(.129*slope.x,1.,.157*slope.y)));
    vec3 image;
    if(simple){
      image=street(R)*.76;
    }else{
      vec2 uv=projected.xy/max(.001,projected.w)*.5+.5;
      uv+=vec2(.0098*slope.x,.023*tilt)/(1.+dist*.006);
      image=texture2D(reflectTex,clamp(uv,.002,.998)).rgb;
    }
    float bank=max(0.,min(p.x,14.-p.x));
    float wall=1.-exp(-2.34*bank);
    vec4 gaps=abs(bridges-vec4(p.y));
    float under=smoothstep(1.25,3.14,min(min(gaps.x,gaps.y),min(gaps.z,gaps.w)));
    float edge=1.-pow(clamp(1.+V.y,0.,1.),3.);
    vec3 body=vec3(.008,.051,.061)*(.456+.336*under+.25*a+.37*b);
    float fresnel=.873-.489*edge;
    vec3 water=mix(body,image,fresnel)*(.736+.264*under);
    float glint=pow(max(0.,1.-abs(R.y-.217)),49.);
    water+=pearl*glint*(.039+.14*pow(abs(rip),2.));
    water+=vec3(.36,.483,.56)*(.087+fine*.043)*pow(rip*rip,1.5);
    water*=.37+.63*wall;
    float haze=1.-exp(-.000118*dist*dist);
    gl_FragColor=vec4(mix(water,vec3(.125,.177,.247),haze),1.);
    ${X}
  }`}const Po=n=>J(n,0,1),zo=n=>Po(n)**2*(3-2*Po(n));function Se(n,s,t,a,o,e,l){const i=_(s,t,.011,a),p=n.own(new wt({color:527892})),r=n.mat(6509132,.31,.62);n.cyl(i,p,.783,.81,.036,0,-.016,0,50),n.ring(i,r,.813,.049,0,0,0,68).rotation.x=-j/2,n.ring(i,n.lit(16760147,1.73),.858,.009,0,.022,0,64).rotation.x=-j/2;const c=_(i,-.75,.018,0),h=_(c,.75,0,0),f=n.mat(3425098,.37,.78);n.cyl(h,f,.767,.77,.052,0,0,0,64);const u=o.name==="上海",d=q0(n,e,l,o),v=n.own(new vo(.757,64));if(Y(h,v,d,0,.031,0).rotation.x=-j/2,u){const w=n.mat(12224852,.386,.75);for(let g=0;g<12;g++){const k=(g+.5)*N/12;n.cyl(h,w,.014,.017,.012,Math.sin(k)*.736,.036,Math.cos(k)*.736,6)}}const m=Y(h,v,d,0,-.036,0);m.rotation.x=j/2,m.rotation.z=-j/2,n.ring(h,r,.685,.031,0,-.04,0,40).rotation.x=j/2;for(let w=0;w<8;w++){const g=w*j/4;n.bar(h,f,.014,M(.496*Math.sin(g),-.057,.496*Math.cos(g)),M(.66*Math.sin(g),-.067,.66*Math.cos(g)))}return n.batch(h),c}class xs{constructor(s,t,a){V(this,"stage");V(this,"walker");V(this,"k",new Yo);V(this,"scene",new Eo);V(this,"wharf");V(this,"district");V(this,"mirror");V(this,"story");V(this,"bird");V(this,"locals");V(this,"lids");V(this,"shadow");V(this,"clock",0);V(this,"retractFrom",1.35);V(this,"hero",new St(16765859,6.75,8));V(this,"rim",new St(8440575,5.4,6));V(this,"firstPerson",new L);V(this,"routeArrows",[]);V(this,"guideLamp");V(this,"weather");this.stage=s,this.walker=t;const{k:o,scene:e}=this,{layout:l}=t,i=l.city.name,p=i==="苏州"||i==="杭州",r=l.city.style==="sun"||i==="洛杉矶"||i==="孟买",c=i==="莫斯科",h=["上海","东京","莫斯科","墨西哥城","新加坡"].includes(i),f=e.fog=new _o(c?8097460:h?4216968:r?15055522:l.canal?9809337:8428976,h?.0051:l.city.style==="stone"?.0047:l.canal?.0095:.0059);e.background=s.sources.evening,e.backgroundBlurriness=0,e.backgroundRotation.y=c?-2.13:i==="苏州"||i==="巴黎"?.18:i==="上海"||i==="东京"?.55:i==="杭州"?.325:l.city.i*19%41/6.52,e.backgroundIntensity=c?.42:h?.65:i==="纽约"?.83:i==="开普敦"?1.39:1.07,e.environmentIntensity=h?.22:.36;const u=new so(16765859,h?1.35:2.29);u.position.set(4,5,-4);const d=new No(h?9679871:14610175,9000504,h?.83:1.21);e.add(u,d,this.hero,this.rim),this.guideLamp=new St(16755537,9,6),e.add(this.guideLamp),p||k0(o,s,e,l,u,d),this.mirror=new Oe(o,s,e,-.11);const v=this.mirror.material(1,c?"#cfeaff":i==="上海"?"#bbb5ad":h?"#8588a2":r?"#ffddbb":"#cad6e1",f.color,f.density),m=this.mirror.material(2,r?"#51838a":"#145561",f.color,f.density),w=(x,y,b,S,P)=>{const T=o.plane(e,P,x,y,b,S,0);T.rotation.x=-j/2,this.mirror.special.push(T)};w(91,164,-45.45,0,v);const g=i==="苏州"?this.mirror.material(1,"#8992b3",f.color,f.density):v;l.canal&&w(77,164,52.46,0,g),w(250,278,42,-.454,m),this.district=p?s.quay(l.city).attach(e):new as(o,s,e,l),p||S0(o,e,l,s),this.story=new cs(o,e,t,a),this.district instanceof go&&this.story.paperBoat&&bs(m,this.district.ferry,this.story.paperBoat.position,this.story.wake),i==="杭州"&&this.district instanceof go&&us(m,this.district.ferry),l.city.name==="巴黎"&&(this.bird=fs(o,e,t)),this.locals=this.district instanceof go?this.district.walkers:new hs(o,e,t);const{A:k,B:z}=l.wells;this.lids={A:Se(o,e,k.x,k.z,l.city,"A",s.sources.steel),B:Se(o,e,z.x,z.z,l.city,"B",s.sources.steel)};for(const x of["A","B"])this.lids[x].parent.rotation.y=-l.yaw(x);this.shadow=o.shadow(e,2.22,1.64,0,.028,0,.93),this.mirror.special.push(this.shadow,...s.mole.skip),p||this.viewHands(),this.ambient();for(let x=0;x<6;x++){const y=_(e),b=o.lit(x===0?16763751:5760473,1.47);for(const S of[-1,1])o.beam(y,b,.069,.034,M(.24*S,0,.18),M(0,0,-.046));y.visible=!1,o.batch(y),this.routeArrows.push(y)}e.add(this.firstPerson),this.mirror.special.push(this.firstPerson),this.district.update(M(0,2,28)),p&&(this.wharf=new gs(this,v,g,u,d,this.guideLamp))}get optics(){return this.wharf?.optics}viewHands(){const{firstPerson:s,k:t}=this,a=t.mat(2832961,.57,.51),o=t.mat(12289351,.38,.55);t.cyl(s,a,.42,.42,.038,0,.234,-.22,48).scale.z*=.58,t.cyl(s,o,.418,.418,.008,0,.224,-.22,48).scale.z*=.58,t.cyl(s,a,.48,.48,.069,0,-.241,-.362,48).scale.z*=.19,t.cyl(s,o,.477,.477,.009,0,-.216,-.361,48).scale.z*=.19;for(const e of[-1,1]){const l=_(s,.158*e,-.186,-.365);l.rotation.z=-e*.21,t.ball(l,10574114,.074,.035,.053,0,-.011,.021,18),t.ball(l,13669185,.027,.026,.042,-e*.052,-.019,.021,18).rotation.y=-e*.54;for(let i=-1;i<=1;i++){const p=i*.039*e,r=.009-Math.abs(i-.16)*.005;t.ball(l,14059567,.022,.035,.037,p,r,0,18),t.ball(l,13669185,.021,.025,.026,p,r-.013,.029,14)}}t.batch(s)}directions(s,t){const a=t&&s.find?s.goal.route:[];let o=s.pos,e=1.15+(this.stage.settings.gentle?.28:this.clock*.72%1)*.83,l=0;for(const i of this.routeArrows)for(i.visible=!1;l<a.length;){const p=a[l],r=Dt(o,p);if(e>r||r<.001){e-=r,l++,o=p;continue}const c=ot(o.x,p.x,e/r),h=ot(o.z,p.z,e/r);i.position.set(c,s.layout.height(c,h)+.092,h),i.rotation.set(0,Math.atan2(o.x-p.x,o.z-p.z),0),i.visible=!0,e+=1.41;break}}ambient(){const{k:s,scene:t}=this;if(this.walker.layout.city.name==="莫斯科"){const p=st(2291),r=s.own(new Mt),c=new re(new Float32Array(1100*3),3),h=Array.from({length:1100},()=>[p()*40-20,p()*13,p()*44-22,p()*.62+.76]);r.setAttribute("position",c);const f=new qt(r,s.own(new Fo({size:.155,color:15726847,opacity:.89,depthWrite:!1,transparent:!0,map:s.softMap()})));f.frustumCulled=!1,t.add(f),this.weather=u=>{const{pos:d}=this.walker;for(let v=0;v<1100;v++){const[m,w,g,k]=h[v];c.setXYZ(v,m+40*Math.round((d.x-m)/40)+.57*Math.sin(u*k+v),12-(u*k+w)%12,g+44*Math.round((d.z-g)/44)+.24*Math.sin(u*.83+v))}c.needsUpdate=!0};return}const a=new Float32Array(480),o=st(5444);for(let i=0;i<160;i++)a.set([o()*20-10,o()*8,o()*115-57],i*3);const e=s.own(new Mt);e.setAttribute("position",new re(a,3));const l=s.own(new Fo({transparent:!0,depthWrite:!1,size:.043,opacity:.75,color:16761960,map:s.softMap(),blending:dt}));t.add(new qt(e,l))}update(s,t,a){this.clock+=s;const o=this.clock,{walker:e,stage:l}=this,{yaw:i,pos:p,layout:r,well:c}=e,{camera:h,mole:f}=l,u=r.wells[c],d=r.height(p.x,p.z)+.055*Po((1-Dt(p,r.wells[e.nearest]))*4),v=J((1.45-h.aspect)/.89,0,1),m=this.lids[c],w=M(p.x,d,p.z);this.story.run(o,e),this.weather?.(o),this.directions(e,t==="walk"&&!e.shot),this.mirror.params.now.value=o,this.district.update(w,o),this.firstPerson.visible=t==="look",f.root.visible=!this.firstPerson.visible,this.shadow.visible=t==="walk"||t==="climb";const g=M(Math.sin(i),0,-Math.cos(i)),k=M(Math.cos(i),0,Math.sin(i));if(f.root.scale.setScalar(1),m.visible=t!=="look",t==="rise"||t==="peek"||t==="sink"||t==="look"){const z=l.settings.gentle?2:t==="sink"?this.retractFrom*(1-Po(a/.55)):t==="rise"?a:2,x=zo((z-.24)/.76),y=z<.4?.065*Math.abs(Math.sin(z*18))*(1-x):0,b=!l.settings.gentle&&z>.83?Math.sin((z-.83)*14)*.105*Math.exp(-(z-.83)*4.1):0;if(m.rotation.z=.934*x+y+b,m.position.y=.018+.131*x,f.root.position.set(u.x,-1.59+x*.7+b,u.z),f.root.rotation.y=j-r.yaw(c),f.peek(o,.38*Math.sin(o*2.6),x,m.rotation.z,m.position.y+.011),t!=="look"){const S=r.yaw(c),P=M(Math.sin(S),0,-Math.cos(S)),T=M(Math.cos(S),0,Math.sin(S)),C=!!this.bird&&c==="A",A=C?.88:0;h.position.set(u.x,(C?.68:.418)-.091*x,u.z).addScaledVector(P,-(2.41-.69*x+.59*v+A)).addScaledVector(T,.33*(1-v)),h.fov=48+v*17,h.lookAt(M(u.x,.294+x*.133+A*.52,u.z).addScaledVector(T,.36*(1-v)));const $=.5+.5*Math.cos(o*2.6+1.61);f.attend(h.position,.327+.55*$,.17*$)}else{h.position.set(u.x,.594,u.z),h.fov=65+v*12,h.lookAt(h.position.clone().addScaledVector(g,1).add(M(0,-Math.tan(e.pitch),0))),this.firstPerson.position.copy(h.position),this.firstPerson.quaternion.copy(h.quaternion);const S=Math.tan(h.fov*j/360)/.55;this.firstPerson.scale.set(h.aspect*S,S,1)}}else{m.visible=!0;const z=t==="climb"?zo(a/1.14):1,x=Math.sin(j*Po((z-.07)/.78)),y=zo(z*2.1);if(m.rotation.z=t==="walk"?0:1.03*(1-zo((z-.5)/.5))+.32*x,m.position.y=.018,f.root.position.set(p.x,d-.79*(1-y)+.27*x,p.z),f.root.rotation.y=-e.facing+(1-z)*j,f.walk(o,e.step,e.speed),t==="climb")for(const R of f.arms)R.rotation.z*=1+4*x;const b=.93,S=(3.58+v*.87)*Math.cos(e.pitch),P=Math.tan(e.pitch),T=r.cameraRange(p,b+d,-g.x,-g.z,P,S),C=this.district instanceof go?T:P0(r,p,-g.x,-g.z,T),A=w.clone().add(M(0,b,0)),$=(1-v)*.46*J((C-1)/2,0,1);if(h.position.copy(A).addScaledVector(g,-C).addScaledVector(k,$),h.position.y=Math.max(d+.41,A.y+P*C+.217),this.district instanceof go||(h.position.y+=j0(r,A,h.position)),h.fov=53+v*9,t==="climb"){const R=w.clone().addScaledVector(g,-2.04);R.y=.47,h.position.lerp(R,1-z),A.y-=.46*(1-z)}h.lookAt(A.clone().addScaledVector(k,$).add(M(0,.081,0))),f.root.visible=C>.95,this.shadow.position.copy(w);const F=Math.min(Dt(e.pos,e.layout.wells.A),Dt(e.pos,e.layout.wells.B));this.shadow.position.y=Math.max(d+.024,.079*(1-zo((F-.91)/.31))),!l.settings.gentle&&t==="walk"&&e.jumpAt>=0&&e.time-e.jumpAt<.83&&c==="A"?this.lids.B.position.y=.018+.082*Math.abs(Math.sin((e.time-e.jumpAt)*j*2/.83)):(c!=="B"||t==="walk")&&(this.lids.B.position.y=.018)}this.bird?.(o,t,a,this.lids.A,s),this.hero.position.copy(h.position).add(M(-1.34,1.37,0)),this.rim.position.copy(w).addScaledVector(g,1.5).add(M(1.42,2.19,0)),this.guideLamp.position.copy(w).add(M(-4.45,2.05,1)),this.wharf?.update(t,a),this.locals.update(o,e,h)}reflective(s,t){this.wharf?this.wharf.capture(s,t):this.mirror.capture(s,t)}dispose(){this.wharf?.dispose(),this.k.dispose(),this.scene.clear()}}function Zt(n,s,t,a,o,e,l){return{family:n,rock:s,sky:t,glow:a,metal:o,fog:e,curve:l}}const ws={skyline:Zt("skyline",0,10477055,16750398,8490909,4218739,1),port:Zt("port",0,8251886,16744488,4950932,2578792,1.13),alpine:Zt("alpine",.37,11919359,16758905,8690365,6125965,.83),garden:Zt("garden",.79,12057544,16759378,7181440,4415051,1.12),canal:Zt("canal",1,11069931,16750920,10384477,4020315,1.01),lake:Zt("lake",.24,7995373,16758344,5275006,3827565,.8),stone:Zt("stone",1,12838655,16749369,12093289,5393994,.93),sun:Zt("sun",1,16768420,16749368,11301952,8868921,1.04)},Qe=new Map;function Qt(n,s){for(const t of s.trim().split(/\s+/))Qe.set(t,n)}Qt("skyline",`
  洛杉矶 圣何塞 圣保罗 约翰内斯堡 比勒陀利亚 圣地亚哥 孟买`);Qt("port",`
  青岛 横滨 马赛 汉堡 北海 大连 秦皇岛 烟台 威海 宁波 温州 泉州 厦门 高雄 釜山 海口 福冈 神户 仁川
  长崎 千叶 广岛 那霸 亚历山大 巴尔的摩 哈利法克斯 波士顿 迈阿密 坦帕 新奥尔良 西雅图 波特兰 旧金山 长滩
  圣迭戈 圣巴巴拉 维多利亚 檀香山 希洛 卑尔根 哥德堡 哥本哈根 不来梅 利物浦 贝尔法斯特 鹿特丹 那不勒斯
  巴勒莫 巴塞罗那 里斯本 海参崴 瓦伦西亚 格但斯克 伊斯坦布尔 伊兹密尔 金奈 科钦 吉大港 卡拉奇 科伦坡 马累
  贝鲁特 巴拿马城 科隆港 哈瓦那 拿骚 金斯敦 圣胡安 西班牙港 布里奇敦 卡萨布兰卡 丹吉尔 达喀尔 拉各斯
  阿克拉 阿比让`);Qt("lake",`
  无锡 武汉 长沙 南昌 济南 大理 昆明 西宁 伊宁 苏黎世 日内瓦 卢塞恩 洛桑 赫尔辛基 斯德哥尔摩 温尼伯
  多伦多 渥太华 芝加哥 底特律 克利夫兰 明尼阿波利斯 奥兰多 盐湖城 奥斯汀 萨克拉门托 乌代布尔 博克拉
  海得拉巴 伊斯兰堡 格拉纳达·尼加拉瓜 马那瓜 阿斯旺 河内 金边 暹粒 巴西利亚 门多萨 拉巴斯 内罗毕 坎帕拉
  基加利 卢萨卡 利文斯通 塔那那利佛 哈拉雷 堪培拉 皇后镇 罗托鲁瓦
  汉密尔顿`);Qt("garden",`
  曼谷 清迈 清莱 里约热内卢 万象 琅勃拉邦 仰光 雅加达 万隆 日惹 登巴萨 圣何塞·哥斯达黎加 圣萨尔瓦多
  危地马拉城 安提瓜危地马拉 特古西加尔巴 坎昆 伯利兹城 梅里达 巴马科 弗里敦 科纳克里 基多 亚松森 麦德林
  卡利 加拉加斯 阿鲁沙 巴特那 班加罗尔 大吉岭 科托努 库马西 阿布贾 玛瑙斯 库里蒂巴 贝洛奥里藏特 金沙萨
  布拉柴维尔 雅温得 凯恩斯 黄山 三亚 奈良`);Qt("canal",`
  扬州 绍兴 景德镇 福州 南京 镰仓 金泽 水原 佛山 西安 宝鸡 阿姆斯特丹 布鲁日 威尼斯 斯特拉斯堡 圣彼得堡
  里加 曼彻斯特 科隆 杜塞尔多夫 圣安东尼奥 加尔各答 达卡 胡志明市 会安
  芭提雅`);Qt("alpine",`
  札幌 函馆 仙台 富山 乌兰巴托 牡丹江 承德 哈尔滨 长春 沈阳 大庆 延吉 吉林市 齐齐哈尔 张家口 拉萨
  日喀则 丽江 林芝 加德满都 廷布 阿拉木图 比什凯克 喀布尔 埃里温 莫斯科 明斯克 塔林 魁北克城 乌斯怀亚
  库斯科 波哥大 阿雷基帕 苏克雷 马塞卢 亚的斯亚贝巴 基督城 霍巴特
  达尼丁`);Qt("stone",`
  柏林 法兰克福 斯图加特 纽伦堡 德累斯顿 维也纳 布拉格 布尔诺 阿格拉 第比利斯 安曼 安卡拉 设拉子 斋浦尔
  拉合尔 瓦拉纳西 迈索尔 科尔多瓦 菲斯 突尼斯市 阿尔及尔 拉巴特 瓜纳华托 瓦哈卡
  普埃布拉`);Qt("sun",`
  敦煌 兰州 银川 嘉峪关 乌鲁木齐 喀什 格尔木 张掖 呼和浩特 包头 大同 棕榈泉 拉斯维加斯 雷诺 菲尼克斯
  图森 阿尔伯克基 圣菲 爱丽斯泉 哈博罗内 温得和克 斯瓦科普蒙德 吉布提市
  摩加迪沙`);function pe(n){return ws[Qe.get(n.name)??n.style]}const Ms={skyline:"pump",port:"shipyard",garden:"grove",alpine:"glacier",sun:"quarry",stone:"arcade",canal:"lock",lake:"oculus"},zs={arcade:2704474,quarry:8606771,lock:4797492,hall:5860987,gallery:4678265,vortex:2902624,shipyard:2440781,oculus:1336183,organ:6832451};function ks(n){const s=pe(n.from),t=pe(n.to),a=n.silkRoute||n.kind==="link"&&n.includes("上海")&&n.includes("苏州")||n.kind==="local"&&["上海","苏州","杭州"].some(d=>n.includes(d)),o=n.ochre||n.stone||n.school,e=n.rapid,l=n.calm,i=(n.from.i*797+n.to.i*173+41)%65521,p=d=>d<n.length*.55?s:t,r=d=>n.kind!=="junction"&&!a&&(n.school||n.stone||e||l||["sun","stone","garden"].includes(p(d).family));function c(){return n.kind!=="link"||o||a||e||l?"standard":n.includes("伦敦")?"vortex":n.includes("春日部")?"hall":n.includes("雄安")?"gallery":n.includes("维也纳")&&n.includes("萨尔茨堡")?"organ":Ms[s.family]}const h=c();function f(){return n.ochre?9195305:n.school?1583442:n.stone?7882535:e?2446435:l?7949106:a?4679029:zs[h]??s.fog}const u=f();return{a:s,b:t,legacy:a,heritage:o,route:i,reach:p,chamber:h,color:u,swift:e,slow:l,arched:r}}const Oo=`
vec3 courses(vec2 q,vec2 size,float erosion) {
 vec2 w=(q+.028*vec2(noise(q*7.2),noise(q*3.81))+.007*erosion)/size;
 float row=floor(w.x);
 w.y+=.5*mod(row,2.)+.17*hash(vec2(19.,row));
 vec2 edge=(.5-abs(fract(w)-.5))*size;
 float d=min(edge.x,edge.y)-.012*erosion;
 float fillet=smoothstep(-.01,.04,d);
 float dirt=hash(floor(w));
 float crease=smoothstep(.0,.082,d);
 return vec3(fillet,dirt,crease);
}
vec3 relief(vec3 pos,vec3 axis,float z){
 vec3 U=dFdx(pos),V=dFdy(pos);
 vec3 a=cross(V,axis),b=cross(axis,U);
 float d=dot(U,a);
 vec3 bump=dFdx(z)*a+dFdy(z)*b;
 return normalize(axis-sign(d)*bump/max(abs(d),.00000017));
}
float streaks(vec2 st) {
  return .41*noise(st*vec2(.41,5.33))+.25*noise(st*vec2(.842,11.6))+.15*noise(st*vec2(3.99,45.9))+.19*noise(st*vec2(.24,1.54));
}
`,Ss=`
varying vec2 st;
varying vec3 P,N;
uniform vec3 lamp,mist, tint,nextTint;
uniform float fogPower,limit,time,oldA,oldB;
uniform sampler2D steel,brick,shoal,giant;
`,Ps=Ss+Q+Oo+`
void main(){
 vec2 uv=vec2(st.x*4.72,st.y);
 float level=st.y;
 float a=abs(st.x);
 vec3 view=normalize(cameraPosition-P);
 float d=distance(cameraPosition,P);
 vec3 n=normalize(N);
 if(dot(n,view)<0.) n=-n;
 float grit=noise(uv*72.)*.46+noise(uv*184.)*.27+noise(uv*36.)*.27;
 float rugged=grit*.23+noise(uv*7.92)*.27+noise(uv*3.73)*.33+noise(uv*1.137)*.17;
 float cut=noise(vec2(uv.x*27.22,uv.y*3.3)+.91*rugged);
 float grooves=streaks(uv);
 float roof=mod(level+6004.,12.)-6.;
 float ring=abs(mod(level+6006.,12.)-6.);
 float inlet=mod(level+6010.,24.)-12.;
 vec3 stone=texture2D(brick,uv*vec2(.31,.23)).rgb;
 vec3 stain=texture2D(steel,uv*vec2(.137,.096)+.73).rgb;
 float iron=dot(stain,vec3(.5,.31,.19));
 float limestone=dot(stone,vec3(.36,.5,.14));
 vec3 col=vec3(.0);
 float point=length(lamp-P);
 float glimmer=exp(-.26*point);
 float floorFade=smoothstep(-.29,1.21,P.y);
 #ifdef OASIS
 vec2 q=uv+vec2(.2*sin(uv.y*1.34)+.152*noise(uv*.78),.156*noise(uv*1.21));
 float strata=sin(q.x*5.73+noise(q*vec2(.881,.421))*9.27+uv.y*.214);
 float ridge=pow(1.-abs(strata),3.);
 float fold=noise(q*vec2(4.83,1.32))*.21+.44*noise(uv*1.22)+.35*noise(q*vec2(1.52,3.67));
 float height=.36*fold+.021*cut+.066*rugged+.012*grit-.016*ridge;
 vec3 bn=relief(P,n,height);
 float occlusion=clamp(.11+fold*1.36+cut*.34,0.,1.)*(1.-ridge*.397);
 vec3 rust=mix(vec3(.166,.039,.015),vec3(.76,.339,.114),smoothstep(.27,.77,fold+.116*strata));
 rust*=.31+grit*.68+.39*limestone+iron*.86+.14*cut;
 vec3 beam=normalize(vec3(0.,8.76,0.)-vec3(4.71*sin(st.x),P.y,0.));
 float opening=exp(-.194*roof*roof);
 float well=exp(-.062*roof*roof-2.13*a*a);
 float diffuse=max(.0,dot(bn,beam));
 float side=dot(bn,normalize(lamp-P));
 vec3 scatter=vec3(.25,.161,.094)+vec3(.53,.42,.36)*(.27+.73*diffuse);
 col=rust*occlusion*(scatter*.64+vec3(1.,.743,.478)*(opening*(.46+3.44*diffuse)+glimmer*(.55+max(0.,side)*3.14)));
 col+=vec3(1.,.652,.296)*well*(.036+pow(well,4.)*.77)*(.23+grit*.87);
 col*=.121+.154*floorFade;
 #else
 vec3 block=courses(uv,vec2(.486,1.05),rugged);
 float height=.027*block.x+.036*block.z+.011*block.y+.011*grit+.047*rugged+.014*cut;
 vec3 bn=relief(P,n,height);
 vec3 back=reflect(-view,bn);
 float halo=pow(max(0.,1.-abs(dot(bn,view))),3.);
 float moisture=clamp(.57*grooves+.33*iron+.21*grit+.3*(1.-floorFade),0.,1.);
 float bulb=exp(-.382*ring*ring-.691*pow(abs(abs(uv.x)-7.121),2.));
 float spill=exp(-.187*ring*ring-.063*pow(abs(abs(uv.x)-6.29),2.));
 float sun=exp(-.199*inlet*inlet-1.09*a*a);
 float cool=exp(-.073*roof*roof-.47*a*a);
 vec3 rock=mix(vec3(.318,.129,.049),vec3(.55,.339,.183),block.y)*(.34+.68*limestone+.37*grit+.46*iron);
 rock*=.44+.52*rugged+.29*cut+.21*block.z;
 rock*=.336+.664*block.x;
 #ifdef SHOAL
 rock*=vec3(.069,.18,.27);
 vec2 u=vec2((level-time*5.144)*.03125,.54+st.x*.203+.059*sin(.37*level+time*1.52));
 vec3 light=texture2D(shoal,u).rgb;
 float bank=step(0.,st.x);
 float path=level+time*(2.78+bank*.712)+bank*16.03;
 float school=fract(path/31.);
 float body=1.-school*2.137;
 float trail=(1.-clamp(body,.0,1.));
 float tail=.134*trail*trail*sin(3.684*time-level*.614);
 float rise=.191*sin(level*.143+.91*time+bank*2.78);
 float len=.5+(1.366-a)*.94+rise+tail;
 vec2 fish=clamp(vec2(body,len),.001,.999);
 vec3 sturgeon=texture2D(giant,fish).rgb;
 vec3 lightFish=mix(sturgeon,sturgeon*vec3(1.63,.62,.92)+vec3(.244,.0,.12)*sturgeon.g,bank*.782);
 float haloFish=exp(-13.*(body-.5)*(body-.5)-8.*(len-.5)*(len-.5));
 light*=1.-.89*haloFish;
 light+=lightFish*1.36+vec3(.051,.351,.692)*.3*haloFish;
 float swell=sin(uv.x*.8-level*.47+time*.734+noise(uv*.53));
 float river=.5+.5*sin(uv.x*.561+.73*time+level*.367+swell);
 float rays=pow(abs(sin(swell*1.75+river*2.03+level*.73+time*.52)),24.);
 vec3 glow=mix(vec3(.044,.529,.817),vec3(.27,.064,.57),river);
 col=rock*(.41+spill*3.2+glow*river*2.);
 col+=glow*(.062+.21*rays)*(.14+.36*halo+.28*grit)*(.54+block.x*.46);
 col+=light*(.543+.923*grit+.26*block.x)*(.49+.64*block.x);
 col+=vec3(.67,.195,.043)*bulb*(.24+moisture*.78);
 col+=vec3(.21,.62,.86)*pow(max(0.,back.y),7.)*.246*moisture;
 #else
 float bounce=pow(max(0.,dot(bn,normalize(lamp-P))),2.);
 vec3 sky=vec3(.312,.449,.567);
 vec3 gold=vec3(1.,.567,.186);
 col=rock*(vec3(.231,.182,.159)+sky*(.36+cool*1.74+max(0.,bn.y)*.45)+gold*(.17+bulb*4.41+spill*1.92+sun*3.638+glimmer*2.46*bounce));
 col+=gold*(.27*bulb+.61*pow(bulb,3.)+.38*sun+glimmer*.28)*(.36+moisture*1.65)*(.37+block.x*.63);
 col+=sky*(.12+.67*halo)*(.058+pow(max(0.,back.y),3.))*moisture;
 col*=.12+.134*floorFade;
 #endif
 col*=.55+.56*smoothstep(.0,.62,ring);
 #endif
 col*=.72+.6*grit;
 gl_FragColor=vec4(mix(col,mist,1.-exp(-fogPower*fogPower*d*d)),1.);
 ${X}
}`;function js(n,s,t,a){const{art:o}=n;return o.heritage?(s?`#define OASIS
`:t?`#define SHOAL
`:"")+Ps:a}function qs(n,s,t,a,o){const e=_(s,t,-2.884,0),l=n.own(new H({uniforms:o,side:G,transparent:!0,depthWrite:!1,forceSinglePass:!0,vertexShader:`
      varying vec2 st;
      varying vec3 coord;
      void main(){
        st=(uv-.5)*vec2(3.4,4.1);
        vec4 p=modelMatrix*vec4(st.x,0.,st.y,1.);
        coord=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:a+Q+`
      varying vec2 st;
      varying vec3 coord;
      void main(){
        vec2 q=st*vec2(.92,1.19);
        q.x-=sign(target)*.19;
        float r=length(q);
        float d=distance(cameraPosition,coord);
        float n=noise(q*5.37-time*.44);
        float ruffled=r+.078*n;
        vec2 cells=normalize(q+vec2(.001))*8.+vec2(0.,time*.59);
        float breakup=noise(cells+time*.248);
        float angular=noise(cells*3.-time*.91);
        float pulse=ruffled-.137*breakup-time*1.14;
        float advance=abs(mod(pulse+.218,.436)-.218);
        float wave=exp(-advance*31.)*(.32+.68*angular);
        float froth=smoothstep(.52,.81,noise(q*32.-time*1.81)*.46+.54*angular);
        float sheet=1.-smoothstep(.27,.867,ruffled+breakup*.182);
        float ring=wave*(1.-smoothstep(.59,1.483,r));
        vec3 c=mix(vec3(.042,.104,.123),vec3(.544,.753,.864),.09+froth*.79+wave*.74);
        c+=vec3(.34,.47,.57)*sheet*(n+froth);
        float fade=smoothstep(.77,2.45,d)*(1.-smoothstep(23.,42.,d))*sight(coord);
        float alpha=(sheet*(.22+.63*froth+.296*breakup)+ring*.773);
        gl_FragColor=vec4(c,clamp(alpha*fade,0.,.86));
        ${X}
      }`})),i=Y(e,n.own(new fo(1,1)),l);i.geometry.boundingSphere=new qo(new ao,2.79),i.renderOrder=1;const p=n.own(new H({uniforms:o,side:G,transparent:!0,depthWrite:!1,forceSinglePass:!0,vertexShader:a+`
      varying vec3 coord;
      varying vec2 st;
      varying float splash;
      void main(){
        st=uv;
        float a=uv.x*6.2831853;
        float f=uv.y;
        float breakUp=.5+.19*sin(13.*a+8.*time)+.16*cos(19.*a-12.*time)+.15*sin(41.*a+4.*time);
        splash=breakUp;
        float r=.127+f*(.389+breakUp*.371);
        float y=(1.-f)*.077+sin(2.23*f)*(.037+.437*pow(breakUp,2.));
        vec3 at=vec3(cos(a)*r+.264*f*sign(target),y,sin(a)*r*.881);
        vec4 p=modelMatrix*vec4(at,1.);
        coord=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:a+Q+`
      varying vec3 coord;
      varying vec2 st;
      varying float splash;
      void main(){
        vec2 q=vec2(st.x*90.,st.y*4.-time*8.);
        float n=.52*noise(q)+.48*noise(q*2.8);
        float sea=.23+.61*smoothstep(.18,.86,n);
        float fold=1.-smoothstep(.063,.243,abs(st.y-.86));
        vec3 c=mix(vec3(.128,.298,.39),vec3(.673,.888,1.),sea*(.58+splash));
        c+=vec3(.34,.428,.482)*fold*n;
        float fade=sight(coord)*smoothstep(.77,2.18,distance(cameraPosition,coord));
        float cut=1.-smoothstep(.71,.997,st.y);
        gl_FragColor=vec4(c,fade*sea*cut*(.29+.83*splash));
        ${X}
      }`})),r=Y(e,n.own(new fo(1,1,83,6)),p);return r.geometry.boundingSphere=new qo(new ao,1.34),r.renderOrder=2,e}const yt=`
 varying vec2 st;
 varying vec3 world,axis,localP;
 void main(){
   st=uv; localP=position;
   mat4 placement=modelMatrix;
   #ifdef USE_INSTANCING
    placement=placement*instanceMatrix;
   #endif
   vec4 p=placement*vec4(position,1.);
   world=p.xyz;
   axis=normalize(transpose(inverse(mat3(placement)))*normal);
   gl_Position=projectionMatrix*viewMatrix*p;
 }`;function nt(n,s,t,a){if(!a.length)return[];n.batch(t,!1),t.updateMatrixWorld(!0);const o=[];return t.traverse(e=>{if(!(e instanceof me)||e instanceof ho)return;const l=n.own(new ho(e.geometry,e.material,a.length)),i=new Yt;a.forEach((p,r)=>l.setMatrixAt(r,i.multiplyMatrices(p,e.matrixWorld))),l.computeBoundingSphere(),s.add(l),o.push(l)}),o}function Ke(n,s,t,a,o=!0){const{k:e,scene:l}=n,i=nt(e,l,s,t.map(h=>h.m));o||n.mirror.special.push(...i);const p=i.map(h=>h.instanceMatrix.array.slice()),r=n.stage.low?a*.66:a;let c="";return(h,f)=>{const d=Math.floor(h*.34)+":"+(n.ride.turn>0?0:f);if(c===d)return;c=d;const v=[];for(let m=0;m<t.length;m++){const w=(t[m].s-h)*f;(w>-14&&w<r||n.ride.turn>0&&Math.abs(w)<r)&&v.push(m)}for(let m=0;m<i.length;m++){const w=i[m],g=p[m];if(w.visible=!!v.length,w.count=v.length,!!v.length){for(let k=0;k<v.length;k++){const z=v[k]*16;w.instanceMatrix.array.set(g.subarray(z,z+16),k*16)}w.instanceMatrix.needsUpdate=!0}}}}function et(n,s,t,a=0,o=1){const e=new Yt().makeRotationY(a);return e.scale(M(o,o,o)),e.setPosition(n,s,t)}function Ot(n,s,t,a,o,e,l,i=1.15){const p=_(s,o,e,l);for(let c=0;c<2;c++)n.box(p,t,.059,.061,a,0,(c+1)*i*.5);const r=Math.ceil(a/1.71);for(let c=0;c<=r;c++)n.box(p,t,.066,i,.064,0,i*.5,a*(c/r-.5));return p}function io(n,s,t,a,o,e,l=10){const i=_(s,0,0,e);for(const p of[-1,1])n.cyl(i,t,o*1.237,o*1.237,.13*o,0,0,.098*o*p,24).rotation.x=j/2;n.cyl(i,a,o*1.164,o*1.164,.098*o,0,0,0,24).rotation.x=j/2;for(let p=0;p<l;p++){const r=N*p/l;n.cyl(i,a,.06*o,.067*o,o*.457,o*1.118*Math.cos(r),o*1.118*Math.sin(r),0,6).rotation.x=j/2}return i}function Lt(n,s,t,a,o,e,l,i){const p=new Et(n.track.type==="quarry"?16764547:n.track.type==="grove"?15400893:n.track.type==="lock"?8710381:14807039),{k:r,mirror:c,scene:h}=n,f=st(i),u=_(h,t.x,t.y,t.z),d=M(0,1,0).cross(a).normalize(),v=M().crossVectors(d,a).normalize(),m=[],w=[],g=[];for(let y=0;y<42;y++){const b=(f()-.5)*o,S=(f()-.5)*e,P=y<5,T=P?.43+.25*f():.018+.066*f(),C=P?M():M().addScaledVector(d,b).addScaledVector(v,S),A=P?2.6+f():1.4+4*f(),$=P?18:5;for(let F=0;F<=$;F++){const R=N*F/$,B=M().addScaledVector(d,T*Math.cos(R)*(P?o:.84)).addScaledVector(v,T*Math.sin(R)*(P?e:.83)),q=C.clone().add(B),D=q.clone().multiplyScalar(A).add(a),W=m.length/3;m.push(...q.toArray(),...D.toArray()),w.push(y+F/$,0,y+F/$,1),F&&g.push(W-2,W-1,W,W,W-1,W+1)}}const k=r.own(new Mt);k.setAttribute("position",new pt(m,3)),k.setAttribute("uv",new pt(w,2)),k.setIndex(g);const z=r.own(new H({uniforms:{clock:s,tint:{value:p},strength:{value:l}},transparent:!0,depthWrite:!1,forceSinglePass:!0,blending:dt,side:G,vertexShader:`varying vec2 q;varying float range;
   void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);range=length(p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform float clock,strength;uniform vec3 tint;
    varying vec2 q;varying float range;${Q}
    void main(){
     float haze=.53+.53*noise(vec2(q.y*3.5-clock*.322,q.x*1.44))+.26*noise(q*vec2(6.41,14.)+clock*.34);
     float wall=(1.-smoothstep(26.,73.,range))*smoothstep(1.,4.,range);
     float density=strength*pow(max(0.,1.-q.y),1.82)*(.68+.36*haze);
     float stripes=.62+.38*cos(q.x*3.42);
     float a=wall*density*(q.x<5.?.032:.073*stripes);
     gl_FragColor=vec4(tint*haze,a);
     ${X}
    }`})),x=Y(u,k,z);return c.special.push(x),u}function Kt(n,s,t,a,o,e,l){const{k:i,scene:p,mirror:r}=n,c=st(712),h=[],f=[],u=[];for(let w=t-4;w>a;w-=7+c()*3){const g=e*(.62+.91*c()),k=c()*5-2.5,z=h.length/3;h.push(-o,-.14,w,o,-.14,w+k,-o,g,w,o,g,w+k),f.push(0,0,1,0,0,1,1,1),u.push(z,z+1,z+2,z+2,z+1,z+3)}const d=i.own(new Mt);d.setAttribute("position",new pt(h,3)),d.setAttribute("uv",new pt(f,2)),d.setIndex(u);const v=i.own(new H({transparent:!0,blending:dt,depthWrite:!1,side:G,forceSinglePass:!0,uniforms:{clock:s,strength:{value:l}},vertexShader:"varying vec2 st;varying vec3 world;void main(){st=uv; world=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 st;varying vec3 world;uniform float clock,strength;${Q}
   void main(){
    float a=distance(world,cameraPosition);
    vec2 uv=vec2(world.x*.448,world.y*1.92)+world.z*2.;
    float puff=noise(uv*vec2(.47,.53)+clock*.21)*.61+noise(uv*1.53-clock*.315)*.21+.18*noise(uv*3.4+.47*clock);
    float shadow=smoothstep(2.,13.,a)*(1.-smoothstep(33.,74.,a));
    float outfall=pow(max(1.-st.y,0.),1.7)*shadow*strength;
    gl_FragColor=vec4(.478,.681,.83,smoothstep(.18,.816,puff)*outfall);
    ${X}
   }`})),m=Y(p,d,v);return r.special.push(m),m}function As(n,{iron:s,brass:t,black:a,zinc:o}){const e=new L,l=n.mat(10698012,.32,.51),i=(p,r,c,h,f,u,d=12)=>n.cyl(e,p,r,r,c,h,f,u,d).rotation.x=j/2;n.tube(e,s,.149,[M(0,-.96,-.84),M(0,-.96,-.454),M(0,-.937,-.233),M(0,-.813,-.101),M(0,-.66,-.082),M(0,.64,-.082),M(0,.823,-.117),M(0,.933,-.241),M(0,.96,-.494),M(0,.96,-1.071)],16,30);for(const p of[-1,1]){const r=p*.96,c=p>0?-.707:-.247;i(s,.259,.18,0,r,c,22),i(t,.227,.056,0,r,c+.104,22),i(a,.179,.049,0,r,c+.148,20);for(let h=0;h<8;h++){const f=h*N/8;i(o,.024,.103,.192*Math.sin(f),r+.192*Math.cos(f),c+.116,6)}for(const h of[-.057,.057])n.cyl(e,s,.224,.219,.086,0,p*.49+h,-.082,22);n.cyl(e,a,.211,.211,.039,0,p*.49,-.082,18);for(let h=0;h<8;h++){const f=h*N/8;n.cyl(e,t,.021,.022,.242,.187*Math.cos(f),p*.49,.187*Math.sin(f)-.082,6)}n.cyl(e,o,.16,.16,.047,0,p*.652,-.082,16)}n.ball(e,s,.231,.287,.221,0,0,-.082,18),i(a,.201,.115,0,0,.107,24),i(t,.188,.064,0,0,.171,24),i(o,.074,.264,0,0,.29),n.ring(e,l,.371,.044,0,0,.389,36);for(let p=0;p<6;p++){const r=N*p/6;n.bar(e,l,.024,M(0,0,.33),M(.365*Math.sin(r),.365*Math.cos(r),.389),8,.019),i(o,.023,.072,.152*Math.sin(r),.152*Math.cos(r),.192,6)}return i(l,.081,.105,0,0,.37),i(t,.047,.066,0,0,.439,6),e}function Cs(n,{black:s,brass:t,zinc:a,iron:o}){const e=new L;n.box(e,o,1.52,1.257,.565,0,0,-.307),n.box(e,s,1.481,1.206,.101,0,0,-.039,.027);const l=n.mat(922390,.81,.19);n.box(e,l,1.272,1.007,.026,0,0,.017);for(let i=0;i<8;i++){const p=-.426+.118*i;n.box(e,o,1.229,.061,.143,0,p,.076).rotation.x=.515,n.box(e,a,1.225,.014,.019,0,p-.022,.145)}for(const i of[-1,1]){n.box(e,o,1.398,.089,.221,0,i*.549,.062),n.box(e,a,.092,1.176,.187,i*.66,0,.07),n.box(e,s,.051,1.071,.054,i*.37,0,.154);for(const p of[-1,0,1])n.cyl(e,s,.045,.048,.024,i*.659,p*.512,.164,10).rotation.x=j/2,n.cyl(e,t,.03,.034,.052,i*.659,p*.512,.178,6).rotation.x=j/2;n.cyl(e,t,.057,.057,.186,-.708,.313*i,.112,10),n.cyl(e,o,.031,.031,.221,-.708,.313*i,.112,8)}n.cyl(e,o,.026,.026,.353,.552,0,.245,10);for(const i of[-1,1])n.bar(e,o,.031,M(.552,.169*i,.246),M(.631,.169*i,.127)),n.cyl(e,t,.035,.035,.05,.552,.156*i,.245,8);return e}function Ts(n,s){const t=new L,a=Math.acos(-3.19/4.72),o=[[4.694,-.207],[4.535,-.207],[4.508,-.176],[4.508,-.13],[4.552,-.108],[4.552,.108],[4.508,.13],[4.508,.176],[4.535,.207],[4.694,.207]],e=[],l=[];for(let p=0;p<=66;p++){const r=a*(2*p/66-1);for(const[c,[h,f]]of o.entries()){const u=e.length/3,d=u-o.length;e.push(h*Math.sin(r),3.19+h*Math.cos(r),f),p&&c&&l.push(d-1,u-1,u,u,d,d-1)}}const i=n.own(it(e,void 0,l));Y(t,i,s.iron);for(let p=-13;p<=13;p++){const r=p*.17,c=_(t,4.542*Math.sin(r),3.19+4.542*Math.cos(r));c.rotation.z=-r,n.cyl(c,s.black,.083,.082,.018,0,-.009,0,10),n.cyl(c,s.zinc,.052,.061,.064,0,-.046,0,6),n.cyl(c,s.brass,.032,.032,.013,0,-.084,0,8)}return t}function $s(n,{black:s,brass:t,zinc:a}){const o=new L;for(const e of[-.201,-.066,.069,.13])n.ring(o,s,.164,.012,0,e,0,18).rotation.x=j*.5;for(let e=0;e<8;e++){const l=N*e/8;n.cyl(o,s,.009,.011,.417,.162*Math.cos(l),-.029,.162*Math.sin(l),5)}n.cyl(o,t,.111,.212,.122,0,.194,0,18),n.cyl(o,s,.212,.226,.03,0,.142,0,20),n.box(o,s,.117,.427,.246,0,.242,-.388),n.box(o,t,.099,.075,.421,0,.274,-.229),n.beam(o,s,.039,.041,M(0,.276,-.156),M(0,.086,-.394));for(const e of[.083,.396])n.cyl(o,a,.032,.032,.148,0,e,-.339,6).rotation.x=j/2;return o}function Vs(n,s,t){const a=new L;n.box(a,s.black,1.015,.465,.132,0,0,-.08,.037),n.box(a,s.zinc,.99,.435,.101,0,0,-.047,.03),n.box(a,s.black,.93,.384,.083,0,0,-.017,.016);const o=n.lit(16747037,2.27),e=n.lit(16764786,2.07);for(const l of[-1,1]){n.box(a,s.iron,.157,.302,.073,l*.316,-.219,-.104);for(const i of[-1,1]){const p=l*.175,r=i*.079;n.box(a,o,.291,.084,.024,p,r,.033).rotation.z=t*i*.624,n.box(a,e,.282,.031,.027,p,r,.037).rotation.z=t*i*.624,n.cyl(a,s.zinc,.022,.022,.033,l*.424,i*.148,.031,6).rotation.x=j/2}}return a}function Fs(n,s){const t=new L;for(let a=-4;a<=4;a++){const o=Math.sqrt(.84-a*a*.0324)*2;n.box(t,s.black,o,.076,.056,0,0,a*.18)}n.ring(t,s.brass,.956,.058,0,.002,0,32).rotation.x=j*.5,n.cyl(t,s.iron,1.081,1.124,.133,0,.025,0,36,!0);for(let a=0;a<16;a++){const o=N*a/16;n.cyl(t,s.zinc,.033,.039,.09,1.032*Math.sin(o),-.035,1.032*Math.cos(o),6)}return t}function _s(n,s){const{k:t,scene:a,track:o,ride:e}=n;if(e.kind==="junction"||o.art.heritage)return;const l=_(a),i=1,p=c=>!o.inside(c)&&!o.glass(c)&&(o.art.legacy||["port","skyline"].includes(o.art.reach(c).family));function r(c,h){const f=_(l);if(o.put(f,c,4.141*i,4.602),t.box(f,s.iron,.403,.061,.134),t.box(f,s.brass,.059,.195,.125,-.18,-.067),t.box(f,s.black,.328,.039,.127,0,-.144),t.box(f,s.iron,.347,.161,.084,.247,.008),h){t.box(f,s.iron,.528,.335,.253,.092,-.069),t.box(f,s.black,.052,.281,.207,-.183,-.067);for(const u of[-.068,.068])for(const d of[-.149,.011])t.cyl(f,s.brass,.018,.021,.042,-.208,d,u,6).rotation.z=j/2}}for(let c=-12;c<e.length+42;c+=6)if(!(!p(c)||!p(c+6))){r(c,!p(c-6)),(!p(c+12)||c+6>=e.length+42)&&r(c+6,!0);for(let h=0;h<3;h++){const f=[],u=.212+.109*Math.sin(.23*c+h*.63)+.053*h;for(let d=0;d<=8;d++){const v=d/8,m=v*(1-v)*4;f.push(o.basis(c+v*6).xy(i*(4.037+h*.087-m*.065),4.513-m*u))}t.tube(l,h===2?s.brass:s.black,h===0?.039:.027,f,6,8)}}t.batch(l,!1),n.mirror.special.push(l)}function Ds(n,s){const{k:t,track:a,ride:o}=n,e=new Map,l=(h,f,u,d=0,v=0,m=0,w=50,g=!1)=>{e.has(h)||e.set(h,{part:f(),stops:[],range:w,reflected:g});const k=a.basis(u),z=Math.atan2(-k.forward.x,-k.forward.z);e.get(h).stops.push({s:u,m:et(...k.xy(d,v).toArray(),z+m)})},i=[],p=o.kind==="junction",r=h=>o.kind==="local"&&(typeof o.start=="number"&&Math.abs(h)<6.1||typeof o.end=="number"&&Math.abs(o.length-h)<6.1);_s(n,s);for(let h=-12;h<o.length+(p?6:66);h+=6){if(o.school&&h%24!==0||p&&h>4||a.inside(h)||a.art.heritage&&h%12!==0)continue;const f=a.glass(h);if(f&&h%12!==0)continue;if(!(a.art.arched(h)&&h%12===0)){l("hoop",()=>Ts(t,s),h);for(const d of[-1,1]){l("lamp",()=>$s(t,s),h,d*4.09,3.52,-d*j/2,43);const v=h-1.51*d;!f&&!r(v)&&!a.glass(v)&&!a.inside(v)&&!a.art.heritage&&!p&&!a.art.arched(h)&&(h/6+2*d+5)%3===0&&!o.markers.some(m=>m.kind==="jet"&&Math.abs(m.s-v)<2.25)&&l("bypass",()=>As(t,s),v,d*3.908,2.068,-d*j/2,47,!0)}if(!p&&!f&&!o.school&&!o.stone&&!o.calm&&!a.art.heritage&&(h+30)%36===0&&(a.art.legacy||["port","skyline"].includes(a.art.reach(h).family))){const d=h+2.673;if(!r(d)&&!a.glass(d)&&!a.inside(d)&&!a.art.arched(d)&&!o.markers.some(v=>v.kind==="jet"&&Math.abs(v.s-d)<2.587)){l("shutter",()=>Cs(t,s),d,-4.284,2.193,j/2,54,!0);const v=a.basis(d);i.push({origin:v.xy(-4.121,2.259),direction:v.right.clone(),size:1.183})}}if(!p&&!o.school&&!o.stone&&!o.calm){const d=Math.sign(Math.sin(h*.06))||1;for(const v of[h+.71,h+3.61])r(v)||a.inside(v)||o.markers.some(m=>m.kind==="jet"&&Math.abs(m.s-v)<1)||l("lamp"+d,()=>Vs(t,s,d),v,d*3.38,.543,-d*j/2,77,!0)}}!f&&!o.school&&!a.inside(h+2)&&h%24===0&&l("grate",()=>Fs(t,s),h+2,0,7.424)}if(i.length&&!n.stage.low&&!n.stage.settings.gentle){const h=H0(t,n.scene,i,n.mirror.params.now,n.stage.weathering);n.mirror.special.push(h)}const c=Array.from(e.values(),({part:h,stops:f,range:u,reflected:d})=>Ke(n,h,f,u,d));return(h,f)=>{for(const u of c)u(h,f)}}function O(n,s,t,a=1,o=1){const e=n.own(new Nt({color:s,metalness:.66,roughness:.339}));return e.onBeforeCompile=l=>{l.uniforms.castMap={value:t},l.uniforms.patternSize={value:a},l.uniforms.wear={value:o},l.vertexShader=`varying vec3 alloyP,alloyN;
`+l.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      vec4 stamp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      stamp=instanceMatrix*stamp;
      #endif
      alloyP=(modelMatrix*stamp).xyz;
      alloyN=normalize(vec3(vec4(transformedNormal,0.)*viewMatrix));
    `),l.fragmentShader=`varying vec3 alloyP,alloyN; uniform sampler2D castMap; uniform float patternSize,wear;
`+Q+`
`+l.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 r=alloyP*.57*patternSize;
      vec3 w=alloyN*alloyN; w*=w; w/=max(.00001,w.x+w.y+w.z);
      vec3 grain=texture2D(castMap,r.zy).rgb*w.x+
                 texture2D(castMap,r.xz).rgb*w.y+
                 texture2D(castMap,r.xy).rgb*w.z;
      float macro=noise(vec2(r.x+r.z*.7,r.y-.58*r.z)*2.53);
      float corrosion=smoothstep(.57,.82,grain.g+.23*(macro-.47));
      float tarnish=smoothstep(.31,.81,grain.g)*wear;
      float copper=clamp(wear*corrosion,0.,1.);
      float wet=clamp(.14+.78*grain.b+.15*macro-.45*copper,.0,1.);
      vec3 raw=diffuseColor.rgb;
      vec3 oxide=mix(vec3(.084,.027,.008),vec3(.26,.094,.019),grain.r);
      diffuseColor.rgb=mix(raw*(.74+.31*grain.r-.42*tarnish-.17*wet),oxide,copper);
      diffuseColor.rgb*=.68+.37*macro+.34*grain.r;
      `).replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.35+.16*tarnish+.29*copper-.22*wet+.08*(grain.r-.5),.155,.89);
      `).replace("#include <metalnessmap_fragment>",`
      #include <metalnessmap_fragment>
      metalnessFactor=.735-.616*copper-.094*tarnish;
      `).replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      // The same pits perturb the highlight when the camera turns or the
      // mirror draws the back side. Work in metres, then return to view space.
      vec3 a=dFdx(alloyP),b=dFdy(alloyP);
      vec3 u=cross(b,alloyN),v=cross(alloyN,a);
      float det=dot(a,u);
      float relief=(grain.r+.095*grain.g+.088*grain.b)*(.00056+.00336*wear+.0014*tarnish);
      vec3 grad=(dFdx(relief)*u+dFdy(relief)*v)*sign(det)/max(.00000001,abs(det));
      vec3 faceN=normalize(alloyN-grad);
      normal=normalize(mat3(viewMatrix)*faceN);
      `).replace("#include <emissivemap_fragment>",`
      #include <emissivemap_fragment>
      vec3 D=normalize(alloyP-cameraPosition);
      vec3 env=reflect(D,faceN);
      float sky=pow(max(0.,env.y),6.);
      float amber=pow(max(0.,env.x*.79-env.y*.614),8.);
      float lamp=pow(max(0.,1.-abs(env.y+.23)),19.);
      float tin=pow(max(.0,1.-abs(dot(D,faceN))),3.);
      float bay=.53+.47*cos(alloyP.z*1.047+alloyP.x*.37);
      float strip=pow(max(.0,1.-abs(env.y-.03)),max(4.,26.-20.*roughnessFactor));
      vec3 glint=vec3(.36,.62,.89)*sky*.58+vec3(.93,.39,.105)*strip*(.16+.87*bay);
      glint+=vec3(.52,.219,.071)*amber*bay + vec3(.296,.454,.61)*lamp;
      vec3 spec=mix(vec3(1.),sqrt(raw),.46);
      totalEmissiveRadiance+=spec*glint*(.19+.67*tin)*(.32+.94*wet)*(1.-.77*copper);
      totalEmissiveRadiance+=diffuseColor.rgb*(.043+max(.0,faceN.y)*.15);
    `)},e.customProgramCacheKey=()=>"casting-pitted",e}function Pe(n,s,t){const a=n.own(kt(1024,384,(o,e,l)=>{const i=st(1428);o.fillStyle="#0d3939",o.fillRect(0,0,e,l);const p=o.createLinearGradient(0,0,0,l);p.addColorStop(0,"#61a6b033"),p.addColorStop(.53,"#63bbbd0b"),p.addColorStop(1,"#100603a3"),o.fillStyle=p,o.fillRect(0,0,e,l),o.font="bold "+Math.min(218,Math.max(92,Math.floor(738/s.length)))+'px "PingFang SC","Songti SC",sans-serif',o.textAlign="center",o.textBaseline="middle";const r=t<0?641:383;for(const c of[9,0])o.save(),o.fillStyle=o.strokeStyle=c?"#050f11":"#fff1d7",o.shadowBlur=c?11:3,o.shadowColor=c?"#000":"#ecc27948",o.fillText(s,r+c,188+c,596),o.translate(t<0?206:818,187+c),o.rotate(t<0?-2.303:-.796),o.beginPath(),o.moveTo(-111,0),o.lineTo(98,0),o.moveTo(23,-78),o.lineTo(104,0),o.lineTo(23,78),o.lineWidth=38,o.lineJoin="miter",o.stroke(),o.restore();for(let c=0;c<7e3;c++){o.fillStyle=i()>.45?"#75381387":"#bda4745a";const h=i()*e,f=i()*l,u=Math.min(h,e-h,f,l-f),d=i()**6*(u<26?17:6);o.fillRect(h,f,d*.79,d),d>2.4&&(o.fillStyle="#161715da",o.fillRect(h,f,.42*d,.46*d))}}));return n.own(new Nt({color:16774630,map:a,emissive:16776693,emissiveMap:a,emissiveIntensity:.704,metalness:.32,roughness:.51}))}const ee=new WeakMap;function Rs(n,s){return ee.has(n)||ee.set(n,{steel:O(n,13020539,s),iron:O(n,5850938,s),sheets:new Map}),ee.get(n)}function Ws(n,s,t,a,o,e){const{track:l,k:i,stage:p}=n,r=_(s);l.put(r,t,1.166*o,4.04,o),r.rotation.order="YXZ",r.rotation.x=-.189,r.rotation.z=-.023*Math.sin(t*.97);const c=Rs(i,p.weathering),{steel:h,iron:f}=c,u=a+":"+Math.sign(e);c.sheets.has(u)||c.sheets.set(u,Pe(i,a,e));const d=3.57,v=1.36;i.box(r,f,d+.136,v+.137,.147,0,0,0,.068),i.box(r,h,d+.067,v+.067,.123,0,0,.042,.061),i.plane(r,c.sheets.get(u),d,v,0,0,.107);const m=n.ride.from.name,w=l.dir(t-16).x-l.dir(t).x,g=m+":"+Math.sign(w);c.sheets.has(g)||c.sheets.set(g,Pe(i,m,w)),i.plane(r,c.sheets.get(g),d,v,0,0,-.077).rotation.y=j,i.cyl(r,f,.078,.078,d+.914,0,1.112,0,16).rotation.z=j/2;for(const k of[-1,1]){const z=k*1.312;i.cyl(r,h,.061,.061,2.925,z,2.18,-.154,16),i.box(r,f,.17,.686,.172,z,.872,.071,.035),i.cyl(r,h,.129,.129,.198,z,1.114,0,16).rotation.z=j/2,i.cyl(r,f,.113,.113,.174,k*2.146,1.114,0,16).rotation.z=j/2;for(const x of[.621,.858,1.087])i.cyl(r,h,.041,.039,.084,z,x,.148,6).rotation.x=j/2;for(const x of[-.575,.575])i.cyl(r,f,.048,.048,.02,k*1.732,x,.111,16).rotation.x=j/2,i.cyl(r,h,.038,.038,.048,k*1.732,x,.12,6).rotation.x=j/2;for(let x=0;x<6;x++)i.ball(r,h,.016,.016,.012,x*.61-1.535,.69*k,.108,7)}}function Bs(n){const{k:s,stage:t}=n;return Ds(n,{iron:O(s,5723729,t.weathering),brass:O(s,12417344,t.weathering),black:O(s,3486769,t.weathering,1,.63),zinc:O(s,9735549,t.weathering,1,.39)})}function Ns(n,s){const{scene:t,k:a,track:o}=n,l=(Math.sign(s.x)||1)*3.416,i=s.x-l,p={time:{value:0},target:{value:i},rider:{value:n.stage.mole.root.position}},r=st(81+Math.round(s.s*37)),c=a.own(new Mt),h=[];for(let k=0;k<(n.stage.low?640:1740);k++)h.push(r(),r(),r());c.setAttribute("position",new pt(h,3));const f=`
    uniform float time, target;
    uniform vec3 rider;
    // A view-dependent clear patch around the rider only when a plume is
    // between the skater and the actual eye (also works for reverse photos).
    float sight(vec3 world){
      vec3 axis=rider+vec3(0.,.734,0.)-cameraPosition;
      vec3 eye=world-cameraPosition;
      float t=dot(eye,axis)/max(.01,dot(axis,axis));
      float offaxis=length(eye-axis*t);
      float cover=1.-smoothstep(.51,1.31,offaxis);
      return 1.-.873*cover*(1.-smoothstep(.917,1.14,t));
    }
    vec3 plume(float q){
      return vec3(target*q,.14+.394*q-3.421*q*q,0.);
    }`,u=a.own(new H({transparent:!0,depthWrite:!1,blending:dt,uniforms:p,vertexShader:f+`
      varying float alpha,lit;
      void main(){
        float f=position.x;
        float r=position.y, spin=position.z;
        float q=fract(time*(1.13+r*.37)+fract(f*2.));
        vec3 p=plume(q);
        float a=spin*6.283+time*1.1;
        float size=mix(.211,.697,q*q)*(.75+.57*r);
        p.x+=size*cos(a);
        p.z+=size*sin(a);
        p.y+=q*size*.071;
        if(f>.5){
          p=plume(1.);
          p.x+=(.126+1.07*q)*cos(a)*r+.387*sign(target)*q;
          p.z+=(.131+1.346*q)*sin(a)*r;
          p.y+=.043+(4.*q*(1.-q))*(.067+.67*r*r);
        }
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((10.4+31.*pow(spin,5.))/max(.01,-eye.z),1.,17.);
        lit=spin;
        alpha=clamp(.77-(-eye.z)*.018,.0,.69)*(.524+.82*r)*smoothstep(.29,1.75,-eye.z);
        alpha*=sight((modelMatrix*vec4(p,1.)).xyz);
        if(f>.5)alpha*=1.-q*q;
      }`,fragmentShader:`
      varying float lit,alpha;
      void main(){
        float rad=length(gl_PointCoord-.5);
        float rim=exp(-27.*abs(rad-.33));
        float glint=1.-smoothstep(.04,.224,length(gl_PointCoord-vec2(.341,.302)));
        float a=(.782*rim+.79*glint+.31)*(1.-smoothstep(.319,.51,rad));
        gl_FragColor=vec4(.741,.876,.989,alpha*a*(.36+.71*lit));
        ${X}
      }`})),d=new qt(c,u);o.put(d,s.s,l,2.91),d.frustumCulled=!1,t.add(d);const v=a.own(new fo(1,1,38,56)),m=a.own(new H({depthWrite:!1,transparent:!0,side:G,uniforms:p,forceSinglePass:!0,vertexShader:f+`
      varying vec2 st;
      varying vec3 normalW,coord;
      void main(){
        st=uv;
        float q=uv.y;
        float spin=uv.x*6.283185;
        float flow=q-time*1.19;
        vec3 tangent=normalize(vec3(target,.394-6.842*q,0.));
        vec3 u=normalize(vec3(-tangent.y,tangent.x,0.));
        vec3 normal=u*cos(spin)+vec3(0.,0.,1.)*sin(spin);
        // A compact neck followed by an aerated fan as the water falls.
        float radius=.238-.107*q+.169*q*q*q;
        float skin=.011*sin(3.*spin+flow*12.)+.017*cos(7.*spin+flow*3.45)+.009*sin(q*36.-11.*time);
        radius+=skin*(.54+2.57*q)+.047*q*q*cos(11.*spin+flow*17.);
        radius+=q*(.027*sin(spin*12.+flow*27.)+.017*cos(spin*4.+flow*62.));
        vec3 p=plume(q)+radius*normal;
        p.z+=sin(15.*flow+sin(3.11*time))*.043*q;
        coord=(modelMatrix*vec4(p,1.)).xyz;
        normalW=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,fragmentShader:f+Q+`
      varying vec2 st;
      varying vec3 normalW,coord;
      void main(){
        vec2 uv=vec2(st.x*38.,st.y*6.1-time*7.8);
        float flow=noise(uv*vec2(.51,1.21))*1.81;
        float f=noise(uv+flow)*.48+.33*noise(uv*2.48+flow)+.19*noise(uv*vec2(5.,4.));
        vec3 view=normalize(cameraPosition-coord);
        vec3 facet=normalize(cross(dFdx(coord),dFdy(coord)));
        vec3 n=normalize(normalW);
        if(dot(facet,n)<0.)facet=-facet;
        n=normalize(n+facet*.51+.23*vec3(f-.54,flow-.94,.47-f));
        vec3 sky=reflect(-view,n);
        float rim=pow(max(.0,1.-abs(dot(n,view))),2.);
        float line=pow(max(.0,1.-abs(sky.y-.41)),9.);
        float rivulet=pow(max(0.,.5+.5*cos(113.1*st.x+f*5.21+st.y*2.86)),7.);
        float bubbles=smoothstep(.61,.849,f+.193*st.y*st.y);
        float lit=pow(max(.0,sky.y),4.)+.67*line;
        vec3 col=mix(vec3(.014,.067,.098),vec3(.207,.427,.571),clamp(f*.61+rim*.48+lit,0.,1.));
        col+=vec3(.373,.524,.661)*rivulet*(.287+rim*.64);
        col+=vec3(.713,.85,.94)*bubbles*(.51+.55*st.y);
        col+=vec3(.869,.945,1.)*(.337*line+lit*.436);
        col+=vec3(.976,.486,.156)*pow(max(.0,1.-abs(sky.y+.14)),26.)*.63;
        float dist=length(cameraPosition-coord);
        float fade=(1.-smoothstep(32.,44.,dist))*smoothstep(.31,2.83,dist)*sight(coord);
        gl_FragColor=vec4(col,fade*min(.93,.369+f*.237+bubbles*.252+rim*.183+lit*.153));
        ${X}
      }`})),w=Y(d,v,m);w.frustumCulled=!1;const g=qs(a,d,i,f,p);return{p:d,foam:g}}const{sin:ft,cos:zt}=Math;function Es(n,s){const t=_(s),a=[],o=n.mat(1136474,.174,.71),e=n.lit(6679513,1.711),l=n.mat(1447950,.167,.58);n.ball(t,o,.021,.019,.047,0,0,0,16);for(let r=0;r<8;r++)n.cyl(t,o,.009,.011,.026,0,.007+r*.003,.059+.022*r,9).rotation.x=1.423,n.cyl(t,e,.011,.011,.006,0,.009+r*.003,.066+.022*r,9).rotation.x=1.42;const i=n.own(new l0({color:15138815,opacity:.46,metalness:.26,roughness:.128,clearcoat:.836,emissive:8777471,emissiveIntensity:.8,transparent:!0,depthWrite:!1,side:G})),p=n.lit(8635844,.933);for(const r of[-1,1]){n.ball(t,l,.018,.021,.022,.013*r,0,-.052),n.ball(t,e,.008,.008,.011,.02*r,.007,-.063);for(let h=0;h<3;h++){const f=M(0,-.011,-.033+h*.026),u=M(.031*r,-.028,f.z-.016);n.bar(t,l,.0021,f,u,4),n.bar(t,l,.0017,u,M(.011*r,-.052,f.z-.023),4)}const c=_(t,0,.003,0);a.push(c);for(let h=0;h<2;h++){const f=_(c,0,0,h===0?-.019:.001);f.rotation.y=r*(h===0?.13:-.339),n.ball(f,i,.133,.004,.027,.134*r,0,0,19),n.tube(f,p,.0018,[M(0,0,0),M(r*.126,.005,-.025),M(r*.245,.003,-.016),M(r*.262,.002,0)],4,16),n.bar(f,p,.001,M(0,.005,0),M(r*.239,.005,.009),5);for(let u=1;u<8;u++)n.bar(f,p,83e-5,M(.031*u*r,.004,-.02),M((.031*u+.03)*r,.004,.017),4)}n.batch(c,!1)}return n.glow(t,"#40fcff",0,0,0,.29,.21,.53),(r,c,h)=>{const f=1-h;t.position.copy(c).add(M(.025+f*(.274+.171*ft(r*2.43)),.053+f*(.093+.113*zt(r*3.58)),.013+f*.23*ft(4.29*r))),t.rotation.set(.209*f+.088,-.744-.321*zt(r*2.43),.217*f*ft(2.43*r)),a.forEach((u,d)=>u.rotation.z=(d?1:-1)*(.114+.632*(.348+.649*f)*ft(62.86*r)))}}function Ls(n,s,t){const a=_(t),o=s.sources,e=n.own(new H({side:G,uniforms:{tile:{value:o.bluestone},wear:{value:o.steel},weathering:{value:s.weathering}},vertexShader:`varying vec3 pt,orient;
      void main(){
        vec4 p=vec4(position,1.);
        orient=normal;
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
          orient=transpose(inverse(mat3(instanceMatrix)))*normal;
        #endif
        orient=normalize(mat3(modelMatrix)*orient);
        pt=(modelMatrix*p).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
      }`,fragmentShader:`
      varying vec3 pt,orient;
      uniform sampler2D tile,wear,weathering;
      ${Q}
      ${Oo}
      void main(){
        float a=atan(pt.z,pt.x);
        vec2 uv=vec2(a*2.171,pt.y);
        vec3 grit=texture2D(tile,uv*.23).rgb;
        vec3 oxide=texture2D(wear,uv*.176).rgb;
        vec3 crust=texture2D(weathering,uv*vec2(.491,.5)).rgb;
        vec3 flow=texture2D(weathering,uv*vec2(.726,.296)+.413).rgb;
        vec3 V=normalize(cameraPosition-pt);
        vec3 n=normalize(orient);
        if(dot(V,n)<.0)n=-n;
        float age=noise(uv*1.73)*.41+noise(uv*5.41)*.35+crust.g*.24;
        float dry=.63*crust.b+.37*noise(uv*vec2(14.12,1.564));
        float drip=smoothstep(.421,.832,.66*flow.b+.42*dry+.09*crust.r);
        float moss=smoothstep(.476,.752,age+.162*drip);
        float band=min(abs(pt.y-3.003),abs(mod(pt.y-.819+.561,1.122)-.561));
        float joint=abs(mod(pt.y+.143,.286)-.143);
        float seam=1.-smoothstep(.003,.035,joint);
        float wet=clamp(.093+.225*crust.g+.58*drip+.24*flow.b+.19*seam,0.,.98);
        float height=grit.r*.012+crust.g*.0038+crust.r*.0032+drip*.00081-.0039*seam;
        vec3 N=relief(pt,n,height*(1.-.57*drip));
        vec3 R=reflect(-V,N);
        float strata=.611*crust.r+.24*flow.r+.149*age;
        vec3 stone=vec3(.073,.092,.104)+grit*.486+oxide*.275;
        stone*=.515+.93*strata;
        stone=mix(stone,vec3(.033,.073,.029)*(.36+.91*dry),moss*.813);
        stone*=1.-.367*wet-.359*seam;
        float high=smoothstep(-.74,3.51,pt.y);
        float key=pow(high,2.77);
        float k=pow(max(.0,dot(normalize(pt.xz),normalize(vec2(.51,-.81)))),2.1);
        float lip=.613+.54*max(0.,N.y);
        vec3 sky=vec3(.443,.704,1.);
        vec3 rgb=stone*lip*(vec3(.116,.181,.258)+key*sky*3.76*(.51+wet)*(.256+k));
        float top=pow(max(.0,R.y),6.)*.25;
        float streak=pow(max(.0,1.-abs(R.y-.84)),16.)*.091;
        float fresnel=pow(1.-clamp(dot(N,V),0.,1.),4.);
        rgb+=sky*wet*(top+streak+fresnel*.18)*(.333+key)*(.337+.731*strata);
        vec3 bulb=vec3(-1.694,1.413,-.664)-pt;
        float d2=dot(bulb,bulb);
        float lambert=max(0.,dot(N,normalize(bulb)));
        float spec=pow(max(.0,dot(R,normalize(bulb))),27.);
        rgb+=vec3(.99,.437,.118)*(.061*lambert+.027+spec*.319*wet)/(.23+d2*1.09);
        float shade=1.-.418*exp(-abs(band-.019)*11.3);
        // Brackets and rails darken the brick directly behind them.
        float shadow=exp(-abs(abs(pt.x)-.371)*9.6)*smoothstep(1.6,2.,-pt.z);
        rgb*=shade*(1.-.48*shadow);
        gl_FragColor=vec4(rgb,1.);
        ${X}
      }`})),l=n.mat(1513241,.79,.13),i=st(9357),p=n.cyl(a,l,2.308,2.308,8.012,0,-.812,0,76,!0);p.material.side=Io;const r=24;for(let f=-8;f<12;f++)for(let u=0;u<r;u++){const d=(u+.5*(f%2))*N/r,v=2.246+.029*i(),m=n.box(a,e,.579,.274,.172,v*ft(d),.286*f-.148,v*zt(d),.022);m.rotation.y=d}const c=a.children.filter(f=>f instanceof me&&f!==p),h=n.own(new ho(c[0].geometry,e,c.length));return c.forEach((f,u)=>{f.updateMatrix(),h.setMatrixAt(u,f.matrix),f.removeFromParent()}),a.add(h),n.ring(a,s.paint.iron,2.19,.151,0,3.118,0,96).rotation.x=j/2,a}function*Is(n,s){const t=_(s),a=n.mat(3419157,.77,.04),o=st(8045),e=[],l=[],i=[],p=[4742681,7506715,3628583,4351258,2445609,4552988,9608227].map(f=>new Et(f));for(let f=0;f<127;f++){f&&f%32===0&&(yield);const u=f*2.399,d=Math.abs(ft(u*.5-j*.5));if(d<.196&&o()>.131||ft(u)>.298&&ft(u)<.925&&zt(u)<-.267)continue;const v=zt(u)>.43&&ft(u)>-.19&&ft(u)<.83,m=4+Math.floor((d<.21?4:32)*o()**2),w=[];for(let g=0;g<=m;g++){const k=1.774+.234*ft(.0145*g+f*1.67)-.193*Math.exp(-g*.38),z=u+.061*ft(g*.287+2.33*f),x=M(k*ft(z),3.476-g*.119+.221*ft(f*5.473),k*zt(z));w.push(x);for(let y of[-1,1]){const b=.088+.13*o(),S=b*(.168+o()*.204),P=z+.971*y+.63*o(),T=x.clone().add(M(-b*ft(P),-.049-o()*.169,-b*zt(P))),C=M(zt(P),o()-.58,-ft(P)),A=e.length/3,$=p[Math.floor(o()*p.length)];if(!(v&&g>10))for(let F=0;F<=6;F++){const R=F/6,B=x.clone().lerp(T,R);B.y+=.046*ft(R*j);const q=S*ft(Math.pow(R,.721)*j)**.761;for(const D of[-1,0,1]){const W=B.clone().addScaledVector(C,D*q);D&&(W.y-=q*.34),e.push(...W.toArray());const I=.426+.661*R+(D===0?.274:.081*D);i.push($.r*I,$.g*I,$.b*I)}if(F){const D=A+3*F;l.push(D-3,D,D+1,D+1,D-2,D-3,D-2,D+1,D+2,D+2,D-1,D-2)}}}}v&&w.splice(11),n.tube(t,a,.006,w,5,w.length*2)}yield,n.batch(t,!1);const r=n.own(it(e,void 0,l));r.setAttribute("color",new pt(i,3));const c=n.own(new Nt({vertexColors:!0,roughness:.49,metalness:.092,side:G})),h={value:0};return c.onBeforeCompile=f=>{f.uniforms.wind=h,f.vertexShader=`uniform float wind;
`+f.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      transformed.x+=.014*sin(1.274*wind+position.y*3.44+position.z*1.79);
      transformed.y+=.006*sin(1.937*wind+position.z*4.31);`)},Y(t,r,c),h}function Ys(n,s,t,a,o){const e=_(s),l=t.paint,i=O(n,6510666,t.weathering,1.14,.68),p=O(n,9328169,t.weathering,1.03,.72),r=O(n,9674410,t.weathering,.842,.36);for(let d of[-1,1]){n.cyl(e,i,.055,.055,7.2,d*.373,-.233,-1.814,21);for(let v=-2;v<=4;v++)n.cyl(e,p,.068,.07,.076,d*.373,.17+v*.69,-1.814,18),n.bar(e,i,.047,M(d*.373,.17+v*.69,-1.814),M(d*.395,.17+v*.69,-2.16))}for(let d=-9;d<=12;d++){const v=.207+d*.272;n.bar(e,r,.036,M(-.42,v,-1.812),M(.42,v,-1.812),16)}for(const d of[-1.43,-.306,.819,1.939,3.003]){n.ring(e,i,2.107,.039,0,d,0,72).rotation.x=j/2;for(let v=0;v<23;v++){const m=v*N/23,w=_(e,2.081*ft(m),d,2.081*zt(m));w.rotation.y=m,n.box(w,p,.112,.215,.072,0,0,0,.016);for(const g of[-.074,.074])n.cyl(w,i,.022,.023,.026,0,g,-.042,6).rotation.x=j/2}}for(const d of[-.892,-.748,1.122,1.454,1.577,2.659]){const v=ft(d)*1.936,m=-zt(d)*1.936,w=.087+.032*ft(d*5.14);n.cyl(e,i,w,w,6.815,v,-.214,m);for(let g=-4;g<=4;g++){const k=g*.664+.223*zt(d);n.cyl(e,p,w+.022,w+.022,.174,v,k,m,18),n.cyl(e,r,w+.032,w+.032,.035,v,k-.041,m,18),g%2===0&&n.bar(e,i,.033,M(v,k,m),M(v*1.134,k,m*1.134))}}const c=_(e,-1.694,1.413,-.664);n.bar(c,i,.032,M(-.389,.183,-.16),M(0,.183,0)),n.cyl(c,n.lit(16763783,4.77),.078,.082,.274,0,0,0,14);for(const d of[-1,1])n.cyl(c,i,.116,.12,.061,0,d*.151,0,14),n.ring(c,p,.096,.009,0,d*.066,0,16).rotation.x=j/2;for(let d=0;d<8;d++)n.cyl(c,i,.007,.006,.316,.099*ft(N*d/8),0,.099*zt(N*d/8),5);n.glow(s,"#ffbf59",-1.613,1.41,-.577,.773,.809,.329);const h=_(e,-1.154,1.527,-1.114);h.rotation.y=.418,n.cyl(h,i,.152,.157,.091,0,0,-.246,20).rotation.x=j/2,n.cyl(h,p,.137,.143,.041,0,0,-.193,20).rotation.x=j/2,n.cyl(h,r,.089,.109,.099,0,0,-.135,12).rotation.x=j/2;for(let d=0;d<8;d++){const v=N*d/8;n.cyl(h,r,.012,.015,.053,.117*ft(v),.117*zt(v),-.184,6).rotation.x=j/2}n.cyl(h,i,.051,.042,.48,0,0,-.144).rotation.x=j*.5,n.ring(h,p,.244,.029,0,0,.024,44),n.cyl(h,l.aged,.041,.053,.06,0,0,.118,6).rotation.x=j*.5;for(let d=0;d<6;d++)n.bar(h,p,.018,M(0,0,.064),M(.24*ft(d*j/3),.24*zt(d*j/3),.024));n.batch(e,!1);const f=_(s,1.142,1.817,-1.3);f.rotation.y=-.21,n.box(f,i,.908,.481,.056,0,0,0,.031);const u=n.own(kt(768,384,(d,v,m)=>{d.fillStyle="#112d31",d.fillRect(0,0,v,m),d.strokeStyle="#efc36f",d.lineWidth=6,d.strokeRect(13,13,v-26,m-26),d.textAlign="center",d.fillStyle="#ffcd77",d.font='600 49px "PingFang SC","Microsoft YaHei",sans-serif',d.fillText(o.country+"  ·  "+o.lids[a],384,85,584),d.fillStyle="#fff0bf",d.font='bold 118px "Songti SC","PingFang SC",serif',d.fillText(o.name.length<=3?[...o.name].join(" "):o.name,384,218,680),d.font='bold 57px "DIN Alternate",sans-serif',d.fillText(o.en.toUpperCase()+"   /   "+a,384,305,684)}));n.plane(f,n.own(new Nt({map:u,emissiveMap:u,emissive:16760950,emissiveIntensity:.57})),.865,.437,0,0,.032);for(let d of[-1,1])for(let v of[-1,1])n.cyl(f,l.aged,.016,.019,.027,d*.385,v*.172,.04,6).rotation.x=j*.5;for(const d of[-1,1])n.cyl(f,i,.028,.036,.842,.285*d,0,-.435,10).rotation.x=j/2,n.box(f,p,.126,.34,.038,.285*d,0,-.049);return n.batch(f,!1),f}function Os(n,s){const t=st(2178),a=[],o=[],e=[];for(let h=0;h<34;h++){const f=-.81+t()*1.85,u=.45-.71*t(),d=h===0?1.549:t()**3*.22+.031;for(let v=0;v<=8;v++){const m=v*j*.25,w=a.length/3;for(const g of[0,1]){const k=d*(g?1.86:1);a.push(f*1.14+k*ft(m)+g*.264,3.48-g*5.37,u+k*zt(m)-g*2.835),o.push(g,h===0?.044:.0147)}v&&e.push(w-2,w-1,w,w-1,w+1,w)}}const l={value:0},i=n.own(new H({uniforms:{time:l},transparent:!0,side:G,forceSinglePass:!0,depthWrite:!1,blending:dt,vertexShader:`varying vec2 st;varying vec3 dust;
    void main(){st=uv;dust=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float time;varying vec2 st;varying vec3 dust;
    ${Q}
    void main(){
      float q=noise(dust.xy*4.6+vec2(0.,time*.484));
      float amount=st.y*(.74+.427*q)*pow(max(0.,1.-st.x),2.46);
      gl_FragColor=vec4(.68,.87,1.28,amount);
      ${X}
    }`}));Y(s,n.own(it(a,o,e)),i);const p=[];for(let h=0;h<788;h++)p.push(t(),t(),t());const r=n.own(new Mt);r.setAttribute("position",new pt(p,3));const c=new qt(r,n.own(new H({uniforms:{time:l},transparent:!0,depthWrite:!1,blending:dt,vertexShader:`uniform float time; varying float shine;
    void main(){
      float y=fract(position.y+time*(.041+position.z*position.z*.27));
      vec3 p=vec3((position.x-.5)*3.98+.04*sin(2.1*time+position.y*15.),3.74-5.17*y,position.z*3.447-2.038);
      vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;
      gl_PointSize=clamp((3.+6.*position.x)/max(.211,-q.z),1.,28.);
      shine=(1.-y*.86)*(.147+.76*pow(position.y,4.))*smoothstep(.08,.644,-q.z);
    }`,fragmentShader:`varying float shine;
    void main(){
      vec2 p=gl_PointCoord-.5;
      gl_FragColor=vec4(.761,.89,1.,shine*exp(-15.*dot(p,p)));
      ${X}
    }`})));return c.frustumCulled=!1,s.add(c),l}function Us(n,s,t,a){const o=_(s),e=n.mat(7884856,.41,.59),l=n.mat(12619856,.31,.72);for(const p of[-.33,.33])n.box(o,e,.037,.79,.043,p,0,-.046),n.cyl(o,e,.016,.018,.66,p,.69,-.053,10),n.cyl(o,l,.028,.028,.062,p,.375,-.053,10),n.bar(o,e,.023,M(p,1,-.053),M(p,1,-.69));const i=a.map((p,r)=>{const c=r===0?.174:-.174,h=d=>G0(n,d.name,r===1,t.area===d.area?"":d.country),f=n.own(new wt({map:h(p),color:16050894}));n.box(o,e,1.04,.332,.05,0,c,-.009,.016);const u=n.plane(o,f,1.012,.311,0,c,.018);for(const d of[-.461,.461])n.cyl(o,l,.014,.015,.015,d,c,.023,8).rotation.x=j/2;return{face:u,set(d){p!==d&&(p=d,f.map?.dispose(),f.map=h(d))},highlight(d){f.color.setScalar(d?1.58:1.21)}}});return{mount:o,signs:i}}class Ro{constructor(s,t,a){V(this,"stage");V(this,"city");V(this,"well");V(this,"k",new Yo);V(this,"scene",new Eo);V(this,"optics",{blur:3.036,focus:2.6,exposure:1.121,shadows:!0,occlusion:.78});V(this,"fly");V(this,"wind");V(this,"plate");V(this,"arrows");V(this,"motes");V(this,"t",0);V(this,"sun",new so(16768925,2.33));this.stage=s,this.city=t,this.well=a}directions(s){this.well==="A"&&(this.arrows??(this.arrows=Us(this.k,this.scene,this.city,s)),this.arrows.signs.forEach((t,a)=>t.set(s[a])))}project(s){if(!this.arrows||!s.length)return;const t=this.stage.camera;this.arrows.signs.forEach(({face:a,highlight:o},e)=>{const l=s[e];if(!l)return;const i=M(0,0,0).applyMatrix4(a.matrixWorld).project(t),p=M(-.5,0,0).applyMatrix4(a.matrixWorld).project(t),r=M(.5,0,0).applyMatrix4(a.matrixWorld).project(t),c=M(0,.5,0).applyMatrix4(a.matrixWorld).project(t),h=f=>Math.round(f)+"px";l.style.left=h((1+i.x)*innerWidth/2),l.style.top=h((1-i.y)*innerHeight/2),l.style.width=h(Math.abs(r.x-p.x)*innerWidth/2),l.style.height=h(Math.abs(c.y-i.y)*innerHeight*.98),l.style.rotate=Math.round(Math.atan2((p.y-r.y)/t.aspect,r.x-p.x)*180/j)+"deg",o(l.matches(":hover"))})}static*prepare(s,t,a){const o=new Ro(s,a,t);let e=!1;try{return yield*o.populate(t,a),e=!0,o}finally{e||o.dispose()}}static create(s,t,a){const o=Ro.prepare(s,t,a);let e=o.next();for(;!e.done;)e=o.next();return e.value}*populate(s,t){const{k:a,scene:o,sun:e,stage:l}=this;Xe(o,l,a),Ls(a,l,o),yield,this.plate=Ys(a,o,l,s,t),this.fly=Es(a,o),yield,this.wind=yield*Is(a,o),this.motes=Os(a,o);const i=new St(16756822,5.69,5.78);i.position.set(-1.396,1.446,-.379);const p=new St(9358591,2.84,5);p.position.set(.877,1.824,.999);const r=new St(12904959,9.92,5.12);if(t.name==="杭州"&&(r.color.set(16769195),p.color.set(6218965),i.color.set(15759678),e.color.set(16758902),e.intensity=3.1),!["杭州","苏州"].includes(t.name)){const h=pe(t);r.color.set(h.sky),p.color.set(h.sky),i.color.set(h.glow),e.color.set(h.sky).lerp(new Et(16767660),.55),t.name==="蒙特利尔"&&(r.color.set(6741247),i.color.set(9929983)),t.name==="马拉喀什"&&(e.color.set(16759123),r.color.set(16768387))}r.position.set(.711,2.791,-1.016);const c=new St(16763257,1.49,2.87);c.position.set(1.417,1.447,-1.311),e.position.set(.054,5.76,-2.361),e.target.position.set(0,.567,-1.477),e.castShadow=!0,Object.assign(e.shadow.camera,{left:-2.6,right:2.6,top:2.59,bottom:-2.59,near:.22,far:9.38}),e.shadow.camera.updateProjectionMatrix(),e.shadow.normalBias=.005,e.shadow.bias=-19e-5,e.shadow.mapSize.set(1024,1024),o.add(i,p,r,c,e,e.target,new No(12838655,7225638,.677))}update(s){const{stage:t}=this,{camera:a,mole:o}=t,e=this.t+=s;this.wind.value=this.motes.value=e,this.scene.environmentIntensity=.181;const l=.5+.5*ft(e*1.246-.744);o.root.position.set(.018,.056,-1.424),o.root.rotation.y=-.032;const i=o.ladder(e,l);this.fly(e,i,E(.41,.91,l));const p=J((1.49-a.aspect)/.93,0,1),r=t.settings.gentle?1:E(0,1.7,e),c=t.settings.gentle?0:.097*ft(.536*e);a.position.set(ot(.449,.755,r)+c,.329+.044*r,1.347-.416*r+.446*p);const h=M(.077+.165*p,1.495+.031*l-p*.278,-1.414);if(this.plate.position.set(1.142-.34*p,1.842+.255*p,-1.3-.36*p),this.plate.scale.setScalar(1-.271*p),this.arrows){const{mount:f}=this.arrows;f.position.set(-.83+.77*p,2.32+.3*p,-1.111-.554*p),f.rotation.set(.15,.45-.25*p,0),f.scale.setScalar(.94-.21*p)}a.lookAt(h),a.fov=51.37+p*13+2*(1-r),this.optics.focus=a.position.distanceTo(h)-.115}reflective(s){s.shadowMap.needsUpdate=!0}dispose(){this.sun.shadow.dispose(),this.k.dispose(),this.scene.clear()}}class Na{constructor(s,t,a){V(this,"stage");V(this,"count");V(this,"city");V(this,"stop");V(this,"street");V(this,"cancel");V(this,"tasks");V(this,"queue",()=>{const s=()=>{if(this.cancel=void 0,!this.stage.renderer.getContext().isContextLost())try{this.tasks.next().done||this.queue()}catch{this.dispose()}};if(typeof requestIdleCallback=="function"){const t=requestIdleCallback(s,{timeout:280});this.cancel=()=>cancelIdleCallback(t)}else{const t=setTimeout(s,108);this.cancel=()=>clearTimeout(t)}});this.stage=s,this.count=t,this.city=a,this.tasks=this.prepare();const o=setTimeout(this.queue,1250);this.cancel=()=>clearTimeout(o)}*prepare(){const s=this.stage;for(this.stop=yield*Ro.prepare(s,"A",this.city),yield,s.compileAhead(this.stop),yield;!s.quay(this.city).ready||!s.preparedActors;)yield;s.cast,yield;const t=new I0(new Y0(this.city),"A");this.street=new xs(s,t,this.count),yield,s.compileAhead(this.street)}arrive(){this.cancel?.(),this.cancel=void 0,this.tasks.return(void 0);const s=this.stop;return this.stop=void 0,s}takeStreet(s){const t=this.street;if(s===this.count)return this.street=void 0,t}dispose(){this.arrive()?.dispose(),this.street?.dispose(),this.street=void 0}}const je=M(0,1,0),Ao=16.4,Gt=17.5,lo=104,Je=lo+Math.hypot(N*Ao,Gt),Wo=M(Ao,-Gt*.5,-lo);class Xs{constructor(s){V(this,"type");V(this,"art");V(this,"lake");V(this,"inlet",48);V(this,"outlet",324);V(this,"opens",1/0);V(this,"closes",-1/0);V(this,"curve");V(this,"zero",42);V(this,"len");this.lake=s.silkRoute;const t=[],a=s.kind==="junction"?0:s.kind==="link"?1:.5,o=9,e=this.art=ks(s);if(this.type=e.chamber,this.type==="vortex"){this.opens=86,this.closes=226;for(let l=-42;l<lo;l+=2)t.push(M(0,0,-l));for(let l=0;l<=72;l++){const i=l/72*N;t.push(M(Ao*(1-Math.cos(i)),-Gt*l/72,-lo-Ao*Math.sin(i)))}for(let l=2;l<s.length-Je+115;l+=2)t.push(M(0,-Gt,-lo-l))}else if(this.type!=="standard"){const l=86+e.route%4*12,i={hall:[74,258],gallery:[20,Math.floor((s.length-29)/2)*2],pump:[116,236],glacier:[l,l+132],grove:[l,l+120],arcade:[l+12,l+156],quarry:[l,l+120],lock:[l+16,l+112],shipyard:[l,l+144],oculus:[l,l+120],organ:[l,l+132]};[this.opens,this.closes]=i[this.type];const p=this.type==="hall"||this.type==="gallery";for(let r=-42;r<s.length+112;r+=3){const c=r-this.opens,h=J(Math.max(this.opens-r,r-this.closes)/56,0,1),f=p?0:7.14*Math.sin(c*.045)**2*Math.sin(c*.023+e.route)*h**2;t.push(M(f,0,-r))}}else for(let l=-5;l<Math.ceil((s.length+115)/o);l++){const i=l*o,p=this.lake?7.9*Math.sin(i*.043)+2.18*Math.sin(i*.069+1.182):e.legacy?a*(8.5*Math.sin(i*.038)+5.65*Math.sin(i*.061+.23)):a*(8.5*Math.sin(i*.038*e.a.curve+e.route*.61)+5.26*Math.sin(i*.059*e.b.curve+e.route*.37));t.push(M(p,0,-i))}this.curve=new po(t,!1),this.curve.arcLengthDivisions=1900,this.len=this.curve.getLength()}glass(s){return this.lake&&s>=this.inlet&&s<this.outlet}lakeLight(s){if(!this.lake)return 0;const t=J(Math.min(s-this.inlet+7,this.outlet-s+7)/22,0,1);return t*t*(3-2*t)}get basin(){return this.type==="hall"||this.type==="glacier"||this.type==="grove"||this.type==="quarry"||this.type==="arcade"||this.type==="lock"||this.type==="shipyard"||this.type==="oculus"||this.type==="organ"}inside(s){return s>this.opens&&s<this.closes}daylight(s){return J(Math.min(s-this.opens,this.closes-s)/14,0,1)}at(s){return this.curve.getPointAt(J((this.zero+s)/this.len,0,1))}dir(s){return this.curve.getTangentAt(J((this.zero+s)/this.len,0,1))}basis(s){const t=this.at(s),a=this.dir(s),o=a.clone().cross(je).normalize();return{p:t,forward:a,right:o,xy:(e,l)=>t.clone().addScaledVector(o,e).addScaledVector(je,l)}}put(s,t,a,o,e=1){const l=this.basis(t);return s.position.copy(l.xy(a,o)),s.rotation.y=Math.atan2(-l.forward.x*e,-l.forward.z*e),s}}const Zs=`
 vec2 drift=local*vec2(1.,-1.)+vec2(0.,now*(.38+fast*3.11));
 drift.x+=sin(s*.76+1.17*now)*(.019+.083*fast)+sin(s*.19)*.19;
 float gyre=noise(drift*vec2(2.72,1.23));
 float sheet=noise(drift*vec2(5.07,2.34)+vec2(gyre,-now))*.41+noise(drift*vec2(12.,3.8)+gyre)*.24+.35*gyre;
 float whorl=noise(drift*vec2(9.2,14.3)+sheet*2.);
 float riverFoam=smoothstep(.51,.824,.58*sheet+.22*whorl+.2*grit);
 vec2 distortion=(vec2(gyre,sheet)-.5)*vec2(.038,.126)+wet*.012;
 vec3 reflection=simple?reflected:texture2D(reflectTex,clamp(proj+distortion*(.59+1.73*fast),.002,.998)).rgb;
 vec3 below=mix(vec3(.047,.026,.011),vec3(.009,.054,.061),fast);
 vec3 light=mix(vec3(1.,.46,.138),vec3(.149,.611,.742),fast);
 vec3 deep=mix(below,reflection*(.83+sheet*.35),.296+.573*fresnel);
 float riverBank=smoothstep(1.53,3.54,abs(local.x));
 float stripe=1.-smoothstep(.012,.055,abs(abs(local.x)-1.54));
 deep+=light*(.041+.46*riverFoam)*(.33+.76*riverBank);
 deep+=vec3(.69,.89,1.)*fast*fast*(.27+riverBank*1.77)*riverFoam*(.27+1.21*grit);
 deep+=.121*stripe*light;
 base=mix(base,deep,.63+.36*riverBank);
 base*=mix(vec3(1.29,.857,.643),vec3(.588,.986,1.213),fast);
`,Hs=`
 // Voronoi edge distance, perturbed on three scales for eroded sun-baked clay.
 vec2 clay=local*2.2+vec2(.34*noise(local*3.33),.21*noise(local*7.35))+.134*grit;
 vec2 p=floor(clay), cell=fract(clay);
 float first=8.,second=8.,hue=0.;
 for (int u=-1;u<=1;u++)for (int w=-1;w<=1;w++){
   vec2 key=vec2(float(u),float(w));
   float id=hash(key+p);
   vec2 seed=key+.133+.734*vec2(id,hash(key+p+1.37))-cell;
   float d2=dot(seed,seed);
   if (d2<first) {second=first;first=d2;hue=id;}
   else second=min(second,d2);
 }
 float split=smoothstep(.0,.06,second-first);
 float lips=1.-smoothstep(.015,.127,second-first);
 float rill=local.x+.521*sin(s*.271)+.215*cos(s*.66)+.13*field;
 float span=.035+flow*(.91+.26*o1+.37*cos(s*.76));
 float daylight=.18+1.05*pow(.5+.5*cos((s-2.)*.523598776),2.77);
 vec3 dust=mix(vec3(.134,.045,.013),vec3(.422,.186,.067),hue);
 dust*=.38+grit*.81+field*.53;
 dust*=daylight*(.37+.73*split)*(1.+lips*.33);
 float soft=1.-smoothstep(span,span+.343,abs(rill));
 dust*=1.-soft*.51;
 vec3 waterline=mix(vec3(.048,.081,.068),reflected,.39+fresnel*.45);
 waterline+=vec3(1.,.621,.17)*daylight*(.086+smoothstep(.47,.78,foam)*.56);
 float liquid=flow*(1.-smoothstep(span*.83,span+.023,abs(rill)));
 base=mix(dust,waterline,liquid);
`,Gs=`
  float bay=smoothstep(OPEN-1.,OPEN+5.,s)*(1.-smoothstep(CLOSE-5.,CLOSE+1.,s));
  vec2 flowUV=xz+vec2(now*.273,now*.31);
  float small=noise(flowUV*vec2(7.,17.43)+o1*1.54);
  vec2 distUV=(vec2(o1,small)-.5)*vec2(.011,.026)+wet*.008;
  vec3 glimmer=simple?reflected:texture2D(reflectTex,clamp(proj+distUV,.002,.998)).rgb;
  float contour=length(vec2(mod(abs(xz.x)-8.6+6.75,13.5)-6.75,mod(-xz.y-83.+8.25,16.5)-8.25));
  float plume=exp(-max(0.,contour-2.65)*2.12)*smoothstep(3.,4.,abs(xz.x));
  float rings=.5+.5*sin((contour-now)*28.3+small*1.52);
  float rim=smoothstep(.43,.817,.63*small+.37*grit)*plume;
  vec3 sheet=mix(vec3(.018,.032,.039),glimmer,.35+.62*pow(1.-clamp(abs(E.y),0.,1.),2.2));
  sheet*=.72+.34*small;
  sheet+=vec3(.75,.84,.93)*(rim*.75+plume*.124)*rings;
  vec2 wake=xz-hero;
  sheet+=ice*(.007+.15*smoothstep(.68,.95,foam))*(.25+.85*fresnel);
  sheet+=ice*pow(max(0.,cos(length(wake)*34.-now*6.4+small)),7.)*.36*exp(-length(wake)*1.73)*power;
  base=mix(base,sheet,bay);
`;function Qs(n,s){let t="";if(s.ochre?t=Hs:s.rapid||s.calm?t="{float fast="+(s.rapid?"1.;":"0.;")+Zs+"}":(s.school||s.stone)&&(t=`
   base=mix(base,base*OLD+.097*reflected,.823);
   float crack=abs(fract(.84*s+.5*floor((local.x+.4)*1.07))-.5);
   float seam=abs(fract((local.x+.4)*1.07)-.5);
   base*=1.-smoothstep(.48,.5,max(seam,crack))*.43;
  `.replace("OLD",s.school?"vec3(.552,.83,1.)":"vec3(1.15,.71,.411)")),n.basin&&n.type!=="hall"){const a=n.type==="glacier",o=a?"vec3(.024,.152,.242)":n.type==="grove"?"vec3(.013,.089,.051)":n.type==="oculus"?"vec3(.007,.104,.148)":"vec3(.047,.076,.064)";t+=`{
      float bay=smoothstep(${n.opens-1}.,${n.opens+5}.,s)*(1.-smoothstep(${n.closes-4}.,${n.closes+1}.,s));
      float grille=smoothstep(3.342,3.411,abs(local.x));
      vec2 flicker=xz+vec2(now*.12,now*.22);
      float fine=noise(flicker*vec2(2.12,8.3)+o1*.5);
      float caustic=pow(abs(cos(7.414*field+3.442*o1+6.3*fine)),19.);
      vec3 plate=${o}*(.596+.513*grit+.362*field);
      vec2 duv=(vec2(o1,fine)-.5)*vec2(.014,.037)+wet*.008;
      vec3 flash=simple?reflected:texture2D(reflectTex,clamp(proj+duv,.002,.998)).rgb;
      plate+=flash*(.326+.733*fresnel);
      plate+=vec3(.225,.571,.688)*(.086*caustic+.016*pow(field,4.));
      ${a?`
      float fracture=noise(local*vec2(1.28,.92))+.31*noise(local*5.31)+.053*grit;
      float fissure=1.-smoothstep(.001,.021,abs(fracture-.51));
      plate+=vec3(.25,.58,.66)*(fissure*(.13+.36*grit)+.135*grit);
      plate*=.86+.25*field;
      `:""}
      float wetEdge=exp(-abs(3.45-abs(local.x))*4.2);
      plate+=vec3(.287,.47,.51)*wetEdge*smoothstep(.45,.821,.64*field+.36*fine);
      base=mix(base,plate,bay*mix(${a?".717":".441"},1.,grille));
    }`}if(n.type==="organ"){const a=n.at(n.opens).z;t+=`{
      float x=${a.toFixed(4)}-xz.y;
      float pocket=clamp(floor(x/12.),0.,10.);
      float origin=pocket*12.+6.;
      vec2 foot=vec2(5.492*(1.-2.*mod(pocket,2.)),origin);
      float level=1.-smoothstep(2.126,4.169,abs(${a.toFixed(4)}-hero.y-origin));
      float r=distance(foot,vec2(local.x,x));
      float annulus=r+noise(xz*14.)*.037;
      float arc=pow(.5+.5*cos(annulus*13.317-now*12.),5.8);
      float strength=level*exp(-abs(annulus-1.7)*.598)*(1.-smoothstep(4.21,5.8,abs(x-origin)));
      base+=vec3(1.241,.428,.066)*strength*(arc+.26)*(.73+.84*grit);
    }`}return n.type==="hall"&&(t+="{"+Gs.replaceAll("OPEN",n.opens+".").replaceAll("CLOSE",n.closes+".")+"}"),n.type==="gallery"&&(t+=`
    float amber=1.-smoothstep(.047,.061,abs(abs(local.x)-2.87));
    base=mix(base,base*vec3(.67,.83,.97)+.018, .684);
    base=mix(base,vec3(.62,.33,.037)*(.327+.538*grit),amber);
  `),t}const ro=`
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
}`,t0=`
uniform vec3 headOrigin,headDirection;
vec3 pool(vec3 pos,vec3 n,vec3 eye,float wet){
  vec3 at=pos-headOrigin;
  float z=dot(at,headDirection);
  vec3 slope=at-z*headDirection;
  float aperture=.071+.179*max(0.,z);
  float rad=dot(slope,slope)/(aperture*aperture);
  vec3 l=normalize(-at);
  float light=exp(-rad*1.473)*smoothstep(.16,.411,z)*(1.-smoothstep(7.5,15.,z));
  float glint=pow(max(0.,dot(l,reflect(-eye,n))),29.);
  float diffuse=max(0.,dot(l,n));
  return vec3(1.,.517,.154)*light*(.068+diffuse*.51+glint*wet*1.39)/(1.+.133*z*z);
}`,Ks=`
varying vec2 st;
varying vec3 P,N;
uniform vec3 lamp,mist,tint,nextTint,glowing,white;
uniform float regional,flared,service;
uniform float fogPower,limit,time,oldA,oldB;
uniform sampler2D steel,brick,weathering;
${Q}
${Oo}
${t0}

float groove(float d,float radius){
  float w=max(.002,.64*fwidth(d));
  return 1.-smoothstep(radius-w,radius+w,abs(d));
}
vec3 incident(vec3 L,vec3 normal,vec3 view,vec3 albedo,float wet,float grazing) {
  float d2=dot(L,L);
  vec3 l=L*inversesqrt(max(.0001,d2));
  float diffuse=max(.0,dot(normal,l));
  float blur=mix(17.,79.,wet);
  float lobe=pow(max(0.,dot(normalize(view+l),normal)),blur);
  float shine=lobe*(.048+wet*.51+grazing*.68);
  return (albedo*(.086+.94*diffuse)+shine*(.08+.92*diffuse))/(d2+.235);
}
void main(){
  float a=abs(st.x),s=st.y;
  float bell=flared*smoothstep(4.,28.,s);
  float radius=4.72+4.21*bell;
  // Treat an expanding bell as a ruled shell. Texture rows converge on
  // the collar at the narrow end. The steel sheet is 3 x 2 metres.
  vec2 uv=vec2(s,4.72*st.x);
  vec3 look=cameraPosition-P;
  float dist=length(look);
  vec3 eye=look/dist;
  vec3 n=normalize(N);
  if(dot(n,eye)<0.) n=-n;
  vec2 ds=vec2(dFdx(st.x),dFdy(st.x));
  vec3 along=normalize(dFdy(P)*ds.x-dFdx(P)*ds.y);
  along*=sign(ds.x*dFdy(s)-ds.y*dFdx(s));
  vec3 across=vec3(-along.z,0.,along.x);
  vec3 up=vec3(.0,1.,.0);
  float X=sin(st.x)*radius, Y=3.19+cos(a)*radius;

  vec3 plate=texture2D(steel,uv/vec2(9.,8.)+vec2(0.,.125)).rgb;
  vec3 stone=texture2D(brick,uv*vec2(.202,.241)).rgb;
  vec3 pits=texture2D(weathering,uv*.394).rgb;
  vec3 streak=texture2D(weathering,uv*vec2(.167,.113)+vec2(.31,.55)).rgb;
  float patina=.53*pits.g+.47*streak.g;
  float block=smoothstep(.28,.73,mix(oldA,oldB,smoothstep(.33,.77,s/limit)));
  block*=mix(.18,1.,regional);
  float frame=mod(s+3.,6.)-3.;
  float seam=abs(frame);
  vec2 edge=abs(mod(uv+vec2(1.5,0.),vec2(3.,2.))-vec2(1.5,1.));
  float joint=min(edge.x,edge.y);
  float crease=groove(joint,.009);
  float weld=groove(abs(joint-.037),.012);
  float raised=1.-smoothstep(.02,.085,joint);
  float peel=smoothstep(.593,.794,patina+.139*raised+.081*streak.b);
  float run=.65*streak.b+.35*pits.b;
  float drip=smoothstep(.53,.74,run+.08*patina);
  float lower=1.-smoothstep(-.07,.81,Y+.06*pits.g);
  float wet=clamp(.15+.29*run+.19*streak.g+.57*drip+.33*lower-.23*peel,.01,1.);
  float pitsZ=.0052*pits.r+.007*pits.g+.006*streak.g+.005*run;
  vec3 rock=courses(uv.yx,vec2(.366,.827),pits.g);
  float z= mix(.006*raised-.013*crease+.0037*weld,.024*rock.x+.013*rock.z+.009*rock.y+.028*stone.r,block);
  vec3 bn=relief(P,n,z+pitsZ*(1.+.72*block));
  float grazing=pow(1.-clamp(abs(dot(bn,eye)),0.,1.),3.3);

  vec3 metal=plate*vec3(1.41,1.69,1.54)+vec3(.026,.033,.037);
  metal=mix(metal,vec3(.236,.077,.021)*(.55+.73*pits.r),peel*.71);
  metal*=.84+.49*patina;
  metal*=1.-.81*crease+.24*weld;
  vec3 masonry=mix(vec3(.151,.079,.046),vec3(.296,.207,.14),rock.y);
  masonry*=(.51+1.9*stone+.42*pits.r)*(.276+.724*rock.x);
  masonry=mix(masonry,vec3(.058,.089,.066),drip*.34);
  vec3 paint=mix(metal,masonry,block)*(.97-.21*wet-.17*drip);
  paint*=mix(vec3(1.),vec3(.48,.68,.66),lower);
  float reach=smoothstep(.33,.76,s/limit);
  vec3 cool=mix(vec3(.373,.718,.969),mix(tint,nextTint,reach),regional*.49);
  vec3 fire=mix(vec3(1.,.391,.092),mix(glowing,white,reach),regional*.62);
  // In the fork, lamps move to the widening rings (8, 14, 20, 26 m).
  float fork=flared*step(4.,s);
  float off=mix(frame,mod(s+1.,6.)-3.,fork);
  float hood=mix(4.09,radius-.54,fork);
  float yLamp=mix(3.475,3.19,fork);
  float side=st.x<0.?-1.:1.;
  vec3 bulb=across*(side*hood-X)+up*(yLamp-Y)-along*off;
  vec3 nextBulb=bulb+along*(off>0.?6.:-6.);
  float tube=mod(s+9.,12.)-6.;
  float grate=mod(s+10.,24.)-12.;
  vec3 roof=across*(clamp(-X,-1.07,1.07))+up*(7.524-Y)-along*tube;
  vec3 inlet=-across*X+up*(7.43-Y)-along*grate;
  float ceiling=(1.-fork)*(1.-.41*block);
  float skylight=exp(-grate*grate*.162-.994*a*a);
  float roofPool=exp(-tube*tube*.14-1.16*a*a)*ceiling;
  float bounce=exp(-dot(bulb,bulb)*.36);
  float contact=1.-.681*exp(-abs(off)*4.2);
  float rear=st.x<0.?1.31:1.594;
  float cables=1.-smoothstep(.0,.24,abs(a-rear));
  float upper=1.-smoothstep(.0,.18,abs(a-.639));
  contact*=1.-(.59*cables+.48*upper)*service*(1.-fork);
  contact*=.52+.48*smoothstep(.02,.57,Y);
  float lamps=mix(1.,.8+.2*cos((s-off)*.523599),1.-fork);
  vec3 c=paint*(vec3(.078,.101,.135)+cool*(.104+.245*max(0.,bn.y)));
  c+=fire*(incident(bulb,bn,eye,paint,wet,grazing)*3.69*lamps+
           incident(nextBulb,bn,eye,paint,wet,grazing)*2.113);
  c+=cool*(incident(roof,bn,eye,paint,wet,grazing)*3.16*ceiling+
           incident(inlet,bn,eye,paint,wet,grazing)*6.35*(1.-fork));
  c+=vec3(1.,.509,.19)*incident(lamp-P,bn,eye,paint,wet,grazing)*2.17;
  vec3 R=reflect(-eye,bn);
  float strip=pow(max(0.,1.-abs(R.y-.28)),14.);
  float reflectedSky=pow(max(0.,R.y),4.);
  float grazingWet=(.15+.85*wet)*(.14+.86*grazing);
  c+=cool*(.051+.27*reflectedSky+.156*strip)*grazingWet;
  c+=fire*(.016+.181*grazingWet)*bounce;
  float skim=pow(max(0.,1.-abs(R.y+.113)),23.);
  c+=fire*skim*(.176+.617*bounce)*grazingWet*(1.-block);
  c*=.953+.047*cos(s*1.0472);
  c*=1.-.213*(1.-smoothstep(.0,.37,abs(Y-.16)))*service;
  c+=cool*(skylight*(1.-fork)+roofPool)*(.085+wet*.172);
  c+=pool(P,bn,eye,wet);
  c*=contact*(.79+.39*pits.r+.13*streak.g);
  float fog=1.-exp(-fogPower*fogPower*dist*dist);
  gl_FragColor=vec4(mix(c,mist,fog),1.);
  ${X}
}`;function Js(n,s,t,a){n.uniforms.weathering={value:a};const o=t.ochre||t.stone||t.school||t.rapid||t.calm?"0.":t.kind==="junction"?"(1.-smoothstep(5.,9.,s))":s.type==="standard"?"1.":`(1.-smoothstep(${s.opens-3}.,${s.opens}.,s)*(1.-smoothstep(${s.closes}.,${s.closes+3}.,s)))`,e=s.lake?"(1.-smoothstep(46.,48.,s)+smoothstep(324.,326.,s))":o;n.uniforms.paw={value:new So},n.uniforms.shoeA={value:new So},n.uniforms.shoeB={value:new So},n.uniforms.power={value:0},n.fragmentShader=`
  uniform sampler2D reflectTex, paving, weathering;
  uniform float now,power,fogPower,flow;
  uniform vec3 mist;
  uniform vec2 hero,shoeA,shoeB,paw;
  uniform bool simple;
  varying vec4 projected;
  varying vec2 local;
  varying vec3 world;
  ${Q}
  ${s.lake?ro:""}
  ${Q0}
  ${t0}
  void main(){
    float s=local.y;
    vec2 xz=world.xz;
    vec3 eye=cameraPosition-world;
    float d=length(eye);
    vec3 E=normalize(eye);
    vec2 proj=projected.xy/projected.w*.5+.5;
    float fresnel=pow(clamp(1.-E.y,0.,1.),3.2);
    float dist=distance(xz,hero);
    float atL=distance(xz,shoeA), atR=distance(xz,shoeB), atP=distance(xz,paw);
    float marks=exp(-min(atL,atR)*6.);
    float race=${o};
    float lightWell=${e};
    ${K0}
    ${Qs(s,t)}
    float luster=pow(clamp((gravel+grit+field)/3.,0.,1.),12.);
    vec3 bn=normalize(vec3(wet.x*.224,1.,wet.y*.226));
    float closeup=1.-smoothstep(.18,4.26,dist);
    for(int i=0;i<3;i++){
      vec2 src=i==0?shoeA:i==1?shoeB:paw;
      vec3 beam=vec3(src.x-xz.x,i==2?.21:.112,src.y-xz.y);
      vec3 H=normalize(E+normalize(beam));
      float gloss=pow(max(0.,dot(bn,H)),98.);
      vec3 lamp=i==2?ice*.32:gold;
      base+=lamp*(.38+wash)*power*(.77+grit*.61+4.*luster)*(.106+.97*gloss)/(1.+12.*dot(beam,beam));
    }
    base+=gold*(.25+grit*.86)*marks*power;
    base+=ice*(.001+2.34*luster)*(.27+wash*1.9)*closeup;
    ${s.lake?`
    float lake=smoothstep(${s.inlet-1}.,${s.inlet+5}.,s)*(1.-smoothstep(${s.outlet-5}.,${s.outlet+1}.,s));
    float pattern=shimmer(xz+driftFlow,now);
    float daylight=shaft(world,now);
    base*=mix(vec3(1.),vec3(.62,1.08,1.07),lake);
    base+=vec3(.146,.688,.567)*lake*daylight*(.03+pattern*.235)*(.55+grit*.82)*(.7+.3*wash);
    `:""}
    base+=pool(world,bn,E,wash);
    base*=1.-.593*exp(-dist*2.36);
    base*=1.-.936*exp(-min(atL,atR)*10.9);
    float fog=1.-exp(-fogPower*fogPower*d*d);
    gl_FragColor=vec4(mix(base,mist,fog),1.);
    ${X}
  }`}function t1(n,s,t){const{k:a,scene:o,track:e}=n,l=n.ride.ochre||n.ride.stone||!e.art.legacy&&e.art.reach(s).family==="sun",i=_(o),p=7.376;e.put(i,s,0,p);const r=st(191+s*5),c=n.stage.settings.gentle?{value:0}:t;J0(a,i,c,p-.025,.891,2.167,new So(-1.21,.37),l,1.37),!n.ride.ochre&&!n.stage.low&&ts(a,i,c,p,.837,31,177+s);const h=[];for(let d=0;d<180;d++)h.push(r(),r(),r());const f=a.own(new Mt);f.setAttribute("position",new pt(h,3));const u=new qt(f,a.own(new H({uniforms:{time:c},transparent:!0,depthWrite:!1,blending:dt,vertexShader:`
      uniform float time;
      varying float alpha;
      void main(){
        float t=fract(position.y+time*(.214+.376*position.x));
        vec3 p=vec3((position.x-.5)*(1.774+t*3.)-t*1.21,-5.3*t,(position.z-.5)*(1.77+t*2.3));
        p.x+=.092*sin(time*1.91+position.z*17.);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((11.+42.*position.z*position.z)/max(-eye.z,.01),1.,18.);
        alpha=(1.-t)*(.41+.59*position.z);
      }`,fragmentShader:`
      varying float alpha;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(${l?"1.6,.77,.23":".56,.83,1.32"},alpha*exp(-13.*dot(p,p)));
        ${X}
      }`})));f.boundingSphere=new qo(M(0,-2.7,0),5.12),i.add(u),n.mirror.special.push(i),i.userData.s=s,n.shafts.push(i)}const o1=M(0,0,1),$o=17,e1=`
attribute vec4 seed;
attribute vec3 prop;
uniform float clock,velocity,slip,wind,slow,dry,basin;
uniform vec3 wheelL[17], wheelR[17], fingers[17];
uniform vec3 flank, ahead;
varying vec3 glow;
varying float alpha;
varying vec2 coord;
varying float streak;
vec3 lookup(int part,float t){
 float p=min(t*16.,15.999);
 int i=int(p);
 float q=fract(p);
 if(part==0) return mix(wheelL[i],wheelL[i+1],q);
 if(part==1) return mix(wheelR[i],wheelR[i+1],q);
 return mix(fingers[i],fingers[i+1],q);
}
void main(){
 float u=position.x;
 float f=seed.x;
 int source=int(prop.x);
 bool water=source==2 || prop.y<.48+.47*basin;
 float duration=water?.329:.228;
 float phase=fract(clock/duration+f);
 float life=phase*duration;
 vec3 p=lookup(source,life/.36);
 float floorY=lookup(0,life/.36).y;
 float high=water?(source==2?4.66:2.96):3.73;
 float vy=(.035+high*pow(seed.y,4.))*(.5+.5*slip)+basin*(.19+seed.y*.55);
 if(prop.z>.94) vy+=1.45*seed.z;
 float across=(seed.z*2.-1.)*(water?2.86:2.45) + (source==0?-.37:.23);
 across+=basin*(source==0?-1.:1.)*(1.01+2.67*seed.z);
 vec3 move=across*flank+ahead*(seed.w*.43+.07)*velocity;
 move.y+=vy;
 p+=move*life;
 p.y+=.008-life*life*5.62;
 float shine=clamp(1.-phase*phase,.0,1.);
 vec3 tangent=move-vec3(0.,11.24*life,0.)-ahead*velocity;
 float len=(water?.00182:.00411)*(.6+seed.z)*(.58+.48*slip);
 float big=smoothstep(.991,1.,prop.z);
 vec3 crossV=normalize(cross(tangent,cameraPosition-p)+vec3(.00001));
 float width=(.00092+.00311*pow(seed.y,1.87)+.006*big)*(water?1.08:.73);
 width*=1.+basin*1.548;
 float actual=length(p-cameraPosition);
 float close=1.-smoothstep(.12,1.01,actual);
 width*=1.+close*.73;
 if(water)len*=(1.-.82*big)*(1.+.145*basin);
 vec3 tip=p+tangent*len*u*slow+crossV*position.y*width;
 gl_Position=projectionMatrix*viewMatrix*vec4(tip,1.);
 coord=position.xy;
 streak=water?.0:1.;
 float power=mix(.41,2.71,pow(seed.w,2.09));
 glow=water?mix(vec3(.45,.76,1.),vec3(1.,.77,.51),prop.y)*power:vec3(2.29,.493,.031)*power;
 alpha=shine*slip*mix(.87,.31,close);
 if(source==2)alpha*=wind;
 alpha*=smoothstep(-.015,.009,p.y-floorY-ahead.y*(seed.w*.43+.07)*velocity*life);
 if(water) {glow=mix(glow,vec3(.44,.738,1.032)*power,basin);glow=mix(glow,vec3(.8,.41,.138),dry); alpha*=1.-dry*.77;}
 alpha*=smoothstep(.15,.37,actual);
}`,s1=`
 varying vec3 glow;
 varying float alpha,streak;
 varying vec2 coord;
 void main(){
   float r=length(coord);
   float rim=abs(r-.724);
   float bead=(1.-smoothstep(.58,1.,r))*(.186+.75*exp(-17.*rim)+1.42*exp(-5.6*length(coord-vec2(.19,-.39))));
   float hot=pow(max(0.,1.-abs(coord.y)),1.9)*max(0.,1.-abs(coord.x)*.93);
   float a=mix(bead,hot,streak)*alpha*(1.08-streak*.415);
   gl_FragColor=vec4(glow,a);
   ${X}
 }`,a1=`
varying vec3 eye,exitPoint;
void main(){
  exitPoint=position;
  eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,n1=`
varying vec3 eye,exitPoint;
uniform float clock;
${Q}
void main(){
 vec3 ray=exitPoint-eye;
 float reach=length(ray);
 ray/=max(.001,reach);
 float speed=dot(ray.xy,ray.xy)+.00001;
 float centre=clamp(-dot(eye.xy,ray.xy)/speed,.0,reach);
 float dz=clamp((eye.z+centre*ray.z)/2.21,.0,1.);
 float width=mix(.099,.507,dz);
 float begin=max(.0,centre-width*inversesqrt(speed));
 float stop=min(reach,centre+width*inversesqrt(speed));
 float density=.0;
 for(int i=0;i<9;i++){
   vec3 p=eye+ray*mix(begin,stop,(float(i)+.5)/9.);
   float u=clamp(p.z/2.21,.0,1.);
   vec2 q=p.xy/mix(.082,.474,u);
   float crossSection=dot(q,q);
   float core=exp(-crossSection*5.3)+.19*exp(-crossSection*1.65);
   float fade=(1.-smoothstep(.42,.987,crossSection))*(1.-u)*(1.-u);
   density+=core*fade*smoothstep(-.044,.061,p.z)/(.209+u);
 }
 vec2 uv=vec2(eye.y+centre*ray.y,dz);
 float motes=.853+.274*noise(uv*vec2(17.,9.)+vec2(clock*.28,clock*.973));
 float light=density/9.*motes*clamp((stop-begin)/width,.0,2.76);
 gl_FragColor=vec4(1.687,.717,.177,min(.86,light*.397));
 ${X}
}`;class i1{constructor(s,t){V(this,"host");V(this,"history",Array.from({length:3},()=>Array.from({length:$o},()=>M())));V(this,"prior",[]);V(this,"ribbon");V(this,"dust");V(this,"column");V(this,"uniforms");V(this,"lastS",-90);V(this,"time",0);this.host=s;const{k:a,scene:o,mirror:e}=s,[l,i,p]=this.history,r=this.uniforms={wheelL:{value:l},wheelR:{value:i},fingers:{value:p},clock:t,dry:{value:0},basin:{value:0},flank:{value:M()},ahead:{value:M()},velocity:{value:0},slip:{value:0},wind:{value:0},slow:{value:1}},c=st(6112),h=4780,f=a.own(new f0);f.setAttribute("position",new pt([-1,-1,0,-1,1,0,1,-1,0,1,1,0],3)),f.setIndex([0,1,2,2,1,3]);const u=[],d=[];for(let k=0;k<h;k++){const z=k%3;u.push(c(),c(),c(),c()),d.push(z,c(),c())}f.setAttribute("seed",new ce(new Float32Array(u),4)),f.setAttribute("prop",new ce(new Float32Array(d),3)),f.instanceCount=h;const v=a.own(new H({vertexShader:e1,fragmentShader:s1,uniforms:r,depthWrite:!1,transparent:!0,side:G,blending:dt,forceSinglePass:!0}));this.dust=Y(o,f,v),this.dust.renderOrder=5,this.dust.frustumCulled=!1,this.ribbon=c1(a,o),e.special.push(this.dust,this.ribbon);const m=this.column=new L;o.add(m);const w=a.own(new H({vertexShader:a1,fragmentShader:n1,uniforms:{clock:s.stage.settings.gentle?{value:0}:t},depthWrite:!1,transparent:!0,side:Io,blending:dt})),g=a.own(new We(.096,.51,2.21,32));g.rotateX(-Math.PI/2).translate(0,0,1.105),Y(m,g,w),a.glow(m,"#ffab37",0,0,.027,.569,.569,.847),a.glow(m,"#fff0ae",0,0,.011,.198,.198,.96)}update(s){const{ride:t,stage:a,track:o}=this.host,{mole:e}=a,{speed:l,s:i,heading:p}=t,r=this.uniforms,c=J(l/14,0,1),h=o.basis(i),f=h.forward.multiplyScalar(p),u=h.right.multiplyScalar(p);this.column.position.copy(e.projector),this.column.quaternion.setFromUnitVectors(o1,e.beam),this.column.scale.z=.69+.184*c,(s<=this.time||s-this.time>.144||Math.abs(this.lastS-i)>8||!c)&&(this.prior.length=0);const d=e.contact.map(z=>z.clone());for(const z of d.slice(0,2))z.y=h.p.y+.002+f.y*((z.x-h.p.x)*f.x+(z.z-h.p.z)*f.z)/(1-f.y*f.y);for(this.prior.unshift({at:s,points:d}),this.prior.length>62&&(this.prior.length=62);this.prior.length>2&&this.prior.at(-2).at<s-.379;)this.prior.pop();this.lastS=i,this.time=s;let v=1;for(let z=0;z<$o;z++){const x=z*.36/($o-1);for(;v<this.prior.length&&this.prior[v].at>s-x;)v++;const y=this.prior[v-1],b=this.prior[v];for(let S=0;S<3;S++){const P=this.history[S][z];P.copy(y.points[S]),b?P.lerp(b.points[S],J((y.at+x-s)/Math.max(1e-5,y.at-b.at),0,1)):P.addScaledVector(f,(s-x-y.at)*l)}}r.velocity.value=l,r.slip.value=(.64+.36*c)*c*(a.settings.gentle?.53:1)*(1+t.skid*1.15),r.flank.value.copy(u),r.ahead.value.copy(f),r.dry.value=1-this.host.wetness;const m=r.basin.value=o.basin?o.daylight(i)*(o.type==="hall"?1:.51):t.rapid?.75:t.calm?.25:0;if(r.wind.value=1-J((e.contact[2].y-h.p.y-.034)*13,0,1),r.slow.value=a.settings.gentle?.47:1,this.ribbon.visible=this.dust.visible=c>.09,!this.ribbon.visible)return;const g=this.ribbon.geometry.attributes.position;for(let z=0;z<12;z++){const x=this.history[z%2],y=z%4<2?1:-1,b=Math.floor(z/4);for(let S=0;S<33;S++){const P=S/32,T=P*(.388-b*.064)*($o-1),C=x[Math.floor(T)].clone().lerp(x[Math.floor(T)+1],T%1),A=r1(s,S,z),$=y*(.083+.01*b+.083*P*A)+.16*P*P*A;C.addScaledVector(u,$);const F=(b===0?.075:b===1?.013:.006)*(.78+.345*A);C.y+=(o.type==="vortex"?.031:.008)+.005*b+Math.abs(.029*P*A);const R=C.clone().addScaledVector(u,-F),B=C.addScaledVector(u,F);g.setXYZ(66*z+S*2,R.x,R.y,R.z),g.setXYZ(66*z+S*2+1,B.x,B.y,B.z)}}g.needsUpdate=!0;const k=this.ribbon.material;k.uniforms.intensity.value=r.slip.value*(1-.856*m)}}function r1(n,s,t){return Math.sin(n*9+t*13+s*.29)*.72+Math.sin(s*.16-t*19-n*3.4)*.37}function c1(n,s){const t=n.own(new Mt),a=[],o=[];for(let l=0;l<12;l++)for(let i=0;i<33;i++){a.push(-1,i/32,1,i/32);const p=66*l+i*2;i!==32&&o.push(p,p+1,p+2,p+1,p+3,p+2)}t.setAttribute("position",new pt(new Float32Array(a.length*1.5),3)),t.setAttribute("uv",new pt(a,2)),t.setIndex(o);const e=Y(s,t,n.own(new H({side:G,depthWrite:!1,transparent:!0,blending:dt,forceSinglePass:!0,uniforms:{intensity:{value:0}},vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`
    varying vec2 st; uniform float intensity;
    void main(){
      float centre=pow(max(.0,1.-abs(st.x)),1.71);
      float hot=centre*pow(clamp(1.-st.y,0.,1.),1.62)*intensity;
      gl_FragColor=vec4(3.,.53+centre*.25,.033,hot);
      ${X}
    }`})));return e.frustumCulled=!1,e}const{sin:se,cos:ko}=Math,l1=M(0,1,0);class f1{constructor(s,t){V(this,"tunnel");V(this,"optics",{focus:1.94,blur:1.12,exposure:1.055,shadows:!1,occlusion:1});V(this,"water",new Et(7995375));V(this,"heel",new St(16747812,.74,1.8));V(this,"key",new St(16765085,1.63,3.1));V(this,"wake");this.tunnel=s,this.wake=new i1(s,t);const{scene:a}=s;a.add(this.heel,this.key)}update(s,t){const{stage:a,track:o,ride:e,rim:l,lamp:i,fill:p}=this.tunnel,{camera:r,mole:c,settings:h}=a,{s:f,heading:u,offset:d,speed:v}=e,m=1-E(.65,1.55,r.aspect),w=E(2,15,v),g=E(14,23,v),k=e.kind==="link"&&!h.gentle?w*(.67+.33*g):0,z=e.kind==="link"?1:0,x=o.lakeLight(f),y=o.basis(f),b=y.forward.clone().multiplyScalar(u),S=y.right.clone().multiplyScalar(u),P=y.xy(d,0),T=e.turn>0&&!h.gentle?j*E(0,.48,e.turn):0,C=d*u>0?-T:T,A=Z=>Z.sub(P).applyAxisAngle(l1,C).add(P),$=o.basis(f+9*u),F=J($.forward.dot(S)*u*2.55,-1,1),R=ot(.058,.098,k),B=ot(3.72-.57*z,1.888,k)+m*(.67+k*.29)+x*(.41+.125*m)+E(1.76,2.51,d*u)*.393,q=ot(.96,1.12,k)*(1-.69*m),D=J(q,-2.96-d*u,2.96-d*u),W=ot(1.43-.22*z,.718,k)+.24*k*m,I=P.clone().addScaledVector(b,-B).addScaledVector(S,D);I.y+=W;const K=ot(.54,.739,k)*(1-.88*m),tt=J(.258*F+.102*t,-.168,.165)*(1-.78*k),U=P.clone().addScaledVector(S,K+tt);U.y+=ot(1.19,.712,k)+x*(.195+.136*m);const bt=U.clone().sub(I).dot(S)/B,ut=(U.y-I.y)/B,mt=I.clone().addScaledVector(b,4).addScaledVector(S,4*bt);mt.y+=4*(ut+R*(1-k));let Rt=ot(56,54.7,k)+m*13+x*4.47,At=(.115+.049*F)*k*(1-m)+t*.053*w,It=.86+k*.26-.29*x;const{art:Wt}=o,gt=E(0,1,o.daylight(f));function Pt(Z,at,xt,vt,Vt,Ct,Ut,Xo,Zo){if(Z<=0)return;const To=y.xy(d+J(xt,-3-d*u,3-d*u)*u,vt);To.addScaledVector(b,-at);const ye=P.clone().addScaledVector(S,Vt);ye.y+=Ct,I.lerp(To,Z),mt.lerp(To.clone().addScaledVector(ye.sub(To).normalize(),4),Z),Rt=ot(Rt,Ut,Z),At=ot(At,Xo,Z),It=ot(It,Zo,Z)}const rt=1-m;if(e.kind==="junction"){const Z=E(1,19,f);Pt(1,5.274+m*2.73,.491*rt,1.521-.215*Z,.266*rt-d*u*.295,1.449+.055*Z+m*.7,64+m*26,.018*rt,.45)}else if(e.kind==="local"&&typeof e.target=="number"){const Z=E(11,0,e.left),at=1-E(.41,.72,r.aspect);Pt(Z,3.68+.76*m+.674*at,1.07,1.06+.15*at,.91+.142*m-d*u*.41,1.04-.116*at,54+m*21+11.5*at,0,.64)}else if(e.kind==="link"){if(Wt.heritage||Wt.swift||Wt.slow){const Z=e.school?3.126:e.stone?2.84:2.33;Pt(.92,Z+m*.65+.32*(1-w),1.13-.91*m,.58+.38*(1-w),.81-.68*m,(e.school?1.55:1.016)+.15*m,(e.school?68.5:61.75)+13*m,(e.school?.057:.096)*rt*w,.68)}else Wt.legacy||Pt(.78,2.24+m*.85+.98*(1-w),.99-.74*m,.526+.61*(1-w),.798-.66*m,.902+.17*m,58.1+14*m,.105*rt*w,.818);if(e.stone&&e.carving>=0&&!h.gentle&&!o.inside(f)){const Z=e.carving,at=(Vo[Z]-f)*u,xt=E(21,5,at)*E(-2,3,at),vt=Z===1?-u:u,Vt=E(10,0,v),Ct=xt*(.371+.629*Vt);Pt(Ct,3.142+m*.73,-vt*.415,.89,vt*(1.04+.27*Vt)-vt*m*.22,1.315,60+m*19,0,.59)}if(o.type==="hall")Pt(gt,4.64-m*.43,1.528*rt+.13,.74,.86*rt-d*u*.22,1.8-.29*m,68.2+11*m,.024*F*rt,.417);else if(o.type==="arcade"||o.type==="quarry"||o.type==="lock"){const Z=o.type==="quarry",at=o.type==="lock",xt=at?.164*Math.sin((f-o.opens)*.112):0,vt=at?m:0;Pt(gt,(Z?4.38:4.177)+m*.29,1.41*rt-.29*vt,.648+.176*(1-w),.746*rt-d*u*(.218-.12*vt)+xt+.715*vt,Z?2.039:1.778,(Z?68.5:66.07)+12*m+9.18*vt,.052*rt*w,.456)}else if(o.type==="glacier"||o.type==="grove"){const Z=o.type==="glacier";Pt(gt,Z?4.42:4.06,1.36*rt+.14,.69+.13*(1-w),.772*rt-d*u*.21,Z?1.854:1.72,66.812+12.7*m,.058*rt*w,.46)}else if(o.type==="shipyard"||o.type==="oculus"||o.type==="organ"){const Z=o.type==="shipyard",at=o.type==="oculus";Pt(gt,4.31+.34*m,1.258*rt-.12*m,.55+.19*(1-w),.739*rt-d*u*.173,Z?2.138:at?2.266:2.058,(at?71.61:67.9)+14.56*m,.052*rt*w,.436)}else if(o.type==="gallery")Pt(gt,2.596+.78*m,1.114-.69*m,.566+.31*(1-w),.85-.48*m-d*u*.17,.93+.16*m,61.5+m*14,.083*rt*w,.616);else if(o.type==="pump")Pt(gt,3.827+.536*m,1.36*rt-.32*m,.644,.96-.158*m-d*u*(.3-.218*m),1.49,66+21.55*m,.078*rt*w,.456);else if(o.type==="vortex"&&gt>0){const Z=(h.gentle?.58:1)*E(0,1,Math.min(f-o.opens,o.closes-f)/32),at=h.gentle?0:E(96,124,f)*E(178,142,f),xt=3.33-2.21*Z+at*.98,vt=1.91+(1.97-.31*m)*Z+at*(4.09-.71*m),Vt=J(d-(1.08+.34*Z)+.85*at,-3.83,2.21),Ct=y.xy(Vt,vt).addScaledVector(b,-xt),Ut=y.xy(d+.62+(1.08-.62*m)*Z+at*1.73,.273+.14*Z).addScaledVector(b,2.1-1.83*Z+1.3*at);I.lerp(Ct,gt),mt.lerp(Ct.clone().addScaledVector(Ut.sub(Ct).normalize(),4),gt),Rt=ot(Rt,62+m*14,gt),At=ot(At,.14*u*rt,gt),It=ot(It,.32,gt)}}if(T){const Z=o.type==="vortex"?gt:0,at=ko(T),xt=Ut=>{if(Z<=0)return A(Ut);const Xo=Ut.clone().sub(P).dot(b),Zo=Ut.clone().addScaledVector(b,Xo*(at-1));return A(Ut).lerp(Zo,Z)};xt(I),xt(mt),At*=ot(1,at,Z);const vt=I.clone().sub(P).dot(S),Vt=(J(vt,-2.86-d*u,2.86-d*u)-vt)*(1-Z);I.addScaledVector(S,Vt);const Ct=E(.017,1.94,Math.abs(Vt));I.y+=Ct*2.264,mt.lerp(P.clone().add(M(0,.785,0)),Math.max(Ct,Math.abs(se(T))*ot(.877,.196,Z)))}r.position.copy(I),r.fov=Rt,r.lookAt(mt),h.gentle||r.rotateZ(At),this.optics.focus=r.position.distanceTo(P.clone().add(M(0,.76,0))),this.optics.blur=It;const co=h.gentle||e.ochre||e.kind==="junction"||o.art.heritage?0:(1-gt)*(1-x),Uo=co*Math.pow(.5+.5*ko((f-2)*Math.PI/12),6)*Math.exp(-.127*(d+1.21)**2),yo=co*(.5+.5*ko(f*Math.PI/3))*(1-.51*w);l.position.copy(P).addScaledVector(S,-1.04).addScaledVector(b,1.13),l.position.y+=1.88,l.color.set(e.ochre?16762993:e.school?6613247:e.stone?16763783:12116223).lerp(this.water,x),l.intensity=7.11+1.22*ko(.524*f)+3.39*Uo,p.position.copy(P).addScaledVector(S,-.077).addScaledVector(b,-1.573),p.position.y+=2.04,p.color.set(16761228),p.intensity=3.56+.86*se(.524*f)+.684*yo,i.position.copy(P).addScaledVector(S,.73).addScaledVector(b,1.54),i.position.y+=1.63,i.intensity=3.79+ko(.273*f),this.key.position.copy(P).addScaledVector(S,1.6).addScaledVector(b,-.33),this.key.position.y+=1.48,this.key.intensity=1.317+.394*se(f*.47+s*.51)+.478*yo,this.heel.position.copy(c.contact[0]).addScaledVector(b,-.29),this.heel.position.y+=.14,this.heel.intensity=w*.25,this.wake.update(s)}}function h1(n,s){const{age:t,reaction:a="wave"}=n,o=n.shot==="reward"?s?1:$t((t-.26)/.7):0,e=s?0:o,l=a==="open"?e:0,i=l*$t((t-.82)/.18)*(1-$t((t-1.6)/.27)),p=l*$t((t-.92)/.39)*(1-$t((t-1.69)/.51)),r=a==="nod"?e*$t((t-1)/.27)*(1-$t((t-1.29)/.36)):0,c=a==="wave"?e*$t((t-.88)/.36)*(1-$t((t-1.95)/.39)):0;return{turn:o,wave:c,lift:p,glance:i,nod:r}}function p1(n,s,t){const{turn:a,lift:o,glance:e,nod:l}=t,{stage:i,track:p,ride:r}=n,{camera:c,mole:h,settings:f}=i,{shot:u,age:d}=s,v=u==="reward",m=1-$t((c.aspect-.58)/.93),w=f.gentle||u==="fault"?0:v?1-$t(d/.84):$t(d),g=r.heading,k=p.basis(r.s),z=k.forward.clone().setY(0).normalize().multiplyScalar(g),x=k.right.clone().multiplyScalar(g),y=h.root.position,b=k.p.clone().addScaledVector(x,2.366).addScaledVector(z,1.357);b.y+=1.36;const S=y.clone().add(M(0,1.18,0));if(v){const P=J(r.offset*g,-1.7,1.7),T=J(P+.74-.44*m,-2.3,2.31),C=y.clone().addScaledVector(x,-.29+.28*m);C.y+=.953-.217*m+o*(.066+m*.037);const A=k.p.clone().addScaledVector(x,T).addScaledVector(z,-2.68-.56*m);A.y+=1.14+m*.38,c.position.copy(A),c.lookAt(C),c.fov=51.7+m*11,n.optics.focus=A.distanceTo(S),n.optics.blur=6.2,n.fill.position.copy(S).addScaledVector(x,-.93).addScaledVector(z,-1.17),n.fill.position.y+=.74,n.fill.intensity=4.4,n.rim.position.copy(S).addScaledVector(x,.7).addScaledVector(z,.87),n.rim.position.y+=.46,n.rim.intensity=3.86+2.08*e,n.rim.color.set("#79e2fd")}if(w>0){const P=b.clone().addScaledVector(x,-1.645-.061*m).addScaledVector(z,-2.06-.59*m);P.y+=.28;const T=c.getWorldDirection(M()),C=c.position.clone().addScaledVector(T,c.position.distanceTo(b));c.position.lerp(P,w);const A=b.clone();A.y+=.347-.11*m,c.lookAt(C.lerp(A,w)),c.fov=ot(c.fov,48.6+m*17,w),n.optics.focus=ot(n.optics.focus,c.position.distanceTo(b),w),n.optics.blur=ot(n.optics.blur,10.7,w),n.lamp.position.copy(b).addScaledVector(x,-1.08).addScaledVector(z,-1.08),n.lamp.position.y+=1.16,n.lamp.intensity=4.5}if(a>0){const P=e?c.position.clone().addScaledVector(x,-.78*e):c.position;e&&(P.y+=2.36*e),h.attend(P,a,a*(.065+.1*l+.065*o))}}const{sin:lt,cos:_t,PI:jt}=Math;function d1(n){const s=[],t=[],a=[],o=[];function e(p,r,c,h){const f=s.length/3;for(let u=0;u<=c;u++)for(let d=0;d<=r;d++){const v=d/r,m=u/c,w=h(v,m);if(s.push(w.x,w.y,w.z),t.push(v,m),o.push(p),d<r&&u<c){const g=f+u*(r+1)+d,k=g+r+1;a.push(g,k,g+1,k,g+1+r+1,g+1)}}}const l=new po([M(-.481,-.012,.018),M(-.453,.005,.061),M(-.385,.023,.106),M(-.308,.041,.146),M(-.202,.05,.172),M(-.094,.047,.168),M(.008,.037,.141),M(.14,.028,.092),M(.238,.021,.057),M(.292,.02,.047),M(.327,.015,.002)]);e(0,n?36:16,n?26:10,(p,r)=>{const c=l.getPoint(p);return M(c.x,c.y+c.z*_t(r*N),c.z*(.719+.107*(1-p))*lt(r*N))}),e(1,n?14:7,n?24:10,(p,r)=>{const c=r*2-1;return M(.238+p*(.16+.112*Math.abs(c)**1.39)+.037*lt(jt*p),.018+c*(.042+.143*p)+.015*lt(c*jt)*p+c*.016*lt(p*jt),.016*p*lt(14*r+p*4)+.012*_t(r*4))}),e(1,5,n?20:8,(p,r)=>M(-.206+.373*r+.077*p,.206-.103*r*r-.022*r+.078*p*lt(r*jt)**.49,.007*lt(r*8)*p));for(const p of[-1,1])if(e(1,9,n?16:6,(r,c)=>M(-.264+c*.075+.211*r-.038*r*_t(c*jt),-.006-.042*c-r*(.026+.105*lt(c*jt*.66)),p*(.108+(.149-.074*c)*r+.036*lt(jt*r)))),e(1,5,7,(r,c)=>M(-.042+.089*c+r*.134,-.072-.048*r*(.83+lt(c*jt)),p*(.051+.078*r))),n){const r=(c,h,f,u,d,v,m)=>e(c,10,10,(w,g)=>M(h+d*_t(w*jt),f+v*lt(w*jt)*_t(g*N),p*(u+m*lt(w*jt)*lt(g*N))));r(2,-.383,.055,.075,.027,.026,.015),r(3,-.387,.055,.087,.017,.016,.007),r(4,-.394,.063,.092,.0048,.0048,.0037);for(let c=0;c<2;c++)e(5,10,4,(h,f)=>M(-.457+h*(.097-.051*c)-.016*lt(jt*h),-.033-.052*lt(jt*.763*h)-c*.01+.003*_t(f*N),p*(.031+.064*lt(h*2.077)+c*.017*h+.003*lt(f*N))))}n&&e(5,6,18,(p,r)=>M(-.473-.007*_t(r*N)+.007*_t(p*N),-.021+(.017+.006*lt(p*N))*_t(r*N),(.032+.005*lt(p*N))*lt(r*N)));const i=it(s,t,a);return i.setAttribute("anatomy",new pt(o,1)),i}const u1=`
attribute float anatomy;
attribute vec3 breed;
uniform float time;
varying float part;
varying vec3 typeOfFish,P,N,rest;
varying vec2 st;
void main() {
  st=uv; rest=position; part=anatomy; typeOfFish=breed;
  float u=position.x+.491;
  float turn=time*breed.x+12.72*breed.y-u*5.41;
  float arc=.026+.119*u*u;
  vec3 p=position;
  p.z += (sin(turn)*arc+.031*cos(turn*.71)*u);
  p.y+=.021*u*u*sin(turn*1.16);
  if(anatomy==1.)p.z+=.009*uv.x*sin(turn*2.+uv.y*13.);
  vec3 n=normal;
  n.x+= n.z*(5.41*arc*cos(turn)-.238*u*sin(turn));
  mat4 world=modelMatrix*instanceMatrix;
  N=normalize(mat3(world)*n);
  P=(world*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`,m1=`
uniform float time;
varying float part;
varying vec3 typeOfFish,P,N,rest;
varying vec2 st;
${Q}
${ro}
void main(){
  vec3 E=normalize(cameraPosition-P);
  vec3 n=normalize(N);
  if(dot(n,E)<0.) n=-n;
  float lambert=clamp(dot(n,normalize(vec3(.48,1.,-.269)))*.81+.34,.0,1.);
  float sheen=1.-abs(dot(n,E));
  float seed=typeOfFish.y;
  float variety=typeOfFish.z;
  vec3 persimmon=vec3(1.56,.059,.004), gold=vec3(1.514,.489,.038);
  vec3 pearl=vec3(.947,.884,.673);
  vec3 color;
  float gloss=0.;
  if(part<.5) {
    vec2 lateral=rest.xy+.32*abs(rest.zx)*vec2(1.,-.27);
    float stains=noise(lateral*6.23+seed*86.)*.8+noise(lateral*15.+seed*31.)*.14+noise(lateral*36.)*.06;
    float warm=smoothstep(-.14,.11,rest.y);
    float spot=smoothstep(.471,.504,stains+.151*warm-.062);
    vec3 red=mix(gold,persimmon,smoothstep(.02,.93,stains+.2*warm));
    color=mix(pearl,red,spot);
    if(variety<.28)color=mix(pearl,gold,.186+.814*warm);
    if(variety>.76)color=mix(vec3(.21,.48,.664),vec3(1.1,1.31,1.19),warm*.52+spot*.48);
    if(variety>.59 && variety<.73)color=mix(color,vec3(.069,.074,.117),smoothstep(.69,.81,noise(lateral*9.+seed)));
    // Overlapping rows follow the curve of each flank.
    vec2 q=vec2(rest.x-.163*rest.y,st.y*1.02)*vec2(29.,30.);
    q.x+=.5*mod(floor(q.y),2.);
    float f=fract(q.x+.63*pow(fract(q.y)-.5,2.));
    float scales=smoothstep(-.327,-.226,rest.x);
    color*=1.-scales*(.142*smoothstep(.812,.99,f)+.105*(1.-smoothstep(.014,.121,fract(q.y))));
    gloss+=scales*(.076+.23*hash(floor(q)))*pow(max(0.,cos((f+.144)*6.283)),6.);
    float gill=abs(rest.x+.269+.055*pow((rest.y-.034)*7.8,2.));
    color*=1.-.476*(1.-smoothstep(.0,.009,gill));
    color*=1.-.65*(1.-smoothstep(.001,.006,abs(rest.y+.02+.11*(rest.x+.467))))*(1.-smoothstep(-.46,-.429,rest.x));
  }else if(part<1.5) {
    float thread=pow(.5+.5*cos(st.y*104.+st.x*2.),4.);
    color=mix(variety>.76?vec3(.195,.485,.616):vec3(1.53,.316,.062),pearl,st.x*.77);
    color*=.65+.4*thread;
  }else if(part<2.5)color=gold;
  else if(part<3.5)color=vec3(.002,.008,.016);
  else if(part<4.5)color=vec3(3.);
  else color=vec3(1.43,.55,.236);
  float dist=distance(cameraPosition,P);
  vec3 light=vec3(.296,.316,.324)+lambert*vec3(.893,.825,.808);
  float band=shimmer(P.xz*.83+.53*P.y,time);
  light+=vec3(.47,.868,.68)*band*(.17+.82*lambert);
  float sparkle=.57*pow(max(0.,dot(n,normalize(E+vec3(.36,.89,.19)))),53.);
  vec3 lit=color*light+vec3(.84,1.,.971)*(pow(max(sheen,0.),3.)*.238 + sparkle + gloss);
  float veil=1.-exp(-max(0.,dist-7.)*.046);
  vec3 water=mix(vec3(.005,.044,.079),vec3(.026,.276,.319),smoothstep(-.6,16.,P.y));
  gl_FragColor=vec4(mix(lit,water,veil),1.);
  ${X}
}`;function v1(n,s){const{track:t,k:a,scene:o}=n,e=st(91143),l=a.own(new H({uniforms:{time:s},vertexShader:u1,fragmentShader:m1,side:G}));function i(c){const h=[];function f(w,g,k,z,x,y,b=!1){h.push({x:w,y:g,s:k,len:z,yaw:x,phase:e(),family:y,top:b})}for(let w=0;w<15;w++){const g=t.inlet+8+17.86*w,k=[1,-1,1,1,-1,-1,1,1][w%8];if(c){const z=w%3===0,x=k*(z?2.485:-.714);f(k*(7.06+.42*e()),2.92+e()*1.34,g,4.61+1.76*e(),x,w%5===1?.19:.41),w%2===0&&f(k*9.36,5.79+e(),g+4.862,2.86,x+.356,.674),w%2===1&&f(.297*k,9.61,g+1.04,5.76,k*.29,.478,!0)}else{const z=2.331+3.22*e();for(let x=0;x<12;x++)f(-k*(7.22+e()*4.94),z+lt(x)*1.264,g+4.643*_t(x*3.65)+.73*x,.71+1.34*e(),k*(1.331+.3*e()),e()<.5?.21:.85);for(let x=0;x<6;x++)f((e()-.5)*9.5,10.94+.86*e(),g+9.43*e(),1.36+1.61*e(),k*.14,.82,!0)}}const u=a.own(d1(c)),d=a.own(new ho(u,l,h.length));d.instanceMatrix.setUsage(Be);const v=new ce(new Float32Array(h.length*3),3);u.setAttribute("breed",v),d.frustumCulled=!1,o.add(d),c||n.mirror.special.push(d);const m=new Ne;return(w,g,k)=>{let z=0;for(const x of h){const y=(x.s-w)*g;if(y<-16||y>(c?57:43))continue;const b=x.phase*N+k*(c?.423:.732),S=x.s+lt(b)*(c?2.49:1.47),P=x.x+_t(b*.76)*(x.top?4.65:.327);m.rotation.set(0,0,0),t.put(m,S,P,x.y+.396*lt(b*.97)),m.rotateY(x.yaw+.18*lt(b)),m.rotateZ(.112*lt(b*.87)),m.rotateX(x.top?.4*lt(b*.84):.13*lt(b)),m.scale.setScalar(x.len),m.updateMatrix(),d.setMatrixAt(z,m.matrix),v.setXYZ(z,c?2.48+x.phase:4.87+x.phase*1.58,x.phase,x.family),z++}d.count=z,d.visible=!!z,d.instanceMatrix.needsUpdate=v.needsUpdate=!0}}const p=i(!0),r=i(!1);return(c,h,f)=>{p(c,h,f),r(c,h,f)}}const{sin:jo,cos:de}=Math,qe=`
varying vec2 st;
varying vec3 P,N;
void main(){
  st=uv;
  N=normal;
  P=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,y1=`
uniform float now;
varying vec2 st;
varying vec3 P,N;
${Q}
${ro}
void main(){
  vec3 toEye=cameraPosition-P;
  float d=length(toEye);
  vec3 E=normalize(toEye);
  vec2 q=vec2(st.x*4.72,st.y);
  float dust=noise(q*113.);
  float film=noise(q*4.36)*.62 + .38*noise(q*12.4);
  float line=(noise(q*vec2(.921,87.))*.41+.59*noise(q*vec2(2.3,36.)));
  float seam=abs(mod(q.y+3.,6.)-3.);
  float weld=(1.-smoothstep(.012,.039,seam));
  float edge=1.-smoothstep(.03,.24,seam);
  float lens=abs(dot(E,normalize(N)));
  float fresnel=pow(1.-clamp(lens,0.,1.),3.74);
  float grit=.046*pow(film,3.)+.016*dust;
  vec2 tile=q*vec2(9.,8.);
  vec2 f=fract(tile)-.5;
  float dropKey=hash(floor(tile));
  f+=vec2(dropKey-.5,hash(floor(tile)-3.)-.5)*.73;
  float drop=length(f*vec2(.91,1.07));
  float beads=(1.-smoothstep(.012,.027,abs(drop-.14*dropKey)))*smoothstep(.6,.78,dropKey)*(1.-smoothstep(4.,14.,d));
  vec3 sampleLight=vec3(.028,.388,.466);
  sampleLight+=vec3(.107,.64,.694)*shimmer(P.xz+P.y*.43,now)*.64;
  sampleLight+=vec3(.54,1.32,1.81)*(line+beads)*.83;
  sampleLight+=vec3(.56,.211,.058)*exp(-abs(st.y-round(st.y/12.)*12.)*.49)*.43;
  float alpha=.017+fresnel*.232+grit+.039*edge*(.41+film)+.542*weld+.329*beads;
  gl_FragColor=vec4(sampleLight,clamp(alpha,.0,.64));
  ${X}
}`,g1=`
uniform float now;
uniform vec3 mist;
varying vec2 st;
varying vec3 P;
${Q}
${ro}
void main(){
  float d=distance(cameraPosition,P);
  vec3 toSurface=normalize(P-cameraPosition);
  float depth=smoothstep(-4.,16.4,P.y);
  float light=shaft(P,now);
  float dust=noise(P.xz*1.31+P.y+now*.05);
  vec3 deep=mix(vec3(.001,.011,.028),vec3(.004,.141,.219),depth);
  float sun=pow(max(0.,dot(toSurface,normalize(vec3(.36,.512,-.62)))),18.);
  float surface=smoothstep(10.5,17.2,P.y);
  float shimmerTop=shimmer(P.xz+P.y,now)+.46*shimmer(P.xz*2.3,now*1.23);
  vec3 jade=vec3(.037,.337,.373);
  vec3 silk=vec3(.365,.861,.743);
  vec3 color=deep*(.51+.13*dust+.544*light)+jade*light*(.048+.187*depth);
  vec2 ceiling=P.xz+vec2(2.32*cos(P.x*1.781+now*.47),1.785*sin(P.z*.921-now*.8));
  float warp=noise(ceiling*vec2(.64,1.66)+now*.23);
  float flicker=.69*warp+.31*noise(ceiling*vec2(2.714,3.676)-now*.3);
  float spark=pow(max(0.,flicker+.147),6.);
  color+=surface*(.04+.43*light)*mix(jade,silk,shimmerTop*.54+spark*1.18)*(.57+warp*.58);
  color+=depth*vec3(.44,.768,.974)*sun*(.268+1.56*surface*spark);
  // Project the shafts parallel to the underwater sun direction. A second,
  // finer set of rays catches crests and drifts over the darker lower shelf.
  vec3 ray=normalize(P-cameraPosition);
  vec3 daylight=normalize(vec3(.51,.741,-.462));
  vec3 plane=normalize(cross(ray,daylight));
  vec2 sunAngle=vec2(dot(plane,vec3(.673,0.,.74)),dot(plane,normalize(cross(daylight,vec3(.673,0.,.74)))));
  float sunRays=noise(sunAngle*17.92+now*.126+cameraPosition.z*.044);
  float thinRays=noise(sunAngle*94.7+now*.143+cameraPosition.z*.114);
  float rays=.344*sunRays*sunRays+.214*thinRays*thinRays;
  color+=depth*depth*vec3(.43,.793,.947)*(.596+sun*1.76)*rays;
  color+=smoothstep(.302,.99,depth)*vec3(.014,.046,.052)*light*light;
  float bottom=1.-smoothstep(.0,11.,P.y+6.-noise(st*vec2(68.,.163))*6.);
  color*=1.-bottom*.76;
  gl_FragColor=vec4(mix(color,mist,smoothstep(34.,72.,d)),1.);
  ${X}
}`;function b1(n,s,t){const{k:a,scene:o,track:e,fog:l}=n,i={now:s,mist:{value:l.color}},p=a.own(new H({vertexShader:qe,fragmentShader:y1,side:G,depthWrite:!1,transparent:!0,uniforms:i}));p.forceSinglePass=!0;const r=Y(o,t,p);r.renderOrder=1;const c=[],h=[],f=[],u=e.inlet-30,d=e.outlet+30;for(let x=u;x<=d;x+=3){const y=e.basis(x);for(let b=0;b<=32;b++){const S=b*N/32,P=y.xy(19.85*jo(S),3.19+15.61*de(S)),T=c.length/3;c.push(P.x,P.y,P.z),h.push(S,x),b<32&&x<d&&f.push(T,T+33,T+1,T+33,T+34,T+1)}}const v=a.own(new H({vertexShader:qe,fragmentShader:g1,side:G,uniforms:i}));Y(o,a.own(it(c,h,f)),v);const m=_(o),w=a.mat(12219714,.27,.59),g=a.mat(2705750,.23,.76),k=a.lit(16763496,3.65),z=a.lit(7733232,2.37);for(const x of[e.inlet,e.outlet]){const y=_(m);e.put(y,x,0,3.19);for(const b of[-1,1])a.ring(y,g,4.592,.235,0,0,.332*b,70),a.ring(y,w,4.427,.103,0,0,.416*b,64),a.ring(y,k,4.349,.041,0,0,.476*b,70)}for(const x of[-1,1]){for(const b of[1.989,.625]){const S=[];for(let P=e.inlet;P<=e.outlet;P+=2)S.push(e.basis(P).xy(x*4.67*jo(b),3.19+4.67*de(b)));a.tube(m,w,b>1?.077:.039,S,7,S.length-1)}const y=[];for(let b=e.inlet;b<=e.outlet;b+=2)y.push(e.basis(b).xy(x*3.645,.285));a.tube(m,z,.023,y,6,y.length-1)}a.batch(m)}function x1(n,s){const{k:t,scene:a,track:o}=n,e=st(57013),l=[],i=[],p=[],r=[];for(let v=o.inlet-4;v<o.outlet+8;v+=1.53){const m=o.basis(v);for(const w of[-1,1]){const g=(7.21+9.73*e())*w,k=1.66+4.85*e()**2,z=-1.675+e()*.86;for(let x=0;x<6;x++){const y=e()*N,b=k*(.57+e()*.94),S=w*(.57-e())*2.36,P=.025+e()*.195;for(let T=0;T<=9;T++){const C=T/9,A=z+b*C,$=jo(y+5.4*C)*.342+S*C*C,F=P*jo(j*C**.81)**.669,R=l.length/3;for(const B of[-1,1]){const q=m.xy(g+de(y)+S*C+F*B,A);q.z+=$+jo(y)+F*B*.8,l.push(q.x,q.y,q.z),i.push(B,C)}T<9&&p.push(R,R+1,R+2,R+1,R+3,R+2)}}for(let x=0;x<19;x++){const y=m.xy(w*(5.3+e()*7.3),-.55+e()*13.34);r.push(y.x,y.y,y.z+e()*1.42)}}}const c={now:s},h=t.own(new H({uniforms:c,side:G,vertexShader:`
    varying vec2 st;
    varying vec3 P;
    uniform float now;
    void main(){
      P=position;
      st=uv;
      P.xz+=uv.y*uv.y*vec2(.314,.427)*sin(P.z*.58+P.y*.38+now*.782);
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,fragmentShader:`
    varying vec2 st;
    varying vec3 P;
    uniform float now;
    ${Q}
    ${ro}
    void main(){
      float d=distance(cameraPosition,P);
      vec3 base=mix(vec3(.003,.016,.014),vec3(.019,.142,.083),st.y);
      base*=.59+shaft(P,now)*.43+.19*st.x;
      base+=vec3(.003,.013,.006)*(1.-smoothstep(.02,.06,abs(st.x)));
      gl_FragColor=vec4(mix(base,vec3(.011,.181,.226),smoothstep(9.,32.,d)),1.);
      ${X}
    }`}));Y(a,t.own(it(l,i,p)),h);const f=t.own(new H({transparent:!0,depthWrite:!1,blending:dt,uniforms:c,vertexShader:`
    uniform float now;
    varying float size,dim;
    ${Q}
    void main(){
      vec3 p=position;
      float a=hash(p.xz);
      p.x+=.198*sin(2.*p.y+now*.89);
      p.y=mod(p.y+now*(.22+.51*a),13.);
      vec4 view=modelViewMatrix*vec4(p,1.);
      size=1.73+pow(a,6.)*9.13;
      gl_PointSize=clamp(size*15./(-view.z),1.,21.);
      dim=(1.-smoothstep(9.,34.,-view.z))*(1.-smoothstep(10.,13.,p.y));
      gl_Position=projectionMatrix*view;
    }`,fragmentShader:`
      varying float size,dim;
      void main(){
        vec2 q=gl_PointCoord-.5;
        float d=length(q);
        float ring=1.-smoothstep(.016,.101,abs(d-.37));
        float gloss=1.-smoothstep(.013,.142,length(q+vec2(.178,.217)));
        float a=mix(.41*(1.-smoothstep(.074,.49,d)),ring*.176+gloss*.891,smoothstep(1.8,6.,size));
        gl_FragColor=vec4(.52,.964,.953,a*dim);
      }`})),u=t.own(new Mt);u.setAttribute("position",new pt(r,3));const d=new qt(u,f);a.add(d),n.mirror.special.push(d)}function w1(n,s,t){const a=n.fog.color.clone(),o=new Et(2122611);b1(n,s,t),x1(n,s);const e=v1(n,s);return(l,i,p)=>{const r=n.track.lakeLight(l);n.fog.color.copy(a).lerp(o,r),e(l,i,p)}}function Jt(n,s,t,a,o,e,l,i=41){const{k:p,mirror:r}=n,c={A:{value:t},B:{value:a},radius:{value:e},clock:l,arch:{value:o},salt:{value:i*.391}},h=`
  uniform vec3 A,B;
  uniform float clock,radius,arch,salt;
  vec3 along(float s) {return mix(A,B,s)+vec3(0.,arch*s*(1.-s),0.);}
  vec3 tangent(float s){return normalize(B-A+vec3(0.,arch*(1.-2.*s),0.));}
  vec3 right=vec3(1.);
  void frame(){right=normalize(cross(B-A,vec3(0.,1.,0.)));}
 `,f=p.own(new H({side:G,uniforms:c,vertexShader:h+Q+`
      varying vec2 st;
      varying vec3 outward,toEye;
      varying float bubbles;
      void main(){
       frame();
       float s=uv.y,theta=uv.x*6.283185;
       float a=sin(theta);
       vec3 n=normalize(cross(right,tangent(s)));
       vec3 pos=along(s);
       float u=3.67*s-clock*2.78+salt;
       float f=noise(vec2(u,a*6.))+.37*noise(vec2(u*4.49,cos(theta)*17.));
       float r=radius*(.91+(.56*f-.13)*smoothstep(.01,.78,s));
       vec3 e=right*cos(theta)*(1.+.34*s)+n*a*(1.-.44*s);
       pos+=e*r;
       st=uv;
       vec4 eye=modelViewMatrix*vec4(pos,1.);
       gl_Position=projectionMatrix*eye;
       toEye=-eye.xyz;
       outward=normalMatrix*e;
       bubbles=f;
      }`,fragmentShader:h+Q+`
      varying vec2 st;
      varying vec3 outward,toEye;
      varying float bubbles;
      void main(){
       float flow=st.y-clock*.854+salt;
       float c=sin(st.x*6.283185);
       vec2 u=vec2(c*11.2+1.26*bubbles,flow*6.1);
       float n=.46*noise(u)+.22*noise(u*2.56)+.19*noise(u*vec2(6.34,10.3))+.13*noise(u*18.);
       vec3 normal=normalize(outward);
       float rim=pow(max(0.,1.-abs(dot(normalize(toEye),normal))),2.23);
       float bead=smoothstep(.438,.79,n+.19*(bubbles-.65));
       vec3 tint=mix(vec3(.012,.039,.057),vec3(.29,.468,.543),n);
       tint+=vec3(.813,.921,1.04)*(bead+.24*rim)*(.47+.926*st.y);
       tint+=vec3(.56,.827,.91)*rim*pow(max(0.,1.-abs(c)),7.);
       gl_FragColor=vec4(tint,1.);
       ${X}
      }`})),u=Y(s,p.own(new fo(1,1,31,48)),f),d=t.clone().lerp(a,.5),v=new qo(d,.5*t.distanceTo(a)+Math.abs(o)*.25+e*5);u.geometry.boundingSphere=v;const m=p.own(new H({uniforms:c,depthWrite:!1,transparent:!0,blending:dt,vertexShader:h+`
     varying float density;
     void main(){
      frame();
      float phase=fract(clock*(.78+.101*position.z)+position.x);
      float a=6.283185*position.y, r=position.z;
      vec3 n=normalize(cross(right,tangent(phase)));
      vec3 pos;
      if(position.x<.58){
        pos=along(phase)+radius*(cos(a)*right+sin(a)*n*.74)*(.89+phase*(.59+r*r*1.15));
      }else{
        vec3 dir=vec3(cos(a),0.,sin(a));
        pos=B+radius*(dir*(.56+phase*3.72)*(.81+.443*r)+vec3(0.,(1.5+11.*r*r)*phase*(1.-phase),0.));
      }
      vec4 view=modelViewMatrix*vec4(pos,1.);
      float range=length(view.xyz);
      gl_PointSize=clamp((41.+76.*r*r)*radius/max(.01,-view.z),1.,27.);
      density=smoothstep(0.,.227,phase)*(1.-smoothstep(.77,1.,phase))*(1.-smoothstep(27.,65.,range))*(.38+.33*r);
      gl_Position=projectionMatrix*view;
     }`,fragmentShader:`
    varying float density;
    void main(){
      float a=1.-smoothstep(.047,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(.52,.711,.823,density*a);
      ${X}
    }`})),w=st(i),g=p.own(new Mt);g.setAttribute("position",new pt(Array.from({length:3*(n.stage.low?920:2760)},()=>w()),3)),g.boundingSphere=v;const k=new qt(g,m);return s.add(k),r.special.push(k),u}function oo(n){const s=Math.max(0,Math.min(1,(n-4)/24));return 4.72+4.21*s*s*(3-2*s)}function M1(n){const{k:s,stage:t,fog:a}=n;return s.own(new H({side:G,uniforms:{stone:{value:t.sources.bluestone},rust:{value:t.sources.steel},weathering:{value:t.weathering},mist:{value:a.color}},vertexShader:yt,fragmentShader:`
    varying vec3 world,axis;
    uniform sampler2D stone,rust,weathering;uniform vec3 mist;
    ${Q}
    ${Oo}
    void main(){
      float s=-world.z-33.;
      float face=step(.7,1.-abs(axis.z));
      float x=abs(world.x)-4.12;
      float h=world.y-2.71;
      float radius=length(vec2(x,h));
      float angle=atan(x,h);
      vec2 uv=mix(world.xy,vec2(angle*3.76,s),face);
      vec2 tile=fract(uv/vec2(1.72,2.31));
      vec3 pits=texture2D(weathering,uv*vec2(.274,.25)).rgb;
      vec3 streaksMap=texture2D(weathering,uv*vec2(.517,.142)+.622).rgb;
      float join=max(abs(tile.x-.5),abs(tile.y-.5));
      float line=smoothstep(.487,.499,join);
      float lip=smoothstep(.46,.49,join);
      float stain=.246*pits.g+.28*streaksMap.b+.276*streaksMap.g+.198*noise(uv*1.51);
      float grain=pits.r*.62+streaksMap.r*.38;
      float wear=smoothstep(.427,.713,stain);
      float damp=smoothstep(.446,.752,.26*stain+.33*streaksMap.b+.41*pits.b);
      vec3 V=normalize(cameraPosition-world);
      vec3 outward=normalize(axis);
      if(dot(outward,V)<0.)outward=-outward;
      vec3 n=relief(world,outward,.0037*grain+.004*pits.g-.013*line-.004*lip);
      vec3 highlight=reflect(-V,n);
      vec3 base=texture2D(stone,uv*.274).rgb;
      vec3 patina=texture2D(rust,uv*.19).rgb;
      vec3 rock=mix(base*vec3(.87,.875,.88),patina,wear*.766)*(.56+.69*grain);
      float stripe=(1.-smoothstep(.137,.261,abs(h-.81)))*(1.-face);
      vec3 accent=mix(vec3(.013,.101,.167),vec3(.456,.238,.067),step(0.,world.x));
      rock=mix(rock,accent,stripe*(1.-smoothstep(.54,.719,stain))*.89);
      float endLight=exp(-abs(world.y-9.)*.446);
      float seam=exp(-abs(radius-3.67)*1.8);
      float dist=mod(s+3.,6.)-3.;
      float interval=exp(-.418*dist*dist);
      float tube=interval*exp(-.211*pow(abs(abs(uv.x)-5.35),2.));
      vec3 paint=rock*(.23+1.14*endLight+.427*seam+.36*smoothstep(-2.,9.,world.y));
      paint=mix(paint,rock*(.21+.72*interval),face);
      vec3 gold=vec3(.966,.402,.112);
      vec3 flame=mix(vec3(.224,.749,1.),gold,step(0.,world.x));
      paint+=flame*(.41+.78*wear)*(.337*seam*(1.-face)+tube*.541*face);
      float grazing=pow(1.-clamp(dot(V,n),.0,1.),3.);
      float sheen=pow(max(.0,highlight.y),4.)+pow(max(.0,1.-abs(highlight.y-.124)),17.);
      paint*=1.-.23*damp;
      paint+=flame*(.23+.73*damp)*(.053+.186*grazing)*sheen*(.319+interval+seam);
      paint*=1.-.407*exp(-abs(radius-3.82)*4.67)*(1.-face);
      paint*=.56+.44*smoothstep(.08,.83,world.y);
      paint+=vec3(.746,.654,.42)*.26*exp(-abs(uv.x)*.43)*interval*face;
      paint*=1.-line*.564;
      paint*=.56+.84*grain;
      float d=distance(world,cameraPosition);
      paint*=.72+.24*face;
      gl_FragColor=vec4(mix(paint,mist*.21,1.-exp(-d*d*.00054)),1.);
      ${X}
    }`}))}function z1(n,s,t,a){const{k:o,mirror:e}=n,l=o.own(new H({uniforms:{vigour:{value:a},side:{value:Math.sign(t)},tex:{value:e.target.texture},...e.params},side:G,transparent:!0,depthWrite:!1,forceSinglePass:!0,vertexShader:`
    uniform mat4 reflectionVP;
    uniform float now,vigour,side; varying vec4 projected;varying vec2 st;varying vec3 world;
    ${Q}
    void main(){
     float dist=uv.y*56.-10.;
     float join=smoothstep(-10.,.0,dist);
     vec3 p=position;
     float u=2.*uv.x-1.;
     p.x=u*(1.87+.745*join)-side*2.15*(1.-join);
     p.y=.026+join*.144;
     p.z=-dist;
     st=vec2(p.x,dist);
     float rolling=sin(dist*3.26+now*6.5+.79*sin(p.x*3.25))*.47+noise(st*vec2(1.391,1.33)+vec2(0.,now*3.16));
     p.y+=join*vigour*(.11+.291*rolling);
     vec4 q=modelMatrix*vec4(p,1.);
     world=q.xyz;
     projected=reflectionVP*q;
     gl_Position=projectionMatrix*viewMatrix*q;
    }`,fragmentShader:`
    uniform sampler2D tex;uniform bool simple;
    uniform float now,side,vigour; varying vec4 projected;varying vec2 st;varying vec3 world;
    ${Q}
    void main(){
     vec2 q=st+vec2(.092*sin(st.y*.461+now),now*(.42+3.27*vigour));
     float dig=noise(q*1.633);
     float wash=noise(q*vec2(3.74,5.21)+dig*1.86);
     float wave=noise(q*vec2(9.243,17.452)+2.537*wash);
     float white=noise(q*vec2(25.,51.)-now*1.368);
     float mobile=1.-smoothstep(.015,.14,fwidth(st.y));
     white=mix(.48,white,mobile);
     float crest=smoothstep(.431,.76,.31*dig+.28*wash+.29*wave+.12*white);
     float rim=smoothstep(1.67,2.617,abs(st.x));
     vec2 uv=projected.xy/projected.w*.5+.5;
     vec2 perturb=(vec2(dig,wave)-.5)*(vec2(.023,.059)+vec2(.042,.125)*vigour);
     vec3 reflectance=simple?vec3(.071,.135,.161):texture2D(tex,clamp(uv+perturb,.001,.999)).rgb;
     vec3 light=side<0.?vec3(.135,.691,1.):vec3(1.,.411,.098);
     float edge=pow(max(0.,cos(st.y*.795+wash)),9.);
     vec3 river=mix(reflectance,vec3(.012,.099,.137),.089+vigour*.37);
     river+=light*(.027+.452*edge*rim+.083*crest);
     river+=vec3(.788,.916,1.)*vigour*crest*(.37+1.46*rim+.51*white);
     river*=.76+.24*smoothstep(.0,.427,abs(st.y));
     float mask=smoothstep(-10.,-2.,st.y);
     gl_FragColor=vec4(river,mask);
     ${X}
    }`})),i=Y(s,o.own(new fo(1,1,47,295)),l,t,0,0);return i.geometry.boundingSphere=new qo(M(0,0,-18),33),n.mirror.special.push(i),i}function k1(n,s,t,a,o){const{ride:e,track:l,k:i,stage:p}=n,r=e.length+7,c=3.19,h=_(s);l.put(h,r,0,0);const f=O(i,9146766,p.weathering),u=O(i,3952482,p.weathering),d=O(i,13206595,p.weathering),v=M1(n),m=new Ee;m.absarc(0,c,9.19,0,N,!1);for(const z of[-4.12,4.12]){const x=new Le;x.absarc(z,2.71,3.73,0,N,!0),m.holes.push(x)}Y(h,i.own(new Ie(m,74)),v,0,0,.04);const w=[];for(const[z,x]of t.entries()){const y=z?1:-1,b=y*4.12,S=e.twin&&["利马","蒙得维的亚"].includes(x.name),P=S&&x.name==="利马",T=i.own(new wt({color:z?16749608:6872831}));w.push(T);const C=_(h,b,2.71,0);i.cyl(C,v,3.755,3.755,46,0,0,-22.98,60,!0).rotation.x=j*.5,i.cyl(C,i.mat(462871),3.81,3.81,.1,0,0,-45.95,40).rotation.x=j*.5;for(let $=0;$<8;$++){const F=-$*6;i.ring(C,$?u:d,3.774,$?.103:.22,0,0,F+.132,54),i.ring(C,f,3.644,.084,0,0,F-.151,48),$||i.ring(C,T,3.639,.043,0,0,.314,72);for(const R of[-1,1]){if(i.box(C,u,.39,.93,.232,R*3.44,.226,F+.1),i.box(C,T,.147,.588,.209,R*3.415,.212,F+.211),$<4){for(const B of[-.131,.537])i.box(C,f,.249,.068,.214,R*3.415,B,F+.225),i.cyl(C,d,.028,.028,.066,R*3.415,B,F+.334,6).rotation.x=j/2;for(const B of[.039,.192,.362])i.box(C,u,.227,.016,.028,R*3.415,B,F+.322);i.bar(C,f,.033,M(R*3.409,.231,F),M(R*3.74,.231,F))}i.box(C,d,.083,.094,6.05,R*2.972,-1.912,F-3),i.box(C,T,.089,.055,6.041,R*2.911,-1.879,F-3);for(const B of[-1,1])i.box(C,T,.063,.139,.669,R*3.315,-.817+B*.187,F-2.97).rotation.x=-.62*B}i.box(C,f,1.91,.26,.442,0,3.414,F),i.box(C,i.lit(16762497,2.41),1.33,.137,.432,0,3.278,F);for(const R of[-.69,.69])i.box(C,u,.098,.414,.461,R,3.37,F),i.cyl(C,d,.047,.044,.092,R,3.429,F+.215,6).rotation.x=j/2}for(let $=0;$<40;$++){const F=$*N/40,R=_(C,Math.sin(F)*3.844,Math.cos(F)*3.844,.291);i.cyl(R,u,.121,.12,.084,0,0,-.016,10).rotation.x=j/2,i.cyl(R,f,.084,.089,.128,0,0,.082,6).rotation.x=j/2,i.cyl(R,d,.051,.056,.052,0,0,.147,8).rotation.x=j/2}o(h,x,S?P?"急 流":"缓 流":x.country+"   /   "+x.id,y).position.set(b,7.712,.61);for(const $ of[-1,1])i.cyl(h,d,.051,.051,2.378,b+$*1.677,9.177,.61,9),i.box(h,u,.201,.199,.904,b+$*1.677,10.21,.237);if(i.box(h,u,5.71,.39,46,b,-.19,-22.9),z1(n,h,b,P?1:S?.009:z?.025:.141),P)for(const $ of[-2.85,-11.09]){const F=_(h,-7.38,3.107,$);F.rotation.y=j/2,i.cyl(F,u,.628,.628,1.903,0,0,.464,18,!0).rotation.x=j/2,io(i,F,u,d,.654,1.32,12),Jt(n,h,M(-5.996,3.117,$),M(-3.614,.33,$+3.809),2.597,.621,a,41-$)}}for(let z=0;z<4;z++){const x=8+6*z,y=oo(x),b=Math.acos(-3.19/y),S=_(s);l.put(S,x,0,c);for(const P of[-1,1])i.ring(S,f,y-.14,.111,0,0,P*.18,68,2*b).rotation.z=j*.5-b;i.ring(S,u,y-.194,.209,0,0,0,68,2*b).rotation.z=j*.5-b;for(let P=0;P<29;P++){const T=b*(P/14-1),C=_(S,(y-.316)*Math.sin(T),(y-.316)*Math.cos(T),0);C.rotation.z=-T,i.cyl(C,d,.079,.086,.357,0,0,0,6)}for(const P of[-1,1]){const T=_(S,P*(y-.736),0,.063);i.box(T,u,.193,1.24,.388,P*.29,.03,-.04),i.box(T,d,.443,.123,.224,P*.163,.518,-.054),i.bar(T,u,.047,M(0,.474,0),M(P*.31,.269,0)),i.cyl(T,i.lit(16761717,4.98),.161,.164,.74,0,0,0,16),i.cyl(T,d,.156,.292,.142,0,.407,0,16),i.cyl(T,u,.264,.219,.118,0,-.412,0,16);for(const A of[-.236,0,.236])i.ring(T,u,.192,.019,0,A,0,16).rotation.x=j*.5;for(let A=0;A<8;A++){const $=N*A/8;i.cyl(T,u,.014,.011,.794,.192*Math.sin($),0,.192*Math.cos($),6)}const C=l.basis(x).xy(P*(y-.719),c);i.glow(n.scene,"#ff9d36",C.x,C.y,C.z,3.529,3.301,.86)}}const g=_(s);l.put(g,4,0,c);const k=Math.acos(-c/4.72);i.ring(g,u,4.453,.224,0,0,0,64,k*2).rotation.z=j/2-k;for(const z of[-1,1])i.ring(g,f,4.392,.082,0,0,z*.173,64,k*2).rotation.z=j/2-k;for(const z of[-1.351,-1.25,1.157,1.239,.627,-.652]){const x=Math.abs(z)>.75?.165:.246,y=Array.from({length:16},(b,S)=>{const P=4+S*1.936,T=oo(P)-.435-x;return l.basis(P).xy(T*Math.sin(z),c+T*Math.cos(z))});i.tube(s,Math.abs(z)>1.18?f:d,x,y,12,36);for(const b of[4.07,8,14,20,26,r-.138]){const S=oo(b)-.435-x,P=_(s);l.put(P,b,S*Math.sin(z),c+S*Math.cos(z)),P.rotation.order="YXZ",P.rotation.z=-z,P.rotation.x=Math.atan((oo(b+.15)-oo(b-.15))/.3),i.cyl(P,u,x+.071,x+.077,.231,0,0,0,14).rotation.x=j/2,i.box(P,u,.135,.336,.171,0,x+.132,0);for(const T of[-1,1])i.cyl(P,d,x+.084,x+.083,.048,0,0,T*.101,16).rotation.x=j/2,i.cyl(P,f,.039,.043,.062,T*(x+.026),0,.128,6).rotation.x=j/2}}i.box(h,f,4.328,.319,4.11,0,11.621,6.171),i.box(h,i.lit(15267327,6.89),4.081,.156,3.937,0,11.426,6.171);for(let z=-3;z<=3;z++)i.box(h,u,.107,.197,3.933,.585*z,11.261,6.171);return Lt(n,a,M(0,11.087,-r+6.171),M(-3.97,-11.12,2.29),3.697,1.631,1.67,46),z=>{for(const x of[0,1])w[x].color.setHex(x?16753732:6479871).multiplyScalar(z?z===(x?1:-1)?5.82:.472:2.97)}}function uo(n,s,t,a=1){const{stage:o,k:e,fog:l}=n;return e.own(new H({vertexShader:yt,side:G,uniforms:{stone:{value:o.sources.bluestone},rust:{value:o.sources.steel},mist:{value:l.color},power:{value:a},sun:{value:new Et(s)},shade:{value:new Et(t)}},fragmentShader:`
    varying vec3 world,axis,localP;
    varying vec2 st;
    uniform sampler2D stone,rust;
    uniform vec3 sun,shade,mist;uniform float power;
    ${Q}
    void main(){
     vec3 E=cameraPosition-world;
     vec2 uv=vec2(world.x*.95-world.z*.558,world.y+.37*world.x+.581*world.z);
     float clay=noise(uv*2.26)*.32+noise(uv*4.61)*.29+noise(uv*14.3)*.265+noise(uv*36.8)*.125;
     float column=noise(uv*vec2(21.83,2.188));
     float worn=noise(uv*126.7)*.39+.43*noise(uv*87.31)+.18*noise(uv*61.);
     vec3 diffuse=texture2D(stone,uv*.44).rgb;
     float rough=texture2D(rust,uv*.41).r;
     float strata=smoothstep(.167,.793,.41*clay+.237*rough+.312*column+.17*st.x);
     vec3 n=normalize(axis+vec3(worn-.5,clay-.5,column-.5)*.31);
     vec3 eye=normalize(E);
     if(dot(n,eye)<0.)n=-n;
     float rim=pow(max(0.,1.-abs(dot(n,eye))),3.);
     float sunlit=max(0.,dot(n,normalize(vec3(.52,1.,.21))));
     float valley=pow(max(0.,cos(localP.y*1.774)),3.);
     float light=exp(-.331*abs(localP.y-3.49));
     vec3 base=mix(shade,sun,clamp(.36*st.x+.65*strata,.0,1.))*(.22+1.43*diffuse.g+.62*worn);
     base*=.36+sunlit*.347+light*(.51+.63*max(0.,-n.z))+.12*valley;
     base*=.54+.61*st.y;
     base+=sun*pow(light,3.)*(.105+.203*worn+.29*rim);
     base*=.47+worn;
     base+=vec3(.117,.16,.19)*rim*sunlit*.592;
     base*=power*(.6+.42*smoothstep(.056,1.43,world.y));
     gl_FragColor=vec4(mix(base,mist,1.-exp(-.00055*dot(E,E))),1.);
     ${X}
    }`}))}function Co(n,s,t,a,o,e,l){const i=[],p=[],r=[],c=st(l);for(let h=0;h<o;h++){const f=.31+.69*c(),u=-e+h*2*e/o+.0016,d=-e+(h+1)*2*e/o-.0016,v=s-(h===Math.floor(o*.5)?.132:0)+c()*.043,m=a+.083*c(),w=[[t,-m],[v+.057,-m],[v,-m+.057],[v,m-.057],[v+.057,m],[t,m]],g=(k,z,x)=>M(Math.sin(k)*z,Math.cos(k)*z,x);for(let k=1;k<w.length;k++){const[z,x]=w[k-1],[y,b]=w[k];for(let S=0;S<3;S++){const P=i.length/3;for(const T of[S,S+1]){const C=u+(d-u)*T/3,A=T===0||T===3?.486:1;i.push(...g(C,z,x).toArray(),...g(C,y,b).toArray()),p.push(f,A*(k===2?1.13:1),f,A*(k===4?1.13:1))}r.push(P,P+1,P+2,P+2,P+1,P+3)}}for(const k of[u,d]){const z=i.length/3;for(const[x,y]of w)i.push(...g(k,x,y).toArray()),p.push(.13,.061);for(let x=2;x<w.length;x++)r.push(z,z+x-1,z+x)}}return n.own(it(i,p,r))}function S1(n,s,t,a,o=!1){const{k:e}=n,{iron:l,brass:i}=s,p=new L,r=Co(e,a?3.766:3.944,4.855,a?.451:.275,a?23:31,j*.5,138);Y(p,r,t,0,3.19);for(const c of[-1,1]){const h=4.213*c;for(let u=0;u<6;u++){const d=e.box(p,t,.629+u%2*.069,.531,a?.932:.713,h,.522*u+.275);d.scale.y-=.014}e.box(p,i,.873,.104,.897,h,2.91),e.box(p,t,.849,.23,.954,h,3.119),e.box(p,t,.941,.43,1.079,h,.21);const f=_(p,3.751*c,3.324,.187);e.box(f,l,.571,.151,.479,.151*c,.447),e.cyl(f,i,.051,.046,.517,0,.335,0,8),e.cyl(f,l,.121,.283,.167,0,.16,0,8),e.cyl(f,e.lit(o?7597823:16760679,4.29),.187,.149,.448,0,-.133,0,8),e.cyl(f,l,.249,.079,.122,0,-.42,0,8);for(let u=0;u<6;u++){const d=u*N/6;e.cyl(f,l,.016,.018,.544,.194*Math.sin(d),-.11,.194*Math.cos(d),5)}}return p}function P1(n,s,t,a){const o=new L;n.cyl(o,n.mat(1120025,.86,.11),1.159,1.159,.313,0,0,-.066,32).rotation.x=j*.5,n.ring(o,s,1.149,.12,0,0,.08,42),n.ring(o,t,1.263,.047,0,0,.126,42),n.ring(o,n.lit(a?16744736:8445951,1.78),1.031,.023,0,0,.091,38);for(let e=-5;e<=5;e++){const l=e*.198,i=Math.sqrt(1.167-l*l)*2;n.cyl(o,s,.041,.041,i,l,0,.165,7),n.cyl(o,t,.025,.025,i,0,l,.18,7).rotation.z=j*.5}for(let e=0;e<18;e++){const l=e*N/18;n.cyl(o,t,.049,.051,.102,1.14*Math.cos(l),1.14*Math.sin(l),.219,6).rotation.x=j/2}return o}function j1(n){const s=st(8945);return n.own(kt(2048,1024,t=>{t.fillStyle="#000",t.fillRect(0,0,2048,1024),t.lineJoin="round";for(let a=0;a<134;a++){const o=s()*2048,e=a%2,l=(e?748:277)+108*Math.sin(o*.006135+2.73*e)+(s()-.5)*164,i=a%13===0?1.28:.251+.547*s(),p=e===1?"#79b6ff":"#22efff";for(const r of[-2048,0,2048])if(!(o+r<-131||o+r>2179)){t.save(),t.translate(o+r,l),t.rotate((s()-.5)*.28+Math.cos(o*.006135+2.73*e)*.42),t.scale(i,i),t.shadowBlur=0,t.beginPath(),t.moveTo(-35,0),t.quadraticCurveTo(3,-24,35,-2),t.quadraticCurveTo(18,14,-4,10),t.lineTo(-5,18),t.lineTo(-14,8),t.lineTo(-35,1),t.lineTo(-53,12),t.lineTo(-47,0),t.lineTo(-54,-12),t.closePath(),t.lineWidth=12,t.strokeStyle=p+"28",t.stroke(),t.fillStyle=p+"af",t.fill(),t.lineWidth=3,t.strokeStyle=p,t.stroke(),t.beginPath(),t.arc(21,-3,1.75,0,N),t.fillStyle="#fffbbb",t.fill();for(let c=0;c<10;c++)t.fillStyle="#c5f4fb80",t.fillRect(s()*30-18,s()*9-5,s()*3,1.5);t.restore()}}},!0))}function q1(n){const{k:s,scene:t,track:a,stage:o}=n,e=O(s,15315821,o.weathering,1.36,.42),l=O(s,7362889,o.weathering,1.12,.84),i=uo(n,12221251,5784112,1.22),p=s.mat(1970952,.412,.649),r=[];for(let c=0;c<Vo.length;c++){let h=function(g,k=.052){s.tube(w,p,k*1.63,g,9,28),s.tube(w,e,k*1.18,g.map(z=>z.clone().add(M(0,0,.049))),10,27),s.tube(w,m,k*.48,g.map(z=>z.clone().add(M(0,0,.096))),8,26)},f=function(g,k){s.ring(w,p,g,.088,0,k,0,32),s.ring(w,e,g,.063,0,k,.042,32),s.ring(w,m,g,.025,0,k,.096,32)};const u=Vo[c],d=c===1?-1:1,v=_(t);a.put(v,u,d*3.916,2.194),v.rotateY(-d*j*.5);const m=s.own(new wt({color:16759634}));if(r.push(m),a.inside(u)){s.box(v,l,2.933,3.706,.719,0,-.396,-.754),s.box(v,e,3.33,.186,.918,0,1.51,-.75);for(const g of[-1,1])s.cyl(v,e,.086,.094,3.541,1.382*g,-.482,-.367)}s.cyl(v,i,1.319,1.392,.78,0,0,-.481,36).rotation.x=j/2,s.cyl(v,l,1.052,1.139,.145,0,0,-.038,36).rotation.x=j/2,s.ring(v,e,1.219,.067,0,0,-.05,54),s.ring(v,m,1.153,.032,0,0,.017,58),s.ring(v,e,1.081,.057,0,0,.037,48),s.ring(v,e,.943,.025,0,0,.048,58);for(let g=0;g<32;g++){const k=N*g/32,z=_(v);z.rotation.z=k,g%4===0&&(s.cyl(z,e,.063,.064,.209,1.238,0,-.039,6).rotation.x=j/2),s.box(z,g%2?e:m,.073,.019,.024,1.002,0,.061)}const w=_(v,0,.044,.074);if(c)if(c===1)for(const g of[-1,0,1])h(Array.from({length:13},(k,z)=>M(-.599+z*.098,g*.32+.136*Math.sin(z*j/6))));else{f(.277,.011);for(let g=0;g<10;g++){const k=g*N/10;h([M(.448*Math.sin(k),.448*Math.cos(k)),M(.703*Math.sin(k),.703*Math.cos(k))],.038)}}else{f(.147,.556),h([M(0,.414),M(0,-.612)]),h([M(-.376,.211),M(.376,.211)]),h([M(-.62,-.116),M(-.421,-.426),M(0,-.59),M(.421,-.426),M(.62,-.116)]);for(const g of[-1,1])h([M(g*.718,-.343),M(g*.63,-.101),M(g*.378,-.167)],.038)}for(let g=0;g<=c;g++)s.cyl(v,m,.033,.033,.074,.131*(g-c/2),-.777,.079,10).rotation.x=j/2;s.glow(v,"#ffbf68",0,0,.22,3.86,3.22,.28);for(let g=0;g<8;g++){const k=_(t);a.put(k,u-(g+1)*1.244,d*3.142,.721),s.box(k,l,.183,.142,.471),s.box(k,m,.204,.079,.292,0,.032,0),s.batch(k)}s.batch(v,!1)}return c=>{for(let h=0;h<r.length;h++){const f=n.ride.marks.includes(h),u=Math.abs(n.ride.s-Vo[h]);r[h].color.setHex(f?7595722:16759897).multiplyScalar(f?2.42:1.59+1.043*Math.exp(-u*.064)*(1+.22*Math.cos(c*3.19)))}}}function A1(n){const s=st(887);return n.own(kt(1536,512,(t,a,o)=>{t.fillStyle="#000",t.fillRect(0,0,a,o);const e=(c,h,f,u="")=>{const d=new Path2D(c);u&&(t.fillStyle=u,t.fill(d)),t.lineWidth=h,t.strokeStyle=f,t.stroke(d)};t.lineJoin="round",t.lineCap="round";const l="M 86 53 C 174 95 227 158 330 204 C 420 220 667 133 908 131 Q 1139 126 1286 215 Q 1411 227 1472 255 C 1416 279 1313 288 1254 294 Q 1134 379 849 350 C 611 314 432 250 326 259 C 248 270 210 376 110 393 Q 171 305 215 228 Q 173 166 86 53Z",i=["M 643 175 Q 522 119 421 121 Q 473 147 509 202Z","M 1074 282 Q 1009 372 845 426 Q 959 422 1067 379 L 1167 310Z","M 666 299 Q 593 387 471 372 L 547 288Z","M 503 274 Q 430 321 365 311 L 431 258Z"];t.shadowColor="#33d5ff",t.shadowBlur=19,e(l,6,"#89efff","#153b58");for(const c of i)e(c,4.65,"#aff7ff","#135486");t.shadowBlur=0,t.save();const p=new Path2D(l);t.clip(p);const r=t.createLinearGradient(0,122,0,387);for(const[c,h]of[[0,"#70e9ff"],[.21,"#2693be"],[.44,"#103356"],[.52,"#30a6c5"],[.71,"#164366"],[1,"#b8f2ff"]])r.addColorStop(c,h);t.fillStyle=r,t.fillRect(0,0,a,o);for(let c=0;c<12600;c++){const h=s()*a,f=90+284*s();t.fillStyle=c%3?"#96f7ff89":"#020924a6",t.fillRect(h,f,1+s()*5,1+s()*2.1)}for(let c=0;c<3;c++)for(let h=0;h<24;h++){const f=352+h*33.1,u=227+.079*(f-820)+(c-1)*(26+55*Math.sin(h*.092));t.lineWidth=2.446,t.strokeStyle="#b1faffb7",t.fillStyle=c===1?"#88e8ffb1":"#a5e8ff50",t.beginPath(),t.moveTo(f,u),t.lineTo(f+22,u-8),t.lineTo(f+34,u+6),t.lineTo(f+21,u+11),t.closePath(),t.fill(),t.stroke()}e("M 320 214 Q 861 53 1224 192",9,"#abffff94"),e("M 1195 181 Q 1084 260 1206 317",8,"#abefff"),e("M 1210 185 Q 1121 261 1229 312",3,"#66bff4"),e("M 1240 277 Q 1321 257 1446 262",3,"#91c5fb"),t.restore();for(let c=0;c<4;c++)e("M "+(1289+24*c)+" 283 q -6 23 -37 "+(44-c*5),4,"#c0f5ff");for(const c of i){t.save(),t.clip(new Path2D(c));for(let h=0;h<36;h++)e("M "+(390+h*24)+" 65 l -142 413",2.6,"#acf7ffb9");t.restore()}for(let c=0;c<12;c++)e("M 265 222 L "+(95+c*8.9)+" "+(63+c*11.26),2.4,"#9beafbac");t.shadowColor="#81ffff",t.shadowBlur=7,e("M 833 429 Q 1006 353 1075 284",5.6,"#aaffff"),e(l,4.13,"#c7feff"),t.fillStyle="#d3ffff",t.beginPath(),t.arc(1263,223,18,0,N),t.fill(),t.fillStyle="#062e44",t.beginPath(),t.arc(1267,224,11,0,N),t.fill(),t.fillStyle="#f9f6d7",t.beginPath(),t.arc(1271,219,4,0,N),t.fill()}))}function C1(n,s,t,a){const o=.34*Math.sin(2.62*n+s*5.32+t)+.33*Math.cos(n*.866+s*12.119+t*.173)+.19*Math.sin(2.583*n+s*16.385)+.116*Math.cos(6.335*n-s*36.819)+.074*Math.cos(9.264*n+s*52.923);return 4.72+a*(o-.091)*Math.min(1,Math.max(0,(Math.abs(s)-.22)*5.4))*Math.min(1,Math.max(0,(2.3-Math.abs(s))*3.98))}function Ae(n,s,t){const{k:a}=n,o=st(153+t*1061),e=new L,l=[],i=[],p=[],r=new Lo(1,1),c=r.attributes.position;for(let h=0;h<78;h++){const f=.073+.538*Math.pow(o(),2.72),u=(o()<.5?-1:1)*(3.412+.456*o()+f*.3),d=(o()-.5)*12,v=.433+1.061*o(),m=.113+.749*o(),w=.55+o()*.37,g=1.16+o();for(let k=0;k<c.count;k++){const z=c.getX(k),x=c.getY(k),y=c.getZ(k),b=f*(.87+.29*Math.cos(z*3.17-x*2.55+y*1.372+m*82));p.push(l.length/3),l.push(u+z*b,x*v*b+.21*f,d+g*y*b),i.push(m,w+.39*x)}}return r.dispose(),Y(e,a.own(it(l,i,p)),s),e}function o0(n,s){const{k:t,fog:a}=n,o=st(51401+s*841),e=t.own(new H({uniforms:{mist:{value:a.color}},vertexShader:yt,side:G,fragmentShader:`
     varying vec2 st; varying vec3 axis,world;
     uniform vec3 mist;
     ${Q}
     void main(){
      vec3 E=cameraPosition-world;
      float f=noise(world.xy*14.2+world.z*.731);
      vec3 n=normalize(axis+vec3(.03,-.06,.096)*f);
      vec3 reflected=reflect(normalize(-E),n);
      float spec=pow(max(0.,reflected.y),4.);
      float edge=pow(1.-min(1.,abs(dot(n,normalize(E)))),2.);
      float streak=pow(abs(sin(reflected.x*5.46+reflected.z*2.5)),8.);
      vec3 tint=mix(vec3(.024,.089,.151),vec3(.339,.722,.879),st.y);
      tint+=vec3(.241,.752,1.08)*(edge*.429+spec*1.08+.41*streak);
      float ground=smoothstep(.5,.98,st.y);
      tint+=vec3(.34,.415,.51)*ground;
      tint*=.74+.536*f;
      gl_FragColor=vec4(mix(tint,mist,1.-exp(-.00072*dot(E,E))),1.);
      ${X}
     }`})),l=new L,i=[],p=[],r=[];for(let c=0;c<112;c++){const f=(o()<.5?-1:1)*(1.84+o()*2.04),u=2.761*(o()-.5),d=3.19+Math.sqrt(4.7**2-f*f)+.37,v=.831+o()**2*(.67+.44*Math.abs(f)),m=.056+.066*v,w=o()*.136-.068,g=N*o();for(let k=0;k<4;k++){const z=k/3;for(let x=0;x<=6;x++){const y=g+N*x/6,b=m*(.014+z**.86*.98+.035*o()),S=i.length/3;i.push(f+b*Math.sin(y)+(1-z)*w,d-v*(1-z),u+b*Math.cos(y)),p.push(x/6,z),k&&x&&r.push(S-8,S-7,S,S-8,S,S-1)}}}return Y(l,t.own(it(i,p,r)),e),l}function ve(n,s){return n.k.own(new H({uniforms:{clock:s,mist:{value:n.fog.color}},side:G,vertexShader:`uniform float clock;
`+yt.replace("world=p.xyz;","p.x+=uv.y*.046*sin(clock*1.68+p.z*.8+p.y*.83);p.z+=uv.y*.034*cos(clock*1.21+p.x*1.23);world=p.xyz;"),fragmentShader:`
  varying vec3 world,axis;
  uniform vec3 mist;
  varying vec2 st;
  ${Q}
  void main(){
   float wash=noise(world.xz*19.16+world.y*3.87);
   float face=.5+.5*axis.y;
   vec3 E=cameraPosition-world;
   float rim=1.-abs(dot(normalize(E),axis));
   float vein=1.-smoothstep(.011,.118,abs(st.x-.5));
   float leaf=pow(max(0.,cos(st.y*43.-abs(st.x-.5)*8.)),12.);
   float sky=clamp(world.y*.19-.12,.18,1.);
   vec3 col=mix(vec3(.004,.029,.017),vec3(.187,.417,.089),face*.53*wash+.22*st.y);
   col+=vec3(.089,.147,.058)*(vein+.51*leaf);
   col+=vec3(.316,.491,.174)*pow(rim,2.)*sky;
   col*=.287+1.27*sky;
   gl_FragColor=vec4(mix(col,mist,1.-exp(-.000664*dot(E,E))),1.);
   ${X}
  }`}))}function no(n,s,t,a,o,e,l,i=6){const r=M(Math.cos(l),.3,Math.sin(l)).normalize().cross(o).normalize();for(let c=0;c<=i;c++){const h=c/i,f=a.clone().addScaledVector(o,h);f.y+=.49*o.length()*h*(1-h);for(let u=0;u<3;u++){const d=e*Math.pow(Math.sin(Math.PI*h),.86),v=f.clone().addScaledVector(r,d*(u-1));v.y+=u===1?.13*d:-.32*d;const m=n.length/3;n.push(...v.toArray()),s.push(.5*u,h),u&&c&&t.push(m-4,m-3,m,m-4,m,m-1)}}}function T1(n,s,t){const{k:a}=n,o=st(661+t*33),e=new L,l=ve(n,s),i=a.mat(3491366,.728),p=[],r=[],c=[];for(const h of[-1,1]){for(let f=0;f<22;f++){const u=h*(1.02+2.823*o()),d=(o()-.49)*5.32,v=3.19+Math.sqrt(4.61**2-u*u),m=.76+o()*1.95+Math.abs(u)*.353,w=N*o(),g=Array.from({length:9},(k,z)=>M(u+.14*Math.cos(w+z*.4)+h*z*.047,v+.3-m*z/8,d+.29*Math.cos(z*.52)));a.tube(e,i,.012+o()*.031,g,5,10);for(let k=1;k<9;k++)for(const z of[-1,1]){const x=w+.63*k+(z>0?j:0),y=.19+.323*o();no(p,r,c,g[k],M(y*Math.cos(x),-(.17+.68*o())*y,y*Math.sin(x)),y*.31,x+.29)}}for(let f=0;f<36;f++){const u=M(h*(3.277+o()*.39),-.01,(o()-.5)*11.83);for(let d=0;d<13;d++){const v=o()*N,m=.16+o()*.451;no(p,r,c,u,M(m*Math.cos(v),.025+.614*o(),m*Math.sin(v)),m*.146,v+1.47)}}}return Y(e,a.own(it(p,r,c)),l),e}function $1(n,s,t,a,o,e,l){const i=new po(a),p=a.length*(o>.62?3:o>.099?2:1),r=o>.34?13:o>.11?8:5,c=i.computeFrenetFrames(p,!1),h=i.getLength();for(let f=0;f<=p;f++){const u=f/p,d=i.getPointAt(u),v=c.normals[f],m=c.binormals[f];for(let w=0;w<=r;w++){const g=w/r,k=g*N,z=(o*(1-u)+e*u)*(1+.148*Math.cos(k*4+l+u*7)+.115*Math.sin(k*3-u*21)),x=d.clone().addScaledVector(v,Math.cos(k)*z).addScaledVector(m,Math.sin(k)*z),y=n.length/3;n.push(...x.toArray()),s.push(g*(o+e)*2,u*h),f&&w&&t.push(y-r-2,y-r-1,y,y-r-2,y,y-1)}}}function V1(n,s,t){const{k:a,fog:o,stage:e}=n,l=st(t),i=new L,p=a.own(new H({uniforms:{air:{value:o.color},bark:{value:e.sources.steel}},side:G,vertexShader:yt,fragmentShader:`
    varying vec2 st;
    varying vec3 axis,world;
    uniform vec3 air;
    uniform sampler2D bark;
    ${Q}
    void main(){
      vec3 N=normalize(axis);
      vec2 a=st*vec2(21.,.98);
      vec3 E=cameraPosition-world;
      if(dot(N,E)<0.) N=-N;
      float fold=noise(a+4.*noise(.27*st));
      float fibre=.61*noise(a*4.)+.39*noise(a*vec2(8.24,2.961));
      float crack=smoothstep(.041,.43,fold+.26*fibre);
      float grain=texture2D(bark,st*.43).g;
      float coat=noise(world.xy*.73+world.z*.31);
      vec3 wood=mix(vec3(.014,.009,.006),vec3(.266,.137,.056),fold*.56+.28*fibre+.16*grain);
      vec3 moss=mix(vec3(.024,.085,.018),vec3(.271,.471,.06),.8*grain+.3*fibre);
      vec3 albedo=mix(wood,moss,smoothstep(.43,.92,.62*coat+.44*max(.0,N.y)+.26*grain));
      float sky=smoothstep(.167,9.7,world.y);
      float warm=exp(-.49*abs(world.y-3.54));
      float rim=pow(1.-min(1.,abs(dot(N,normalize(E)))),3.);
      float sun=max(.0,dot(N,normalize(vec3(-world.x,17.,3.17))));
      float barkChip=noise(st*vec2(107.13,21.23))*.54+.46*noise(st*vec2(68.4,18.42));
      float knot=.66*fold+.34*fibre;
      float crease=smoothstep(.18,.38,knot);
      float stripe=smoothstep(.23,.67,fold+grain*.13);
      float green=smoothstep(.39,.91,.43*coat+.23*grain+.48*abs(N.y)+.17*barkChip+.33*(1.-smoothstep(.33,2.31,world.y)));
      albedo=mix(albedo,moss*1.13,green);
      albedo*=crack*(.17+.81*sun+.41*sky+.33*warm)*(.22+.46*fibre+.97*barkChip+.32*grain)*(.23+.77*crease)*(.56+.45*stripe);
      albedo+=vec3(.217,.473,.216)*rim*sky*.34+vec3(.319,.173,.023)*warm*.076;
      albedo*=.43+.56*smoothstep(.143,1.316,world.y);
      gl_FragColor=vec4(mix(albedo,air,1.-exp(-.000544*dot(E,E))),1.);
      ${X}
    }`})),r=[],c=[],h=[],f=[],u=[],d=[],v=(x,y,b)=>$1(r,h,c,x,y,b,N*l());function m(x,y,b){for(let S=0;S<y;S++){const P=S*2.399+l()*.37,T=b*(.41+l()*.592);no(f,u,d,x,M(T*Math.cos(P),T*(l()*1.57-.81),T*Math.sin(P)),T*(.119+.13*l()),P+1.22)}}const w=[M(11,26,-2.2),M(9,16,1),M(6.09,11,-.7),M(7.11+l(),6.429,.76+1.23*l()),M(6.65+l(),3.4,.17),M(7,-1.97,0)],g=new po(w);v(w,1.224,1.652);for(let x=0;x<12;x++){const y=N*x/12,b=Array.from({length:14},(C,A)=>{const $=y+A*.532;return g.getPointAt(A/13).add(M(Math.cos($)*(1.169+A*.031),0,Math.sin($)*(1.124+A*.039)))});v(b,.22+.22*l(),.48+.21*l());const S=g.getPointAt(.61+l()*.21),P=l()*10.774-5.387,T=4.48+l()*4.22;v([S,M((T+S.x)*.51,2.21,P*.49),M(T,.664,P*.852),M(T+.491,-1.68,P)],.37+.36*l(),.134),m(M(T,.79,P*.85),11,.98)}const k=[w[2],M(3.81,10,-.51),M(.95,10.71,1.21),M(-1.28,12.24,.111),M(-4.26,15.69,-1.11),M(-7.13,21,-1)];v(k,.916,.351);const z=new po(k);for(let x=0;x<(e.low?24:43);x++){const y=z.getPointAt(l()*.79),b=y.clone().add(M(l()*3.6-1.26,l()*4.34-1.73,l()*8.4-4.2)),S=y.clone().lerp(b,.56).add(M(.42,.62,-.641));if(v([y,S,b],.129+.136*l(),.047),m(b,e.low?8:13,1.03+l()*.863),x%2===0){const P=S.clone().lerp(b,.32),T=Math.abs(P.x)>4.5?1.85:5.24,C=Math.max(.63,(P.y-T)*(.28+.72*l())),A=l()*N,$=Array.from({length:10},(F,R)=>P.clone().add(M(.16*(Math.sin(R*.72+A)-Math.sin(A)),-C*R/9,.34*Math.sin(.741*R))));v($,.062,.015);for(let F=2;F<10;F++){const R=A+F*2.399;no(f,u,d,$[F],M(.381*Math.cos(R),-.436,.387*Math.sin(R)),.134,R+1.02)}}}return Y(i,a.own(it(r,h,c)),p),Y(i,a.own(it(f,u,d)),ve(n,s)),i}function F1(n,s,t,a){const{k:o,scene:e,stage:l,track:i,mirror:p}=n,r=o.mat(10908981,.447,.673,l.sources.steel),c=uo(n,9990986,3549720,.96),h=o.mat(6647890,.843,.031,l.sources.bluestone),f=o.mat(3622449,.77,.054,l.sources.bluestone),u=o.lit(16760401,5.29),d=o.lit(16739604,2.33),v=new L,m=Co(o,4.316,5.44,.679,25,j/2,1118);Y(v,m,c,0,3.76),o.ring(v,r,4.441,.097,0,3.76,.717,41,j),o.ring(v,r,4.441,.097,0,3.76,-.717,41,j);for(const y of[-1,1]){const b=_(v,y*4.944,0,0);for(let S=0;S<8;S++){const P=1.57+S%2*.127-.076*S;o.box(b,S===0||S>6?f:h,P,.558,1.425,0,.547*S-.38),S%2===0&&o.box(b,r,P+.063,.035,1.57,0,.547*S-.176)}o.box(b,h,1.705,.416,2.02,0,3.68);for(const S of[-1,1]){const P=_(b,-y*.19,2.794,1.029*S);o.box(P,r,.78,.19,.854,0,-.46),o.cyl(P,u,.316,.244,.767,0,0,0,8),o.cyl(P,r,.073,.516,.374,0,.558,0,8),o.cyl(P,d,.047,.13,.265,0,.821);for(let T=0;T<6;T++)o.cyl(P,r,.025,.029,.772,.283*Math.cos(j*T/3),0,.283*Math.sin(j*T/3),6)}}const w=[];for(let y=0;y<3;y++){const b=t-(y+.792)*(t-a)/3;w.push(et(0,0,b));for(const S of[-1,1]){const P=o.glow(e,"#ffb03f",S*4.746,2.67,b,5.3,5.6,.98);p.special.push(P)}}nt(o,e,v,w);const g=[[],[]];for(let y=0;y<5;y++){const b=y+i.art.route,S=t-[12.1,24.55,43.74,65.27,96.18][y],P=t-[7.4,24.5,51.16,82.72,104.43][y];g[y%2].push(et(-.42,-.21,S,j-.179*Math.cos(b),.977+Math.sin(b)*.098)),g[(y+1)%2].push(et(.36,-.11,P,.164*Math.cos(b*.57),.977+Math.sin(y*2.432)*.064))}for(let y=0;y<2;y++){const b=nt(o,e,V1(n,s,y+i.art.route),g[y]);l.low&&p.special.push(...b)}const k=new L,z=(t-a)/3,x=[];o.box(k,h,4.56,1.17,10.76,0,-.782,-4.138);for(const y of[-1,1])o.box(k,f,.617,1.947,10.86,y*2.09,-.09,-4.168),o.box(k,r,.457,.136,10.957,y*2.09,.846,-4.169),o.box(k,f,.617,8.426,.78,y*1.949,-4.722,-.44),o.box(k,d,.181,.887,.19,y*2.002,-1.752,.022);for(let y=0;y<3;y++){const b=y===1?-1:1,S=t-(y+.408)*z;x.push(et(b*8.012,8.128,S,-b*j*.5));for(let P=-1;P<=1;P++)Jt(n,e,M(b*7.46,7.924,S+P*1.061),M(b*(5.193+.296*P),-.12,S+P*1.22),7.482,.525-.08*Math.abs(P),s,51+y*135+P)}nt(o,e,k,x),_1(n,s,t,a)}function _1(n,s,t,a){const{stage:o,track:e,k:l,scene:i,mirror:p}=n,r=st(e.art.route+11),c=ve(n,s),h=l.mat(14243865,.49,.13);h.side=G;const f=l.mat(16489764,.6,.03);f.side=G;const u=new L,d=[],v=[],m=[],w=[],g=[],k=[],z=[],x=[],y=[],b=[],S=new L,P=[];Y(S,l.own(new Lo(1,1)),uo(n,6387268,1913627,.67));for(let C=0;C<(o.low?15:23);C++){const A=M(4.26+2.451*r(),.031,11*(r()-.5));for(let $=0;$<(o.low?7:12);$++){const F=$*2.41+C,R=r()+.374,B=M(Math.cos(F)*R,.334+1.26*r(),Math.sin(F)*R);no(d,m,v,A,B,R*.192,F+1.421,4)}if(C%5===0){const $=M(A.x,A.y+.419,A.z);for(let F=0;F<9;F++){const R=F*2.399+C,B=(9-F)*.027+.077;$.y+=.074;const q=M(Math.cos(R)*B,.223,Math.sin(R)*B);F>6?no(z,x,y,$,q,B*.48,R+.491,4):no(w,g,k,$,q,B*.44,R+1.29,4)}}}Y(u,l.own(it(d,m,v)),c),Y(u,l.own(it(w,g,k)),h),Y(u,l.own(it(z,x,y)),f);for(const C of[-1,1])for(let A=t-6.4;A>a+4.7;A-=9.4+3.31*r()){b.push(et(C*(r()*.371+.11),-.142,A,C===1?0:j,.944+.169*r()));for(let $=0;$<17;$++){const F=r(),R=(.21+.62*r())*(.37+F),B=M(C*(4.007+F*3.28),R*.184,A+9.512*(r()-.5)),q=new Do().setFromEuler(new Ye(.312*r(),N*r(),r()-.61));P.push(new Yt().compose(B,q,M(R*1.23,R*.68,R*1.73)))}}const T=nt(l,i,u,b);nt(l,i,S,P),o.low&&p.special.push(...T)}function e0(n,s,t,a,o){const{k:e,stage:l,fog:i}=n;return e.own(new H({uniforms:{clock:s,bed:{value:l.sources.bluestone},veins:{value:l.sources.steel},air:{value:i.color},origin:{value:a},pitch:{value:o}},side:G,vertexShader:yt,fragmentShader:`
   varying vec3 world,axis;
   varying vec2 st;
   uniform sampler2D bed,veins;
   uniform vec3 air;
   uniform float clock,origin,pitch;
   ${Q}
   void main(){
    vec3 E=cameraPosition-world;
    vec2 u=vec2(world.z+.25*world.x+.13*world.y,world.y-.18*world.x);
    float broad=noise(u*.294);
    vec2 p=u+vec2(.48*broad-.6*noise(u*.72),.77*broad+.15*noise(u*1.72));
    float f=noise(p*1.57)*.53+.27*noise(p*3.56)+.20*noise(p*9.2);
    float chalk=texture2D(bed,p*.118).g;
    float fault=texture2D(veins,p*.34).r;
    float scar=texture2D(veins,p*.042).b;
    float run=noise(2.3*p*vec2(8.47,.59));
    vec3 N=normalize(axis);
    vec3 V=normalize(E);
    if(dot(N,V)<0.)N=-N;
    N=normalize(N+vec3(.27*(run-.5),.39*(f-.45),.34*(fault-.24)));
    float h=clamp(world.y/22.,0.,1.);
    float dy=mod(origin-world.z,pitch)-pitch*.5;
    vec3 sun=normalize(vec3(-world.x,21.-world.y,dy));
    float key=max(dot(N,sun),0.);
    float fresnel=pow(1.-min(1.,abs(dot(N,V))),2.7);
    float stain=smoothstep(.036,.541,fault+.132*run);
    float band=smoothstep(.24,.39,f+chalk*.226);
    float splash=smoothstep(.09,1.52,world.y);
    float sky=exp(-abs(dy)*.135);
    float oculus=smoothstep(.878,.99,h)*(1.-smoothstep(.1,1.,length(vec2(world.x*.137,dy*.103))));
    float rib=.5+.5*cos(p.y*13.6+p.x*.33+f*2.31);
    float shine=pow(max(dot(reflect(-sun,N),V),0.),16.);
    float caustic=pow(max(0.,cos(p.x*11.86+f*16.+clock*1.31)),6.)*exp(-.42*world.y);
    ${t?`
    float layer=smoothstep(.27,.69,noise(vec2(p.x*.087,p.y*1.67+.54*scar))*.66+.21*rib+.28*f);
    float flakes=noise(p*vec2(8.,.69))*.33+.19*run+.27*chalk+.24*scar;
    float split=abs(sin(2.25*p.x+.33*p.y+.33*chalk+.44*f));
    float crack=(1.-smoothstep(.012,.069,split))*(.32+.68*flakes);
    float scatter=.12+.64*sky+.45*key+.64*pow(h,1.82);
    vec3 blue=mix(vec3(.002,.014,.053),vec3(.013,.329,.553),.41*layer+.42*stain+.19*run);
    blue=mix(blue,vec3(.28,.83,.951),smoothstep(.45,.85,flakes)*.766);
    blue+=vec3(.178,.514,.816)*(fresnel*.46+caustic*.37+crack*.42);
    blue*=scatter*(.36+.55*layer+.46*band+.48*chalk)*(.39+.61*splash);
    vec2 chunk=vec2(world.z+.28*world.x,world.y);
    float cut=abs(sin(1.45*chunk.x+1.27*chunk.y+.48*broad+.08*run));
    float hair=(1.-smoothstep(.011,.034,cut))*smoothstep(.35,.79,f);
    float granule=noise(chunk*72.)*.74+.26*noise(chunk*199.);
    blue*=.293+.614*granule+.296*stain;
    blue+=vec3(.51,.876,1.)*(shine*(.6+1.67*sky)+hair*(.12+.262*f));
    blue+=vec3(.616,.91,1.)*pow(granule,10.)*(.27+sky);
    blue*=.72+.42*smoothstep(.12,.51,fault)+.064*run;
    vec3 col=blue+vec3(.76,1.,1.51)*(oculus*1.96+.281*h*h*sky);
    `:`
    float moss=smoothstep(.377,.725,.35*f+.32*broad+.26*chalk+.35*max(.0,N.y));
    float wet=exp(-.19*abs(dy))+exp(-.634*world.y);
    vec3 cliff=mix(vec3(.051,.037,.029),vec3(.439,.29,.158),stain*(.426+.57*chalk));
    cliff=mix(cliff,mix(vec3(.031,.089,.045),vec3(.224,.373,.071),f),moss);
    float shadow=.114+(.34+.966*key)*(.38+.56*sky+.38*h);
    vec3 col=cliff*shadow*(.48+rib*.083+f*.84+chalk*.4)*(.38+.62*band)*(.24+.76*splash);
    col+=vec3(.457,.878,.634)*(.068*caustic+.31*shine+.11*fresnel)*wet;
    col+=vec3(1.32,1.41,.871)*oculus*(.38+2.88*broad);
    `}
    gl_FragColor=vec4(mix(col,air,1.-exp(-.000421*dot(E,E))),1.);
    ${X}
   }`}))}function D1(n,s,t,a,o){const{k:e,scene:l,track:i,stage:p}=n,r=[],c=[],h=[],f=p.low?172:309,u=p.low?73:110,d=i.art.route*.83;for(let v=0;v<=f;v++){const m=v/f,w=m*(a-o),g=a-w,k=1.672*Math.sin(.154*w+d)+Math.sin(.262*w);for(let z=0;z<=u;z++){const x=(2*z/u-1)*1.963,y=.451*Math.sin(w*.32+4.57*x+d)+.268*Math.cos(.816*w+7.1*x)+.183*Math.sin(2.68*w-6.71*x)+.116*Math.cos(5.324*w+13.821*x)+.091*Math.sin(7.641*w-43.374*x),b=.88*Math.abs(Math.sin(x*6.1+w*.314+y*.34)),S=(t?10.6:14.3)+y*2.53+b*1.4+Math.sin(.156*w-x*2.32)*1.536,P=k+Math.sin(x)*S,T=4+(18.69+y*2.15+3.12*Math.cos(x*1.349-.312*w))*Math.cos(x);r.push(P,T,g),c.push(z/u,m);const C=v*(u+1)+z;v&&z&&h.push(C-u-2,C-u-1,C,C-u-2,C,C-1)}}Y(l,e.own(it(r,c,h)),e0(n,s,t,a,(a-o)/3))}function R1(n,s,t,a){const{k:o,track:e,scene:l}=n,i=O(o,10201776,n.stage.weathering,1,.32),p=O(o,3686479,n.stage.weathering,1,.47),r=o.mat(13521945,.48,.383),c=o.lit(16746540,4.91),h=o.lit(16770204,6.62),f=new L;for(const y of[-1,1]){const b=_(f,y*5.23,0,0);for(const S of[-1,1]){o.box(b,r,.181,12.72,.184,.488*S,5.03),o.box(b,i,.084,11.62,.058,.485*S,5.668,.091),o.box(b,p,.163,12.58,.187,.491*S,5.117,-.788),o.box(b,h,.214,.62,.236,S*.494,3.132);for(let P=0;P<9;P++)o.beam(b,i,.11,.066,M(.489*S,1.22*P,.03),M(-.489*S,1.22*(P+1),.03))}o.cyl(b,i,1.004,1.077,1.61,0,.186,-.446,18),o.cyl(b,c,1.064,1.064,.164,0,.827,-.446,18),o.box(b,p,1.516,.43,2.071,0,1.149,-.4),o.beam(b,r,.231,.224,M(-y*.46,5.93,-.42),M(-y*3.12,8.79,-.418)),o.box(b,r,3.53,.37,.98,0,11.08,-.416);for(let S=-1;S<=1;S++){o.cyl(b,i,.171,.22,.59,S*1.267,11.52,-.415);for(let P=0;P<4;P++)o.cyl(b,p,.241,.218,.074,S*1.267,11.32+P*.132,-.416)}}for(let y of[-1,1])o.box(f,r,15.81,.321,1.44,0,9.67+y*.851,-.412);for(let y=-7;y<=7;y++)for(let b of[-1,1])o.beam(f,i,.142,.107,M(y-1,9.67+.759*b,.142),M(y,9.67-.759*b,.142));o.box(f,p,7.463,.221,.529,0,8.55,-.424),o.box(f,h,2.184,.19,.37,0,8.411,-.431);const u=[],d=new L,v=[-1,0,1].map((y,b)=>b===1?i:p);for(let y=0;y<4;y++){const b=t-9-y*37;if(u.push(et(0,0,b)),y!==3)for(const S of[-1,1])for(const P of[-1,0,1]){const T=Array.from({length:13},(C,A)=>M(5.23*S+P*1.267,11.8-(1.47+P*.19)*Math.sin(j*A/12),b-.41-37*A/12));o.tube(d,v[P+1],.047+Math.abs(P)*.013,T,6,15)}}nt(o,l,f,u),o.batch(d,!1),l.add(d);const m=new L,w=e0(n,s,!0,t,(t-a)/3),g=st(e.art.route+935),k=[],z=[],x=o.own(new Lo(1,0));Y(m,x,w);for(const y of[-1,1])for(let b=0;b<145;b++){const S=g()**2,P=new Do().setFromEuler(new Ye(g()*.763,y*b*5.8,.377*y*(g()-.21))),T=new Yt().compose(M(y*(5.44+5.9*g()),-.126+.44*g(),t-1-g()*(t-a-2)),P,M(.42+.79*g(),.25+S*S*5.61,.61+1.421*g()));k.push(T)}for(let y=0;y<5;y++){const b=t-11.83-26.36*y;z.push(et(.11,5.2,b,j*.021,1.873));for(const S of[-1,1])for(let P=0;P<9;P++){const T=M(S*(4.21+3.08*g()),21.09+g(),b+5.46*g()-2.831);k.push(new Yt().compose(T,new Do().setFromAxisAngle(M(0,1,0),g()*3.65),M(2.581+g(),5.369+g(),2.62+g())))}}nt(o,l,m,k),nt(o,l,o0(n,5),z)}function W1(n,s,t,a,o){const{k:e,stage:l,scene:i,mirror:p}=n,r=st(6043),c=[];for(let d=0;d<(l.low?1650:3750);d++)c.push((r()-.5)*18.49,r()*17.921,t-r()*(t-a));const h=e.own(new Mt);h.setAttribute("position",new pt(c,3));const f=e.own(new H({uniforms:{clock:s},transparent:!0,depthWrite:!1,blending:dt,vertexShader:`
    uniform float clock; varying float alpha;
    void main(){
      vec3 p=position;
      float r=fract(p.y*15.193+p.z*1.7);
      p.x+=.12*sin(p.z+clock*1.484+p.y*1.23)+.29*cos(.71*clock+p.z*3.6);
      p.y=mod(p.y-clock*(.28+.74*r),17.921);
      vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;
      alpha=(1.-smoothstep(9.,41.,-q.z))*smoothstep(1.1,4.,-q.z)*(.2+.39*r)*(.66+.34*cos(p.x*2.38+p.y*3.1));
      gl_PointSize=clamp((11.42+20.81*r)/max(.23,-q.z),1.22,8.);
    }`,fragmentShader:`varying float alpha;
    void main(){
     float r=length(gl_PointCoord-.5);
     gl_FragColor=vec4(${o?"vec3(.67,.829,1.)":"vec3(1.,.916,.457)"},alpha*(1.-smoothstep(.061,.48,r)));
     ${X}
    }`})),u=new qt(h,f);i.add(u),p.special.push(u)}function B1(n,s){const{track:t}=n,a=t.at(t.opens).z,o=t.at(t.closes).z,e=t.type==="glacier";D1(n,s,e,a,o),e?R1(n,s,a,o):F1(n,s,a,o);const l=(a-o)/3;for(let i=0;i<3;i++){const p=i===1?-1:1,r=M(-2*p,21.746,a-(i+.5)*l);Lt(n,s,r,M(5.426*p,-22.86,4.282),6.264,5.17,1.86,951+i)}Kt(n,s,a,o,16.782,e?3.25:2.42,e?.483:.31),W1(n,s,a,o,e)}function ae(n,s,t,a,o){const{stage:e,k:l,fog:i}=n;return l.own(new H({uniforms:{clock:s,origin:{value:t},air:{value:i.color},rough:{value:e.sources.bluestone},layer:{value:e.sources.steel}},side:G,vertexShader:yt,fragmentShader:`
    varying vec3 world,axis;
    varying vec2 st;
    uniform sampler2D rough,layer;
    uniform float origin,clock;
    uniform vec3 air;
    ${Q}
    float bar(float p){return .5-abs(fract(p)-.5);}
    void main(){
     vec3 view=cameraPosition-world,N=normalize(axis),V=normalize(view);
     if(dot(N,V)<0.)N=-N;
     vec2 coords=abs(N.z)>abs(N.x)?world.xy:world.zy;
     if(abs(N.y)>.95)coords=world.xz;
     float y=world.y;
     float side=abs(world.x);
     float x=mod(side,12.)-6.;
     float z=mod(origin-world.z+6.,12.)-6.;
     float d=mod(origin-world.z,12.)-6.;
     float hue=hash(floor(coords*vec2(.63,1.84)));
     vec2 p=coords+noise(coords*8.)*.012;
     float rocks=texture2D(rough,p*.187).g;
     float chip=texture2D(layer,p*.39).r;
     float bed=noise(p*vec2(.411,4.679))*.63+noise(p*vec2(1.451,22.3))*.37;
     float dust=.448*noise(p*25.387)+.212*noise(p*82.17)+.34*chip;
     float lime=.21*bed+.27*dust+.46*rocks+.134*hue;
     float pulse=sin((6.12*x+.27*z)+clock*2.19+lime*7.)*.31+.46*sin(clock*1.16+3.63*z+dust);
     float block=1.;
     ${o==="block"?`
       vec2 s=p*vec2(.662,1.86);
       s.x+=floor(s.y)*.5;
       block=.412+.588*smoothstep(.003,.034,min(1.74*bar(s.x),bar(s.y)));
       block*=.76+.34*hash(floor(s));
     `:o==="pier"?`
       float ring=bar((y-.21)*.683);
       float flute=.5+.5*cos(st.x*125.6637);
       block=.68+.32*smoothstep(.002,.021,ring);
       block*=.79+.26*flute;
     `:`
       block=.639+.43*st.y;
       lime*=.759+.36*st.x;
     `}
     float facing=dot(N,normalize(vec3(-x,8.62,z)));
     float rim=pow(1.-min(1.,abs(dot(N,V))),2.);
     float high=smoothstep(9.3,16.81,y);
     float sky=exp(-.15*abs(d));
     float dark=smoothstep(.01,1.74,y);
     float lower=exp(-.55*abs(y-3.52)-.69*abs(z)-.56*abs(side-5.19));
     float caustic=pow(.5+.5*cos(pulse*6.+y*3.),7.)*exp(-1.066*max(y,0.));
     ${a?`
     vec3 base=mix(vec3(.203,.078,.025),vec3(1.,.687,.326),lime);
     float beam=1.-smoothstep(.52,2.33,abs(mod(y*.61+world.z-origin,12.)-4.4));
     float sunlit=max(0.,dot(N,normalize(vec3(.47,1.,-.62))));
     float hot=(.106+.163*facing+.25*sky+.578*sunlit+.11*high);
     hot+=beam*(.38+sunlit*1.482)*(.61+.84*lime);
     vec3 col=base*hot+vec3(.86,.427,.161)*lower+.23*vec3(.34,.792,.846)*caustic;
     col+=vec3(.998,.713,.23)*rim*(.061+.281*beam);
     `:`
     vec3 base=mix(vec3(.041,.064,.063),vec3(.433,.463,.44),lime);
     float moon=.162+.58*max(0.,facing)+.46*sky+.27*rim;
     float light=exp(-abs(y-5.62)*.48-abs(z)*.51);
     vec3 col=base*vec3(.317,.674,.873)*moon*(.61+.45*high);
     col+=vec3(.371,.731,.742)*caustic*.226;
     col+=vec3(1.,.38,.058)*(lower*1.48+light*.489)*(.59+.4*rocks)*smoothstep(1.,5.,side);
     col+=vec3(.237,.752,.846)*rim*(.04+.078*sky);
     `}
     col*=max(.013,block*(.32+.67*dark)*(.482+1.26*dust+.44*chip));
     gl_FragColor=vec4(mix(col,air,1.-exp(-.000387*dot(view,view))),1.);
     ${X}
    }`}))}function mo(n,s,t){n.batch(s,!1),s.traverse(a=>{a instanceof me&&t.has(a.material)&&(a.material=t.get(a.material))})}function N1(n,s,t,a){const{stage:o,k:e}=n,l=e.mat(7825498),i=e.mat(6641238),p=e.mat(7562583),r=new Map([[l,ae(n,s,t,a,"block")],[i,ae(n,s,t,a,"pier")],[p,ae(n,s,t,a,"ring")]]),c=e.mat(12679213,.298,.641,o.sources.steel),h=e.mat(a?21139:3555906,.384,.377),f=e.lit(a?16762197:16755532,4.5),u=e.lit(16750634,1.918),d=e.lit(a?6743779:10149631,a?1.17:3.854);return{maps:r,column:i,wall:l,ring:p,copper:c,lapis:h,white:f,warm:u,ice:d}}function s0(n,s,t){const{white:a,copper:o,lapis:e}=t;n.cyl(s,e,.444,.368,.147,0,-.565),n.cyl(s,o,.36,.056,.419,0,-.842),n.cyl(s,a,.293,.331,1.032,0,.037,0,16);for(let l=0;l<8;l++)n.cyl(s,o,.023,.027,1.129,.329*Math.sin(l*j/4),0,.329*Math.cos(l*j/4),6);n.cyl(s,e,.063,.502,.398,0,.684),n.ring(s,o,.449,.074,0,.543).rotation.x=j/2,n.cyl(s,o,.036,.036,1.626,0,1.64)}function E1(n,s,t,a,o){const{k:e,scene:l,mirror:i}=n,{wall:p,ring:r,column:c,copper:h,lapis:f,white:u}=o,d=new L,v=new L,m=new L,w=new L,g=Co(e,5.065,5.967,.669,29,j*.5,2251),k=Y(v,g,r,0,5.941);e.ring(v,h,5.227,.062,0,k.position.y,.738,43,j),e.ring(v,h,5.227,.062,0,k.position.y,-.738,43,j),e.box(v,p,12.11,.749,1.546,0,12.18);for(const F of[-1,1])e.box(v,f,12.11,.123,.148,0,11.985,.797*F),e.box(v,h,12.1,.024,.114,0,12.155,.817*F);for(let F=-2;F<=2;F++){const R=_(v,F*2.39,12.559,0),B=Co(e,1.014,1.236,.278,11,j*.5,771+F);Y(R,B,r,0,1.6),e.cyl(R,c,.163,.203,1.67,-1.173,.79,0,10),F===2&&e.cyl(R,c,.163,.203,1.67,1.173,.79,0,10)}e.box(v,p,12.34,.686,.953,0,16.01),e.box(d,p,2.328,.886,2.328,0,.226),e.box(d,c,2.026,.461,2.026,0,.786),e.cyl(d,c,.738,.884,4.426,0,3.131,0,29);for(const[F,R,B]of[[1.08,.98,.23],[1.37,.972,.057],[4.94,.941,.073],[5.166,.934,.278],[5.42,1.012,.47]])e.cyl(d,B<.27?h:c,R,R-.05,B,0,F,0,24);e.box(d,c,2.274,.459,2.274,0,5.873),e.cyl(d,c,.731,.68,6.44,0,9.34,0,18),e.cyl(d,c,.526,.61,3.86,0,14.443,0,18),e.box(d,p,1.637,.596,1.638,0,12.19),e.box(d,p,1.363,.724,1.363,0,16.071),s0(e,_(d,-1.038,3.41),o),e.box(m,p,1.566,21,12.004,19.326,9.98),e.box(m,p,2.016,1.124,12,18.84,1.09),e.box(m,p,1.76,.636,12,18.786,11.982);const z=_(m,18.455,7.074);z.rotation.y=-j/2;const x=e.own(new H({vertexShader:yt,fragmentShader:`
    varying vec2 st;
    ${Q}
    void main(){
      vec2 p=(st-.5)*2.;
      float a=atan(p.y,p.x);
      float r=length(p);
      float mosaic=hash(floor(14.5*p))*.53+.47*noise(p*32.);
      float petal=pow(.5+.5*cos(a*12.),2.);
      vec3 sky=mix(vec3(.015,.174,.473),vec3(.38,1.13,1.655),mosaic);
      sky=mix(sky,vec3(1.61,.541,.117),smoothstep(.55,.58,r)*(1.-smoothstep(.625,.665,r)));
      sky+=vec3(2.721,3.711,4.696)*petal*mosaic;
      sky=mix(sky,vec3(2.594,1.147,.344),1.-smoothstep(.15,.22,r));
      gl_FragColor=vec4(sky,1.);
      ${X}
    }`}));Y(z,e.shape("lunette",()=>new vo(3.527,40)),x);for(const F of[3.75,3.462,.878,.675,1.774])e.ring(z,F>3.65?p:f,F,F>3.65?.433:.128,0,0,.212);for(let F=0;F<12;F++){const R=_(z);R.rotation.z=N*F/12,e.cyl(R,h,.079,.062,3.67,0,1.677,.116),e.ring(R,f,.677,.076,0,2.469,.19,18)}for(const F of[-1,1])e.cyl(w,f,.047,.047,12.017,F*1.61,17.8,0,8).rotation.x=j/2,e.cyl(w,h,.047,.047,2.5,F*1.61,19,0,8);const y=[],b=[],S=[],P=[];for(let F=0;F<12;F++){const R=t-(F+.5)*12;P.push(et(0,0,R)),F%2===0&&b.push(et(0,0,R));for(const B of[-1,1]){const q=B>0?0:j;S.push(et(0,0,R,q));for(const W of[6,18])y.push(et(W*B,0,R,q));b.push(et(12*B,0,R,q)),F!==11&&b.push(et(6*B,0,R-6,j*.5));const D=e.glow(l,"#ff9538",4.943*B,3.47,R,6.547,6.351,.879);i.special.push(D)}if(F%3===1){const B=F%2===0?1:-1;Lt(n,s,M(18.216*B,7.16,R),M(-24*B,-7.376,-2.672),4.191,4.511,2.226,727+F),Jt(n,l,M(18.281*B,1.65,R),M(14.513*B,-.114,R+.341),2.453,.78,s,141+F)}}const T=[],C=[],A=[];for(const F of[-12,0,12])for(let R=0;R<=36;R++){const B=R*j/36,q=T.length/3;for(const D of[t,a])T.push(F+6.182*Math.cos(B),16.13+4.114*Math.sin(B),D),C.push(R/36,D);R&&A.push(q-2,q-1,q,q,q-1,q+1)}Y(l,e.own(it(T,C,A)),o.maps.get(p));for(const[F,R]of[[d,y],[v,b],[m,S],[w,P]])mo(e,F,o.maps),nt(e,l,F,R);const $=_(l);for(const F of[-1,1])e.box($,u,.074,.083,t-a,F*1.61,17.733,(t+a)*.5)}function L1(n,s){const{track:t}=n,a=t.at(t.opens).z,o=t.at(t.closes).z,e=t.type==="quarry",l=N1(n,s,a,e);e?I1(n,s,a,o,l):E1(n,s,a,o,l),Kt(n,s,a,o,22,2.17,.363)}function I1(n,s,t,a,o){const{k:e,scene:l,mirror:i}=n,{maps:p,column:r,wall:c,copper:h,lapis:f,white:u,warm:d,ice:v}=o,m=new L,w=new L,g=new L,k=new L,z=new L,x=e.lit(16764026,3.233),y=e.mat(7750946,.513,.51);e.box(m,c,3.433,.976,3.433,0,.109),e.box(m,c,2.986,.372,2.986,0,.731),e.cyl(m,r,1.284,1.41,.541,0,1.173,0,32),e.cyl(m,r,.984,1.25,12.35,0,7.638,0,40);for(let A=0;A<3;A++){const $=[1.936,4.125,12.884][A],F=A===0?1.271:A===1?1.231:1.103;e.cyl(m,f,F,F+.022,.614,0,$,0,36);for(const R of[-1,1])e.cyl(m,h,F+.038,F+.038,.087,0,$+R*.323,0,32);for(let R=0;R<18;R++){const B=_(m);B.rotation.y=N*R/18;const q=_(B,0,$,F);e.box(q,R%3===0?v:h,.206,.206,.039).rotation.z=j/4}}e.cyl(m,r,1.814,1.038,1.574,0,14.076,0,32),e.cyl(m,h,1.817,1.777,.218,0,14.83,0,32);for(let A=0;A<22;A++){const $=_(m);$.rotation.y=N*A/22;const F=e.cyl($,A%2?h:f,.195,.046,1.742,0,14.063,1.473,8);F.rotation.x=.457}e.box(m,c,3.81,.966,3.81,0,15.381),e.box(m,c,3.028,.46,3.029,0,16.091),e.box(m,c,3.244,1.562,12.042,0,17.043),e.box(m,h,3.382,.163,12.046,0,16.395),e.box(w,c,43,2.108,7.214,0,18.856,1.51),e.box(w,c,43,1.696,1.375,0,18.893,-5.277),e.box(w,x,42,.068,2.98,0,20.75,-3.28),e.box(w,c,43,2.69,12.09,0,23.05);for(let A=-14;A<=14;A++)e.box(w,y,.233,.44,3.124,A*1.43,18.358,-3.198);for(const A of[-1,1]){const $=_(w,A*20.37,0,0);e.box($,c,2.07,25.431,12.06,0,11.1),e.box($,c,3.836,4.752,12.091,0,1.1),e.box($,f,4.07,.769,12.099,0,3.547),e.box($,h,4.088,.143,12.136,0,3.168),e.box($,c,4.961,1.196,12.056,0,4.536),e.box($,c,4.532,16.447,2.124,0,12,1.286),e.box($,d,4.54,7.862,.198,0,10.183,1.283),e.box($,c,3.97,.88,12.043,0,17.484)}e.box(g,c,14.223,1.139,1.414,0,11.56),e.box(g,f,13.118,.678,1.512,0,11.488),e.box(g,h,13.312,.131,1.586,0,10.906);for(const A of[-1,1])e.beam(g,c,.913,.979,M(6*A,7.744,0),M(2.654*A,11.317,0)),e.cyl(g,y,.094,.091,3.782,1.618*A,9.398,0,8),e.cyl(g,h,.065,.05,3.058,3.928*A,9.684,0,8),s0(e,_(g,3.928*A,7.886),o);for(const[A,$]of[[2.33,.188],[2.109,.056],[1.78,.094],[.826,.077],[.694,.041]])e.ring(k,A===2.33?y:A===.694?v:h,A,$,0,0,0,56);for(let A=0;A<36;A++){const $=_(k);$.rotation.z=N*A/36,e.box($,A%3?h:u,.063,.513,.135,0,2.076),A%3===0&&(e.box($,f,.219,.992,.064,0,1.298).rotation.z=.233,e.box($,d,.077,.829,.081,0,1.298).rotation.z=.233)}e.cyl(k,x,.54,.54,.191,0,0,0,32).rotation.x=j/2,e.cyl(k,h,.243,.211,.344,0,0,0,18).rotation.x=j/2,e.box(z,c,2.634,.46,12.156,0,.032),e.box(z,f,.126,.23,12.121,-1.265,.141),e.box(z,h,.164,.106,12.131,-1.269,.317),e.cyl(z,r,.453,.629,1.211,0,.821,0,8),e.cyl(z,h,.59,.482,.19,0,1.394,0,8),e.cyl(z,u,.278,.447,.74,0,1.787,0,12),e.cyl(z,y,.062,.449,.392,0,2.315,0,12);const b=[],S=[],P=[],T=[],C=[];for(let A=0;A<10;A++){const $=t-(A+.5)*12;S.push(et(0,0,$));for(const F of[-1,1]){for(const B of[6.371,14.344])b.push(et(B*F,0,$));P.push(et(4.998*F,0,$,F===1?0:j));const R=e.glow(l,"#ff9b22",F*4.78,1.72,$,4.417,5.03,.784);i.special.push(R)}if((A===2||A===7)&&(C.push(et(0,0,$)),T.push(et(0,8.54,$))),A%2===1||A===0){const F=A%3===1?1:-1;Lt(n,s,M(-5.36*F,18.026,$-3.34),M(9.167*F,-19.76,6.914),5.529,2.376,3.188,351+A)}if(A===1||A===4||A===8){const F=A===4?-1:1;Jt(n,l,M(F*18.122,5.03,$+1.368),M(F*11.643,-.115,$+.44),4.114,.743,s,511+A)}}for(const[A,$]of[[m,b],[w,S],[z,P],[g,C],[k,T]])mo(e,A,p),nt(e,l,A,$);e.box(l,y,38.7,.221,1.422,0,18.338,a+.413)}function Ce(n,s,t){const{k:a,stage:o,fog:e}=n;return a.own(new H({uniforms:{clock:s,steel:{value:o.sources.steel},stone:{value:o.sources.bluestone},air:{value:e.color},red:{value:t?1:0}},vertexShader:yt,side:G,fragmentShader:`
     uniform float clock,red;
     uniform vec3 air;
     uniform sampler2D steel,stone;
     varying vec3 world,axis;
     varying vec2 st;
     ${Q}
     void main(){
       vec3 E=cameraPosition-world;
       vec3 V=normalize(E);
       vec3 normal=normalize(axis);
       if(dot(normal,V)<0.)normal=-normal;
       float timber=noise(st*vec2(35.57,3.104)+.27*noise(st*23.));
       float crack=.53*noise(st*vec2(67.9,11.43))+.47*noise(st*vec2(155.35,27.08));
       float scar=texture2D(steel,st*vec2(2.41,6.54)).r;
       float sap=texture2D(stone,st*vec2(1.14,2.11)).r;
       float knot=smoothstep(.107,.391,crack*.41+timber*.39+scar*.32);
       float h=world.y;
       float patio=exp(-.44*abs(h-4.12));
       float wet=exp(-.683*max(h-.41,.0));
       float pool=abs(cos(h*9.93+2.94*sin(world.x+clock)+world.z*1.79+timber));
       float shine=pow(1.-min(1.,abs(dot(normal,V))),2.3);
       float flame=.5+.5*cos(world.z*.75+world.x*.431);
       float lamp=patio*(.23+.82*flame);
       float sky=.181+max(0.,dot(normal,normalize(vec3(.64,1.,-.32))));
       vec3 base=mix(vec3(.23,.064,.013),vec3(.44,.041,.013),red);
       float fade=.43+.96*crack+.37*sap;
       vec3 hue=base*fade*(.257+.321*sky+.66*lamp)*(.29+.73*timber);
       hue+=vec3(.72,.34,.046)*(.26+.68*shine)*(.16+.46*lamp)*(.46+scar);
       hue=hue*knot*mix(.37,1.,smoothstep(.14,.94,h));
       hue+=vec3(.036,.389,.37)*wet*pow(pool,7.)*(.053+.49*shine);
       hue+=vec3(.311,.768,.876)*shine*sky*(.035+.16*scar);
       gl_FragColor=vec4(mix(hue,air,1.-exp(-.000524*dot(E,E))),1.);
       ${X}
     }`}))}function Y1(n,s){const{k:t,stage:a,track:o}=n,e=t.mat(4399889),l=t.mat(7352343),i=O(t,11232315,a.weathering,1,.59),p=O(t,14986348,a.weathering,1,.41),r=t.mat(3616814,.44,.61),c=t.mat(10256471,.71,.22,a.sources.bluestone),h=t.mat(2505029,.678,.282,a.sources.bluestone),f=t.lit(o.art.b.family==="lake"?9764830:16730899,2.52),u=t.lit(16756551,4.13),d=t.lit(16754506,1.477),v=t.lit(11073279,3.01),m=new Map([[e,Ce(n,s,!1)],[l,Ce(n,s,!0)]]);return{old:e,lacquer:l,metal:i,brass:p,wraps:r,plaster:c,roof:h,lantern:f,lit:u,screen:d,skylit:v,maps:m}}function Te(n,s,t){const{k:a}=n,{lantern:o,lit:e,wraps:l,brass:i}=s;a.cyl(t,l,.036,.03,1.144,0,1.126,0,8),a.ball(t,o,.453,.623,.453,0,0,0,19);for(const p of[-1,1])a.cyl(t,l,.312,.31,.116,0,p*.536,0,12),a.cyl(t,i,.323,.313,.051,0,p*.586,0,16);a.cyl(t,e,.054,.109,.417,0,-.827,0,9);for(let p=0;p<7;p++){const r=N*p/7,c=Array.from({length:8},(h,f)=>M(.461*Math.sin(f*j/7)*Math.cos(r),.628*Math.cos(f*j/7),.461*Math.sin(f*j/7)*Math.sin(r)));a.tube(t,l,.014,c,4,8)}}function O1(n,s){const{k:t}=n,{old:a,lacquer:o,metal:e,wraps:l,brass:i}=s,p=new L;t.cyl(p,l,.643,.667,2.71,0,0,0,24).rotation.x=j/2;for(const r of[-1,1]){const c=_(p,0,0,r*.798);for(const[h,f]of[[5.66,.122],[5.079,.147],[1.19,.138],[1.479,.082]])t.ring(c,h>2?e:i,h,f,0,0,0,48);t.cyl(c,o,.912,.913,.416,0,0,r*.127,24).rotation.x=j/2;for(let h=0;h<24;h++){const f=_(c);if(f.rotation.z=N*h/24,t.box(f,a,.181,5.064,.172,0,3.089),t.cyl(f,i,.094,.099,.374,0,5.371,0,7).rotation.x=j/2,t.box(f,h%3===0?i:a,.366,.291,.239,0,4.851),h%2===0&&(t.beam(f,o,.113,.154,M(0,1.372,.034),M(-1.25,4.873,.017)),t.cyl(f,l,.063,.06,.39,0,.719,0,6).rotation.x=j/2),r===1){const u=_(f,0,5.532,-.798);u.rotation.z=.231,t.box(u,a,.092,.866,1.786),t.box(u,o,.556,.103,1.828,.22,.351),t.box(u,i,.058,.104,1.91,.49,.351)}}}return mo(t,p,s.maps),p}function U1(n,s){const{k:t}=n,{roof:a,old:o,lacquer:e,brass:l,metal:i,screen:p,plaster:r,wraps:c}=s,h=new L,f=new L;t.box(h,a,.79,25.234,12.11,17.837,10.778);for(const u of[1.146,10.634]){const d=_(h,0,u);t.box(d,r,1.37,6.766,12.103,15.896,3.43),t.box(d,o,6.47,.417,12.01,13.651),t.box(d,i,6.49,.104,12.01,13.615,-.22);for(let m=0;m<3;m++){const w=m*4-4;t.box(d,p,.201,3.474,2.855,15.126,3.268,w),t.box(d,o,.211,3.74,.134,14.916,3.234,w);for(let g=-3;g<=3;g++)t.box(d,o,.25,3.496,.059,14.961,3.266,w+g*.426),t.box(d,o,.263,.081,2.983,14.951,3.266+g*.521,w);t.cyl(d,e,.217,.236,7.651,11.16,3.578,w-1.91);for(const g of[.26,5.119,6.411])t.cyl(d,l,.28,.28,.146,11.16,g,w-1.91);Te(n,s,_(d,10.187,4.141,w-1.788)),t.beam(d,o,.157,.213,M(11.164,4.929,w-1.897),M(9.447,6.197,w-1.897))}for(let m=0;m<=12;m++)t.box(d,e,.077,1.21,.098,10.519,.672,m-6);for(const m of[.385,1.178])t.box(d,o,.131,.105,12.042,10.511,m);const v=[M(9.176,6.329,0),M(11.321,6.469,0),M(15.321,7.971,0),M(17.86,9.54,0)];for(let m=0;m<3;m++)t.beam(d,a,.211,12.055,v[m],v[m+1]);for(let m=-16;m<=16;m++){const w=v.map(g=>g.clone().add(M(0,.117,m*.37)));t.tube(d,a,.104,w,5,8),t.bar(d,l,.071,M(9.038,6.315,m*.37),M(9.313,6.327,m*.37),7)}t.box(d,e,.45,.246,12.03,9.649,6.221)}t.box(h,a,16.47,1.073,12.032,11.03,20.461);for(const u of[-1,1]){const d=_(f,5.063*u,0,0);t.box(d,r,1.247,1.464,1.429,0,.354),t.cyl(d,e,.34,.452,10.839,0,5.74,0,16);for(const v of[1.163,1.447,3.726,6.141,7.33,8.688,10.216])t.cyl(d,l,.466,.467,.136,0,v,0,16);t.cyl(d,c,.476,.482,1.303,0,5.41,0,16),t.box(d,o,3.387,.372,.576,0,6.221),t.beam(d,o,.234,.316,M(0,4.721,0),M(-u*1.418,6.244,0)),Te(n,s,_(d,-u*1.184,4.421,0));for(let v=0;v<4;v++)t.box(d,e,1.133+.511*v,.268,.731,-u*.211*v,7.66+.349*v,-.089),t.box(d,l,.274,.171,.816,-u*(.467+.458*v),7.67+.349*v,-.089);t.beam(d,e,.328,.313,M(-u*1.882,9.172,0),M(-u*3.571,10.718,0))}for(const u of[9.118,10.835])t.box(f,o,13.468,.49,.788,0,u),t.box(f,l,13.493,.051,.823,0,u-.162);for(let u=-3;u<=3;u++){t.box(f,e,.26,1.637,.342,u*1.747,9.841);const d=_(f,u*1.747,9.92);t.ring(d,i,.557,.046,0,0,0,8),t.ring(d,l,.244,.039,0,0,0,12)}for(const u of[h,f])mo(t,u,s.maps);return{wall:h,bent:f}}function X1(n,s){const{track:t,k:a,scene:o,mirror:e}=n,l=t.at(t.opens).z,i=t.at(t.closes).z,p=Y1(n,s),r=O1(n,p),c=U1(n,p),{old:h,metal:f,brass:u,skylit:d,plaster:v}=p,m=[],w=[],g=[],k=_(o);a.box(k,d,5.851,.194,l-i,0,21.325,(l+i)*.5);for(let y=0;y<8;y++){const b=l-(y+.5)*12;for(const S of[-1,1])m.push(et(0,0,b,S>0?0:j));for(let S=-2;S<=2;S++)a.box(k,h,7.229,.266,.367,0,20.077,b+S*2.394);if(y%2===1){w.push(et(0,0,b+4.383));for(const S of[-1,1]){const P=a.glow(o,t.art.b.family==="lake"?"#8affec":"#ff7138",S*3.953,4.521,b+4.383,5.274,4.83,.71);e.special.push(P)}}}mo(a,k,p.maps),nt(a,o,c.wall,m),nt(a,o,c.bent,w);const z=new L;a.cyl(z,u,.431,.431,6.99,0,0,-.521,14).rotation.x=j*.5;for(const y of[-1,1]){const b=_(z,0,0,y*1.749);a.box(b,h,1.106,1.168,.436),a.cyl(b,f,.721,.723,.678,0,0,0,24).rotation.x=j*.5;for(const S of[-1,1])a.beam(b,h,.537,.537,M(0,-.244,0),M(S*2.476,-5.322,0)),a.box(b,v,1.32,1.276,1.271,S*2.324,-5.239),a.box(b,u,1.34,.103,1.286,S*2.324,-4.671);a.box(b,f,3.369,.244,.524,0,-2.491)}a.box(z,h,1.687,.524,6.879,-4.359,5.977,-3.304);for(const y of[-1,1])a.box(z,f,.156,.72,6.9,-4.351+.796*y,6.52,-3.304);mo(a,z,p.maps);const x=[];for(let y=0;y<4;y++){const b=l-(y*24+9.128),S=y%2?-1:1,P=_(o,S*7.832,5.453,b);P.rotation.y=-S*1.339,g.push(et(P.position.x,P.position.y,b,P.rotation.y));const T=r.clone();P.add(T),x.push(T);const C=S>0?-4.359:4.359,A=M(-4.359,6.162,.027).applyAxisAngle(M(0,1,0),P.rotation.y).add(P.position),$=M(C*1.083,-5.603,1.06).applyAxisAngle(M(0,1,0),P.rotation.y).add(P.position);$.z=b-5.421*S,Jt(n,o,A,$,6.23,.456,s,609+y),Lt(n,s,M(-1.126*S,20.182,b+1.413),M(3.36*S,-20.87,4.876),4.125,3.618,2.211,123+y)}return nt(a,o,z,g),Kt(n,s,l,i,14,2.613,.477),y=>{for(let b=0;b<x.length;b++)x[b].rotation.z=y*(.497+.032*b)+b*1.91}}function Z1(n){const s=new h0,t=new Yt,a=n.flatMap(i=>{if(!(i instanceof ho)||i.count<2||i.instanceColor||i.morphTexture||!i.visible)return[];const p=i.geometry;p.boundingBox||p.computeBoundingBox();const r=new Float32Array(i.count),c=new Float32Array(i.count);for(let f=0;f<i.count;f++)i.getMatrixAt(f,t),s.copy(p.boundingBox).applyMatrix4(t),r[f]=s.min.z,c[f]=s.max.z;const h=i.instanceMatrix.array.slice();return i.instanceMatrix.setUsage(Be),[{obj:i,pre:r,post:c,src:h}]});let o=1/0,e=0,l=!1;return(i,p)=>{if(!l){l=!0;return}if(Math.abs(i-o)<3&&p===e)return;o=i,e=p;const r=i-(p<0?26:116),c=i+(p>0?26:116);for(const{obj:h,pre:f,post:u,src:d}of a){let v=0;const m=h.instanceMatrix;for(let w=0;w<f.length;w++){if(f[w]>c||u[w]<r)continue;const g=v++*16;for(let k=0;k<16;k++)m.array[g+k]=d[w*16+k]}h.visible=v>0,h.count=v,v&&(m.needsUpdate=!0)}}}function ue(n,s,t,a,o,e,l){const i=1.932*e;n.cyl(s,t,e,.21*e,i,0,i/2,0,18),n.cyl(s,t,e,e,l-i,0,i+(l-i)*.5,0,18,!0),n.cyl(s,o,.96*e,.96*e,e*.27,0,l-.61*e,0,18);for(const r of[i,l-.29*e])n.cyl(s,a,e*1.066,e*1.066,e*.173,0,r,0,18);n.box(s,o,e*1.268,.693*e,.237*e,0,i+.517*e,.903*e),n.box(s,a,e*1.297,.117*e,.242*e,0,i+.228*e,.954*e);const p=n.box(s,t,e*1.28,.465*e,.13*e,0,i+1.064*e,.963*e);p.rotation.x=-.352}function $e(n,s,t,a,o){const e=new L;for(let i=-4;i<=4;i++){const p=i/4,r=_(e,i*.987,0,.649*(1-p*p)),c=(o?17.373:12.196)-Math.abs(p)*5.1;if(ue(n,r,s,t,a,.449,c),Math.abs(i)<4){const h=_(e,i*.989+.486,0,-.192);ue(n,h,t,s,a,.286,c+1.69)}}const l=n.mat(4724241,.46,.23);for(let i of[-1,1]){n.box(e,l,.393,16.213,2.553,i*4.478,7.193,-.271),n.cyl(e,t,.149,.149,16.487,i*4.47,7.315,1.11,12);for(let p=0;p<5;p++)n.box(e,t,.784,.126,2.96,i*4.488,14.14+p*.172,-.23)}for(let i of[1.872,o?9.653:6.067]){n.box(e,l,9.494,.417,.234,0,i,1.178);for(let p of[-1,1])n.box(e,t,9.558,.072,.173,0,i+p*.217,1.264);for(let p=-4;p<=4;p++){const r=n.box(e,t,.282,.282,.193,p*.989,i,1.321);r.rotation.z=j*.25}}n.box(e,a,9.12,.934,2.793,0,-.47),n.box(e,t,9.33,.186,2.959,0,-.137),n.box(e,t,9.21,.124,2.833,0,-.784);for(let i=-4;i<=4;i++)n.box(e,t,.384,.234,.144,i*.977,-.493,1.402);return e}function H1(n,s,t,a){const{scene:o,stage:e,k:l}=n,i=l.own(new H({side:G,uniforms:{clock:s,wall:{value:e.sources.steel},fog:{value:n.fog.color},from:{value:t}},vertexShader:yt,fragmentShader:`
    varying vec3 world,axis;uniform sampler2D wall;uniform vec3 fog;uniform float clock,from;
    ${Q}
    void main(){
      vec3 p=world;vec3 eye=cameraPosition-p;
      vec2 uv=abs(axis.y)>.7?p.xz:p.zy;
      float q=fract((from-p.z)/12.);
      float fold=sin(uv.x*4.712+.16*sin(uv.y*.517+clock*.497));
      float plume=.57+.272*fold+.163*texture2D(wall,uv*.226).r;
      float bar=abs(fract(uv.y*.25)-.5);
      float edge=1.-smoothstep(.01,.028,bar);
      vec3 paint=vec3(.236,.017,.029)*plume;
      paint=mix(paint,vec3(.548,.212,.044),edge*.571);
      paint*=.369+.578*sin(q*3.14159);
      gl_FragColor=vec4(mix(paint,fog,1.-exp(-.00037*dot(eye,eye))),1.);
      ${X}
    }`})),p=_(o);l.box(p,i,33,1,t-a,0,24.183,(t+a)*.5);for(let y of[-1,1])l.box(p,i,1,27,t-a,y*15.528,11,(t+a)*.5);const r=O(l,14918971,e.weathering,.716,.169),c=O(l,12829117,e.weathering,.638,.061),h=O(l,7152923,e.weathering,.776,.412),f=l.mat(1707285,.362,.191),u=l.lit(16757588,4.62),d=l.lit(11005183,3.82),v=new L;l.box(v,h,29.52,.741,1.236,0,22.869);for(const y of[-1,1]){l.box(v,r,29.52,.086,.436,0,22.586,y*.537),l.box(v,f,1.49,23.814,1.422,13.21*y,11.19);for(let b of[-1,1])l.cyl(v,r,.172,.172,22,.631*b+13.21*y,11,.723,8);for(let b=0;b<2;b++)l.tube(v,b?r:h,b?.139:.422,[M(13.16*y,11,-.213*b),M(11*y,17.723,-.213*b),M(7.144*y,20.49),M(0,21.217)],8,24)}const m=new L;l.box(m,f,5.72,.44,11.868,0,23.267),l.box(m,d,4.873,.121,10.816,0,22.987);for(let y=-4;y<=4;y++)l.box(m,r,5.82,.163,.178,0,22.826,y*1.276);const w=[],g=[],k=[],z=[],x=new L;l.box(x,h,5.94,2.52,11.973,0,1.08);for(let y of[0,1,2])l.box(x,r,.113,.147,12,-3.003,.342+.913*y);for(let y=-4;y<=4;y++){const b=_(x,-3.328,1.254,y*1.219);l.box(b,c,1.539,.236,1.129),[-1,2,4].includes(y)||l.box(b,f,1.029,.263,.537,.316,.17,-.499),l.box(b,u,.118,.064,.611,-.779,-.02)}for(let y=0;y<=eo.length;y++){const b=t-Z0*y;if(w.push(et(0,0,b)),y===eo.length)continue;g.push(et(0,0,b-6));const S=y%2?-1:1;for(let P of[-1,1]){const T=-P*j*.5,C=et(9.63*P,3.187,b-6,T+P*.198);(P===S?z:k).push(C)}y%2===0&&Lt(n,s,M(1.281*S,22.811,b-7.28),M(5.621*S,-23.348,6.722),3.871,3.282,2.196,y+68)}return nt(l,o,x,Array.from({length:eo.length*2},(y,b)=>{const S=b%2?-1:1;return et(11.15*S,0,t-Ge(Math.floor(b/2)),S>0?0:j)})),nt(l,o,$e(l,c,r,f,!0),z),nt(l,o,$e(l,r,c,f,!1),k),nt(l,o,v,w),nt(l,o,m,g),{gold:r,silver:c,dark:h,ebony:f,bulb:u}}function G1(n,s){const{k:t,scene:a,track:o,mirror:e}=n,l=o.at(o.opens).z,i=o.at(o.closes).z,{gold:p,silver:r,dark:c,ebony:h,bulb:f}=H1(n,s,l,i),u=new L,d=[];t.cyl(u,c,1.279,1.493,2.174,0,.99,0,16);for(const y of[.211,1.755,2.161])t.cyl(u,p,1.437,1.44,.169,0,y,0,20);t.box(u,h,1.45,.529,3.634,0,2.04,-.62);const v=_(u,0,1.062,1.337);t.ring(v,p,.506,.066),t.cyl(v,r,.165,.165,.263,0,0,0,12).rotation.x=j/2;for(let y=0;y<6;y++){const b=y*j/3;t.bar(v,p,.039,M(),M(.511*Math.cos(b),.511*Math.sin(b)))}for(let y=0;y<2;y++){const b=y?.487:-.487;t.tube(u,p,.196,[M(b,.511,-1.393),M(b,1.671,-2.416),M(b,2.771,-2.137),M(b,3.814,-.432)],7,20),t.cyl(u,f,.118,.197,1.841,y?.841:-.841,1,.945,8)}const m=_(a),w=[],g=[],k=[],z=t.lit(16747282,5.391);for(let y=0;y<eo.length;y++){const b=l-Ge(y),S=y%2?-1:1,P=4.316+4.263*(261.626/eo[y]),T=_(m,5.492*S,0,b);T.rotation.y=-S*.816,d.push(et(T.position.x,0,b,T.rotation.y));const C=_(T,0,2.127,0);ue(t,C,p,r,h,.846,P);const A=_(T);for(let B of[5.017,5.209,P+1.24])t.cyl(A,c,.921,.926,.117,0,B,0,22),t.cyl(A,r,.948,.939,.064,0,B+.082,0,22);for(const B of[-1,1])t.tube(A,p,.058,[M(B*.682,2.95,-.268),M(B*1.238,4.431,-.122),M(B*1.112,5.826,.102),M(B*.714,6.117,.168)],6,16),t.cyl(A,c,.276,.281,3.477,B*1.151,3.489,-.398,10),t.ball(A,f,.116,.363,.116,B*1.144,5.487,-.379,10);t.ring(A,p,1.042,.069,0,P+1.69,0).rotation.x=j/2;const $=_(a,T.position.x,0,b);$.rotation.y=T.rotation.y,t.box($,r,1.316,.257,.494,0,4.038,.751),t.box($,z,1.192,.188,.138,0,3.833,.996),t.cyl($,p,.181,.192,1.797,0,2.856,1.162,8),t.ball($,r,.289,.296,.304,0,2.206,1.162,12),t.batch($,!1),w.push($);const F=t.glow(a,"#ffa22a",T.position.x-.882*S,4.73,b+.882,7.417,10.39,.742);F.material=t.own(F.material.clone()),e.special.push(F),g.push(F);const R=t.ring(a,z,1.038,.055,T.position.x,P+2.238,b,32);R.rotation.x=j/2,k.push(R)}nt(t,a,u,d);const x=new L;t.cyl(x,p,.076,.088,14.11,0,7.61,0,8),t.ball(x,c,.675,.679,.676,0,.02);for(let y=0;y<10;y++){const b=_(x);b.rotation.y=y*N/10,t.tube(b,p,.063,[M(0,0,0),M(1.591,-1.196,0),M(2.011,-1.043,0),M(2.21,.196,0)],6,14),t.cyl(b,p,.315,.128,.462,2.21,.19,0,8),t.ball(b,f,.136,.409,.139,2.21,.68,0,10),t.cyl(b,p,.211,.016,.643,1.98,-1.473,0,6),t.bar(b,p,.033,M(2.216,-.416,0),M(.11,3.949,0))}t.ring(x,p,2.216,.077,0,-.392,0,36).rotation.x=j/2,t.ball(x,f,.372,.776,.378,0,-.769,0,14);for(let y=0;y<4;y++){const b=l-(12+y*36),S=t.glow(a,"#ff993a",0,9.627,b,8.076,7.11,.656);e.special.push(S)}nt(t,a,x,[0,1,2,3].map(y=>et(0,9.391,l-(12+y*36),.136*y,1.142)));for(const y of[-1,1]){t.box(m,h,.463,.196,132,y*3.816,.056,(l+i)*.5);for(let b=0;b<11;b++){const S=l-b*12;for(let P=0;P<7;P++){const T=y*4.011,C=S-(P+.5)*12/7;t.box(m,r,1.074,.142,1.656,T,.122,C),[2,6].includes(P)||t.box(m,h,.631,.149,.671,T+y*.146,.231,C-.841)}}}return t.batch(m,!1),Kt(n,s,l,i,12.626,2.24,.516),y=>{for(let b=0;b<eo.length;b++){const S=X0(y-o.opens,b);w[b].position.y=.474*S,g[b].material.opacity=.102+.841*S,g[b].scale.set(6.338+S*6.171,7.122+S*8.631,1),k[b].scale.setScalar(1.005+.913*S),k[b].position.y=6.554+4.263*(261.626/eo[b])+S*.547}}}function Q1(n){const s=[],t=[],a=[],o=[];function e(p,r,c,h){const f=o.length;for(let u=0;u<=r;u++)for(let d=0;d<=p;d++){const v=d/p,m=u/r,w=h(v,m);s.push(...w.toArray()),t.push(v,m),o.push(c);const g=f+u*(p+1)+d;d&&u&&a.push(g-p-2,g-p-1,g,g-p-2,g,g-1)}}e(n?86:36,n?17:10,0,(p,r)=>{const c=p*N,h=.001+r*1.832,f=Math.sin(h)*(1+.019*Math.sin(16*c)*r*r);return M(Math.cos(c)*f,.82*Math.cos(h)+.041*Math.cos(16*c)*r**4,Math.sin(c)*f)});for(let p=0;p<4;p++){const r=p*j/2;e(n?8:4,n?38:17,1,(c,h)=>{const f=.116+c*(.211+.171*Math.sin(h*j))*(1-.716*h**6),u=r+4.16*h+.717*c*Math.sin(41*h)+.214*Math.sin(63*h+c*4);return M(Math.cos(u)*f,.261-(1.916+p%3*.146)*h,Math.sin(u)*f)}),n&&e(4,28,3,(c,h)=>{const f=j*(.2+h*1.6),u=.174+c*.042,d=.329+u*Math.cos(f),v=u*Math.sin(f);return M(d*Math.cos(r)-v*Math.sin(r),.36+Math.cos(f)*.031,d*Math.sin(r)+v*Math.cos(r))})}const l=n?34:12;for(let p=0;p<l;p++){const r=p*N/l,c=1.436+1.322*(.5+.5*Math.cos(p*1.486))**3;e(1,n?22:10,2,(h,f)=>{const u=.968-f*.154+.042*Math.sin(14*f),d=r+.173*f+.044*Math.sin(16*f+2*p),v=(h-.5)*(n?.017:.027);return M(Math.cos(d)*u+v,-.139-f*c,Math.sin(d)*u+v*.632)})}const i=it(s,t,a);return i.setAttribute("kind",new pt(o,1)),i}function K1(n,s,t){const{scene:a,k:o,mirror:e}=n,l=st(n.track.art.route+116),i=o.own(new H({uniforms:{clock:s},side:G,transparent:!0,depthWrite:!1,blending:dt,forceSinglePass:!0,vertexShader:`
    uniform float clock;
    attribute float kind;
    varying float species,dist,cosine,type;
    varying vec2 st;
    void main(){
      float id=instanceMatrix[3].z;
      float phase=clock*1.81+id*1.316;
      float follow=max(0.,-position.y);
      float contraction=cos(phase-follow*1.235);
      vec3 p=position;
      p.xz*=.937+.105*contraction;
      p.y*=1.-.102*contraction;
      p.x+=.126*follow*sin(phase*.726-1.64*follow)+.043*follow*follow;
      p.z+=.164*follow*cos(phase*.59-1.42*follow);
      vec4 q=instanceMatrix*vec4(p,1.);
      q.xyz+=vec3(sin(.363*clock+id*.514)*.69,.641*sin(.511*clock-id)+.114*sin(phase),.79*cos(.418*clock+.29*id));
      vec3 eye=q.xyz-cameraPosition;
      cosine=clamp(abs(dot(normalize(eye),normalize(mat3(instanceMatrix)*normal))),0.,1.);
      st=uv;type=kind;dist=length(eye);
      species=instanceMatrix[3].y>17.?(.766+.21*cos(id)):fract(sin(id)*123.115);
      gl_Position=projectionMatrix*viewMatrix*q;
    }`,fragmentShader:`varying float species,dist,cosine,type;
    varying vec2 st;uniform float clock;
    ${Q}
    void main(){
      float a=st.x*6.283185, t=st.y;
      vec3 color=mix(vec3(.196,1.111,1.231),vec3(1.262,.281,.653),smoothstep(.19,.91,species));
      float glow;
      if(type<.5){
        float arms=pow(max(0.,cos(a*8.+.281*sin(t*8.))),27.);
        float fine=pow(max(0.,cos(a*32.+1.94*sin(t*17.+a*4.))),18.);
        float rim=pow(max(0.,1.-cosine),3.);
        float spray=smoothstep(.697,.831,noise(vec2(a*41.,t*137.)));
        float cuff=smoothstep(.928,.993,t);
        glow=.063+.272*rim+.049*(1.-t)+.264*cuff+.108*arms+.078*fine*t+.25*spray;
        color=mix(color,vec3(1.18,1.21,1.28),.43*cuff+.27*arms);
      }else if(type<1.5) {
        glow=(.061+.066*noise(st*vec2(61.,128.)+clock*.12))*(1.-t);
        color=mix(color,vec3(.866,.849,1.),.414);
      }else if(type<2.5)glow=.381*(1.-t);
      else{glow=.504;color=mix(color,vec3(1.),.73);}
      gl_FragColor=vec4(color*(.806+species*.62),glow*(1.-smoothstep(17.,54.,dist)));
      ${X}
    }`}));for(const p of[!0,!1]){const r=o.own(Q1(p)),c=p?9:52,h=o.own(new ho(r,i,c)),f=new Ne;for(let u=0;u<c;u++){const d=u%2===0?1:-1,v=p&&u%3===1;let m=d*(14.88+3.1*l()),w=5.64+l()*8.6,g=.391+.866*l(),k=t-4-l()*112;if(p){const z=u%3===1;m=-d*3.97,w=z?18.937:7.26+l()*2.574,g=z?4.236:3.946,k=t-10-13.021*u,z||(m=d*15.79),z&&(k-=2.517)}f.position.set(m,w,k),f.scale.setScalar(g),f.rotation.set(v?-.232:l()*.637-.312,l()*N,d*(v?1.478:.113+l()*.318),"ZXY"),f.updateMatrix(),h.setMatrixAt(u,f.matrix)}h.computeBoundingSphere(),a.add(h),p||e.special.push(h)}}function J1(n,s,t,a){const{scene:o,k:e,mirror:l}=n,i=e.own(new H({side:G,uniforms:{clock:s},vertexShader:yt,fragmentShader:`
    uniform float clock;
    varying vec3 world;
    ${Q}
    ${ro}
    void main(){
      float y=smoothstep(-3.,26.,world.y);
      vec2 uv=vec2(world.x+world.y*.34,world.z);
      vec2 w=uv*vec2(.36,.716);
      float n=noise(w+.24*clock),line=shimmer(w+vec2(0.,n),clock);
      float haze=noise(w*.213+clock*.042)+noise(w*.381-clock*.078)*.53;
      vec3 c=mix(vec3(.002,.025,.081),vec3(.008,.149,.276),y*y);
      float ceiling=smoothstep(17.2,22.9,world.y);
      c*=.26+.52*haze+.093*n;
      c+=vec3(.161,.464,.622)*y*shaft(world,clock)*.19;
      float ripple=shimmer(w*.682,clock*.713);
      c+=vec3(.462,.951,1.09)*ceiling*(.035+.263*ripple+.241*line)*smoothstep(.19,1.283,haze);
      c*=1.-.534*smoothstep(17.,22.,world.y)*(1.-smoothstep(.1,11.718,abs(world.x)));
      float d=distance(world,cameraPosition);
      gl_FragColor=vec4(mix(c,vec3(.007,.079,.122),smoothstep(28.,74.,d)),1.);
      ${X}
    }`})),p=e.own(new We(24.686,24.686,t-a+.01,64,1,!0));Y(o,p,i,0,1,(t+a)*.5).rotation.x=j/2;const r=e.own(new p0(11.03,25.1,80));for(const z of[t-.384,a+.384])Y(o,r,i,0,.946,z),e.ring(o,e.mat(1453622,.36,.68),10.872,.397,0,.914,z,64);const c=e.own(new H({side:G,uniforms:{clock:s},transparent:!0,forceSinglePass:!0,blending:dt,depthWrite:!1,vertexShader:yt,fragmentShader:`
    varying vec3 world,axis;varying vec2 st;
    uniform float clock;
    ${Q}
    ${ro}
    void main(){
      vec3 V=world-cameraPosition;
      vec3 r=reflect(normalize(V),normalize(axis));
      float rim=pow(1.-abs(dot(normalize(V),normalize(axis))),3.);
      vec2 w=vec2(st.x*.267,st.y*.217);
      float glint=shimmer(w+noise(w*3.)*.19,clock);
      float mist=noise(w*2.67+clock*.127);
      float edge=pow(1.-abs(r.y+.191)*.7,24.);
      float speck=smoothstep(.769,.929,noise(st*vec2(69.,138.)));
      float a=.022+speck*.152+glint*.058*mist+rim*.15;
      vec3 c=vec3(.139,.779,.881)+vec3(1.,.509,.238)*edge*1.5;
      gl_FragColor=vec4(c,a*(1.-smoothstep(19.,47.,length(V))));
      ${X}
    }`})),h=[],f=[],u=[];for(let z=0;z<=90;z++)for(let x=0;x<=64;x++){const y=z/90,b=(x/64-.5)*j,S=10.76+2.191*Math.sin(y*6*j)**2;h.push(S*Math.sin(b),.969+S*Math.cos(b),t+(a-t)*y),f.push(b*11,y*120);const P=z*65+x;x&&z&&u.push(P-66,P-65,P,P-66,P,P-1)}const d=Y(o,e.own(it(h,f,u)),c);l.special.push(d);const v=[],m=st(3465);for(let z=0;z<3100;z++){const x=(m()-.5)*j,y=13.479+m()*8.43;v.push(y*Math.sin(x),y*Math.cos(x),t-m()*(t-a))}const w=e.own(new Mt);w.setAttribute("position",new pt(v,3));const g=e.own(new H({transparent:!0,depthWrite:!1,blending:dt,uniforms:{clock:s},vertexShader:`uniform float clock; varying float layer;
      void main(){
        vec3 p=position;p.y+=.32*sin(clock*.735+p.x)+.132*cos(clock*1.103+p.y);
        vec4 q=modelViewMatrix*vec4(p,1.);
        layer=(1.-smoothstep(13.,41.,abs(q.z)))*(.526+.428*sin(p.z*27.96+clock));
        gl_PointSize=clamp((21.+36.*layer)/max(1.,-q.z),1.,5.);
        gl_Position=projectionMatrix*q;
      }`,fragmentShader:`varying float layer;void main(){
      vec2 p=gl_PointCoord-.5;
      gl_FragColor=vec4(.476,.891,1.,layer*.609*(1.-smoothstep(.01,.25,dot(p,p))));
      ${X}
    }`})),k=new qt(w,g);o.add(k),l.special.push(k)}function ta(n,s){const{k:t,scene:a,stage:o,track:e,mirror:l}=n,i=e.at(e.opens).z,p=e.at(e.closes).z;J1(n,s,i,p),K1(n,s,i);const r=O(t,1589323,o.weathering,.62,.421),c=O(t,14126909,o.weathering,.78,.34),h=O(t,2043963,o.weathering,.86,.613),f=t.lit(16759906,3.39),u=t.lit(6160376,2.175),d=new L,v=new L;a.add(v);const m=[],w=[];for(let z=0;z<=6;z++){const x=i-20*z;if(m.push(et(0,0,x)),z<6){for(let b=0;b<=12;b++){const S=b*j/12,P=Array.from({length:10},(T,C)=>{const A=C/9,$=10.722+2.19*Math.sin(A*j)**2;return M(Math.cos(S)*$,.969+Math.sin(S)*$,x-20*A)});t.tube(v,b%3===0?c:r,b%3===0?.094:.044,P,6,20)}for(const b of[-1,1])w.push(et(b*5.29,0,x-10,b<0?j:0));const y=z%2===0?-1:1;Lt(n,s,M(3.619*y,13.216,x-8.39),M(-9.838*y,-13.493,-4.616),4.5,4.83,1.231,z+310)}}t.ring(d,r,10.614,.288,0,.971,0,56,j),t.ring(d,c,10.338,.066,0,.971,0,56,j);for(const z of[-1,1])t.ring(d,c,10.574,.058,0,.971,z*.268,56,j);for(let z=0;z<16;z++){const x=(z+.5)*j/16,y=_(d,10.441*Math.cos(x),.971+10.441*Math.sin(x));y.rotation.z=x,t.cyl(y,c,.417,.417,.252,0,0,0,12).rotation.x=j/2,t.ball(y,u,.216,.216,.337,0,0,0,10),t.box(y,h,.738,.267,.476)}const g=_(d,0,10.34);t.ring(g,c,.956,.072),t.ring(g,r,.797,.082);for(let z=0;z<10;z++){const x=_(g);x.rotation.z=z*N/10;const y=t.ring(x,c,.392,.039,.394,0,0,14);y.scale.y=.318}t.ball(g,f,.231,.231,.143);for(const z of[-1,1]){const x=_(d,z*8.291,0,0);t.cyl(x,r,.462,.81,7.02,0,3.39,0,12),t.cyl(x,h,1.416,1.621,1.29,0,.56,0,16);for(let b=0;b<8;b++){const S=b*j*.25;t.cyl(x,c,.047,.084,5.234,Math.sin(S)*.832,3.329,Math.cos(S)*.832,7)}for(const b of[1.293,1.52,5.891,6.251,6.459])t.cyl(x,c,.963,.996,.171,0,b,0,16);for(let b=0;b<4;b++){const S=[M(0,4.8),M(-z*(.28+b*.231),6.84),M(-z*(.989+b*.627),8.462),M(-z*(2.334+b*1.087),9.587+b*.43)];t.tube(x,b%2?c:r,b%2?.085:.178,S,8,17)}for(let b=0;b<3;b++){const S=_(x,z*(.481+.341*b),6.742-.481*b);t.ring(S,c,.314,.047,0,0,0,16),t.ball(S,u,.093,.093,.066,0,0,0,8)}const y=_(x,-1.141*z,3.62,0);t.ring(y,c,1.139,.082),t.ball(y,f,.365,.666,.413,0,0,0,16);for(let b=0;b<7;b++){const S=_(y);S.rotation.y=b*N/7,t.tube(S,r,.036,[M(0,-1.123),M(.494,-.119),M(.297,.59),M(0,1.07)],6,13)}t.box(v,h,1.231,1.47,120,10.912*z,.426,(i+p)*.5),t.box(v,c,.152,.186,120,10.263*z,1.133,(i+p)*.5);for(let b=0;b<6;b++){const S=i-10-20*b;l.special.push(t.glow(a,"#fca858",z*5.311,1.792,S,3.91,3.52,.619))}}const k=new L;t.cyl(k,h,.738,.941,.49,0,.184,0,10),t.cyl(k,c,.46,.647,.195,0,.424,0,16),t.cyl(k,r,.126,.312,.736,0,.911,0,12),t.cyl(k,c,.468,.141,.428,0,1.216,0,12),t.ball(k,f,.391,.558,.391,0,1.791,0,14);for(let z=0;z<8;z++){const x=_(k);x.rotation.y=N*z/8;const y=t.ring(x,c,.517,.048,0,1.772,.351,12);y.scale.x=.337,y.rotation.x=.52}nt(t,a,d,m),nt(t,a,k,w),t.batch(v,!1),Kt(n,s,i,p,9.76,1.37,.296)}function oa(n){const{k:s,stage:t}=n,a=[[0,.24,19.82,.9],[.44,5.86,17.63,.64],[1.7,8.45,16.24,.49],[7,9.73,15.6,.47],[10,10.27,11.3,.624],[14,10.93,6.81,.658],[24,11.11,6.48,.52],[34,10.89,6.43,.59],[42,9.16,6.78,.77],[47,6.21,7.19,1.1],[50,3.2,8.2,1.3],[53,1.29,9.18,.87],[55,.001,12.6,.71]],o=[],e=[],l=[],i=[1,2,3].map(h=>new po(a.map(f=>M(f[0],f[h],0)))),p=96,r=66;for(let h=0;h<=p;h++){const f=55*h/p,[u,d,v]=i.map(m=>{let w=0,g=1;for(let k=0;k<14;k++){const z=(w+g)/2;m.getPoint(z).x<f?w=z:g=z}return m.getPoint((w+g)/2).y});for(let m=0;m<=r;m++){const w=(m/r-.5)*j,g=Math.sin(w),k=u*Math.sign(g)*Math.pow(Math.abs(g),v),z=d+(22.5-d)*(1-Math.cos(w));o.push(k,z,-f),e.push(f,Math.sign(g)*(Math.abs(k)*.81+z*.74));const x=h*(r+1)+m;h&&m&&l.push(x-r-2,x-1,x,x-r-2,x,x-r-1)}}const c=s.own(new H({side:G,uniforms:{steel:{value:t.sources.steel},fog:{value:n.fog.color}},vertexShader:yt,fragmentShader:`
     uniform sampler2D steel;uniform vec3 fog;
     varying vec3 world,axis,localP;varying vec2 st;
     ${Q}
     void main(){
       vec3 ray=world-cameraPosition;
       vec2 q=st*vec2(.164,.612);
       q.x+=fract(floor(q.y)*.5)*.781;
       vec2 a=abs(fract(q)-.5);
       vec2 sm=max(fwidth(q),vec2(.001));
       vec2 plate=smoothstep(.495-sm,.499+sm,a);
       float rust=texture2D(steel,st*.198).g;
       float grit=noise(st*29.);float n=hash(floor(q));
       float waterline=localP.y+.051*grit;
       vec3 paint=mix(vec3(.408,.044,.018),vec3(.018,.052,.087),smoothstep(16.65,16.7,waterline));
       paint+=vec3(.89,.74,.56)*(1.-smoothstep(.06,.121,abs(waterline-17.08)));
       paint*=.49+n*.21+.23*grit+.45*rust;
       paint*=1.-.47*max(plate.x,plate.y);
       float run=noise(vec2(st.x*11.,st.y*.334));
       paint*=1.-.462*smoothstep(.62,.93,run+grit*.182);
       vec3 N=normalize(axis+vec3(0.,.042*grit,.017*n));
       vec3 env=reflect(normalize(ray),N);
       float rim=pow(1.-abs(dot(normalize(ray),N)),2.);
       float x=mod(world.z-1.3,12.)-6.; float warm=exp(-.05*x*x);
       float beam=pow(1.-abs(env.y-.11)*.8,11.);
       paint*=.285+.58*abs(N.x)+.483*warm;
       float bilge=1.-smoothstep(.31,.43,abs(localP.x));
       paint*=1.-.573*bilge;
       paint*=.819+.181*smoothstep(.06,1.8,abs(mod(localP.z,3.6)-1.8));
       paint+=vec3(.18,.318,.43)*(.58*rim+.441*beam)*(.27+rust);
       paint+=vec3(.52,.176,.051)*pow(abs(env.x),6.)*warm*(.18+grit*.26);
       gl_FragColor=vec4(mix(paint,fog,1.-exp(-.00034*dot(ray,ray))),1.);
       ${X}
     }`}));return{geo:s.own(it(o,e,l)),m:c}}function ea(n,s,t,a){const o=new L,e=[],l=[],i=[],p=[];for(let c=0;c<=32;c++){const h=c/32,f=1.056+4.896*h;for(let u=0;u<=14;u++){const d=u/14-.5,v=(.84+.34*Math.sin(h*j))*Math.sqrt(1-h**6),m=.684*h**2+.142*h+v*d,w=(.5+1.33*h)*v*d+.268*(1-4*d*d)+.811*h**3;e.push(f*Math.cos(m),f*Math.sin(m),w),l.push(h,d);const g=c*15+u;u&&c&&i.push(g-16,g-15,g,g-16,g,g-1),u===14&&p.push(M(f*Math.cos(m),f*Math.sin(m),w))}}s.side=G;const r=n.own(it(e,l,i));for(let c=0;c<4;c++){const h=_(o);h.rotation.z=c*j/2,Y(h,r,s),n.tube(h,t,.038,p,5,25)}n.cyl(o,s,1.42,1.13,2.43,0,0,-.283,32).rotation.x=j/2,n.ring(o,t,1.275,.096,0,0,.94),n.cyl(o,a,.867,1.094,.437,0,0,1.083,12).rotation.x=j/2,n.ball(o,s,.841,.841,.565,0,0,1.25,24);for(let c=0;c<12;c++){const h=c*N/12;n.cyl(o,a,.093,.096,.117,1.191*Math.sin(h),1.191*Math.cos(h),1.047,6).rotation.x=j/2}return n.batch(o,!1),o}function sa(n,s){const{stage:t,k:a,scene:o,track:e,mirror:l}=n,i=e.at(e.opens).z,p=e.at(e.closes).z,r=O(a,3557464,t.weathering,1,.8),c=O(a,7837085,t.weathering,.61,.52),h=O(a,14972440,t.weathering,.88,.52),f=O(a,14916409,t.weathering,.53,.14),u=O(a,16768382,t.weathering,1,.07),d=a.mat(2306881),v=a.lit(12316415,4.17),m=a.lit(16756031,4.7),w=a.lit(16726282,5.9),g=new L;o.add(g),a.box(g,d,39.4,1,i-p,0,31,(i+p)*.5);const k=new L;a.box(k,d,1.28,34,12,19,15),a.box(k,r,1.48,10.8,12,17.87,4.29),a.box(k,v,.28,16.1,11.6,18.11,19.6);for(let C=0;C<8;C++)a.box(k,d,.31,16.1,.18,17.81,19.6,-5.25+C*1.5),a.box(k,r,.31,.114,12,17.655,12.56+C*2.045);const z=_(k,12.62,0,0);for(const C of[-1,1])a.box(z,h,.771,30,.44,0,14,C*.931),a.box(z,c,.898,2.9,.474,0,1.94,C*.931),a.box(z,r,.491,30,.344,4.39,14,.68*C),a.beam(z,h,.381,.224,M(-.21,22.8,.846*C),M(-6.91,29,.846*C));for(let C=0;C<12;C++){const A=C%2?-1:1;a.beam(z,h,.263,.181,M(0,C*2.334,A*.932),M(0,(C+1)*2.334,-A*.932)),a.beam(z,r,.21,.22,M(0,C*2.334,0),M(4.39,(C+(C%2?-1:1))*2.334,0))}for(let C of[4.527,10.416,19.036])a.box(z,r,6.626,.45,12,2,C,0),Ot(a,z,c,12,-1.22,C+.23,0),a.box(z,m,.14,.092,2.16,-1.392,C,0);for(let C=0;C<8;C++){const A=_(k,8.881,0,-5.613+C*1.5);a.box(A,r,1.061,1.46,.654,0,.52),a.box(A,h,1.081,.317,.675,0,.92)}a.box(k,r,7.718,1.1,12,12.536,.143),a.box(k,c,3.916,.721,12,6.7,.065),a.box(k,d,.32,.363,12,4.918,.307),a.box(k,m,.14,.077,1.818,4.731,.361),a.box(k,h,2.571,1.243,1.627,7.392,.981),a.box(k,d,2.614,.253,1.69,7.38,1.012),a.cyl(k,r,.218,.449,2.731,6.7,2.673,0,8),a.cyl(k,w,.139,.139,.416,6.7,4.191,0,10),a.box(k,v,.476,.719,.66,6.58,2.721),a.box(k,h,19.08,1.982,1.219,9.51,29.68);const x=new L;for(let C=0;C<17;C++){const A=a.ring(x,c,.16,.044,0,.437*C,0,10);A.scale.y=1.711,A.rotation.y=C%2?.279:j*.5+.279}const y=[],b=[];for(let C=0;C<12;C++){const A=i-6-C*12;for(const $ of[-1,1]){y.push(et(0,0,A,$>0?0:j));const F=a.glow(o,"#ff7842",$*6.69,4.15,A,2.64,2.3,.641);if(l.special.push(F),C%6===0||C%6===1){for(let B=0;B<4;B++)b.push(et(7.966*$,2.04+7.429*B,A+.336,$*.26));const R=16.67;a.bar(g,r,.478,M(17.931*$,R,A-4.06),M(13.18*$,R,A-4.06),16),a.ring(g,h,.476,.078,13.19*$,R,A-4.06,22).rotation.y=j*.5,Jt(n,o,M(13.18*$,R,A-4.06),M(4.207*$,-.401,A-3.92),16.4,.37,s,C+300+$)}}if(C%6===1||C%6===5){const $=C%6===1?-1:1;Lt(n,s,M(17.831*$,14.739,A+2),M(-22.63*$,-15.59,3.727),4.17,6.294,2.052,C+14)}}nt(a,o,k,y),nt(a,o,x,b);const S=oa(n),P=ea(a,f,u,c),T=[];for(let C=0;C<2;C++){const A=i-16-C*72,$=_(g,0,0,A);Y($,S.geo,S.m);const F=C===0?n.ride.from:n.ride.to,R=a.own(kt(768,192,(q,D,W)=>{q.fillStyle="#0b2230",q.fillRect(0,0,D,W),q.fillStyle="#efe3bc",q.textAlign="center",q.font='800 116px "PingFang SC","Microsoft YaHei",sans-serif',q.fillText([...F.name].join(" "),D*.5,125,706),q.font='bold 34px "DIN Alternate", sans-serif',q.fillText(F.id+"   /   0"+(C+1),D*.5,174)}));a.box($,d,11.64,3.39,1.81,0,19.88,-.84),a.plane($,a.own(new wt({map:R})),11.51,2.87,0,19.876,.081),a.box($,c,11.63,.15,.71,0,18.186,-.04),Ot(a,$,c,10.62,0,21.478,-.51).rotation.y=j/2,a.box($,r,.366,.293,29.5,0,6.416,-28.971);for(const q of[-1,1]){a.box($,r,1.56,.41,.869,4.24*q,21.481,.66),a.box($,m,1.193,.19,.362,4.24*q,21.265,.694),a.tube($,c,.131,[M(q*5.737,18.223,0),M(q*7.463,18.239,-.984),M(q*9.871,18.731,-9.659),M(q*10.796,18.721,-20.041)],7,26),a.box($,r,.734,.412,27.41,q*6.54,4.93,-28.39);for(let D=0;D<9;D++){const W=_($,q*6.539,5.06,-15.581-D*3.17);a.box(W,c,.893,.56,.573),a.beam(W,r,.232,.237,M(0,.11,0),M(-1.291*q,-4.742,0)),a.box(W,h,.526,.561,.49,-1.27*q,-4.455,0),a.box(W,m,.083,.157,1.435,-q*.363,-.109,-1.422),a.cyl(W,r,.267,.251,4.81,0,2.64,0,10),a.beam(W,r,.192,.154,M(0,.293,0),M(0,3.947,-2.81))}}for(const q of[-1,1]){a.box($,r,.67,.89,34,11.07*q,22.39,-24),Ot(a,$,c,36,11.044*q,22.79,-24,1.44),a.box($,r,.133,.23,27.1,q*10.702,17.773,-24);for(let D=0;D<4;D++){const W=-11.7-D*9.29;a.box($,r,1.607,.727,2.44,8.09*q,8.15,W),a.beam($,h,.714,.956,M(8.14*q,7.924,W),M(q*8.142,1.04,W)),a.beam($,h,.452,.433,M(8.13*q,6.692,W),M(q*5.308,.415,W)),a.beam($,c,.278,.319,M(8.14*q,6.564,W),M(q*8.146,1.36,W+4.047)),a.box($,v,1.52,.133,1.28,7.324*q,6.4,W),a.box($,r,1.688,.316,1.478,7.324*q,6.69,W)}}a.box($,d,16.281,1.87,43,0,22.6,-25.827),a.box($,c,13.581,1.431,7.1,0,24.13,-8),a.box($,r,12.27,1.49,6.91,0,25.499,-8);for(let q=-4;q<=4;q++)a.box($,m,1.146,.811,.163,q*1.294,25.461,-4.537);a.cyl($,r,1.47,1.893,13.7,0,9.826,-8.042,24).rotation.x=j*.5,a.cyl($,h,1.68,1.68,.384,0,9.826,-2.411,24).rotation.x=j*.5;for(const q of[-1,1])a.beam($,r,1.232,.753,M(q*.11,9.834,-4.283),M(q*4.289,17.34,-6.46));const B=P.clone();o.add(B),B.position.set(0,9.826,A+.45),T.push(B)}return a.batch(g,!1),Kt(n,s,i,p,16,2.81,.445),C=>{T.forEach((A,$)=>{A.rotation.z=.231+$*.769+C*.247})}}function aa(n,s,t){const{k:a}=n,o=new L,e=[],l=[],i=[];for(let r=0;r<=22;r++){const c=r/22,h=1.05+c*4.21;for(let f=0;f<=7;f++){const u=f/7,d=(u-.5)*(.684-.341*c)+.592*c*c-.19*c,v=.618*Math.sin(u*j)+.81*(.5-u)+.26*c-.44;e.push(Math.cos(d)*h,Math.sin(d)*h,v),l.push(c,u);const m=r*8+f;f&&r&&i.push(m-9,m-8,m,m-9,m,m-1)}}const p=a.own(it(e,l,i));for(let r=0;r<10;r++){const c=_(o);c.rotation.z=r*N/10,Y(c,p,s);const h=Array.from({length:9},(u,d)=>{const v=d/8,m=(v-.5)*.343+.402;return M(5.245*Math.cos(m),5.245*Math.sin(m),.618*Math.sin(v*j)+.81*(.5-v)-.184)});a.tube(c,t,.041,h,5,8);const f=a.box(c,t,.284,.073,.039,1.248,.024,.461);f.rotation.z=.32}return a.cyl(o,t,1.26,1.32,.787,0,0,.215,32).rotation.x=j/2,a.ball(o,s,1.07,1.07,.68,0,0,.51,24),a.ring(o,t,.63,.059,0,0,1.033),o}function na(n,s,t){const{k:a}=n;return a.own(new H({uniforms:{clock:s,dawn:{value:new Et(t?16751689:8054015)}},vertexShader:yt,fragmentShader:`
   uniform vec3 dawn;uniform float clock;
   varying vec3 world;varying vec2 st;
   ${Q}
   void main(){
    vec2 p=st-.5;
    float r=length(p)*2.;
    float n=noise(p*6.28+.26*clock)+.32*noise(p*21.-clock*.41);
    float angle=atan(p.y,p.x);
    float slits=pow(abs(cos(angle*9.)),15.);
    vec3 light=dawn*(.324+1.23*pow(r,2.)+.97*slits)*(.41+n*.83);
    light+=vec3(1.,.68,.28)*.61*pow(max(0.,r),7.);
    light*=.51+.43*smoothstep(.19,.86,r);
    gl_FragColor=vec4(light,1.);
    ${X}
   }`}))}function ia(n,s){const{k:t}=n,a=t.own(kt(1024,216,(o,e,l)=>{o.fillStyle="#0a1a1d",o.fillRect(0,0,e,l),o.strokeStyle="#edbc66",o.lineWidth=11,o.strokeRect(11,11,e-22,l-22),o.fillStyle="#ffe5aa",o.textAlign="center",o.textBaseline="middle",o.font='bold 92px "PingFang SC",sans-serif',o.fillText(s?"潮 汐 泵 站":"地 下 泵 站",e*.5,78),o.fillStyle="#92d5d8",o.font='bold 44px "DIN Alternate",sans-serif',o.fillText(s?"T I D A L   ·   P U M P S":"P U M P   H A L L   /   0 6",e*.5,164);const i=st(64);for(let p=0;p<1100;p++)o.fillStyle=p%3?"#11120f76":"#73410285",o.fillRect(e*i(),l*i(),i()*5,i()*6)}));return t.own(new wt({map:a}))}function ra(n,s,t,a){const{k:o,scene:e}=n,l=o.own(new H({uniforms:{clock:a},side:G,vertexShader:yt,fragmentShader:`
   varying vec3 world;uniform float clock;
   ${Q}
   void main(){
    vec2 q=world.xz;
    float u=noise(q*2.18+vec2(.32*clock,-clock*2.16));
    float p=noise(q*6.+u*1.12+clock*1.74);
    float a=noise(q*19.14+p*2.1-u*3.);
    float d=abs(mod(-q.y-126.+10.,20.)-10.);
    float col=exp(-.2*d*d);
    float f=smoothstep(.39,.75,.47*a+.31*p+.22*u);
    vec3 tint=vec3(.007,.051,.067)+vec3(.12,.295,.294)*f;
    tint+=vec3(.848,.254,.031)*col*f*.69;
    gl_FragColor=vec4(tint,1.);
    ${X}
   }`})),i=o.plane(e,l,28,s-t,0,-3.431,(s+t)*.5);i.rotation.x=-j/2,n.mirror.special.push(i)}function ca(n,s){const{k:t,scene:a,stage:o,track:e}=n,l=e.at(e.opens).z,i=e.at(e.closes).z,p=.5*(l+i),r=l-i,c=e.art.b.family==="port",h=O(t,7897746,o.weathering,1,.61),f=O(t,11903362,o.weathering,1,.67),u=O(t,14913602,o.weathering,1,.48),d=O(t,3160387,o.weathering,1,.52),v=O(t,3691110,o.weathering,1,.32);v.side=G;const m=t.lit(c?16764291:9629695,4.24),w=t.lit(c?4447487:16750634,4.05),g=t.lit(16765323,3.67),k=t.mat(8616044,.584,.33,o.sources.bluestone),z=new L,x=new L,y=new L,b=new L,S=[],P=[],T=na(n,s,c),C=ia(n,c),A=new L;Y(A,t.own(new vo(5.65,72)),T,0,0,-1.164),t.cyl(A,h,5.809,5.809,2.24,0,0,-.118,56,!0).rotation.x=j/2,t.ring(A,u,5.837,.246,0,0,.87,64),t.ring(A,d,6.237,.132,0,0,.68,64),t.ring(A,m,5.384,.068,0,0,-.49,64),t.ring(A,d,5.143,.096,0,0,1.213,64),t.ring(A,h,2.327,.083,0,0,1.213,44);for(let q=0;q<32;q++){const D=_(A);D.rotation.z=q*N/32,t.cyl(D,f,.101,.106,.47,5.931,0,1.038,6).rotation.x=j*.5,q%2===0&&t.box(D,w,.119,.764,.116,6.216,0,.849),q%4===0&&t.box(D,d,4.187,.135,.132,3.992,0,1.31)}for(const q of[-1,1]){t.box(z,k,.49,22.89,r,12.38*q,7.159,p),t.box(x,d,.348,1.05,r,3.536*q,-.47,p);for(const D of[-.528,-.934])t.box(x,u,.429,.085,r,3.536*q,D,p);t.box(x,h,.79,.236,r,3.931*q,-.132,p),Ot(t,x,f,r,4.167*q,0,p,.86),t.box(x,h,1.38,.28,r,9.283*q,11.726,p),Ot(t,x,u,r,8.734*q,11.876,p);for(const D of[-1,1]){const W=13.83+D*.815;t.cyl(x,D===1?h:u,.513,.513,r,10.59*q,W,p,18,!0).rotation.x=j*.5,t.cyl(x,d,.274,.274,r,7.569*q,15.57+D*.448,p,12,!0).rotation.x=j*.5,t.cyl(x,h,.146,.146,r,(4.92+.414*D)*q,17.244,p,12,!0).rotation.x=j*.5;const I=_(b,10.59*q,W,0);io(t,I,d,f,.522,0,8)}t.box(b,h,.835,22.361,.861,q*8.91,6.855),t.box(b,u,.156,22.361,.976,q*8.47,6.855),t.beam(b,h,.39,.461,M(8.89*q,8.534,0),M(1.97*q,16.39,0)),t.beam(b,d,.51,.65,M(3.61*q,-.56,0),M(8.86*q,-3.72,0)),t.beam(b,h,.322,.416,M(8.618*q,8.965,0),M(6.18*q,11.627,0)),t.box(b,g,.209,2.922,.481,8.332*q,3.012),t.box(b,d,4.124,.29,1.161,10.01*q,12.967,0);for(let D=0;D<5;D++)t.box(b,f,.232,1.01,.265,4.16*q,.48,-4*D),t.box(b,w,.166,.397,.242,4.01*q,.626,-4*D);for(const D of[1,3,5]){const W=l-20*D,I=5.84,K=M(7.869*q,I,W),tt=M(5.894*q,-3.47,W-1.072),U=_(x,K.x,I,W);U.rotation.y=-q*j/2,t.cyl(U,h,.826,.826,4.411,0,0,-2.116,22,!0).rotation.x=j/2,io(t,U,d,u,.835,0,12),Jt(n,a,K,tt,8.43,.743,s,D*241+q)}}t.box(x,d,7.064,.717,r,0,-.434,p),t.box(z,k,26.04,.69,r,0,18.46,p),t.box(b,d,24.72,.888,.893,0,16.654);for(const q of[16.081,17.115])t.box(b,h,24.72,.218,1.146,0,q);t.box(b,f,15.41,.262,.463,0,13.65);for(let q=0;q<=8;q++)t.beam(b,h,.182,.17,M(-7+1.741*q,13.669,0),M(-6.19+1.741*q,16.505,0));t.box(b,m,3.017,.194,.382,0,13.419),ra(n,l,i,s);for(let q=0;q<6;q++){const D=l-(q+.5)*20;for(const W of[-1,1])S.push(et(10.698*W,5.073,D,-W*j*.5)),t.glow(a,c?"#ffbd77":"#71e8ff",8.922*W,5.473,D,14.35,13.09,.43),t.glow(a,"#ffbd63",7.943*W,2.774,D+10,3.43,6.341,.59);P.push(et(0,0,D+9.52)),t.box(y,m,3.95,.23,5.886,0,17.932,D);for(let W=-3;W<=3;W++)t.box(y,h,4.134,.327,.114,0,17.827,D+W*.832);if(q%2===1&&Lt(n,s,M(0,17.693,D),M(c?-3.82:4.12,-18.09,5.1),4.291,1.99,1.33,q+31),q===0||q===5){const W=_(y,0,8.877,D);W.rotation.y=q===0?0:j,t.box(W,d,6.03,1.448,.214);for(const I of[-1,1])t.cyl(W,u,.077,.077,9.286,2.293*I,4.519,0,8),t.plane(W,C,5.816,1.223,0,0,I*.123).rotation.y=I<0?j:0}}t.batch(z),t.batch(y),t.batch(x),a.add(z,x,y),nt(t,a,b,P),nt(t,a,A,S),Kt(n,s,l,i,10.45,2.116,.28);const $=nt(t,a,aa(n,v,u),S),F=new Yt,R=new Yt,B=$.map(q=>{const D=new Yt;return q.getMatrixAt(0,D),D.premultiply(S[0].clone().invert())});return(q,D)=>{const W=q>=e.opens-79&&q<=e.closes+79;for(let I=0;I<$.length;I++){const K=$[I];if(K.visible=W,!!W){for(let tt=0;tt<S.length;tt++)R.makeRotationZ(.82*tt+(tt%2?1:-1)*D*(.583+.108*(tt%3))),K.setMatrixAt(tt,F.multiplyMatrices(S[tt],R).multiply(B[I]));K.instanceMatrix.needsUpdate=!0}}}}function la(n,s,t,a,o){const{k:e,stage:l}=n,i=O(e,7961466,l.weathering,1,.621),p=O(e,15904612,l.weathering,1,.347),r=e.mat(1251614,.5,.42),c=_(s,.426,.944,-.091);c.rotation.y=-.785,e.cyl(c,i,.462,.458,.178,0,0,-.04,34).rotation.x=j/2,e.cyl(c,p,.084,.106,.43,.147,-.493,-.18,12),e.ring(c,p,.451,.059,0,0,.076,56),e.ring(c,r,.406,.013,0,0,.089,56),e.ring(c,i,.411,.008,0,0,.113,56),e.tube(s,p,.039,[M(1,.424,-.447),M(.998,.72,-.447),M(.914,.81,-.409),M(.733,.802,-.284),M(.669,.63,-.145),M(.66,.416,-.109)],12,24);for(const v of[.506,.559])e.cyl(s,i,.086,.086,.04,1,v,-.447,6);for(let v=0;v<4;v++){const m=(v+.5)*j/2,w=_(c,.453*Math.sin(m),.453*Math.cos(m),.136);w.rotation.z=m+.43,e.cyl(w,i,.021,.02,.018,0,0,0,10).rotation.x=j/2,e.box(w,r,.029,.006,.006,0,0,.009)}const h=e.own(kt(512,512,(v,m,w)=>{const g=v.createRadialGradient(222,245,57,256,256,249);g.addColorStop(0,"#dfcfab"),g.addColorStop(.79,"#ccac73"),g.addColorStop(.955,"#9d784b"),g.addColorStop(1,"#432b19"),v.fillStyle=g,v.fillRect(0,0,m,w),v.textAlign="center",v.textBaseline="middle",v.translate(256,256),v.font='bold 27px "DIN Alternate",sans-serif';for(let z=0;z<=50;z++){const x=-2.18+4.36*z/50;v.save(),v.rotate(x),v.fillStyle=z>37?"#ab2818":"#231e18",v.fillRect(-2.77,-227,5.54,z%5===0?39:18),v.restore(),z%5||v.fillText((z*2).toFixed(0),160*Math.sin(x),-160*Math.cos(x))}v.fillStyle="#27231d",v.font='bold 31px "DIN Alternate",sans-serif',v.fillText("kPa",0,79),v.fillText(t,0,133),v.strokeStyle="#4b2f1c",v.lineWidth=3,v.beginPath(),v.arc(0,0,229,-3.754,.615),v.stroke();const k=v.createLinearGradient(-95,-226,161,115);k.addColorStop(0,"#ffecd431"),k.addColorStop(.41,"#f9f6ed0d"),k.addColorStop(.42,"#f1f7ff39"),k.addColorStop(.46,"#effcff29"),k.addColorStop(.49,"#effcff00"),v.fillStyle=k,v.fillRect(-256,-256,512,512)}));Y(c,e.shape("sensor",()=>new vo(.423,42)),e.own(new wt({map:h})),0,0,.077);for(const v of[-1,1]){io(e,s,i,p,.51,v*.94,14).position.x=.99;const m=_(s,.988,-.785,v*1.42);e.box(m,i,.57,1.01,.173),e.box(m,p,.667,.088,.215,0,-.427),e.box(m,i,.934,.143,.44,0,-.509),e.cyl(m,p,.055,.051,.2,.364,-.481,0,6)}e.box(c,i,.357,.109,.132,0,.465),e.cyl(c,a,.083,.078,.148,0,.56,0,10);const f=_(n.scene);f.matrixAutoUpdate=!1;const u=_(f);e.box(u,e.mat(11278861),.029,.351,.027,0,.139,.107),e.cyl(u,r,.062,.061,.069,0,0,.12,8).rotation.x=j/2,c.updateWorldMatrix(!0,!1),f.matrix.copy(c.matrixWorld),f.matrixWorldNeedsUpdate=!0,e.batch(u,!1);let d=o?.2:1;return(v,m,w)=>{d+=(+!w-d)*(1-Math.exp(-m*4.6)),u.rotation.z=.732-2.134*d+.03*Math.sin(v*5.3)+.11*d*Math.sin(v*17.31)}}function fa(n,s){const{k:t,track:a}=n,o=n.ride.ochre,e=t.own(new H({uniforms:{clock:s,dir:{value:1},accent:{value:new Et(o?16757827:5564927)},steel:{value:n.stage.sources.steel},marks:{value:n.stage.weathering},mist:{value:n.fog.color}},side:G,vertexShader:`
      varying vec2 st;varying vec3 world;
      void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
     varying vec2 st;varying vec3 world;
     uniform float dir,clock;uniform vec3 accent,mist;uniform sampler2D steel,marks;
     ${Q}
     void main(){
       vec2 q=st-.5;
       float side=abs(q.x);
       float across=side*1.8;
       float s=q.y*dir;
       float run=fract(3.*s+across*.516+.43);
       float v=fract(q.x*16.);
       float inset=smoothstep(.186,.24,side);
       float light=1.-smoothstep(.073,.116,abs(run-.47));
       float band=1.-smoothstep(.009,.019,abs(side-.466));
       float edge=1.-smoothstep(.006,.027,abs(side-.389));
       float pulse=.56+.44*cos(s*6.283-clock*6.4);
       vec3 wearMap=texture2D(marks,st*vec2(.968,2.361)).rgb;
       float wear=wearMap.r*.64+wearMap.g*.247+noise(st*37.)*.113;
       float slot=smoothstep(.14,.42,abs(v-.5));
       float tread=smoothstep(.36,.462,abs(fract(34.*q.y)-.5));
       tread=mix(tread,.19,smoothstep(.35,1.,fwidth(q.y)*34.));
       vec3 shade=texture2D(steel,st*vec2(.62,1.)).rgb;
       vec3 base=(vec3(.022,.034,.044)+shade*.47)*(.39+.931*wear);
       vec3 view=normalize(cameraPosition-world);
       vec3 n=normalize(vec3((wearMap.r-.5)*.32,1.,(wearMap.b-.5)*.21));
       vec3 r=reflect(-view,n);
       float reflection=pow(max(0.,1.-abs(r.y-.364)),17.);
       float thin=pow(max(.0,1.-abs(r.y-.21)),47.);
       float grazing=pow(clamp(1.-view.y,.0,1.),3.);
       base*=1.-.718*tread;
       base+=vec3(.296,.543,.686)*(.48+.56*wearMap.b)*(.031+.19*reflection+.133*thin)*grazing;
       base*=1.-.768*smoothstep(.472,.497,abs(q.y));
       base+=vec3(.057,.071,.072)*slot*inset;
       base=mix(base,vec3(.166,.091,.028)*(.51+.731*wear),edge*.73);
       vec2 screw=vec2((side-.40529)*1.89,abs(q.y)*4.722);
       screw.y=mod(screw.y,.872)-.436;
       float socket=length(screw);
       base*=1.-.79*(1.-smoothstep(.051,.086,socket));
       base+=vec3(.137,.112,.079)*(1.-smoothstep(.001,.006,abs(socket-.079)));
       float lane=light*(1.-smoothstep(.318,.355,side));
       float center=1.-smoothstep(.001,.042,abs(run-.47));
       float lens=1.-.32*smoothstep(.63,.89,wearMap.g+.19*wearMap.b);
       base+=accent*(band*(1.43+pulse)+lane*(1.24+.976*center+1.12*pulse))*(.64+.692*wear)*lens;
       base+=accent*(.027+.041*pulse)*pow(max(0.,1.-abs(run-.434)),3.);
       vec3 d=world-cameraPosition;
       gl_FragColor=vec4(mix(base,mist,1.-exp(-.00062*dot(d,d))),1.);
       ${X}
     }`})),l=O(t,11836531,n.stage.weathering,1.69,.31),i=O(t,6382952,n.stage.weathering,1.27,.49);return{mount(p,r,c,h){const f=_(p);a.put(f,r,c,.039),f.rotation.order="YXZ",f.rotation.x=Math.asin(a.dir(r).y),t.box(f,h,1.93,.059,4.788,0,0,0);for(const u of[-1,1])t.box(f,i,.033,.023,4.716,.942*u,.03,0),t.box(f,i,1.916,.049,.071,0,.017,2.37*u);t.plane(f,e,1.89,4.722,0,.031,0).rotation.x=-j/2;for(let u=0;u<6;u++)for(const d of[-1,1]){const v=-2.181+.872*u;t.cyl(f,i,.061,.068,.011,d*.766,.036,v,12),t.cyl(f,l,.041,.046,.021,d*.766,.051,v,6),t.cyl(f,i,.024,.029,.007,d*.766,.062,v,8)}},set(p){e.uniforms.dir.value=p}}}function ha(n,s){const{k:t,scene:a,mirror:o,track:e,ride:l}=n;if(!l.rapid)return;const i=[],p=[],r=[],c=[],h=[],f=st(3371),u=n.stage.low?.29:.143,d=Math.floor((l.length+30)/u),v=n.stage.low?11:18;for(const y of[-1,1])for(let b=0;b<=d;b++){const S=-14+b*u,P=e.basis(S);for(let T=0;T<=v;T++){const C=T/v,A=1.22+2.35*C,$=P.xy(y*A,0),F=i.length/3;i.push(...$.toArray()),p.push(y*C,S),T&&b&&r.push(F-v-2,F-v-1,F,F-v-2,F,F-1)}for(let T=0;T<4;T++){const C=.19+f()*.81,A=P.xy(y*(1.22+2.35*C),0);c.push(...A.toArray()),h.push(f(),y*C,S)}}const m=`
  uniform vec2 hero;
  uniform float clock;
  float pulse(vec2 p) {
   float s=p.y+clock*4.6;
   float choppy=.49+.51*sin(s*2.145+cos(8.*p.x+s*.17)+p.x*4.89);
   float breaker=.5+.5*sin(s*.875+sin(s*.276)-p.x*6.2);
   return .23*choppy+.55*breaker+.22*(.5+.5*cos(s*5.94+p.x*23.));
  }
  float crest(vec2 p){
    float edge=smoothstep(.0,.78,abs(p.x));
    return .071+pulse(p)*(.105+.586*edge);
  }
 `,w=t.own(new H({uniforms:{clock:s,tex:{value:o.target.texture},...o.params},depthWrite:!1,transparent:!0,side:G,forceSinglePass:!0,vertexShader:m+`
   uniform mat4 reflectionVP;
   varying vec2 st; varying vec3 world; varying vec4 projected;
   void main(){
    st=uv;
    world=position;
    world.y+=crest(st)*(1.-.917*exp(-distance(hero,world.xz)*1.071));
    projected=reflectionVP*vec4(world,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,fragmentShader:m+`
    varying vec2 st; varying vec3 world; varying vec4 projected;
    uniform bool simple; uniform sampler2D tex;
    ${Q}
    void main(){
      float gap=distance(hero,world.xz);
      if(gap>62.)discard;
      vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
      vec2 q=vec2(st.x*3.49,st.y+clock*4.6);
      float layer=noise(q*1.391);
      float lace=noise(q*4.109+vec2(.311*clock,3.45*layer));
      float spume=.37*noise(q*22.95+2.19*lace)+.41*noise(q*11.65+1.47*lace)+.22*noise(q*53.66);
      vec2 offset=normal.xz*.038+.031*vec2(layer-.5,lace-.5);
      vec3 r=simple?vec3(.032,.136,.174):texture2D(tex,clamp(projected.xy/projected.w*.5+.5+offset,.001,.999)).rgb;
      vec3 base=mix(vec3(.009,.089,.122),r,.218+.271*spume);
      float froth=smoothstep(.49,.77,pulse(st)*.27+.224*lace+.35*spume+.156*layer);
      float mist=smoothstep(.28,.87,spume)*world.y;
      base+=vec3(.676,.842,.922)*(.861*froth+.91*mist);
      float edge=smoothstep(.0,.33,abs(st.x)-layer*.11)*(1.-smoothstep(32.,63.,gap));
      gl_FragColor=vec4(base,clamp(edge*(.63+froth),0.,1.));
      ${X}
    }`})),g=Y(a,t.own(it(i,p,r)),w),k=t.own(new Mt);k.setAttribute("position",new pt(c,3)),k.setAttribute("droplet",new pt(h,3));const z=t.own(new H({transparent:!0,depthWrite:!1,blending:dt,uniforms:{clock:s,hero:o.params.hero},vertexShader:m+`
    attribute vec3 droplet;varying float alpha;
    void main(){
     float life=fract(droplet.x+clock*1.31);
     vec3 p=position;
     p.y+=crest(droplet.yz)+3.9*droplet.x*life*(1.-life);
     p.x+=sin(5.*droplet.z)*.52*life;
     p.z+=life*.61;
     vec4 eye=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*eye;
     gl_PointSize=clamp((18.+47.*pow(droplet.x,3.))/max(-eye.z,.02),.91,13.);
     alpha=smoothstep(.35,.88,pulse(droplet.yz))*(1.-life*life)*smoothstep(.0,.4,life)*(1.-smoothstep(15.,33.,-eye.z));
    }`,fragmentShader:`
    varying float alpha;
    void main(){gl_FragColor=vec4(.661,.859,.978,alpha*(1.-smoothstep(.1,.51,length(gl_PointCoord-.5))));
    ${X}
    }`})),x=new qt(k,z);a.add(x),o.special.push(g,x)}function pa(n,s,t){const{iron:a,brass:o,coal:e}=s,l=new L,i=t?n.mat(13070882,.42,.54):a,p=n.lit(t?16750900:10283263,2.372);for(const r of[-1,1]){const c=_(l),h=[[3.29,.061],[3.78,1.331],[3.813,4.327],[2.253,6.371],[0,6.482]];for(let u=1;u<h.length;u++){const[d,v]=h[u-1],[m,w]=h[u];for(const k of[-.214,.214])n.beam(c,a,.243,.092,M(r*d,v,k),M(r*m,w,k)),n.beam(c,i,.116,.049,M(r*(d-.134),v,k),M(r*Math.max(0,m-.134),w,k));n.beam(c,e,.088,.421,M(r*d,v,0),M(r*m,w,0));const g=Math.ceil(Math.hypot(d-m,w-v)*2.47);for(let k=0;k<g;k++){const z=d+(m-d)*k/g,x=v+(w-v)*k/g;n.beam(c,o,.048,.057,M(r*z,x,k%2?.18:-.18),M(r*(z+(m-d)/g),x+(w-v)/g,k%2?-.18:.18))}}n.box(c,i,.297,.73,.61,r*3.76,1.426),n.box(c,e,.351,.761,.48,r*3.71,4.158),n.box(c,p,.073,.476,.363,r*3.505,4.159);for(let u=0;u<5;u++){const d=n.box(c,u%2===0?e:o,.066,.099,.447,r*3.56,1.426+(u-2)*.121);d.rotation.x=-.227}const f=_(l,2.746*r,5.676);n.cyl(f,a,.429,.429,.34,0,0,.287,18).rotation.x=j/2,n.ring(f,o,.311,.047,0,0,.47),n.cyl(f,e,.168,.168,.31,0,0,.398,8).rotation.x=j/2,t&&(n.cyl(f,a,.036,.036,1.851,.238*r,-.979,.399),n.ring(f,o,.167,.042,.239*r,-1.964,.399,16,j*1.68).rotation.z=j*.68)}return l}function Ve(n,s,t,a){const o=new L,e=n.lit(a?16737835:7532239,2.52);for(let l of[-1,1]){const i=_(o,l*3.707,0,0);n.cyl(i,t,.173,.214,5.512,0,2.832,0,12),n.cyl(i,s.iron,.327,.359,.821,0,.41,0,10);for(let r of[1.113,3.883,4.661,4.849])n.cyl(i,s.brass,.248,.251,.113,0,r,0,12);for(let r=0;r<4;r++)n.box(i,r%2?t:s.iron,.679+.237*r,.127,.471,-l*r*.174,4.771+.171*r,0),n.box(i,s.brass,.087,.141,.521,-l*(.27+.316*r),4.782+.171*r,0);n.beam(i,t,.233,.213,M(0,3.91,.127),M(-l*1.37,5.46,.127)),n.beam(i,t,.303,.226,M(0,4.812,-.127),M(-l*2.721,6.364,-.127));const p=_(i,-l*1.583,4.511,0);n.cyl(p,s.iron,.026,.026,1.19,0,.674,0,8),n.ball(p,e,.278,.425,.278,0,-.062,0,16);for(let r=0;r<6;r++){const c=r*j/3,h=Array.from({length:7},(f,u)=>M(.28*Math.cos(c)*Math.sin(j*u/6),.427*Math.cos(j*u/6)-.062,.28*Math.sin(c)*Math.sin(j*u/6)));n.tube(p,s.iron,.014,h,5,7)}for(const r of[-1,1])n.cyl(p,s.brass,.191,.192,.087,0,.383*r-.062,0,12);n.cyl(p,t,.047,.08,.279,0,-.644,0,7)}return n.box(o,t,7.043,.361,.394,0,5.543),n.box(o,s.brass,6.86,.068,.418,0,5.431),n.box(o,t,4.713,.318,.325,0,6.317),o}function da(n,s){const t=new L;n.cyl(t,s.iron,.527,.561,3.914,0,0,-.438,22).rotation.y=j/2,n.cyl(t,s.coal,.739,.657,.553,0,0,-.177,22).rotation.x=j/2;for(const o of[-1,1]){const e=_(t,0,o*1.59,-.437);e.rotation.x=j*.5,io(n,e,s.iron,s.brass,.569,0,10)}n.ring(t,s.brass,.607,.069,0,0,.149);const a=n.own(kt(256,256,(o,e,l)=>{o.fillStyle="#d2c39c",o.fillRect(0,0,e,l),o.translate(128,128);for(let i=0;i<51;i++)o.save(),o.rotate(-2.36+.0944*i),o.fillStyle=i<37?"#14282c":"#ac3520",o.fillRect(-1.8,-108,3.6,i%5===0?26:13),o.restore();o.font='bold 17px "DIN Alternate",sans-serif',o.textAlign="center",o.fillStyle="#182b29",o.fillText("kPa",0,55),o.fillStyle="#a72a14",o.rotate(.656),o.fillRect(-4,-85,8,112),o.fillStyle="#171f1c",o.beginPath(),o.arc(0,0,14,0,N),o.fill()}));return Y(t,n.shape("gage",()=>new vo(.568,36)),n.own(new wt({map:a})),0,0,.19),n.box(t,n.lit(16757062,3.14),.347,.067,.077,0,.697,.168),t}function Fe(n,s,t,a){const o=new L,e=Co(n,4.11,4.811,.136,23,1.961,781);Y(o,e,a==="alpine"?uo(t,10339804,4615819,1.33):s.brass,0,3.19);const l=n.lit(a==="alpine"?10279935:6878420,2.42);for(const i of[4.048,4.31])n.ring(o,i<4.1?l:s.iron,i,i<4.1?.032:.057,0,3.19,.197,56,4.486).rotation.z=j*.5-2.243;for(let i=-9;i<=9;i++){const p=i*.226,r=_(o,4.083*Math.sin(p),3.19+4.083*Math.cos(p));r.rotation.z=-p,n.box(r,s.iron,.124,.471,.418),n.cyl(r,s.brass,.04,.042,.467,0,0,0,7).rotation.x=j/2}return o}function ua(n,s){const{k:t,scene:a,track:o,ride:e}=n;if(!e.school&&!e.stone&&!e.calm)return;const l=_(a),i=e.length+14;for(const p of[-1,1]){for(const r of[.257,.855]){const c=[];for(let h=-12;h<=i;h+=2)c.push(o.basis(h).xy(3.249*p,r));t.tube(l,r>.3?s.brass:s.iron,.048,c,6,c.length-1)}for(let r=-8;r<i;r+=3.257){const c=_(l);o.put(c,r,3.247*p,0),t.cyl(c,s.iron,.051,.073,.913,0,.456,0,8),t.cyl(c,s.brass,.096,.096,.103,0,.844,0,8),t.cyl(c,t.lit(e.school?8780543:16759907,2.81),.068,.067,.052,0,.912,0,8)}}t.batch(l)}function ma(n,s){const{ride:t,k:a,stage:o,track:e}=n;if(t.kind==="junction"||e.art.legacy)return;const l={iron:O(a,7633020,o.weathering,1,.51),brass:O(a,11632200,o.weathering,1,.67),coal:O(a,3683892,o.weathering)},i=a.mat(10826257,.46,.18),p=new Map;function r(u,d,v,m=0,w=0,g=0,k=62){p.has(u)||p.set(u,{part:d(),range:k,stops:[]});const z=e.basis(v);p.get(u).stops.push({s:v,m:et(...z.xy(m,w).toArray(),Math.atan2(-z.forward.x,-z.forward.z)+g)})}const c=uo(n,t.school?5797767:11762767,t.school?2437188:4995117,.89),h=uo(n,13929046,6105109,1.53);for(let u=-12;u<t.length+56;u+=12){if(e.inside(u+4)||e.inside(u-3))continue;const d=e.art.reach(u).family,v=(u/12+e.art.route)%2?-1:1,m=Math.floor((u+48)/12);if(t.ochre){r("clay"+m%2,()=>Ae(n,h,m%2+2),u,0,0,0,43);continue}if(e.art.arched(u)){const w=d==="sun"&&!t.stone&&!t.school,g=t.school?24:12;u%g===0&&r("arch"+w,()=>S1(n,l,w?h:c,w,t.school),u),d==="garden"&&!e.art.heritage?r("leaves"+m%2,()=>T1(n,s,m%2),u+1.647,0,0,0,42):!t.school&&(!t.stone||![75,188,306].some(k=>Math.abs(k-(u+6))<5))&&r("grille",()=>P1(a,l.iron,l.brass,d!=="stone"),u+6,v*4.244,2.174,-v*1.473,45),w&&r("pebbles",()=>Ae(n,h,8),u,0,0,0,41)}else d==="alpine"?(r("drip"+m%2,()=>o0(n,m%2),u+2.471,0,0,0,43),m%2===0&&r("frost",()=>Fe(a,l,n,d),u)):d==="canal"?r("timber",()=>Ve(a,l,i,!0),u+2.751):d==="lake"?m%2?r("aquatic",()=>Fe(a,l,n,d),u):r("jade",()=>Ve(a,l,l.coal,!1),u+2.647):(r("bay"+d,()=>pa(a,l,d==="port"),u+1.36),m%2===1&&r("gauge",()=>da(a,l),u+4.43,v*3.844,2.32,-v*1.268,42))}ua(n,l);const f=Array.from(p.values(),u=>Ke(n,u.part,u.stops,u.range));return(u,d)=>{for(const v of f)v(u,d)}}function _e(n,s,t){const{stage:a,k:o,fog:e}=n;return o.own(new H({uniforms:{stone:{value:a.sources.bluestone},patina:{value:a.sources.steel},mist:{value:e.color},clock:t},defines:s?{PIER:1}:{},vertexShader:yt,side:G,fragmentShader:`
    varying vec3 world,axis,localP; varying vec2 st;
    uniform vec3 mist;
    uniform sampler2D stone,patina;
    uniform float clock;
    ${Q}
    float joint(float x,float w) {return 1.-smoothstep(w,w*1.44+fwidth(x)*.47,abs(fract(x+.5)-.5));}
    void main(){
     vec3 e=cameraPosition-world;
     float d=length(e);
     float y=world.y;
     #ifdef PIER
      vec2 uv=vec2(st.x*14.15,y);
     #else
      vec2 uv=world.xz+world.yy*vec2(.47,.73);
     #endif
     float course=mod(-world.z-83.+8.25,16.5)-8.25;
     float x=abs(world.x);
     float column=mod(x-8.6+6.75,13.5)-6.75;
     float h=length(vec2(column,course));
     vec3 slate=texture2D(stone,uv*vec2(.212,.165)).rgb;
     vec3 rust=texture2D(patina,uv*vec2(.184,.126)-.15).rgb;
     float grains=noise(uv*117.)*.36+noise(uv*46.62)*.29+noise(uv*17.4)*.35;
     float grime=noise(uv*vec2(12.83,.334))*.39+noise(uv*vec2(35.27,.816))*.24+
          noise(uv*vec2(4.36,.33))*.25+noise(uv*vec2(57.3,1.771))*.12;
     float fray=grime*.62+grains*.38;
     float tint=smoothstep(.24,.86,fray);
     float gray=.039+.189*slate.g+.174*rust.g;
     float sheen=.53+.52*grime+.44*grains;
     float strip=abs(sin(world.z*.0952+1.3));
     vec3 base=vec3(.83,.892,.974)*gray*sheen;
     float seam=joint(uv.y/3.64,.00242);
     float wood=joint(uv.x/1.011,.0074);
     vec2 tile=abs(fract(uv/vec2(.502,.891)+vec2(.221,.5))-.5);
     float ties=1.-smoothstep(.018,.024+fwidth(uv.y)*.53,length(tile*vec2(.502,.87)));
     vec3 p;
     #ifdef PIER
      float rim=pow(clamp(1.-abs(dot(axis,normalize(e))),0.,1.),2.73);
      float wet=1.-smoothstep(1.38,2.65,y+(grime-.5)*.86);
      float drip=smoothstep(.43,.72,fray);
      float cap=1.-smoothstep(14.5,18.,y);
      vec3 normal=normalize(axis+.091*vec3(grains-.5,fray-.5,tint-.5));
      vec3 sky=normalize(vec3(-1.,.7,cos(world.z*.257)));
      float sun=pow(max(0.,dot(normal,sky)),2.);
      float salt=1.-smoothstep(.129,.247,abs(y-2.3+(fray-.5)*.73));
      float side=pow(max(0.,localP.z),5.);
      float amber=side*exp(-.884*abs(y-4.33));
      float dimmer=.78+.17*cos(floor(-world.z/8.25)*4.12);
      p=base*(.46+.61*tint)*(.379+.37*side+sun*(.69+strip))+vec3(.079,.116,.156)*rim*(.17+2.51*sun);
      p*=mix(vec3(1.),vec3(.213,.232,.251),wet);
      p*=1.-drip*.416;
      p+=vec3(.034,.027,.013)*salt*(.21+drip);
      p+=vec3(.17,.224,.243)*wet*rim*pow(grains,2.);
      p+=vec3(1.,.435,.119)*dimmer*amber*(.061+.83*gray+.16*grime)*(.37+drip);
      p+=vec3(1.,.625,.282)*pow(amber,2.37)*.539;
      p+=vec3(.069,.093,.123)*rim*wet*pow(max(0.,sin(uv.x*6.21+y*19.12+clock*1.7+fray)),3.);
      p*=.32+.68*cap;
      p*=1.-.44*wet;
     #else
      float shadow=smoothstep(1.84,4.6,h);
      p=base*(.206+.189*grains+.34*strip)*shadow;
      p*=.52+.36*smoothstep(0.,.84,abs(course));
      p+=vec3(.33,.43,.51)*exp(-.31*pow(abs(abs(course)-7.8),2.)-.14*(x-15.6)*(x-15.6))*.52;
     #endif
     p*=(1.-.58*seam)*(1.-.37*wood)*(1.-.573*ties);
     p*=.68+.56*grains;
     float fog=1.-exp(-.00035*d*d);
     vec3 haze=mist*(.346+.789*exp(-max(0.,world.y)*.178));
     gl_FragColor=vec4(mix(p,mix(haze,mist,smoothstep(30.,67.,d)),fog),1.);
     ${X}
    }`}))}function va(n,s,t){const{k:a}=n,o=new L;for(let e=0;e<4;e++){const l=e%2?-1:1,i=_(o,0,e*3.53+.41,0),p=_(i,0,0,0);p.rotation.y=l>0?0:j;for(let r=0;r<16;r++)if(a.box(p,s,1.34,.083,.354,0,r*.221,2.38-r*.32),r%3===0)for(const c of[-1,1])a.cyl(p,t,.031,.031,1.111,c*.633,r*.221+.547,2.38-r*.32,6);for(const r of[-1,1])a.beam(p,s,.176,.153,M(.62*r,-.151,2.672),M(.62*r,3.43,-2.617)),a.bar(p,t,.043,M(.63*r,1.01,2.52),M(.63*r,4.566,-2.63),7);a.box(p,s,2.14,.22,1.79,0,3.37,-3.448),Ot(a,p,t,1.72,-.914,3.456,-3.448),Ot(a,p,t,1.72,.914,3.456,-3.448),Ot(a,p,t,1.82,0,3.456,-4.32).rotateY(j/2),a.cyl(p,a.lit(16760421,2.71),.113,.113,.21,-.96,4.68,-4.13,8)}for(const e of[-1,1])for(const l of[-1,1])a.box(o,s,.142,15.51,.166,e*.94,7.34,l*4.12);return o}function ya(n,s){const{k:t,scene:a,track:o,stage:e}=n,l=o.at(o.opens).z,i=o.at(o.closes).z,p=l-i,r=(l+i)/2,c=_e(n,!0,s),h=_e(n,!1,s),f=O(t,6185830,e.weathering),u=O(t,10782565,e.weathering),d=[],v=[],m=[],w=new L;t.cyl(w,c,2.216,2.285,18.99,0,9.18,0,42,!0),t.cyl(w,c,2.98,2.218,1.58,0,17.91,0,36,!0),t.cyl(w,c,2.438,2.637,.49,0,.11,0,42,!0);for(const y of[2.46,6.71,12.72,16.91])t.cyl(w,f,2.302-y*.004,2.302-y*.004,.047,0,y,0,36,!0);for(const y of[-.17,.17])t.cyl(w,u,.026,.026,13.63,y,11.42,2.247,7);const g=_(w,0,4.33,2.369);t.box(g,f,.71,.83,.324,0,0,-.076),t.box(g,t.lit(16767649,4.14),.56,.55,.31,0,0,.093);for(const y of[-1,0,1])t.box(g,u,.024,.61,.027,.216*y,0,.265);for(const y of[-1,1])t.box(g,u,.61,.031,.031,0,.109*y,.268);t.box(g,f,.81,.12,.627,0,.363,.01);const k=new L;t.box(k,h,86.4,1.357,1.74,0,18.867,0);const z=new L,x=new L;t.box(x,h,88,.53,p+.19,0,18.922,r);for(const y of[-1,1]){t.box(x,h,.96,19.13,p,43*y,9.1,r);for(let b=0;b<3;b++)t.box(x,h,1.432,.749,p,(8.6+13.5*b)*y,18.443,r);t.box(z,f,2.13,.266,p,y*16.51,14.416,r);for(const b of[-.99,.99])Ot(t,z,u,p,y*16.51+b,14.536,r)}a.add(x);for(let y=0;y<11;y++){const b=l-9-16.5*y;v.push(et(0,0,b));for(const T of[-1,1]){for(let C=0;C<3;C++){const A=T*(8.6+13.5*C);d.push(et(A,0,b,-T*j*.5)),C===0&&t.glow(a,"#ffa83a",A-T*2.657,4.33,b,3.33,4.25,.83)}y%3===(T===1?2:0)&&m.push(et(T*16.41,0,b)),t.beam(z,f,.141,.187,M(T*16.583,14.271,b),M(T*20.107,11.337,b)),t.box(z,f,5.64,.193,.231,T*18.12,14.15,b)}const S=y%3===2?1:-1,P=_(z,S*13.826,18.38,b+7.81);P.rotation.z=S*.52,t.box(P,f,4.957,.286,6.37),t.box(P,t.lit(15005439,5.66),4.62,.108,5.99,0,-.158);for(let T=-3;T<=3;T++)t.box(P,f,.051,.161,6.03,T*.627,-.237);for(let T=-2;T<=2;T++)t.box(P,f,4.74,.169,.097,0,-.24,T*1.214);t.glow(a,"#c1e6ff",S*13.72,17.862,b+7.81,9.77,7.627,.93),Lt(n,s,M(S*13.826,17.85,b+7.81),M(-S*17.55,-18.7,1.6),5.4,2.82,y%3===2?.96:y%3===1?.064:.685,791+y)}nt(t,a,k,v),nt(t,a,w,d),nt(t,a,va(n,f,u),m),t.batch(z),a.add(z),Kt(n,s,l,i,41,2.56,.243)}function ga(n,s){const{k:t,stage:a,scene:o}=n,e=[],l=[],i=[],p=176,r=[[12.87,-.379,0],[12.79,-.18,0],[12.59,-.57,0],[12.38,-1.12,0],[12.11,-2.47,0],[11.962,-2.69,.3],[11.844,-2.72,.67],[11.731,-2.76,1],[11.42,-2.89,1],[11.19,-3.063,1],[10.88,-3.251,1],[10.02,-3.312,1],[9.73,-3.56,1],[8.84,-4.01,1],[8.21,-4.172,1],[7.46,-4.61,1],[6.86,-4.97,1],[6.24,-5.465,1],[5.68,-6.49,1],[5.21,-8,1],[4.7,-13,1],[3.87,-27,1],[.05,-43,1]],c=(d,v)=>{const[m,w,g]=r[v],k=-Gt*d*(1-g)-Gt*g+w;return M(-Math.cos(d*N)*m,k,-Math.sin(d*N)*m)},h=r.length;for(let d=0;d<=p;d++)for(let v=0;v<h;v++){const m=d/p;if(e.push(...c(m,v).toArray()),l.push(m,r[v][0]),!d||!v)continue;const w=d*h+v;i.push(w-h-1,w-h,w,w-h-1,w,w-1)}for(let d=1;d<h;d++)i.push(d-1,d,p*h+d,d-1,p*h+d,p*h+d-1);const f=t.own(new H({side:G,uniforms:{clock:s,patina:{value:a.sources.steel}},vertexShader:yt,fragmentShader:`
    uniform sampler2D patina;uniform float clock;
    varying vec2 st;varying vec3 world,axis,localP;
    ${Q}
    float turbulence(vec2 base){
      return noise(base)*.36+noise(base*2.26)*.29+noise(base*5.24)*.19+noise(base*12.25)*.116+noise(base*31.219)*.044;
    }
    void main(){
     float r=length(localP.xz);
     float a=atan(-localP.z,-localP.x);
     float t=clock;
     float radial=r+.216*localP.y;
     float q=a+.173*radial;
     vec2 u=vec2(sin(q-.72*t),cos(q-.72*t));
     vec2 sprayCoord=u*vec2(3.8,5.1)+radial*vec2(.41,2.44);
     float g=turbulence(sprayCoord+vec2(.081*t,.517*t));
     float spray=turbulence(vec2(u.x*12.3,u.y*6.721+radial*5.818+t*.526)+1.17*g);
     float eddy=sin(3.*q-1.11*t+radial*1.1+.414*g);
     float scar=.52+.48*sin(2.78*radial+a*2.-t*.438+g*1.75+eddy*.391);
     float line=smoothstep(.436,.788,.41*g+.31*spray+.28*scar);
     float bead=smoothstep(.47,.686,.68*spray+.32*g);
     float spume=smoothstep(.32,.921,scar*bead);
     float skim=1.-smoothstep(.0,.861,abs(r-11.5+.45*eddy));
     float lip=1.-smoothstep(.0,.667,abs(r-7.78+.46*eddy));
     float pool=clamp(.15+.61*line*line+.558*skim+.689*lip+.316*spume,0.,1.);
     vec3 oxide=texture2D(patina,vec2(a*1.90986,r*.21)).rgb;
     vec3 normal=normalize(axis+vec3(g-.55,spray-.51,g*.82-.33)*.63);
     float rim=1.-abs(dot(normal,normalize(world-cameraPosition)));
     float spot=pow(max(.0,cos(12.*a-.325*r+.737*g)),21.);
     vec3 wet=vec3(.006,.017,.025)+oxide*vec3(.28,.57,.72)*(.47+g)+vec3(.111,.297,.423)*(.16+rim*.41+spot*.68);
     float wave=smoothstep(.506,.85,bead*.208+g*.45+spray*.33+.169*spume);
     vec3 foam=vec3(.68,.842,.92)*(wave*1.56+.34*spume+.14*spray);
     vec3 p=wet*(.37+.41*g+.39*line)+pool*foam;
     p+=vec3(.41,.652,.941)*spot*rim*(.29+.521*spray);
     p+=vec3(.92,.095,.041)*pow(max(.0,cos(6.*a-1.35)),28.)*(.19+.83*rim)*smoothstep(8.2,12.9,r);
     float barrier=smoothstep(11.61,11.928,r);
     float grout=smoothstep(.481,.5,abs(fract(localP.y*.35)-.5));
     vec3 wall=texture2D(patina,vec2(5.092958*a,localP.y*.18)).rgb*vec3(.28,.47,.612);
     wall+=vec3(.092,.211,.294)*spot;
     wall*=1.-.53*grout;
     p=mix(p,wall,barrier*.88);
     p*=smoothstep(4.83,9.68,r)*.89+.058;
     p*=.042+.958*smoothstep(-42.,-16.,localP.y);
     gl_FragColor=vec4(p,1.);
     ${X}
    }`})),u=Y(o,t.own(it(e,l,i)),f,Wo.x,0,Wo.z);return n.mirror.special.push(u),c}function ba(n,s){const{stage:t,k:a}=n;return a.own(new H({uniforms:{clock:s,mill:{value:t.sources.steel}},vertexShader:yt,side:Io,fragmentShader:`
   varying vec3 world,axis;varying vec2 st;
   uniform sampler2D mill;
   uniform float clock;
   ${Q}
   void main(){
    vec3 pos=world-vec3(16.4,0.,-104.);
    float y=pos.y;
    if(abs(world.x)<5.16 && abs(y-(pos.z>0.?3.19:-14.31))<4.97)discard;
    float a=atan(-pos.z,-pos.x);
    float theta=fract(a/6.2831853+1.);
    float stepY=y+17.5*theta;
    float altitude=abs(stepY-3.13);
    vec2 uv=vec2(136.*theta,y);
    vec3 steel=texture2D(mill,uv*vec2(.18,.182)).rgb;
    vec2 panel=abs(fract(uv/vec2(2.83,2.61))-.5);
    float joint=smoothstep(.488,.499,max(panel.x,panel.y));
    float edge=1.-smoothstep(.004,.013,abs(max(panel.x,panel.y)-.479));
    float stain=noise(uv*vec2(37.,.894))*.35+noise(uv*vec2(4.42,.227))*.31+noise(uv*114.)*.34;
    float running=noise(uv*vec2(18.132,3.212)+vec2(0.,clock*.814));
    float sky=pow(max(0.,cos(a*24.+3.14159)),12.);
    float bulb=pow(max(0.,cos(a*12.)),18.)*exp(-altitude*.739);
    vec3 eye=normalize(world-cameraPosition);
    float grazing=1.-abs(dot(normalize(axis),eye));
    vec3 paint=steel*vec3(.41,.53,.695)+vec3(.037,.062,.078);
    paint*=.49+.74*stain;
    paint*=1.-joint*.793;
    paint+=vec3(.062,.131,.153)*edge*(.23+1.09*stain);
    paint+=vec3(.245,.532,.766)*sky*(.077+.83*grazing+.52*pow(stain,3.));
    paint+=vec3(1.33,.033,.017)*bulb*(.39+stain*.629);
    paint+=vec3(.138,.211,.31)*pow(max(.0,running),6.)*(.14+sky+grazing);
    paint*=.28+.684*exp(-altitude*.091);
    gl_FragColor=vec4(paint,1.);
    ${X}
   }`}))}function xa(n,s){const{k:t,scene:a,stage:o,track:e}=n,l=_(a,Wo.x,0,Wo.z),i=_(a),p=O(t,6254977,o.weathering),r=O(t,11306594,o.weathering),c=O(t,3883600,o.weathering),h=t.lit(13235199,4),f=t.lit(16725270,4.71),u=t.lit(16752166,2.87),d=t.mat(15117119,.33,.37);t.cyl(l,ba(n,s),21.63,21.63,71,0,-8,0,128,!0);const v=ga(n,s),m=new L,w=[];t.box(m,c,1.074,.853,.192),t.box(m,f,.416,.453,.27,0,.018,.19);for(const x of[-1,1]){t.box(m,p,.78,.123,.5,0,.279*x,.129);for(let y=-1;y<=1;y++)t.box(m,c,.027,.54,.027,.136*y,0,.366);t.box(m,r,.092,.837,.092,.37*x,0,.147)}for(let x=0;x<48;x++){const y=x/48,b=N*y,S=-Math.cos(b),P=-Math.sin(b);for(let T=-2;T<=2;T++){const C=-Gt*y+3.13+7.49*T,A=_(l,S*21.28,C,P*21.28);if(A.rotation.y=j*.5-b,!(Math.abs(A.position.x+Ao)<5.74&&Math.abs(C-(A.position.z>0?3.19:-14.31))<7.78)){if(t.box(A,c,.093,7.45,.15,0,0,-.137),t.box(A,p,2.857,.237,.154,0,.82,0).rotation.z=-.127,t.box(A,r,2.85,.039,.111,0,.764,.09).rotation.z=-.127,T===0&&x%4===0)w.push(et(S*21.02,C,P*21.02,j*.5-b)),t.glow(l,"#ff200c",S*20.48,C,P*20.48,4.69,3.345,.99);else if(x%2===1){t.box(A,c,.57,2.54,.32),t.box(A,h,.329,2.02,.138,0,0,.157);for(const $ of[-1,1])t.box(A,p,.63,.123,.283,0,.888*$,.179)}}}}nt(t,l,m,w);const g=new L;t.cyl(g,p,1.57,1.57,3.87,0,0,-1.832,49,!0).rotation.x=j/2,io(t,g,p,r,1.57,-.147,22),t.ring(g,c,1.559,.133,0,0,.089,48),t.cyl(g,t.mat(396563),1.57,1.57,.13,0,0,-.468,32).rotation.x=j/2;const k=[];for(const x of[.113,.369,.652,.891]){const y=N*x,b=-Math.cos(y),S=-Math.sin(y),P=-Gt*x-1.28,T=v(x+.065,14),C=M(11.419*b,P,11.419*S);k.push(et(C.x,P,C.z,.5*j-y,.527)),Jt(n,l,C,T,Math.abs(C.y-T.y)*.88,.618,s,Math.round(x*457));for(const A of[-1,1]){const $=M(12.98*b-A*.963*S,P-.21,12.98*S+A*.963*b);t.bar(l,r,.096,$,C,9)}}nt(t,l,g,k);const z=_(l,-12.254,-9.83,0);t.box(z,c,.848,19.26,1.18);for(const x of[-1,1]){t.box(z,p,.93,19.26,.17,0,0,.578*x),t.cyl(z,r,.108,.108,19.48,.457,0,.443*x,9);for(let y=0;y<6;y++){const b=y*3.1-8.344;if(t.box(z,r,.86,.227,1.31,0,b,0),x<0){t.box(z,u,.116,.171,.781,-.417,b+.266,0);for(let S=0;S<7;S++)t.box(z,p,.119,.084,.755,.491,b+S*.38,0)}}}t.batch(l);for(let x=e.opens;x<e.closes;x+=2){const y=e.basis(x),b=e.basis(x+2.021);for(const S of[-1,1]){const P=S*3.54;if(t.beam(i,c,.347,.497,y.xy(P,-.212),b.xy(P,-.212)),t.beam(i,p,.179,.094,y.xy(P,.093),b.xy(P,.093)),x%6===0&&t.beam(i,u,.141,.086,y.xy(P,.153),e.basis(x+1.291).xy(P,.153)),S<0&&x%4===0){const T=_(i);e.put(T,x,-3.649,.356),T.rotation.order="YXZ",T.rotation.x=Math.asin(e.dir(x).y),t.box(T,p,.143,.44,1.948);for(let C=0;C<5;C++)t.box(T,C%2?c:d,.06,.335,.268,.061,.013,.663-C*.335).rotation.x=-.46}}if(x>=lo-4&&x<=Je+3){const S=t.box(i,c,8.65,.52,2.737);e.put(S,x+1,-.735,-.421),S.rotation.order="YXZ",S.rotation.x=Math.asin(e.dir(x+1).y)}}t.batch(i)}function ne(n,s){return n.k.own(new H({vertexShader:yt,uniforms:{albedo:{value:new Et(s)},smudge:{value:n.stage.sources.steel},mist:{value:n.fog.color}},fragmentShader:`
 varying vec3 world,axis;
 uniform sampler2D smudge;
 uniform vec3 mist,albedo;
 ${Q}
 void main(){
  vec3 dir=world-cameraPosition;
  float distanceToEye=length(dir);
  vec3 eye=normalize(dir);
  float side=sign(world.x);
  vec2 q=vec2(world.y+abs(world.x)*.493,world.z);
  float speckle=noise(q*146.)*.42+.58*noise(q*67.);
  float cracks=noise(q*vec2(8.8,47.4));
  float panel=mod(-world.z+2.5,5.)-2.5;
  float space=abs(panel);
  float weld=smoothstep(.34,.41,space);
  float shadow=smoothstep(.36,1.29,space);
  float smear=texture2D(smudge,q*vec2(.49,.11)).g;
  vec3 n=normalize(axis+.022*(vec3(speckle,cracks,smear)-.5));
  vec3 R=reflect(eye,n);
  float rim=pow(1.-abs(dot(n,eye)),3.);
  vec3 light=normalize(vec3(-side*.95,1.34,.26));
  float ndl=.36+max(0.,dot(n,light))*.81;
  float broad=pow(max(0.,dot(vec2(-side*.62,.78),R.xy)),3.);
  float streak=pow(max(0.,1.-abs(R.y*side+R.x*.93)),14.);
  float counter=pow(max(0.,1.-abs(R.y+.24)),41.);
  float lower=pow(max(0.,1.-abs(R.y+.63)),12.);
  float clean=smoothstep(.41,.879,speckle*.43+cracks*.39+smear*.18);
  float pool=exp(-panel*panel*.644);
  vec3 pipe=albedo*(.54+1.18*ndl)*(.773+.144*smear+.19*speckle);
  pipe+=vec3(.247,.435,.626)*(rim*.118+broad*.381);
  pipe+=vec3(.698,.88,1.)*(streak*(.079+.786*pool)+counter*(.033+.321*pool))*(.55+.54*speckle);
  pipe+=vec3(.095,.314,.34)*lower*(.17+.64*pool);
  pipe=mix(pipe,albedo*.16+vec3(.031,.046,.043),clean*.43);
  pipe*=.38+.28*weld+.366*shadow;
  gl_FragColor=vec4(mix(pipe,mist,1.-exp(-.000519*distanceToEye*distanceToEye)),1.);
  ${X}
 }`}))}function De(n,s,t){const a=n.own(kt(768,136,(o,e,l)=>{o.fillStyle=t,o.fillRect(0,0,e,l),o.lineWidth=3,o.strokeStyle="#ffffffc7",o.strokeRect(7,7,e-14,l-14),o.textBaseline="middle",o.textAlign="center",o.fillStyle="#dbf7fd",o.font='bold 67px "DIN Alternate","PingFang SC",sans-serif',o.fillText(s,e*.42,67,531),o.beginPath(),o.moveTo(611,63),o.lineTo(691,63),o.lineTo(691,46),o.lineTo(724,68),o.lineTo(691,91),o.lineTo(691,73),o.lineTo(611,73),o.closePath(),o.fill()}));return n.own(new wt({map:a,color:13490920}))}function wa(n){const{scene:s,stage:t,k:a,track:o}=n,e=o.at(o.opens).z,l=o.at(o.closes).z,i=e-l,p=(e+l)*.5,r=_(s),c=t.sources.steel,h=O(a,7109518,t.weathering,1,.21),f=O(a,12175054,t.weathering,1,.21),u=O(a,11432002,t.weathering,1,.21),d=O(a,3425363,t.weathering,1,.21),v=ne(n,870551),m=ne(n,817017),w=ne(n,10334140),g=De(a,"给水  /  W-01","#0a3670"),k=De(a,"再生水  /  R-02","#125752"),z=a.mat(11387601,.67,.3,c),x=a.lit(13956863,4.52),y=a.lit(4587444,3.7),b=[[1.717,.783,m],[3.848,.843,v],[5.564,.448,w],[6.673,.299,v]];a.box(r,z,14.48,.38,i,0,8.11,p),a.box(r,d,14.49,.344,i,0,-.216,p);const S=new L,P=new L;for(const A of[-1,1]){a.box(r,z,.321,8.27,i,A*6.944,4,p),a.box(r,h,3.53,.495,i,5.445*A,.196,p),a.box(r,f,.128,.048,i,3.72*A,.472,p);for(const[$,F,R]of b){a.cyl(r,R,F,F,i,5.09*A,$,p,36,!0).rotation.x=j/2;const B=_(S,5.09*A,$,0);if(F>.5?io(a,B,h,f,F,0,12):a.cyl(B,f,F+.091,F+.091,.186,0,0,0,14).rotation.x=j/2,a.box(B,h,2.376,.145,.393,.268*A,-F-.264,0),a.box(B,f,2.485,.055,.419,.202*A,-F-.164,0),F>.5){const q=a.plane(P,$>3?g:k,2.18,.386,A*(5.09-F-.027),$,-2.43);q.rotation.y=-A*j*.5;for(const D of[-1,-3.89])a.cyl(B,u,F+.026,F+.026,.097,0,0,D,24).rotation.x=j/2}}for(const $ of[3.973,6.46]){a.box(S,h,.11,7.595,.281,$*A,4.124,0);for(const F of[-1,1])a.box(S,f,.204,7.597,.069,$*A,4.124,F*.143);a.box(S,d,.419,.306,.467,$*A,.57,0)}a.box(S,y,.117,.142,.362,3.746*A,.647,0),a.box(S,d,.156,.292,.529,3.803*A,.612,0),a.box(S,h,1.211,.108,.318,A*3.281,6.43,0);for(let $=0;$<6;$++){const F=(2.82+.166*$)*A,R=a.mat([14504990,7239552,12142881,1463922,12412468,4609128][$],.28,.47);a.cyl(r,R,.071,.071,i,F,6.579,p,9,!0).rotation.x=j/2,a.cyl(S,f,.095,.095,.133,F,6.579,0,10).rotation.x=j/2}a.box(r,h,1.147,.151,i,3.266*A,6.941,p);for(const $ of[-1,1])a.cyl(r,u,.088,.088,i,(2.081+.163*$)*A,7.66,p,9,!0).rotation.x=j/2;a.box(S,h,.115,1.42,.158,2.641*A,7.161),a.beam(S,f,.114,.143,M(2.673*A,6.451,0),M(3.674*A,7.412,0))}a.box(S,h,13.94,.223,.333,0,7.446),a.box(S,f,5.254,.185,.913,0,7.162);for(const A of[-1,1])a.box(S,x,4.873,.121,.276,0,7.061,.206*A);for(let A=-7;A<=7;A++)a.box(S,h,.027,.189,.757,A*.343,7.08);const T=[],C=[];for(let A=e;A>l;A-=5)T.push(et(0,0,A)),(e-A)%15===0&&A-l>4&&C.push(et(0,0,A));nt(a,s,S,T),nt(a,s,P,C),a.batch(r)}function Ma({scene:n,track:s,k:t,stage:a}){const o=_(n),e=t.mat(7112857,.46,.63),l=t.own(new Nt({map:a.sources.steel,color:7374999,metalness:.25,roughness:.64,side:G})),i=s.type==="hall",p=i?48:s.basin?26:s.type==="pump"?13.6:s.type==="gallery"?7.21:10,r=i?19.85:s.basin?34:s.type==="pump"?18.73:s.type==="gallery"?8.62:11.5;for(const c of[s.opens,s.closes]){const h=_(o);s.put(h,c,0,0);const f=new Ee;f.moveTo(-p,-5),f.lineTo(-p,r),f.lineTo(p,r),f.lineTo(p,-5),f.closePath();const u=new Le;u.absarc(0,3.19,4.575,0,N,!0),f.holes.push(u);const d=t.own(new Ie(f,40)),v=d.getAttribute("uv");for(let m=0;m<v.count;m++)v.setXY(m,v.getX(m)*.213,v.getY(m)*.215);Y(h,d,l),t.ring(h,e,4.664,.24,0,3.19,0,76);for(const m of[-1,1])t.ring(h,t.lit(8445695,2.06),4.54,.045,0,3.19,m*.211,76);for(let m=0;m<32;m++){const w=m*N/32;t.cyl(h,e,.098,.098,.35,Math.cos(w)*5.06,3.19+Math.sin(w)*5.06,0,6).rotation.x=j/2}}t.batch(o)}function za(n){const{track:s,stage:t,scene:a,k:o}=n;wa(n);const e=O(o,7899286,t.weathering),l=o.mat(14805746,.276,.56),i=o.mat(1203899,.39,.39),p=_(a),r=_(p),c=o.mat(858406,.26,.46),h=o.mat(13865257,.55,.24),f=o.lit(3926783,3.2);o.box(r,l,.54,.322,1.066,0,.723,0,.082),o.box(r,c,.468,.293,1.23,0,.691,0,.07),o.box(r,h,.364,.086,.582,0,.888,.036,.027),o.box(r,e,.34,.24,.39,0,.957,-.19,.072),o.cyl(r,l,.134,.153,.064,0,1.074,-.19,12),o.cyl(r,f,.116,.128,.06,0,1.124,-.19,12),o.glow(r,"#24e5ff",0,1.15,-.19,.636,.362,.52);for(const v of[-1,1])for(const m of[-1,1])o.ball(r,f,.051,.052,.043,m*.135,.736,v*.61,12),v===1&&o.glow(r,"#2ae5ff",m*.135,.74,v*.64,.36,.29,.67),o.box(r,c,.122,.23,.24,m*.249,.666,v*.396,.043);for(const v of[-1,1]){o.box(r,e,.052,.151,.382,v*.272,.769,.017,.018);for(let m=0;m<6;m++)o.box(r,c,.022,.083,.019,v*.301,.778,m*.047-.118);for(const m of[-1,1])o.cyl(r,h,.067,.067,.082,v*.292,.682,.438*m,8).rotation.z=j/2;o.box(r,f,.019,.024,.252,.301*v,.647,0)}o.box(r,e,.256,.059,.279,0,.532,-.043,.022),o.cyl(r,c,.132,.138,.049,0,1.173,-.19,16),o.box(r,c,.318,.048,.067,0,.641,.616,.012),o.box(r,f,.241,.009,.013,0,.646,.652),o.batch(r,!1);const u=[];for(const v of[-1,1])for(const m of[-1,1]){const w=_(p,.31*v,.71,m*.417),g=_(w,0,-.424,0),k=_(g,0,-.436,0);o.cyl(w,e,.137,.137,.172,0,0,0,10).rotation.z=j/2,o.box(w,l,.096,.411,.145,0,-.215,0,.036),o.cyl(g,c,.097,.097,.117,0,0,0,10).rotation.z=j/2,o.cyl(g,i,.056,.056,.141,0,0,0,10).rotation.z=j/2,o.box(g,e,.076,.46,.092,0,-.213,0,.03),o.box(k,c,.137,.103,.178,0,0,-.038,.036),o.cyl(g,h,.032,.032,.151,0,0,0,6).rotation.z=j*.5,o.cyl(w,i,.065,.065,.195,0,0,0,12).rotation.z=j*.5,o.cyl(w,c,.024,.024,.312,.064*v,-.197,-.047*m,9),o.box(g,l,.038,.247,.074,.049*v,-.18,.004,.013),o.box(k,h,.139,.028,.149,0,-.025,-.041,.012),u.push({link:w,knee:g,sole:k,end:m,side:v})}o.shadow(p,1.32,1.91);const d=new St(9104127,35,11);return a.add(d),(v,m,w,g)=>{const k=s.daylight(v);if(p.visible=k>.03,d.intensity=k*37,!p.visible)return;const z=1.53+.374*Math.sin(v*.057),x=v+w*(1.21+1.73*(.5+.5*Math.cos(v*.087)));s.put(p,x,z*w,0,w),p.scale.setScalar(Math.min(1,k*3)),d.position.copy(p.position),d.position.y=4.5;const y=Math.min(1,g*.21),b=v*.772*w,S=.695+Math.sin(b*2)*.056*y+.012*Math.sin(m*2.46);r.position.y=S-.695,r.rotation.x=Math.sin(b)*.055*y;for(const P of u){const{side:T,end:C,link:A,knee:$,sole:F}=P,R=b+(T*C<0?j:0),B=S-.054-Math.max(0,Math.sin(R))*.178*y,q=.298*Math.cos(R)*y,D=Math.hypot(B,q),W=Math.atan2(-q,B),I=Math.acos(Math.min(1,D/.86));A.position.y=S,A.rotation.x=W-I*C,$.rotation.x=2*I*C,F.rotation.x=-A.rotation.x-$.rotation.x}}}const ka=`
 varying vec2 st;
 varying vec3 P,N;
 void main(){
  st=uv;
  P=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,Ht=4.72,Tt=3.19;function ie(n,s,t,a,o=1,e=!1,l=3.45,i=!1){const p=l*.363,r=n.own(kt(1024,384,f=>{const u=st(860);f.fillStyle=A0(f,0,384,e?["#0d6d61","#004236"]:["#134653","#0d3338","#031d24"]),f.fillRect(0,0,1024,384),[[12,12,"#cfb083"],[32,3,"#b5e8de"]].forEach(([v,m,w])=>{f.lineWidth=Number(m),f.strokeStyle=String(w),f.beginPath(),f.roundRect(+v,+v,1024-2*+v,384-2*+v,36),f.stroke()});for(let v=0;v<2800;v++)f.fillStyle=v%2?"#10080055":"#d68b463f",f.fillRect(1024*u(),384*u(),u()*5,u()*4);f.textAlign="center",f.textBaseline="middle",f.shadowColor="#000d",f.shadowBlur=8,f.fillStyle="#fff4d4",f.font="800 "+Math.min(160,Math.floor(690/Math.max(2,t.length)))+'px "PingFang SC","Microsoft YaHei",sans-serif';const d=o<0?603:423;f.fillText(t,d,166,642),f.font='650 47px "DIN Alternate","PingFang SC",sans-serif',f.fillStyle="#b0ece6",f.fillText(a,d,290,640),f.translate(o<0?179:845,190),f.rotate(o===0?-j/2:o<0?-2.32:-.82),f.strokeStyle="#ffda76",f.lineWidth=25,f.beginPath(),f.moveTo(-80,0),f.lineTo(84,0),f.moveTo(5,-75),f.lineTo(80,0),f.lineTo(5,75),f.stroke()})),c=_(s);if(i)return n.plane(c,n.own(new wt({map:r,toneMapped:!1})),l,p,0,0,.052),c;const h=n.mat(9533010,.4,.73);n.box(c,h,l+.05,p+.05,.09,0,0,0,.05),n.plane(c,n.own(new wt({map:r,toneMapped:!1})),l,p,0,0,.051);for(const f of[-1,1]){n.cyl(c,h,.033,.033,1.58,.32*l*f,.69,0);for(const u of[-1,1])n.ball(c,h,.043,.043,.043,f*l*.455,p*.362*u,.067,8)}return c}class Ea{constructor(s,t,a,o){V(this,"stage");V(this,"ride");V(this,"scene",new Eo);V(this,"k",new Yo);V(this,"mirror");V(this,"fog",new _o(1721434,.036));V(this,"track");V(this,"conduit");V(this,"lake");V(this,"works");V(this,"lamp",new St(16757578,13,7));V(this,"rim",new St(7331839,14.2,8));V(this,"fill",new St(16755067,8.5,7));V(this,"glints",[]);V(this,"drops",[]);V(this,"shafts",[]);V(this,"faults",new Map);V(this,"shellMat");V(this,"stone");V(this,"bronze");V(this,"iron");V(this,"tubes");V(this,"heroShadow");V(this,"motion",0);V(this,"clock",{value:0});V(this,"bed");V(this,"repaired",0);V(this,"belt");V(this,"reaches");V(this,"seals");V(this,"fork");V(this,"room");V(this,"organ");V(this,"yard");V(this,"pump");V(this,"mill");V(this,"scout");V(this,"time",0);V(this,"turnDir",1);V(this,"distanceChanged",-1e4);V(this,"primed");this.stage=s,this.ride=t;const{scene:e,k:l,fog:i}=this;this.track=new Xs(t),this.repaired=(t.to.name==="马拉喀什"?o??a:a).best.filter(Boolean).length,i.color.setHex(this.track.art.color),i.density=.024,e.background=i.color,e.fog=i,e.environmentIntensity=.245;const p=new so(16768690,2.08);p.position.set(1,6,2),e.add(p,new No(12908799,11430977,.74),this.lamp,this.rim,this.fill),this.mirror=new Oe(l,s,e),this.mirror.special.push(...s.mole.skip),this.shellMat=l.own(new H({vertexShader:ka,fragmentShader:js(this.track,t.ochre,t.school,Ks),side:G,uniforms:{steel:{value:s.sources.steel},brick:{value:s.sources.bluestone},weathering:{value:s.weathering},headOrigin:{value:s.mole.projector},headDirection:{value:s.mole.beam},flared:{value:t.kind==="junction"?1:0},service:{value:0},time:this.clock,regional:{value:this.track.art.legacy?0:1},glowing:{value:to(this.track.art.slow?16763772:this.track.art.a.glow)},white:{value:to(this.track.art.swift?7202559:this.track.art.b.glow)},giant:{value:t.school?A1(l):s.sources.steel},shoal:{value:t.school?j1(l):s.sources.steel},limit:{value:t.length||1},mist:{value:i.color},fogPower:{value:i.density},tint:{value:to(this.track.art.a.sky)},nextTint:{value:to(this.track.art.b.sky)},oldA:{value:this.track.art.a.rock},oldB:{value:this.track.art.b.rock},lamp:{value:this.lamp.position}}})),this.stone=O(l,4677746,s.weathering),this.conduit=new f1(this,this.clock);const r=this.track.art;this.iron=O(l,r.legacy?8817041:r.a.metal,s.weathering),this.bronze=O(l,14321495,s.weathering),this.tubes=O(l,6514544,s.weathering),t.ochre||(this.works=Bs(this)),p.intensity=1.674,this.architecture(),this.track.type!=="standard"&&Ma(this);const c=e.children.length;this.track.type==="vortex"&&xa(this,this.clock),this.track.type==="organ"&&(this.organ=G1(this,this.clock)),this.track.type==="oculus"&&ta(this,this.clock),this.track.type==="shipyard"&&(this.yard=sa(this,this.clock)),this.track.type==="pump"&&(this.pump=ca(this,this.clock)),this.track.type==="lock"&&(this.mill=X1(this,this.clock)),this.track.type==="hall"&&ya(this,this.clock),(this.track.type==="arcade"||this.track.type==="quarry")&&L1(this,this.clock),(this.track.type==="glacier"||this.track.type==="grove")&&B1(this,this.clock),this.track.type==="gallery"&&(this.scout=za(this)),this.track.basin&&(this.room=Z1(e.children.slice(c))),ha(this,this.clock),this.reaches=ma(this,this.clock),t.markers.length&&(this.belt=fa(this,this.clock)),this.props(a),this.heroShadow=l.shadow(e,1.87,2.14,0,.019,0,.72),this.mirror.special.push(this.heroShadow)}get optics(){return this.conduit.optics}markRepaired(s){const t=this.faults.get(s);t&&(t.lamp.color.setHex(8519650).multiplyScalar(2.3),t.handle.color.setHex(1340773),t.water&&(this.bed&&this.ride.ochre&&(this.bed.uniforms.flow.value=Math.min(1,++this.repaired/2)),this.scene.remove(t.water),this.drops=this.drops.filter(a=>a.p!==t.water),t.water=void 0))}get wetness(){return this.ride.ochre?Math.min(1,this.repaired/2):1}architecture(){const{k:s,track:t,scene:a,ride:o,mirror:e}=this,l=o.kind==="junction",i=-36,p=o.kind==="junction"?o.length+7.16:o.length+72,r=this.bed=e.material(0,"#77a3bc",this.fog.color,this.fog.density);Js(r,t,o,this.stage.weathering),r.uniforms.headOrigin=this.shellMat.uniforms.headOrigin,r.uniforms.headDirection=this.shellMat.uniforms.headDirection,o.ochre&&(r.uniforms.flow.value=Math.min(1,this.repaired/2));const c=o.stone||o.ochre||o.school;o.stone&&o.kind==="link"&&(this.seals=q1(this));const h=s.mat(6570808,.21,.64),f=s.mat(4481660,.4,.66),u=[[-1.35,.22,this.bronze],[-1.255,.115,this.tubes],[-1.167,.081,this.iron],[1.495,.22,this.iron],[1.595,.093,this.bronze],[1.65,.061,this.tubes],[1.69,.052,this.tubes],[1.745,.069,this.bronze],[.58,.27,this.tubes],[.71,.137,f],[-.67,.151,this.iron],[-.58,.095,this.iron]],d=_(a),v=s.lit(t.art.legacy?9629183:t.art.a.sky,2.95),m=s.lit(16761457,4.76),w=(q,D,W=i,I=p)=>Array.from({length:Math.ceil((I-W)/2)+1},(K,tt)=>t.basis(W+tt*2).xy(q,D));c&&(u.length=0);const g=q=>["stone","garden","sun","canal","alpine","lake"].includes(t.art.reach(q).family);!l&&!t.art.legacy&&g(0)&&g(o.length)&&(o.rapid||o.calm?u.splice(1,6):u.length=0),this.shellMat.uniforms.service.value=u.length===12?1:0;for(const[q,D,W]of u){const I=Ht-.21-D,K=l?[[i,4]]:t.lake?[[i,t.inlet],[t.outlet,p]]:t.type==="standard"?[[i,p]]:[[i,t.opens],[t.closes,p]];for(const[tt,U]of K)s.tube(d,W,D,w(I*Math.sin(q),Tt+I*Math.cos(q),tt,U),10,Math.ceil((U-tt)/2))}const k=[],z=[],x=[],y=[],b=[],S=[],P=[],T=o.ochre&&!l,C=T?.5:2,A=Math.ceil((p-i)/C),$=T?82:44,F=Math.acos(-Tt/Ht);for(let q=0;q<=A;q++){const D=i+C*q,W=t.basis(D);for(let K=0;K<=$;K++){const tt=l?oo(D):Ht,U=(l?Math.acos(-Tt/tt):F)*(2*K/$-1),ct=T?C1(D,U,t.art.route,.534):tt,bt=W.xy(ct*Math.sin(U),Tt+ct*Math.cos(U));k.push(...bt.toArray()),z.push(U,D);const ut=q*($+1)+K,mt=ut+$+1;q<A&&K<$&&!t.inside(D+C*.5)&&(t.glass(D)&&K>=3&&K<$-3?y:x).push(ut,mt,ut+1,ut+1,mt,mt+1)}for(let K=0;K<2;K++){const tt=l?Math.sqrt(oo(D)**2-Tt**2)+.24:t.basin&&t.inside(D)?t.type==="hall"?44.5:23.5:3.71,U=(K?1:-1)*tt;b.push(...W.xy(U,0).toArray()),S.push(U,D)}const I=2*q;q<A&&P.push(I,I+1,I+2,I+1,I+3,I+2)}Y(a,s.own(it(k,z,x)),this.shellMat),t.lake&&(this.lake=w1(this,this.clock,s.own(it(k,z,y)))),e.special.push(Y(a,s.own(it(b,S,P)),r));const R=l?[[i,4]]:t.type==="hall"?[[i,t.opens],[t.closes,p]]:[[i,p]];if(!o.ochre)for(const[q,D]of R)for(const W of[-1,1]){const I=Math.ceil((D-q)/2);s.tube(d,this.iron,.124,w(3.4*W,.112,q,D),9,I),s.tube(d,this.bronze,.027,w(3.22*W,.058,q,D),6,I),s.tube(d,this.tubes,.062,w(3.345*W,.253,q,D),7,I)}const B=s.shape("race-ring",()=>new d0(Ht-.059,.079,9,64,F*2));for(let q=i;q<p;q+=6){if(t.inside(q)||l&&q>4)continue;if(o.ochre){q%12===0&&this.grate(d,q+2);continue}const D=t.glass(q);if((c||D)&&q%12!==0)continue;if(t.art.arched(q)&&q%12===0){if(o.school&&q%24!==0)continue;!o.school&&q%24===0&&this.grate(d,q+2);for(const K of[-1,1]){const tt=t.basis(q).xy(K*3.59,3.224),U=s.glow(a,o.school?"#2adcff":"#ffb259",tt.x,tt.y,tt.z,3.87,3.871,.64);U.userData.s=q,this.glints.push(U)}continue}const W=_(d);t.put(W,q,0,0);const I=Y(W,B,h,0,Tt,0);I.rotation.z=j/2-F;for(let K of[-1,1]){const tt=_(W,K*4.09,3.52,0);s.box(tt,this.bronze,.31,.079,.14,-K*.02,.27),s.cyl(tt,this.iron,.162,.162,.102,0,.14,0,10),s.cyl(tt,m,.119,.104,.29,0,-.045,0,12),s.cyl(tt,this.bronze,.14,.136,.081,0,-.218,0,10);for(let bt of[-1,1])s.cyl(tt,this.bronze,.012,.012,.331,bt*.084,-.055,.096,5);const U=t.basis(q).xy(K*3.92,3.46),ct=s.glow(a,"#ff8f33",U.x,U.y,U.z,2.34,2.38,.658);if(ct.userData.s=q,this.glints.push(ct),!D){for(let[bt,ut]of u)if(Math.sign(bt)===K&&(ut>.11||q%12===0)){const mt=Ht-.21-ut;s.cyl(W,this.iron,ut+.049,ut+.049,.164,mt*Math.sin(bt),Tt+mt*Math.cos(bt),0,12).rotation.x=j/2}}}if(!c&&!t.inside(q-3)&&!t.glass(q-3)&&q/6%2===0){const K=t.basis(q-3),tt=_(d);t.put(tt,q-3,0,Tt+Ht-.27),s.box(tt,this.iron,2.55,.12,.554),s.box(tt,v,2.24,.083,.36,0,-.085);for(const bt of[-1,1])s.box(tt,this.bronze,.089,.25,.59,bt*1.02,-.03);const U=K.xy(0,Tt+Ht-.49),ct=s.glow(a,"#6ed9ff",U.x,U.y,U.z,5.3,2,.85);ct.userData.s=q-3,this.glints.push(ct)}!o.school&&!D&&!t.inside(q+2)&&q%24===0&&this.grate(d,q+2)}s.batch(d)}grate(s,t){const{k:a,scene:o,track:e}=this;if(e.inside(t))return;const l=_(s);e.put(l,t,0,Tt+Ht-.25),a.cyl(l,this.iron,1.08,.98,.31,0,0,0,24);const i=this.ride.ochre||this.ride.stone||e.art.reach(t).family==="sun";a.cyl(l,a.lit(i?16761946:12511999,3.8),.91,.91,.03,0,-.168,0,28);for(let c=-4;c<=4;c++)a.box(l,this.tubes,.048,.075,Math.sqrt(.84-c*c*.0324)*2,c*.18,-.201);t1(this,t,this.clock);const p=e.basis(t).xy(0,7.092),r=a.glow(o,i?"#ff9a32":"#82d4ff",p.x,p.y,p.z,4.836,2.41,.814);r.userData.s=t,this.glints.push(r)}props(s){const{k:t,scene:a,track:o,ride:e}=this,l=_(a);if(e.kind==="junction")this.fork=k1(this,l,e.branches,this.clock,(i,p,r,c)=>ie(t,i,p.name,r,c,!1,5.21));else for(let i of[1,-1]){const p=i===1?e.to:e.from,r=i===1?e.end:e.start,c=e.kind==="link"?p.name:O0(p,r),h=e.kind==="link"?p.country+"   /   "+p.en:typeof r=="number"?p.name+"   /   0"+(r+1):p.en,f=typeof r=="number"&&s.best[r]>0,u=e.kind==="local"?47:38;for(let d=0;d<Math.max(1,Math.floor(e.length/u));d++){const v=e.kind==="link"?d*u+12+[0,0,4,10,7,-1,1,5,0][d%9]:d*u+12;if(o.inside(v)||o.glass(v)&&d%2===0)continue;if(e.kind==="link"){i===1&&Ws(this,l,v,c,i,o.dir(v+16).x-o.dir(v).x);continue}const m=ie(t,l,c,h,Math.sign(o.dir(v+17*i).x-o.dir(v).x),f,3.45,i<0);o.put(m,v,.452,4.18,i)}this.station(l,i===1?e.length:0,r,p,i,f)}for(const i of e.markers)i.kind==="pad"?this.belt.mount(l,i.s,i.x,this.stone):this.jet(l,i);t.batch(l)}station(s,t,a,o,e,l){const{k:i,track:p}=this,r=_(s);p.put(r,t,0,0,e);const c=i.own(new wt({color:to(typeof a=="number"?l?8519650:16741181:7534847).multiplyScalar(2.3)}));if(typeof a=="number"){const h=_(r,2.34,1.36,-1.61);i.cyl(h,this.iron,.515,.515,3.64,.99,0,0,20).rotation.x=j/2;for(const k of[-1,1])i.tube(h,this.iron,.511,[M(.99,0,k*1.77),M(1.076,0,k*2.187),M(1.57,0,k*2.46),M(2.24,0,k*2.46)],16,11),i.cyl(h,this.bronze,.597,.597,.119,.99,0,k*1.74,20).rotation.x=j/2,i.cyl(h,this.bronze,.614,.614,.134,1.87,0,k*2.46,20).rotation.z=j/2;const f=_(h,.026,0,.253);f.rotation.y=.593;for(const k of[-.79,.79])i.cyl(h,this.bronze,.635,.635,.12,.99,0,k,24).rotation.x=j/2,i.ring(h,c,.592,.039,.99,0,k+.077);const u=O(i,l?1340773:16729122,this.stage.weathering,1.71,.196),d=O(i,13945264,this.stage.weathering,1.8,.267),v=i.mat(1449504,.64,.16),m=(k,z,x,y,b=28,S=z)=>i.cyl(f,k,z,S,x,y,0,0,b).rotation.z=j/2;m(this.iron,.255,.429,.597,28,.373),m(this.bronze,.295,.075,.369),m(v,.232,.089,.306),m(d,.186,.075,.264,8),m(this.bronze,.093,.228,.162,20);for(let k=0;k<6;k++)m(d,.098,.011,.101+k*.023,18);i.ring(f,u,.621,.089,0,0,0,64).rotation.y=j/2;for(let k=0;k<5;k++){const z=k*N/5;i.bar(f,u,.069,M(.034,Math.sin(z)*.126,Math.cos(z)*.126),M(0,Math.sin(z)*.596,Math.cos(z)*.596),12,.043);const x=_(f,0,.616*Math.sin(z),.616*Math.cos(z));for(const[y,b,S,P,T]of[[v,.046,.019,-.081,16],[d,.033,.031,-.096,6]])i.cyl(x,y,b,b,S,P,0,0,T).rotation.z=j/2;for(let y=-2;y<=2;y++){const b=z+j/5+y*.059;i.ring(f,u,.0865,.0117,0,.621*Math.sin(b),.621*Math.cos(b),14).rotation.x=-j/2-b}}m(u,.213,.131,0),m(this.bronze,.194,.051,-.073),m(v,.163,.036,-.097),m(d,.135,.048,-.117,6),m(v,.088,.017,-.139,16),m(c,.063,.012,-.149,18);const w=l?void 0:this.jet(s,{s:t+4.26*e,x:.94*e,kind:"jet"}),g=la(this,h,"0"+(a+1),c,l);this.faults.set(a,{lamp:c,handle:u,water:w,meter:g})}else{const h=i.ring(r,this.iron,4.214,.202,0,Tt,-3.15,48);i.ring(r,c,4.04,.045,0,Tt,h.position.z+.095,48);for(const u of[-.53,.53])i.cyl(r,this.bronze,.071,.071,7.34,u,3.68,-3.4);for(let u=0;u<16;u++)i.cyl(r,this.iron,.054,.054,1.21,0,u*.445+.41,-3.4).rotation.z=j/2;ie(i,r,o.name,o.lids[a]+"  ·  "+a,0,!0,3.16).position.set(0,3.84,-3.2)}}jet(s,t){const{k:a,track:o}=this,e=Math.sign(t.x)||1,l=_(s);o.put(l,t.s,e*3.89,2.91),a.cyl(l,this.iron,.344,.304,1.03,0,0,0,18).rotation.z=e*1.24,a.cyl(l,this.bronze,.411,.411,.126,-e*.44,.135,0,18).rotation.z=e*1.24;const i=_(l,-e*.434,.147,0);i.rotation.z=e*1.24;for(let c=0;c<10;c++){const h=N*c/10;a.cyl(i,this.iron,.029,.032,.204,.376*Math.sin(h),0,.376*Math.cos(h),6)}a.ring(i,this.iron,.298,.05,0,.093,0,20).rotation.x=j/2;const p=o.inside(t.s)||o.glass(t.s);if(p){a.box(l,this.iron,1.23,.553,.791,e*.072,-2.964,0);for(let c=0;c<5;c++){const h=-.719-c*.392;a.cyl(l,c%2?this.bronze:this.tubes,.31,.31,.109,e*.45,h,0,12)}a.cyl(l,this.iron,.295,.295,3.07,e*.45,-1.416,0,14),a.cyl(l,this.bronze,.386,.386,.21,e*.45,-2.83,0,16);for(const c of[-.46,-2.29])a.cyl(l,this.bronze,.329,.329,.13,e*.45,c,0,16)}if(a.ball(l,this.iron,.302,.303,.304,e*.427,-.139,0,16),!p){const c=_(l,e*.642,-.219,0);c.rotation.z=e*1.24,a.cyl(c,this.iron,.33,.348,.887,0,-.112,0,20),a.cyl(c,this.iron,.526,.541,.283,0,-.102,0,24),a.cyl(c,this.bronze,.472,.48,.075,0,.059,0,24);for(let h=0;h<10;h++){const f=(h+.5)*N/10;a.cyl(c,this.iron,.035,.038,.112,.411*Math.sin(f),.098,.411*Math.cos(f),6)}}const r=Ns(this,t);return this.drops.push({...r,gate:t}),r.p}update(s,t){this.time+=s;const a=this.clock.value=this.time,{stage:o,track:e,ride:l}=this,{mole:i,settings:p}=o,r=l.s,c=l.heading,h=l.offset;this.reaches?.(r,c);for(const{meter:b,water:S}of this.faults.values())b(a,s,!S);this.belt?.set(c),this.seals?.(a),this.fork?.(l.selection),this.pump?.(r,a),this.mill?.(a),this.yard?.(a),this.organ?.(r),this.scout?.(r,a,c,l.speed);const f=e.basis(r),u=Math.atan2(-f.forward.x*c,-f.forward.z*c);this.motion=J((l.speed-9)/15,0,1);const d=J(l.lateral*.11*c+(e.dir(r+6*c).x-f.forward.x)*c*1.4,-1,1),v=f.xy(h,0),m=e.daylight(r),w=e.type==="vortex"?m:0,g=e.basin?m:0;this.fog.density=.024-.0055*g-.012*w,this.bed.uniforms.fogPower.value=this.fog.density,this.shellMat.uniforms.fogPower.value=this.fog.density,this.mirror.planeY=v.y,i.root.position.copy(v);const k=p.gentle?0:l.turn/.48;i.root.rotation.set(0,u+k*j,0,"YXZ"),w>0&&(i.root.rotation.x=Math.asin(f.forward.y*c)),i.carry(l.carrying);const z=t&&h1(t,p.gentle);z?i.acknowledgeRepair(a,z):i.skate(a,l.speed,d,l.braked),this.heroShadow.position.copy(v),this.heroShadow.position.y+=.02,this.heroShadow.rotation.set(-j/2+Math.asin(f.forward.y*c),u,0,"YXZ");{this.conduit.update(a,d),t&&z&&p1(this,t,z),this.works?.(r,c),this.lake?.(r,c,a);const b=this.bed.uniforms,[S,P,T]=i.contact;b.shoeA.value.set(S.x,S.z),b.shoeB.value.set(P.x,P.z),b.paw.value.set(T.x,T.z),b.power.value=J(l.speed/11,0,1)}this.mirror.params.now.value=a,this.mirror.params.hero.value.set(v.x,v.z),this.shellMat.uniforms.lamp.value.copy(this.lamp.position);const x=l.turn>0&&!p.gentle,y=x?0:c;if(this.room?.(v.z,y),Math.abs(this.distanceChanged-r)>1||y!==this.turnDir){this.distanceChanged=r,this.turnDir=y;for(const b of[...this.glints,...this.shafts]){const S=(b.userData.s-r)*c;b.visible=S>(x?-68:-6)&&S<68}}for(const{gate:b,p:S,foam:P}of this.drops)S.visible=(b.s-r)*c>(x?-43:-5)&&(b.s-r)*c<43,P.scale.setScalar(J(.53+.284*(b.s-r)*c,.02,1)),S.material.uniforms.time.value=a}reflective(s,t){this.mirror.capture(s,t);const a=this.stage.settings.quality!=="low"&&s.extensions.has("EXT_color_buffer_float");if(a===this.primed)return;const o=s.getRenderTarget();try{a&&s.setRenderTarget(this.mirror.target),s.compile(this.scene,t),this.primed=a}finally{s.setRenderTarget(o)}}dispose(){this.k.dispose(),this.scene.clear()}}export{Na as Arrival,Xa as Exchange,Ro as Landing,Ya as RepairBay,Oa as Stage,xs as Surface,Ea as Tunnel,Ba as Viewfinder};
