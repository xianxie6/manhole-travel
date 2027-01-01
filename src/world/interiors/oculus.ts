import * as T from 'three'
import { group, mesh, pi, tau, v, random, triangles } from '../kit'
import { foundry } from '../film/works'
import { colors, grain } from '../wet'
import { refraction } from '../film/waterlight'
import { repeat, transform, skylight, lowMist, worldVertex } from './assembly'
import { medusae } from './medusa'
import type { Workshop, ClockUniform } from '../chambers'

/** The background is behind both the viewing panes and the swimming figures.
 * The high strip of transmitted daylight bends with waves on the lake above. */
function lake(host: Workshop, clock: ClockUniform, from: number, to: number) {
  const { scene, k, mirror } = host
  const water = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { clock },
      vertexShader: worldVertex,
      fragmentShader: `
    uniform float clock;
    varying vec3 world;
    ${grain}
    ${refraction}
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
      ${colors}
    }`
    })
  )
  const dome = k.own(new T.CylinderGeometry(24.686, 24.686, from - to + 0.01, 64, 1, true))
  mesh(scene, dome, water, 0, 1, (from + to) * 0.5).rotation.x = pi / 2
  // The reservoir continues beyond the outer face of each portal. Stop
  // the backing vault on its stone rim instead of cutting off the sky.
  const fringe = k.own(new T.RingGeometry(11.03, 25.1, 80))
  for (const z of [from - 0.384, to + 0.384]) {
    mesh(scene, fringe, water, 0, 0.946, z)
    k.ring(scene, k.mat(0x162e36, 0.36, 0.68), 10.872, 0.397, 0, 0.914, z, 64)
  }
  const glass = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { clock },
      transparent: true,
      forceSinglePass: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: worldVertex,
      fragmentShader: `
    varying vec3 world,axis;varying vec2 st;
    uniform float clock;
    ${grain}
    ${refraction}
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
      ${colors}
    }`
    })
  )
  const pos: number[] = [],
    uv: number[] = [],
    ind: number[] = []
  for (let j = 0; j <= 90; j++)
    for (let i = 0; i <= 64; i++) {
      const t = j / 90,
        a = (i / 64 - 0.5) * pi
      const r = 10.76 + 2.191 * Math.sin(t * 6 * pi) ** 2
      pos.push(r * Math.sin(a), 0.969 + r * Math.cos(a), from + (to - from) * t)
      uv.push(a * 11, t * 120)
      const n = j * 65 + i
      if (i && j) ind.push(n - 66, n - 65, n, n - 66, n, n - 1)
    }
  const shell = mesh(scene, k.own(triangles(pos, uv, ind)), glass)
  mirror.special.push(shell)
  const dust: number[] = []
  const rnd = random(3465)
  for (let i = 0; i < 3100; i++) {
    const a = (rnd() - 0.5) * pi,
      r = 13.479 + rnd() * 8.43
    dust.push(r * Math.sin(a), r * Math.cos(a), from - rnd() * (from - to))
  }
  const g = k.own(new T.BufferGeometry())
  g.setAttribute('position', new T.Float32BufferAttribute(dust, 3))
  const p = k.own(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { clock },
      vertexShader: `uniform float clock; varying float layer;
      void main(){
        vec3 p=position;p.y+=.32*sin(clock*.735+p.x)+.132*cos(clock*1.103+p.y);
        vec4 q=modelViewMatrix*vec4(p,1.);
        layer=(1.-smoothstep(13.,41.,abs(q.z)))*(.526+.428*sin(p.z*27.96+clock));
        gl_PointSize=clamp((21.+36.*layer)/max(1.,-q.z),1.,5.);
        gl_Position=projectionMatrix*q;
      }`,
      fragmentShader: `varying float layer;void main(){
      vec2 p=gl_PointCoord-.5;
      gl_FragColor=vec4(.476,.891,1.,layer*.609*(1.-smoothstep(.01,.25,dot(p,p))));
      ${colors}
    }`
    })
  )
  const bubbles = new T.Points(g, p)
  scene.add(bubbles)
  mirror.special.push(bubbles)
}

export function oculus(host: Workshop, clock: ClockUniform) {
  const { k, scene, stage, track, mirror } = host
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z
  lake(host, clock, from, to)
  medusae(host, clock, from)
  const jade = foundry(k, 0x18404b, stage.weathering, 0.62, 0.421)
  const brass = foundry(k, 0xd78f3d, stage.weathering, 0.78, 0.34)
  const black = foundry(k, 0x1f303b, stage.weathering, 0.86, 0.613)
  const cream = k.lit(0xffbc62, 3.39),
    blue = k.lit(0x5dfff8, 2.175)
  const frame = new T.Group(),
    shell = new T.Group()
  scene.add(shell)
  const gates: T.Matrix4[] = [],
    bases: T.Matrix4[] = []
  for (let i = 0; i <= 6; i++) {
    const z = from - 20 * i
    gates.push(transform(0, 0, z))
    if (i < 6) {
      for (let j = 0; j <= 12; j++) {
        const a = (j * pi) / 12
        const p = Array.from({ length: 10 }, (_, h) => {
          const t = h / 9,
            r = 10.722 + 2.19 * Math.sin(t * pi) ** 2
          return v(Math.cos(a) * r, 0.969 + Math.sin(a) * r, z - 20 * t)
        })
        k.tube(shell, j % 3 === 0 ? brass : jade, j % 3 === 0 ? 0.094 : 0.044, p, 6, 20)
      }
      for (const side of [-1, 1]) bases.push(transform(side * 5.29, 0, z - 10, side < 0 ? pi : 0))
      const dir = i % 2 === 0 ? -1 : 1
      skylight(
        host,
        clock,
        v(3.619 * dir, 13.216, z - 8.39),
        v(-9.838 * dir, -13.493, -4.616),
        4.5,
        4.83,
        1.231,
        i + 310
      )
    }
  }
  k.ring(frame, jade, 10.614, 0.288, 0, 0.971, 0, 56, pi)
  k.ring(frame, brass, 10.338, 0.066, 0, 0.971, 0, 56, pi)
  for (const d of [-1, 1]) k.ring(frame, brass, 10.574, 0.058, 0, 0.971, d * 0.268, 56, pi)
  for (let j = 0; j < 16; j++) {
    const a = ((j + 0.5) * pi) / 16
    const g = group(frame, 10.441 * Math.cos(a), 0.971 + 10.441 * Math.sin(a))
    g.rotation.z = a
    k.cyl(g, brass, 0.417, 0.417, 0.252, 0, 0, 0, 12).rotation.x = pi / 2
    k.ball(g, blue, 0.216, 0.216, 0.337, 0, 0, 0, 10)
    k.box(g, black, 0.738, 0.267, 0.476)
  }
  // A circular lantern at the apex and two fans of curved foil in each spandrel.
  const crown = group(frame, 0, 10.34)
  k.ring(crown, brass, 0.956, 0.072)
  k.ring(crown, jade, 0.797, 0.082)
  for (let j = 0; j < 10; j++) {
    const petal = group(crown)
    petal.rotation.z = (j * tau) / 10
    const ring = k.ring(petal, brass, 0.392, 0.039, 0.394, 0, 0, 14)
    ring.scale.y = 0.318
  }
  k.ball(crown, cream, 0.231, 0.231, 0.143)
  for (const s of [-1, 1]) {
    const g = group(frame, s * 8.291, 0, 0)
    k.cyl(g, jade, 0.462, 0.81, 7.02, 0, 3.39, 0, 12)
    k.cyl(g, black, 1.416, 1.621, 1.29, 0, 0.56, 0, 16)
    for (let i = 0; i < 8; i++) {
      const a = i * pi * 0.25
      k.cyl(g, brass, 0.047, 0.084, 5.234, Math.sin(a) * 0.832, 3.329, Math.cos(a) * 0.832, 7)
    }
    for (const y of [1.293, 1.52, 5.891, 6.251, 6.459]) {
      k.cyl(g, brass, 0.963, 0.996, 0.171, 0, y, 0, 16)
    }
    for (let j = 0; j < 4; j++) {
      const branch = [
        v(0, 4.8),
        v(-s * (0.28 + j * 0.231), 6.84),
        v(-s * (0.989 + j * 0.627), 8.462),
        v(-s * (2.334 + j * 1.087), 9.587 + j * 0.43)
      ]
      k.tube(g, j % 2 ? brass : jade, j % 2 ? 0.085 : 0.178, branch, 8, 17)
    }
    for (let u = 0; u < 3; u++) {
      const brace = group(g, s * (0.481 + 0.341 * u), 6.742 - 0.481 * u)
      k.ring(brace, brass, 0.314, 0.047, 0, 0, 0, 16)
      k.ball(brace, blue, 0.093, 0.093, 0.066, 0, 0, 0, 8)
    }
    const halo = group(g, -1.141 * s, 3.62, 0)
    k.ring(halo, brass, 1.139, 0.082)
    k.ball(halo, cream, 0.365, 0.666, 0.413, 0, 0, 0, 16)
    for (let j = 0; j < 7; j++) {
      const axis = group(halo)
      axis.rotation.y = (j * tau) / 7
      k.tube(axis, jade, 0.036, [v(0, -1.123), v(0.494, -0.119), v(0.297, 0.59), v(0, 1.07)], 6, 13)
    }
    k.box(shell, black, 1.231, 1.47, 120, 10.912 * s, 0.426, (from + to) * 0.5)
    k.box(shell, brass, 0.152, 0.186, 120, 10.263 * s, 1.133, (from + to) * 0.5)
    for (let j = 0; j < 6; j++) {
      const z = from - 10 - 20 * j
      mirror.special.push(k.glow(scene, '#fca858', s * 5.311, 1.792, z, 3.91, 3.52, 0.619))
    }
  }
  const lotus = new T.Group()
  k.cyl(lotus, black, 0.738, 0.941, 0.49, 0, 0.184, 0, 10)
  k.cyl(lotus, brass, 0.46, 0.647, 0.195, 0, 0.424, 0, 16)
  k.cyl(lotus, jade, 0.126, 0.312, 0.736, 0, 0.911, 0, 12)
  k.cyl(lotus, brass, 0.468, 0.141, 0.428, 0, 1.216, 0, 12)
  k.ball(lotus, cream, 0.391, 0.558, 0.391, 0, 1.791, 0, 14)
  for (let i = 0; i < 8; i++) {
    const g = group(lotus)
    g.rotation.y = (tau * i) / 8
    const petal = k.ring(g, brass, 0.517, 0.048, 0, 1.772, 0.351, 12)
    petal.scale.x = 0.337
    petal.rotation.x = 0.52
  }
  repeat(k, scene, frame, gates)
  repeat(k, scene, lotus, bases)
  k.batch(shell, false)
  lowMist(host, clock, from, to, 9.76, 1.37, 0.296)
}
