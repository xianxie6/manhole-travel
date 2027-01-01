import * as T from 'three'
import { group, mesh, pi, random, tau, v } from '../kit'
import { type Motion, type Rig } from './rig'
import { manometer } from './hardware'

// The gravel profile is a closed bank with its bottom on the floor of
// the chamber, so it can recede all the way to zero without crossing the rim.
function shoal(k: Rig['k'], parent: T.Group) {
  const rand = random(9658)
  const bed = group(parent, 0, -59, -16)
  const profile = new T.Shape()
  profile.moveTo(-16, 0)
  const grains = k.mat('#dd9854', 0.82, 0.04)
  const sand = k.mat('#a96635', 0.92, 0.13)
  for (let i = 0; i <= 58; i++) {
    const t = i / 58,
      x = -16 + 106 * t
    const y = 3 + Math.sin(pi * t) ** 0.51 * (18 + 5 * Math.sin(t * 7) + 3 * Math.sin(t * 19) + rand() * 2)
    profile.lineTo(x, y)
    for (let j = 0; j < 4; j++) {
      const size = 0.32 + rand() * 0.85
      k.ball(bed, grains, size, size * 0.7, 0.42, x, 1 + (y - 1) * rand(), 1.38, 6)
    }
  }
  profile.lineTo(90, 0)
  profile.closePath()
  mesh(bed, k.own(new T.ExtrudeGeometry(profile, { bevelEnabled: false, depth: 1.21 })), sand)
  k.batch(bed)
  return bed
}

function lockWater(k: Rig['k'], p: T.Group) {
  // Behind the sight glass, the upstream side drops as the far pool fills.
  const u = { time: { value: 0 }, open: { value: 0 } }
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      vertexShader: `
    varying vec2 st;
    void main(){
      st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    uniform float time,open;
    varying vec2 st;
    void main(){
      float x=st.x, y=st.y;
      float side=smoothstep(.28,.36,x);
      float flush=sin(open*3.14159);
      float bank=smoothstep(.38,.55,x);
      float chop=sin(23.*x-time*3.)*.012+sin(41.*x-time*4.5)*.007;
      float surface=mix(.77-.23*open,.23+.31*open,side)+chop*(1.+flush*1.6);
      if(y>surface) discard;
      vec2 uv=vec2(30.*x-time*(.35+flush*6.),68.*y);
      float rip=sin(uv.x+sin(uv.y*.56+time)+sin(uv.x*.7+uv.y*.4-time*.22));
      float shine=pow(.5+.5*sin(uv.y+1.43*rip+.7*sin(uv.y*1.7+uv.x*1.4)),6.);
      vec3 c=mix(vec3(.002,.031,.067),vec3(.011,.29,.4),y/surface);
      c+=shine*vec3(.06,.27,.36)*(.33+flush*.68);
      // A short turbulent spout and flecks of ochre travel downstream.
      float stream=exp(-abs(y-.09-.03*sin(uv.x*1.2))*15.)*flush*side;
      c+=vec3(.39,1.,1.1)*stream*(.43+.47*rip);
      float speck=sin(52.*uv.x+sin(uv.y*10.))*sin(72.*uv.y+uv.x);
      c+=vec3(.85,.34,.09)*flush*bank*(1.-y)*step(.93,speck);
      c+=vec3(.25,1.1,1.35)*(1.-smoothstep(.0,.019,surface-y));
      gl_FragColor=vec4(c,.61);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
    })
  )
  const sheet = mesh(p, k.own(new T.PlaneGeometry(185, 113)), mat, 0, -4, -13)
  sheet.renderOrder = 3
  return (t: number, f: number) => {
    u.time.value = t
    u.open.value = f
  }
}

export function sluice({ k, fixed, moving, m }: Rig): Motion {
  const c = -108,
    z = -72,
    x = 122
  k.shaft(fixed, k.shell, 39, 1320, 0, -9, -109, 48)
  for (const s of [-1, 1]) {
    k.flange(fixed, 259 * s, -9, -109, 40, 18)
    k.flange(fixed, 291 * s, -9, -109, 41, 13, k.iron)
  }
  k.disk(fixed, k.black, 104, 32, c, 0, z, 72)
  k.disk(fixed, k.shell, 99, 33, c, 0, z + 12, 72)
  k.ring(fixed, k.brass, 101, 3.7, c, 0, z + 16, 76)
  k.ring(fixed, k.iron, 90, 6, c, 0, z + 22, 66)
  k.ring(fixed, k.brass, 56, 3, c, 0, z + 32, 62)
  k.disk(fixed, k.iron, 42, 35, c, 0, z + 35, 60)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    k.bolt(fixed, c + 72 * Math.cos(a), 72 * Math.sin(a), z + 29, 4.6, i % 2 ? k.nickel : k.brass)
  }
  const crank = group(moving, c, 0, 0)
  k.ring(crank, k.enamel, 82, 10.5, 0, 0, 0, 80)
  k.ring(crank, k.copper, 81.8, 7.9, 0, 0, -7, 64)
  k.disk(crank, k.enamel, 26, 28, 0, 0, -4)
  k.ring(crank, k.brass, 22, 2.7, 0, 0, 9)
  k.disk(crank, k.iron, 18.4, 5, 0, 0, 11, 12)
  k.bolt(crank, 0, 0, 14, 11, k.brass)
  for (let j = 0; j < 6; j++) {
    const a = group(crank)
    a.rotation.z = (tau * j) / 6
    k.bar(a, k.enamel, 9, v(0, 16, -6), v(0, 82, 0), 16, 6)
    k.ball(a, k.enamel, 10.8, 9, 10.4, 0, 80, 0, 12)
    k.cyl(a, k.copper, 7, 7.8, 6, 0, 64, -1.8, 18)
    k.bolt(a, 0, 82, 9, 3.7, k.nickel, true)
    const grip = group(a)
    grip.rotation.z = pi / 6
    for (let t = -3; t <= 3; t++) {
      const g = group(grip)
      g.rotation.z = t * 0.052
      k.ring(g, k.enamel, 10.4, 0.84, 0, 82, 0, 16).rotation.y = pi / 2
    }
  }
  k.disk(crank, k.iron, 12.5, 8, 0, 82, 12, 24)
  k.disk(crank, k.safety, 10.7, 10, 0, 82, 18, 24)
  k.disk(crank, k.lamp, 6.4, 1, 0, 82, 23, 24)
  k.batch(crank)
  const panel = group(fixed, x, 0, 0)
  k.box(panel, k.iron, 219, 170, 99, 0, 0, -82, 12)
  k.box(panel, k.copper, 212, 159, 20, 0, 0, -33, 8)
  k.box(panel, k.black, 202, 142, 22, 0, -3, -28, 7)
  for (const s of [-1, 1]) {
    k.box(panel, k.brass, 210, 15, 22, 0, s * 65 - 4, -11, 3)
    k.box(panel, k.brass, 14, 118, 22, 99 * s, -4, -11, 2)
    k.box(panel, k.iron, 178, 5, 6, 0, 57 * s - 4, -4, 1)
    for (let i = -2; i <= 2; i++) k.bolt(panel, 47 * i, s * 65 - 4, 0, 3.8)
    for (let i = -1; i <= 1; i++) k.bolt(panel, s * 99, 42 * i - 4, 0, 3.7, k.nickel, true)
  }
  for (let i = -6; i <= 6; i++) {
    const major = i % 3 === 0
    k.box(panel, k.ivory, major ? 10 : 5, 1, 0.58, major ? 81 : 83, i * 7.84 - 4, -15.55)
  }
  // Ribs and work-light reflections behind the glass.
  for (let j = 0; j < 3; j++) {
    k.box(panel, k.iron, 1.3, 107, 0.4, 21 + 17 * j, -4, -16.7)
  }
  const glazing = k.own(
    new T.MeshPhysicalMaterial({
      color: '#6db4d5',
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      roughness: 0.084,
      metalness: 0.64,
      clearcoat: 1,
      envMapIntensity: 2.1
    })
  )
  const pane = k.plane(panel, glazing, 181, 108, 0, -4, -0.7)
  pane.renderOrder = 4
  const channel = group(moving, x, 0, 0)
  const pool = lockWater(k, channel)
  const gate = group(channel, -34, 0, -10)
  k.box(gate, k.copper, 29, 115, 12, 0, -4, 0, 3)
  for (const s of [-1, 1]) {
    k.box(gate, k.brass, 4, 115, 4, s * 11, -4, 6, 1)
    k.cyl(panel, k.nickel, 3.8, 3.8, 38, -34 + s * 8, 73, -9)
  }
  for (let j = -2; j <= 2; j++) k.box(gate, k.iron, 14, 10, 3, 0, j * 20, 6, 1)
  k.box(gate, k.safety, 32, 8, 10, 0, -57, 7, 1.6)
  // A telescoping cylinder lifts the blade while staying inside its guides.
  k.box(panel, k.iron, 58, 47, 35, -34, 77, 1, 4)
  k.box(panel, k.brass, 66, 12, 40, -34, 65, 2, 2)
  for (let i = 0; i < 3; i++) k.box(panel, k.black, 41, 4, 3, -34, 77 + 8 * i, 19, 1)
  const silt = shoal(k, channel)
  const gauge = manometer(k, fixed, moving, 187, 107, -64, 26)
  let f = 0
  return (dt, t, _closed, gentle) => {
    const next = m.degrees / 360
    f = gentle || m.tracing ? next : f + (next - f) * (1 - Math.exp(-dt * 19))
    crank.rotation.z = -f * tau
    gate.position.y = f * 52
    gate.scale.y = 1 - 0.44 * f
    silt.scale.y = Math.max(0.001, (1 - f) ** 1.42)
    silt.visible = f < 0.975
    pool(gentle ? 0.26 * t : t, f)
    gauge(0.14 + 0.59 * f, t)
  }
}
