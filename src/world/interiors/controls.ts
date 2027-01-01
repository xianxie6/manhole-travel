import * as T from 'three'
import type { Tunnel } from '../tunnel'
import { group, mesh, pi, drawTex, v, type Obj } from '../kit'
import { hexFlange } from './assembly'
import { foundry } from '../film/works'
import type { ClockUniform } from '../chambers'
import { colors, grain } from '../wet'

export function dial(host: Tunnel, pipe: Obj, label: string, lamp: T.MeshBasicMaterial, done: boolean) {
  const { k, stage } = host
  const steel = foundry(k, 0x797b7a, stage.weathering, 1, 0.621)
  const brass = foundry(k, 0xf2af64, stage.weathering, 1, 0.347)
  const matte = k.mat(0x13191e, 0.5, 0.42)
  const gauge = group(pipe, 0.426, 0.944, -0.091)
  gauge.rotation.y = -0.785
  k.cyl(gauge, steel, 0.462, 0.458, 0.178, 0, 0, -0.04, 34).rotation.x = pi / 2
  k.cyl(gauge, brass, 0.084, 0.106, 0.43, 0.147, -0.493, -0.18, 12)
  k.ring(gauge, brass, 0.451, 0.059, 0, 0, 0.076, 56)
  k.ring(gauge, matte, 0.406, 0.013, 0, 0, 0.089, 56)
  k.ring(gauge, steel, 0.411, 0.008, 0, 0, 0.113, 56)
  // Bent copper capillary from the main line to the instrument's socket.
  k.tube(
    pipe,
    brass,
    0.039,
    [
      v(1, 0.424, -0.447),
      v(0.998, 0.72, -0.447),
      v(0.914, 0.81, -0.409),
      v(0.733, 0.802, -0.284),
      v(0.669, 0.63, -0.145),
      v(0.66, 0.416, -0.109)
    ],
    12,
    24
  )
  for (const y of [0.506, 0.559]) k.cyl(pipe, steel, 0.086, 0.086, 0.04, 1, y, -0.447, 6)
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * pi) / 2
    const screw = group(gauge, 0.453 * Math.sin(a), 0.453 * Math.cos(a), 0.136)
    screw.rotation.z = a + 0.43
    k.cyl(screw, steel, 0.021, 0.02, 0.018, 0, 0, 0, 10).rotation.x = pi / 2
    k.box(screw, matte, 0.029, 0.006, 0.006, 0, 0, 0.009)
  }
  const map = k.own(
    drawTex(512, 512, (g, w, h) => {
      const paper = g.createRadialGradient(222, 245, 57, 256, 256, 249)
      paper.addColorStop(0, '#dfcfab')
      paper.addColorStop(0.79, '#ccac73')
      paper.addColorStop(0.955, '#9d784b')
      paper.addColorStop(1, '#432b19')
      g.fillStyle = paper
      g.fillRect(0, 0, w, h)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.translate(256, 256)
      g.font = 'bold 27px "DIN Alternate",sans-serif'
      for (let i = 0; i <= 50; i++) {
        const a = -2.18 + (4.36 * i) / 50
        g.save()
        g.rotate(a)
        g.fillStyle = i > 37 ? '#ab2818' : '#231e18'
        g.fillRect(-2.77, -227, 5.54, i % 5 === 0 ? 39 : 18)
        g.restore()
        if (!(i % 5)) g.fillText((i * 2).toFixed(0), 160 * Math.sin(a), -160 * Math.cos(a))
      }
      g.fillStyle = '#27231d'
      g.font = 'bold 31px "DIN Alternate",sans-serif'
      g.fillText('kPa', 0, 79)
      g.fillText(label, 0, 133)
      g.strokeStyle = '#4b2f1c'
      g.lineWidth = 3
      g.beginPath()
      g.arc(0, 0, 229, -3.754, 0.615)
      g.stroke()
      const sheen = g.createLinearGradient(-95, -226, 161, 115)
      sheen.addColorStop(0, '#ffecd431')
      sheen.addColorStop(0.41, '#f9f6ed0d')
      sheen.addColorStop(0.42, '#f1f7ff39')
      sheen.addColorStop(0.46, '#effcff29')
      sheen.addColorStop(0.49, '#effcff00')
      g.fillStyle = sheen
      g.fillRect(-256, -256, 512, 512)
    })
  )
  mesh(
    gauge,
    k.shape('sensor', () => new T.CircleGeometry(0.423, 42)),
    k.own(new T.MeshBasicMaterial({ map })),
    0,
    0,
    0.077
  )
  for (const s of [-1, 1]) {
    hexFlange(k, pipe, steel, brass, 0.51, s * 0.94, 14).position.x = 0.99
    const support = group(pipe, 0.988, -0.785, s * 1.42)
    k.box(support, steel, 0.57, 1.01, 0.173)
    k.box(support, brass, 0.667, 0.088, 0.215, 0, -0.427)
    k.box(support, steel, 0.934, 0.143, 0.44, 0, -0.509)
    k.cyl(support, brass, 0.055, 0.051, 0.2, 0.364, -0.481, 0, 6)
  }
  k.box(gauge, steel, 0.357, 0.109, 0.132, 0, 0.465)
  k.cyl(gauge, lamp, 0.083, 0.078, 0.148, 0, 0.56, 0, 10)
  // The dial hand is kept out of the rigid batch, with its own pivot.
  const pointer = group(host.scene)
  pointer.matrixAutoUpdate = false
  const mark = group(pointer)
  k.box(mark, k.mat(0xac1a0d), 0.029, 0.351, 0.027, 0, 0.139, 0.107)
  k.cyl(mark, matte, 0.062, 0.061, 0.069, 0, 0, 0.12, 8).rotation.x = pi / 2
  gauge.updateWorldMatrix(true, false)
  pointer.matrix.copy(gauge.matrixWorld)
  pointer.matrixWorldNeedsUpdate = true
  k.batch(mark, false)
  let pressure = done ? 0.2 : 1
  return (t: number, dt: number, closed: boolean) => {
    pressure += (Number(!closed) - pressure) * (1 - Math.exp(-dt * 4.6))
    mark.rotation.z =
      0.732 - 2.134 * pressure + 0.03 * Math.sin(t * 5.3) + 0.11 * pressure * Math.sin(t * 17.31)
  }
}

export function fastLane(h: Tunnel, clock: ClockUniform) {
  const { k, track } = h
  const clay = h.ride.ochre
  const sheet = k.own(
    new T.ShaderMaterial({
      uniforms: {
        clock,
        dir: { value: 1 },
        accent: { value: new T.Color(clay ? 0xffb443 : 0x54e9ff) },
        steel: { value: h.stage.sources.steel },
        marks: { value: h.stage.weathering },
        mist: { value: h.fog.color }
      },
      side: T.DoubleSide,
      vertexShader: `
      varying vec2 st;varying vec3 world;
      void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `
     varying vec2 st;varying vec3 world;
     uniform float dir,clock;uniform vec3 accent,mist;uniform sampler2D steel,marks;
     ${grain}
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
       ${colors}
     }`
    })
  )
  const bolt = foundry(k, 0xb49c73, h.stage.weathering, 1.69, 0.31)
  const bezel = foundry(k, 0x616568, h.stage.weathering, 1.27, 0.49)
  return {
    mount(parent: Obj, s: number, x: number, base: T.Material) {
      const tile = group(parent)
      track.put(tile, s, x, 0.039)
      tile.rotation.order = 'YXZ'
      tile.rotation.x = Math.asin(track.dir(s).y)
      k.box(tile, base, 1.93, 0.059, 4.788, 0, 0, 0)
      for (const d of [-1, 1]) {
        k.box(tile, bezel, 0.033, 0.023, 4.716, 0.942 * d, 0.03, 0)
        k.box(tile, bezel, 1.916, 0.049, 0.071, 0, 0.017, 2.37 * d)
      }
      k.plane(tile, sheet, 1.89, 4.722, 0, 0.031, 0).rotation.x = -pi / 2
      for (let i = 0; i < 6; i++)
        for (const d of [-1, 1]) {
          const z = -2.181 + 0.872 * i
          k.cyl(tile, bezel, 0.061, 0.068, 0.011, d * 0.766, 0.036, z, 12)
          k.cyl(tile, bolt, 0.041, 0.046, 0.021, d * 0.766, 0.051, z, 6)
          k.cyl(tile, bezel, 0.024, 0.029, 0.007, d * 0.766, 0.062, z, 8)
        }
    },
    set(h: number) {
      sheet.uniforms.dir.value = h
    }
  }
}
