import * as T from 'three'
import { mesh, triangles, random } from '../kit'
import { colors, grain } from '../wet'
import type { ClockUniform } from '../chambers'
import type { Tunnel } from '../tunnel'

/** The flash flood rides higher at the wall. Choppy water and the suspended
 * drops use the same world-space pulse as it travels down each bank. */
export function rapids(host: Tunnel, clock: ClockUniform) {
  const { k, scene, mirror, track, ride } = host
  if (!ride.rapid) return
  const pts: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const seeds: number[] = [],
    banks: number[] = []
  const rng = random(3371)
  const step = host.stage.low ? 0.29 : 0.143
  const length = Math.floor((ride.length + 30) / step)
  const n = host.stage.low ? 11 : 18
  for (const side of [-1, 1])
    for (let j = 0; j <= length; j++) {
      const s = -14 + j * step
      const curve = track.basis(s)
      for (let i = 0; i <= n; i++) {
        const t = i / n
        const width = 1.22 + 2.35 * t
        const p = curve.xy(side * width, 0)
        const a = pts.length / 3
        pts.push(...p.toArray())
        uv.push(side * t, s)
        if (i && j) idx.push(a - n - 2, a - n - 1, a, a - n - 2, a, a - 1)
      }
      for (let i = 0; i < 4; i++) {
        const t = 0.19 + rng() * 0.81
        const p = curve.xy(side * (1.22 + 2.35 * t), 0)
        seeds.push(...p.toArray())
        banks.push(rng(), side * t, s)
      }
    }
  const waves = `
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
 `
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: { clock, tex: { value: mirror.target.texture }, ...mirror.params },
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader:
        waves +
        `
   uniform mat4 reflectionVP;
   varying vec2 st; varying vec3 world; varying vec4 projected;
   void main(){
    st=uv;
    world=position;
    world.y+=crest(st)*(1.-.917*exp(-distance(hero,world.xz)*1.071));
    projected=reflectionVP*vec4(world,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
      fragmentShader:
        waves +
        `
    varying vec2 st; varying vec3 world; varying vec4 projected;
    uniform bool simple; uniform sampler2D tex;
    ${grain}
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
      ${colors}
    }`
    })
  )
  const surface = mesh(scene, k.own(triangles(pts, uv, idx)), mat)
  const g = k.own(new T.BufferGeometry())
  g.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  g.setAttribute('droplet', new T.Float32BufferAttribute(banks, 3))
  const mist = k.own(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { clock, hero: mirror.params.hero },
      vertexShader:
        waves +
        `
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
    }`,
      fragmentShader: `
    varying float alpha;
    void main(){gl_FragColor=vec4(.661,.859,.978,alpha*(1.-smoothstep(.1,.51,length(gl_PointCoord-.5))));
    ${colors}
    }`
    })
  )
  const spindrift = new T.Points(g, mist)
  scene.add(spindrift)
  mirror.special.push(surface, spindrift)
}
