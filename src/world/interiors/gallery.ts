import * as T from 'three'
import { type Kit, drawTex, group, v, pi } from '../kit'
import type { Workshop } from '../chambers'
import { colors, grain } from '../wet'
import { foundry } from '../film/works'
import { repeat, transform, worldVertex, hexFlange } from './assembly'

/** Glossy multilayer enamel. The repeated strip lights and white underside
 * of the trays are reflected in the coating even in low reflection mode. */
export function enamel(set: Workshop, color: number) {
  return set.k.own(
    new T.ShaderMaterial({
      vertexShader: worldVertex,
      uniforms: {
        albedo: { value: new T.Color(color) },
        smudge: { value: set.stage.sources.steel },
        mist: { value: set.fog.color }
      },
      fragmentShader: `
 varying vec3 world,axis;
 uniform sampler2D smudge;
 uniform vec3 mist,albedo;
 ${grain}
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
  ${colors}
 }`
    })
  )
}

function band(k: Kit, word: string, colour: string) {
  const map = k.own(
    drawTex(768, 136, (c, w, h) => {
      c.fillStyle = colour
      c.fillRect(0, 0, w, h)
      c.lineWidth = 3
      c.strokeStyle = '#ffffffc7'
      c.strokeRect(7, 7, w - 14, h - 14)
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.fillStyle = '#dbf7fd'
      c.font = 'bold 67px "DIN Alternate","PingFang SC",sans-serif'
      c.fillText(word, w * 0.42, 67, 531)
      c.beginPath()
      c.moveTo(611, 63)
      c.lineTo(691, 63)
      c.lineTo(691, 46)
      c.lineTo(724, 68)
      c.lineTo(691, 91)
      c.lineTo(691, 73)
      c.lineTo(611, 73)
      c.closePath()
      c.fill()
    })
  )
  return k.own(new T.MeshBasicMaterial({ map, color: 0xcddae8 }))
}
export function services(set: Workshop) {
  const { scene, stage, k, track } = set
  const from = track.at(track.opens).z,
    to = track.at(track.closes).z,
    len = from - to,
    mid = (from + to) * 0.5
  const corridor = group(scene),
    steel = stage.sources.steel
  const iron = foundry(k, 0x6c7b8e, stage.weathering, 1, 0.21)
  const alloy = foundry(k, 0xb9c6ce, stage.weathering, 1, 0.21)
  const tin = foundry(k, 0xae7042, stage.weathering, 1, 0.21)
  const shadow = foundry(k, 0x344453, stage.weathering, 1, 0.21)
  const paintA = enamel(set, 0x0d4897),
    paintB = enamel(set, 0x0c7779),
    paintC = enamel(set, 0x9dafbc)
  const lineA = band(k, '给水  /  W-01', '#0a3670'),
    lineB = band(k, '再生水  /  R-02', '#125752')
  const panel = k.mat(0xadc2d1, 0.67, 0.3, steel)
  const white = k.lit(0xd4f6ff, 4.52),
    lamp = k.lit(0x45ffb4, 3.7)
  const pairs: [number, number, T.Material][] = [
    [1.717, 0.783, paintB],
    [3.848, 0.843, paintA],
    [5.564, 0.448, paintC],
    [6.673, 0.299, paintA]
  ]
  k.box(corridor, panel, 14.48, 0.38, len, 0, 8.11, mid)
  k.box(corridor, shadow, 14.49, 0.344, len, 0, -0.216, mid)
  const supports = new T.Group(),
    frame = new T.Group()
  // Ceiling racks have a second, lower set of orange optical conduits.
  for (const s of [-1, 1]) {
    k.box(corridor, panel, 0.321, 8.27, len, s * 6.944, 4, mid)
    k.box(corridor, iron, 3.53, 0.495, len, 5.445 * s, 0.196, mid)
    k.box(corridor, alloy, 0.128, 0.048, len, 3.72 * s, 0.472, mid)
    for (const [y, r, m] of pairs) {
      k.cyl(corridor, m, r, r, len, 5.09 * s, y, mid, 36, true).rotation.x = pi / 2
      const coupling = group(supports, 5.09 * s, y, 0)
      if (r > 0.5) hexFlange(k, coupling, iron, alloy, r, 0, 12)
      else k.cyl(coupling, alloy, r + 0.091, r + 0.091, 0.186, 0, 0, 0, 14).rotation.x = pi / 2
      k.box(coupling, iron, 2.376, 0.145, 0.393, 0.268 * s, -r - 0.264, 0)
      k.box(coupling, alloy, 2.485, 0.055, 0.419, 0.202 * s, -r - 0.164, 0)
      if (r > 0.5) {
        const label = k.plane(frame, y > 3 ? lineA : lineB, 2.18, 0.386, s * (5.09 - r - 0.027), y, -2.43)
        label.rotation.y = -s * pi * 0.5
        for (const z of [-1, -3.89])
          k.cyl(coupling, tin, r + 0.026, r + 0.026, 0.097, 0, 0, z, 24).rotation.x = pi / 2
      }
    }
    for (const x of [3.973, 6.46]) {
      k.box(supports, iron, 0.11, 7.595, 0.281, x * s, 4.124, 0)
      for (const j of [-1, 1]) k.box(supports, alloy, 0.204, 7.597, 0.069, x * s, 4.124, j * 0.143)
      k.box(supports, shadow, 0.419, 0.306, 0.467, x * s, 0.57, 0)
    }
    k.box(supports, lamp, 0.117, 0.142, 0.362, 3.746 * s, 0.647, 0)
    k.box(supports, shadow, 0.156, 0.292, 0.529, 3.803 * s, 0.612, 0)
    k.box(supports, iron, 1.211, 0.108, 0.318, s * 3.281, 6.43, 0)
    for (let j = 0; j < 6; j++) {
      const x = (2.82 + 0.166 * j) * s
      const color = k.mat([0xdd541e, 0x6e7780, 0xb94921, 0x165672, 0xbd6634, 0x465468][j], 0.28, 0.47)
      k.cyl(corridor, color, 0.071, 0.071, len, x, 6.579, mid, 9, true).rotation.x = pi / 2
      k.cyl(supports, alloy, 0.095, 0.095, 0.133, x, 6.579, 0, 10).rotation.x = pi / 2
    }
    k.box(corridor, iron, 1.147, 0.151, len, 3.266 * s, 6.941, mid)
    for (const j of [-1, 1])
      k.cyl(corridor, tin, 0.088, 0.088, len, (2.081 + 0.163 * j) * s, 7.66, mid, 9, true).rotation.x = pi / 2
    k.box(supports, iron, 0.115, 1.42, 0.158, 2.641 * s, 7.161)
    k.beam(supports, alloy, 0.114, 0.143, v(2.673 * s, 6.451, 0), v(3.674 * s, 7.412, 0))
  }
  k.box(supports, iron, 13.94, 0.223, 0.333, 0, 7.446)
  k.box(supports, alloy, 5.254, 0.185, 0.913, 0, 7.162)
  for (const z of [-1, 1]) k.box(supports, white, 4.873, 0.121, 0.276, 0, 7.061, 0.206 * z)
  for (let i = -7; i <= 7; i++) k.box(supports, iron, 0.027, 0.189, 0.757, i * 0.343, 7.08)
  const stations: T.Matrix4[] = [],
    labels: T.Matrix4[] = []
  for (let z = from; z > to; z -= 5) {
    stations.push(transform(0, 0, z))
    if ((from - z) % 15 === 0 && z - to > 4) labels.push(transform(0, 0, z))
  }
  repeat(k, scene, supports, stations)
  repeat(k, scene, frame, labels)
  k.batch(corridor)
}
