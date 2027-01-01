import * as T from 'three'
import { mesh, group, random, triangles, pi, tau } from '../kit'
import { colors, grain } from '../wet'
import { refraction } from './waterlight'
import type { Tunnel } from '../tunnel'
import { school } from './koi'
const { sin, cos } = Math

const paneVertex = `
varying vec2 st;
varying vec3 P,N;
void main(){
  st=uv;
  N=normal;
  P=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const ice = `
uniform float now;
varying vec2 st;
varying vec3 P,N;
${grain}
${refraction}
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
  ${colors}
}`
const depths = `
uniform float now;
uniform vec3 mist;
varying vec2 st;
varying vec3 P;
${grain}
${refraction}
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
  ${colors}
}`

function water(h: Tunnel, clock: { value: number }, pane: T.BufferGeometry) {
  const { k, scene, track, fog } = h
  const uniforms = { now: clock, mist: { value: fog.color } }
  const glass = k.own(
    new T.ShaderMaterial({
      vertexShader: paneVertex,
      fragmentShader: ice,
      side: T.DoubleSide,
      depthWrite: false,
      transparent: true,
      uniforms
    })
  )
  glass.forceSinglePass = true
  const liner = mesh(scene, pane, glass)
  liner.renderOrder = 1
  const far: number[] = [],
    st: number[] = [],
    idx: number[] = []
  const begin = track.inlet - 30,
    end = track.outlet + 30
  for (let s = begin; s <= end; s += 3) {
    const f = track.basis(s)
    for (let j = 0; j <= 32; j++) {
      const a = (j * tau) / 32
      const p = f.xy(19.85 * sin(a), 3.19 + 15.61 * cos(a))
      const i = far.length / 3
      far.push(p.x, p.y, p.z)
      st.push(a, s)
      if (j < 32 && s < end) idx.push(i, i + 33, i + 1, i + 33, i + 34, i + 1)
    }
  }
  const ocean = k.own(
    new T.ShaderMaterial({
      vertexShader: paneVertex,
      fragmentShader: depths,
      side: T.DoubleSide,
      uniforms
    })
  )
  mesh(scene, k.own(triangles(far, st, idx)), ocean)
  // Paired brass seals catch a warm line at each transition to the old pipe.
  const rails = group(scene),
    metal = k.mat(0xba7542, 0.27, 0.59)
  const narrow = k.mat(0x294956, 0.23, 0.76)
  const amber = k.lit(0xffca68, 3.65),
    iceLight = k.lit(0x75fff0, 2.37)
  for (const s of [track.inlet, track.outlet]) {
    const arch = group(rails)
    track.put(arch, s, 0, 3.19)
    for (const side of [-1, 1]) {
      k.ring(arch, narrow, 4.592, 0.235, 0, 0, 0.332 * side, 70)
      k.ring(arch, metal, 4.427, 0.103, 0, 0, 0.416 * side, 64)
      k.ring(arch, amber, 4.349, 0.041, 0, 0, 0.476 * side, 70)
    }
  }
  for (const side of [-1, 1]) {
    for (const a of [1.989, 0.625]) {
      const line = []
      for (let s = track.inlet; s <= track.outlet; s += 2)
        line.push(track.basis(s).xy(side * 4.67 * sin(a), 3.19 + 4.67 * cos(a)))
      k.tube(rails, metal, a > 1 ? 0.077 : 0.039, line, 7, line.length - 1)
    }
    const path = []
    for (let s = track.inlet; s <= track.outlet; s += 2) path.push(track.basis(s).xy(side * 3.645, 0.285))
    k.tube(rails, iceLight, 0.023, path, 6, path.length - 1)
  }
  k.batch(rails)
}

function riverbed(h: Tunnel, clock: { value: number }) {
  const { k, scene, track } = h,
    rng = random(57013)
  const p: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    motes: number[] = []
  for (let s = track.inlet - 4; s < track.outlet + 8; s += 1.53) {
    const f = track.basis(s)
    for (const side of [-1, 1]) {
      const x = (7.21 + 9.73 * rng()) * side,
        height = 1.66 + 4.85 * rng() ** 2,
        slope = -1.675 + rng() * 0.86
      for (let j = 0; j < 6; j++) {
        const phase = rng() * tau
        const size = height * (0.57 + rng() * 0.94)
        const a = side * (0.57 - rng()) * 2.36
        const b = 0.025 + rng() * 0.195
        for (let r = 0; r <= 9; r++) {
          const u = r / 9,
            tip = slope + size * u,
            bend = sin(phase + 5.4 * u) * 0.342 + a * u * u
          const w = b * sin(pi * u ** 0.81) ** 0.669
          const i = p.length / 3
          for (const t of [-1, 1]) {
            const pt = f.xy(x + cos(phase) + a * u + w * t, tip)
            pt.z += bend + sin(phase) + w * t * 0.8
            p.push(pt.x, pt.y, pt.z)
            uv.push(t, u)
          }
          if (r < 9) idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
        }
      }
      for (let j = 0; j < 19; j++) {
        const q = f.xy(side * (5.3 + rng() * 7.3), -0.55 + rng() * 13.34)
        motes.push(q.x, q.y, q.z + rng() * 1.42)
      }
    }
  }
  const uniforms = { now: clock }
  const reeds = k.own(
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `
    varying vec2 st;
    varying vec3 P;
    uniform float now;
    void main(){
      P=position;
      st=uv;
      P.xz+=uv.y*uv.y*vec2(.314,.427)*sin(P.z*.58+P.y*.38+now*.782);
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
      fragmentShader: `
    varying vec2 st;
    varying vec3 P;
    uniform float now;
    ${grain}
    ${refraction}
    void main(){
      float d=distance(cameraPosition,P);
      vec3 base=mix(vec3(.003,.016,.014),vec3(.019,.142,.083),st.y);
      base*=.59+shaft(P,now)*.43+.19*st.x;
      base+=vec3(.003,.013,.006)*(1.-smoothstep(.02,.06,abs(st.x)));
      gl_FragColor=vec4(mix(base,vec3(.011,.181,.226),smoothstep(9.,32.,d)),1.);
      ${colors}
    }`
    })
  )
  mesh(scene, k.own(triangles(p, uv, idx)), reeds)
  const air = k.own(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms,
      vertexShader: `
    uniform float now;
    varying float size,dim;
    ${grain}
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
    }`,
      fragmentShader: `
      varying float size,dim;
      void main(){
        vec2 q=gl_PointCoord-.5;
        float d=length(q);
        float ring=1.-smoothstep(.016,.101,abs(d-.37));
        float gloss=1.-smoothstep(.013,.142,length(q+vec2(.178,.217)));
        float a=mix(.41*(1.-smoothstep(.074,.49,d)),ring*.176+gloss*.891,smoothstep(1.8,6.,size));
        gl_FragColor=vec4(.52,.964,.953,a*dim);
      }`
    })
  )
  const geo = k.own(new T.BufferGeometry())
  geo.setAttribute('position', new T.Float32BufferAttribute(motes, 3))
  const bubbles = new T.Points(geo, air)
  scene.add(bubbles)
  h.mirror.special.push(bubbles)
}

export function aqueduct(h: Tunnel, clock: { value: number }, pane: T.BufferGeometry) {
  const initial = h.fog.color.clone(),
    teal = new T.Color(0x206373)
  water(h, clock, pane)
  riverbed(h, clock)
  const fish = school(h, clock)
  return (s: number, heading: number, t: number) => {
    const glow = h.track.lakeLight(s)
    h.fog.color.copy(initial).lerp(teal, glow)
    fish(s, heading, t)
  }
}
