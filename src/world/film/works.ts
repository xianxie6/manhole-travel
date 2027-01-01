import * as T from 'three'
import { type Kit, v, pi, tau, group, mesh, random, drawTex } from '../kit'
import type { Tunnel } from '../tunnel'
import { colors, grain } from '../wet'
import { runoff } from './runoff'
import { plant } from './service'
import type { Marker } from '../../game/travel'

/** Steel, brass and rust share workshop light. Cast or rolled pieces have different
 * roughness, sharp reflected strips and a dark edge at the lip of each flange. */
export function foundry(k: Kit, metal: number, weathering: T.Texture, scale = 1, wear = 1) {
  const m = k.own(new T.MeshStandardMaterial({ color: metal, metalness: 0.66, roughness: 0.339 }))
  m.onBeforeCompile = (s) => {
    s.uniforms.castMap = { value: weathering }
    s.uniforms.patternSize = { value: scale }
    s.uniforms.wear = { value: wear }
    s.vertexShader =
      'varying vec3 alloyP,alloyN;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      vec4 stamp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      stamp=instanceMatrix*stamp;
      #endif
      alloyP=(modelMatrix*stamp).xyz;
      alloyN=normalize(vec3(vec4(transformedNormal,0.)*viewMatrix));
    `
      )
    s.fragmentShader =
      'varying vec3 alloyP,alloyN; uniform sampler2D castMap; uniform float patternSize,wear;\n' +
      grain +
      '\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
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
      `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.35+.16*tarnish+.29*copper-.22*wet+.08*(grain.r-.5),.155,.89);
      `
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `
      #include <metalnessmap_fragment>
      metalnessFactor=.735-.616*copper-.094*tarnish;
      `
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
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
      `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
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
    `
        )
  }
  m.customProgramCacheKey = () => 'casting-pitted'
  return m
}

function markers(k: Kit, word: string, direction: number) {
  const paint = k.own(
    drawTex(1024, 384, (ctx, w, h) => {
      const rng = random(1428)
      ctx.fillStyle = '#0d3939'
      ctx.fillRect(0, 0, w, h)
      const base = ctx.createLinearGradient(0, 0, 0, h)
      base.addColorStop(0, '#61a6b033')
      base.addColorStop(0.53, '#63bbbd0b')
      base.addColorStop(1, '#100603a3')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, w, h)
      ctx.font =
        'bold ' +
        Math.min(218, Math.max(92, Math.floor(738 / word.length))) +
        'px "PingFang SC","Songti SC",sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const px = direction < 0 ? 641 : 383
      for (const depth of [9, 0]) {
        ctx.save()
        ctx.fillStyle = ctx.strokeStyle = depth ? '#050f11' : '#fff1d7'
        ctx.shadowBlur = depth ? 11 : 3
        ctx.shadowColor = depth ? '#000' : '#ecc27948'
        ctx.fillText(word, px + depth, 188 + depth, 596)
        ctx.translate(direction < 0 ? 206 : 818, 187 + depth)
        ctx.rotate(direction < 0 ? -2.303 : -0.796)
        ctx.beginPath()
        ctx.moveTo(-111, 0)
        ctx.lineTo(98, 0)
        ctx.moveTo(23, -78)
        ctx.lineTo(104, 0)
        ctx.lineTo(23, 78)
        ctx.lineWidth = 38
        ctx.lineJoin = 'miter'
        ctx.stroke()
        ctx.restore()
      }
      for (let i = 0; i < 7000; i++) {
        ctx.fillStyle = rng() > 0.45 ? '#75381387' : '#bda4745a'
        const x = rng() * w,
          y = rng() * h
        const edge = Math.min(x, w - x, y, h - y)
        const r = rng() ** 6 * (edge < 26 ? 17 : 6)
        ctx.fillRect(x, y, r * 0.79, r)
        if (r > 2.4) {
          ctx.fillStyle = '#161715da'
          ctx.fillRect(x, y, 0.42 * r, 0.46 * r)
        }
      }
    })
  )
  return k.own(
    new T.MeshStandardMaterial({
      color: 0xfff5e6,
      map: paint,
      emissive: 0xfffdf5,
      emissiveMap: paint,
      emissiveIntensity: 0.704,
      metalness: 0.32,
      roughness: 0.51
    })
  )
}

const signage = new WeakMap<Kit, { steel: T.Material; iron: T.Material; sheets: Map<string, T.Material> }>()
function signKit(k: Kit, texture: T.Texture) {
  if (!signage.has(k))
    signage.set(k, {
      steel: foundry(k, 0xc6ad7b, texture),
      iron: foundry(k, 0x59473a, texture),
      sheets: new Map()
    })
  return signage.get(k)!
}
export function destination(h: Tunnel, g: T.Group, s: number, word: string, heading: number, turn: number) {
  const { track, k, stage } = h
  const b = group(g)
  track.put(b, s, 1.166 * heading, 4.04, heading)
  b.rotation.order = 'YXZ'
  b.rotation.x = -0.189
  b.rotation.z = -0.023 * Math.sin(s * 0.97)
  const kit = signKit(k, stage.weathering)
  const { steel, iron } = kit
  const key = word + ':' + Math.sign(turn)
  if (!kit.sheets.has(key)) kit.sheets.set(key, markers(k, word, turn))
  const width = 3.57,
    height = 1.36
  k.box(b, iron, width + 0.136, height + 0.137, 0.147, 0, 0, 0, 0.068)
  k.box(b, steel, width + 0.067, height + 0.067, 0.123, 0, 0, 0.042, 0.061)
  k.plane(b, kit.sheets.get(key)!, width, height, 0, 0, 0.107)
  const name = h.ride.from.name
  const reverse = track.dir(s - 16).x - track.dir(s).x
  const backKey = name + ':' + Math.sign(reverse)
  if (!kit.sheets.has(backKey)) kit.sheets.set(backKey, markers(k, name, reverse))
  k.plane(b, kit.sheets.get(backKey)!, width, height, 0, 0, -0.077).rotation.y = pi
  k.cyl(b, iron, 0.078, 0.078, width + 0.914, 0, 1.112, 0, 16).rotation.z = pi / 2
  for (const side of [-1, 1]) {
    const x = side * 1.312
    k.cyl(b, steel, 0.061, 0.061, 2.925, x, 2.18, -0.154, 16)
    k.box(b, iron, 0.17, 0.686, 0.172, x, 0.872, 0.071, 0.035)
    k.cyl(b, steel, 0.129, 0.129, 0.198, x, 1.114, 0, 16).rotation.z = pi / 2
    k.cyl(b, iron, 0.113, 0.113, 0.174, side * 2.146, 1.114, 0, 16).rotation.z = pi / 2
    for (const y of [0.621, 0.858, 1.087])
      k.cyl(b, steel, 0.041, 0.039, 0.084, x, y, 0.148, 6).rotation.x = pi / 2
    for (const y of [-0.575, 0.575]) {
      k.cyl(b, iron, 0.048, 0.048, 0.02, side * 1.732, y, 0.111, 16).rotation.x = pi / 2
      k.cyl(b, steel, 0.038, 0.038, 0.048, side * 1.732, y, 0.12, 6).rotation.x = pi / 2
    }
    for (let j = 0; j < 6; j++) k.ball(b, steel, 0.016, 0.016, 0.012, j * 0.61 - 1.535, 0.69 * side, 0.108, 7)
  }
}

export function castings(h: Tunnel) {
  const { k, stage } = h
  return plant(h, {
    iron: foundry(k, 0x575651, stage.weathering),
    brass: foundry(k, 0xbd7940, stage.weathering),
    black: foundry(k, 0x353431, stage.weathering, 1, 0.63),
    zinc: foundry(k, 0x948d7d, stage.weathering, 1, 0.39)
  })
}

/** A continuous falling core, separate bright droplets and an impact plume share
 * the same parabolic trajectory. Its endpoint is also the simulation's wet gate. */
export function spill(h: Tunnel, gate: Marker) {
  const { scene, k, track } = h,
    dir = Math.sign(gate.x) || 1
  const base = dir * 3.416,
    target = gate.x - base
  const uniforms = {
    time: { value: 0 },
    target: { value: target },
    rider: { value: h.stage.mole.root.position }
  }
  const rng = random(81 + Math.round(gate.s * 37))
  const geometry = k.own(new T.BufferGeometry())
  const points = []
  for (let i = 0; i < (h.stage.low ? 640 : 1740); i++) points.push(rng(), rng(), rng())
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const curve = `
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
    }`
  const spray = k.own(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms,
      vertexShader:
        curve +
        `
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
      }`,
      fragmentShader: `
      varying float lit,alpha;
      void main(){
        float rad=length(gl_PointCoord-.5);
        float rim=exp(-27.*abs(rad-.33));
        float glint=1.-smoothstep(.04,.224,length(gl_PointCoord-vec2(.341,.302)));
        float a=(.782*rim+.79*glint+.31)*(1.-smoothstep(.319,.51,rad));
        gl_FragColor=vec4(.741,.876,.989,alpha*a*(.36+.71*lit));
        ${colors}
      }`
    })
  )
  const drops = new T.Points(geometry, spray)
  track.put(drops, gate.s, base, 2.91)
  drops.frustumCulled = false
  scene.add(drops)
  const tubes = k.own(new T.PlaneGeometry(1, 1, 38, 56))
  const field = k.own(
    new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      uniforms,
      forceSinglePass: true,
      vertexShader:
        curve +
        `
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
      }`,
      fragmentShader:
        curve +
        grain +
        `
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
        ${colors}
      }`
    })
  )
  const core = mesh(drops, tubes, field)
  core.frustumCulled = false
  const foam = runoff(k, drops, target, curve, uniforms)
  return { p: drops, foam }
}
