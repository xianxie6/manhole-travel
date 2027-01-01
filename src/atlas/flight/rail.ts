import * as T from 'three'
import {
  Stock,
  Survey,
  Beacons,
  Kit,
  group,
  v,
  tau,
  triangles,
  random,
  surface,
  type NumberField,
  type SceneMaps
} from './construction'

const light = 0xffe2a5,
  bolt = 0x949494,
  rail = 0xffbc31,
  brace = 0x546271,
  frame = 0x333e50
const flange = [
  [0.985, -0.07],
  [1.024, -0.065],
  [1.028, -0.042],
  [1.087, -0.038],
  [1.106, -0.028],
  [1.106, -0.002],
  [1.08, 0],
  [1.106, 0.003],
  [1.106, 0.027],
  [1.095, 0.038],
  [1.03, 0.042],
  [1.021, 0.073],
  [0.987, 0.077]
]
const weld = [
  [0.992, -0.021],
  [1.009, -0.014],
  [1.01, 0.014],
  [0.992, 0.021]
]

// The first quarter wraps round the inspection railway. At the far end the line
// climbs back up across the valley, meeting the actual projected city pin.
const trunk = [
  [-16, -5.91, 5],
  [-8.45, -6.1, -5],
  [-4.08, -7.44, -14],
  [4.7, -10.8, -31],
  [13, -14, -52],
  [16, -16, -82],
  [22, -14, -113],
  [61, -13, -160],
  [114, -3, -204],
  [139, 5, -244],
  [177, 18, -322],
  [300, 67, -551],
  [540, 150, -940]
]
const air = `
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
`
const steel = `
uniform float hull;
${air}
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
}`
const basalt = `
${air}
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
}`

function escarpments(k: Kit, scene: T.Scene, m: T.Material) {
  const rng = random(97531)
  const ridges = [
    [
      [-39, -7, 5],
      [-48, 2, -25],
      [-42, 8, -48],
      [-65, 12, -75],
      [-46, -1, -117],
      [-19, -5, -167],
      [7, -8, -186],
      [26, -5, -235]
    ],
    [
      [15, -23, 0],
      [35, -33, -14],
      [41, -38, -51],
      [58, -30, -82],
      [78, -25, -106],
      [138, -20, -143],
      [152, -17, -180],
      [228, -1, -203]
    ],
    [
      [-196, 19, -135],
      [-131, 8, -138],
      [-89, 1, -163],
      [-24, 3, -199],
      [44, -9, -212],
      [75, -22, -250],
      [126, -41, -270],
      [170, -28, -330]
    ],
    [
      [26, -34, -23],
      [43, -44, -66],
      [45, -28, -94],
      [106, -37, -106],
      [175, -64, -140],
      [305, -87, -218]
    ],
    [
      [-61, -57, -47],
      [-21, -46, -56],
      [1, -42, -92],
      [28, -52, -125],
      [54, -66, -136],
      [88, -90, -191]
    ]
  ]
  ridges.forEach((path, index) => {
    const line = new Survey(path),
      n = index < 3 ? 320 : 151
    const coords: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        pit = 1.8 * Math.sin(i * 0.137) + 0.84 * Math.sin(i * 0.41) + 0.35 * Math.sin(i * 0.98)
      const { p, x } = line.sample(t * line.length)

      for (let j = -12; j <= 12; j++) {
        const a = Math.abs(j) / 12
        const level = 1 - a
        const rock =
          Math.sin(i * 0.182 + j * 0.153) +
          Math.cos(i * 0.359 - j * 0.48) * 0.59 +
          Math.sin(i * 1.7 + j * 0.232) * 0.33
        const side = Math.sign(j) * (Math.sqrt(a) * 5 + a * 11 + 2 * rock + 2.1 * rng()) + 2.1 * pit
        const pos = p.clone().addScaledVector(x, side)
        pos.y += pit + rock * 1.79 - 0.88 * rng() - a ** 1.87 * (101 + 45 * rng())
        const id = coords.length / 3
        coords.push(...pos.toArray())
        uv.push(t, level)
        if (i && j > -12) indices.push(id - 26, id - 25, id, id, id - 1, id - 26)
      }
    }
    const geo = k.own(triangles(coords, uv, indices))
    const wall = new T.Mesh(geo, m)
    scene.add(wall)
  })
}

function collar(batch: Stock, axis: ReturnType<Survey['sample']>, r: number, quality: number) {
  const { p, a, x, y } = axis
  batch.collar(0x47505c, p, a, r, flange, quality > 0 ? 64 : 24)
  if (quality <= 0) return
  const count = quality === 2 ? 32 : 18
  for (let i = 0; i < count; i++) {
    const s = ((i + 0.28) * tau) / count
    const b = p
      .clone()
      .addScaledVector(x, Math.cos(s) * r * 1.061)
      .addScaledVector(y, Math.sin(s) * r * 1.061)
    const lo = b.clone().addScaledVector(a, -0.036 * r),
      hi = b.clone().addScaledVector(a, -0.066 * r)
    if (quality === 2) batch.bar(0x33363d, 0.031 * r, lo, lo.clone().addScaledVector(a, -0.012 * r), 14)
    batch.bar(bolt, 0.024 * r, lo, hi, 6)
    if (quality === 2) batch.bar(0x525662, 0.014 * r, hi, hi.clone().addScaledVector(a, -0.004 * r), 10)
  }
}

function trestle(batch: Stock, route: Survey, d: number, dx: number) {
  const at = route.sample(d)
  const base = at.xyz(dx, -5.6)
  const depth = 106
  for (const x of [-2.8, 2.8]) {
    const a = base.clone().addScaledVector(at.x, x)
    const b = a.clone().add(v(x * 1.3, -depth, 0))
    batch.beam(frame, 0.93, 1.32, a, b)
    batch.beam(brace, 0.48, 0.48, a.clone().add(v(0, -14, 0)), at.xyz(dx, -5.9, x * 2.53))
  }
  batch.beam(brace, 2, 1.21, at.xyz(dx - 4, -5.98), at.xyz(dx + 4, -5.98))
  for (const x of [-2.5, 0, 2.5]) batch.beam(frame, 0.79, 1.32, at.xyz(dx + x, -5.87), at.xyz(dx + x, 0))
  for (let h = 10; h < depth - 10; h += 11) {
    const r = 3 + h * 0.03,
      left = h % 2 ? 1 : -1
    batch.beam(
      brace,
      0.45,
      0.48,
      base
        .clone()
        .addScaledVector(at.x, -r * left)
        .add(v(0, -h, 0)),
      base
        .clone()
        .addScaledVector(at.x, r * left)
        .add(v(0, -h + 11, 0))
    )
    batch.beam(
      brace,
      0.63,
      0.6,
      base
        .clone()
        .addScaledVector(at.x, -r)
        .add(v(0, -h, 0)),
      base
        .clone()
        .addScaledVector(at.x, r)
        .add(v(0, -h, 0))
    )
  }
}

function railBed(batch: Stock, lamps: Beacons, route: Survey, lights: T.Material) {
  const road = 5.92
  const pt = (d: number, x = 0, y = 0) => route.sample(d).xyz(road + x, y - 0.03)
  for (let i = 0; i < 388; i += 2) {
    batch.beam(brace, 2.81, 0.52, pt(i, 0, -0.316), pt(i + 2.03, 0, -0.316))
    for (let sign of [-1, 1]) {
      batch.beam(0x212939, 0.189, 0.71, pt(i, sign * 1.286, -0.37), pt(i + 2.07, sign * 1.286, -0.37))
      batch.beam(bolt, 0.093, 0.133, pt(i, sign * 0.659, 0.035), pt(i + 2.04, sign * 0.659, 0.035))
      if (i < 184) {
        batch.bar(rail, 0.042, pt(i, sign * 1.32), pt(i, sign * 1.32, 0.94), 6)
        for (const y of [0.38, 0.92])
          batch.bar(rail, 0.036, pt(i, sign * 1.32, y), pt(i + 2.07, sign * 1.32, y), 6)
      }
    }
    if (i < 72) {
      for (let b = i; b < i + 1.99; b += 0.243)
        batch.beam(0x1b2432, 0.063, 0.051, pt(b, -1.27, 0), pt(b, 1.27, 0))
    }
    if ((i + 4) % 12 === 0) {
      const top = pt(i, -1.334, 2.04)
      batch.bar(frame, 0.083, pt(i, -1.334, -0.5), top)
      batch.box(0x34363b, 0.62, 0.32, 0.31, top)
      batch.box(light, 0.58, 0.158, 0.329, top.clone().add(v(0, -0.04, 0.011)), 0, lights)
      lamps.add(top.clone().add(v(0.1, 0, 0.21)), 5.41, 0xffab5c, 0.95)
      batch.beam(brace, 1.08, 0.68, pt(i, 1.81, -0.73), pt(i, -10.1, -0.73))
      batch.beam(brace, 0.41, 0.51, pt(i, 1.52, -0.67), pt(i, -5.51, -6.12))
    }
    if (i % 24 === 0) trestle(batch, route, i, 2.28)
  }
}

function inspection(k: Kit, scene: T.Scene, m: T.Material, lightM: T.Material, path: Survey) {
  const car = group(scene)
  const metal = new Stock(k, m)
  const lamps = new Beacons()
  metal.box(0x242729, 2, 0.47, 4.69, v(0, 0.5, 0))
  metal.box(0xe49729, 1.95, 1.76, 4.37, v(0, 1.461, 0))
  metal.box(0x232e38, 2, 0.69, 4.42, v(0, 1.88, 0))
  metal.box(0x555a5c, 2.06, 0.17, 4.56, v(0, 2.32, 0))
  metal.box(0x273542, 1.32, 0.206, 1.64, v(0, 2.49, -0.331))
  metal.box(0xe8ad42, 0.104, 0.86, 4.47, v(0, 1.88, 0))
  metal.box(0x101318, 2.13, 0.19, 4.69, v(0, 0.646, 0))
  metal.box(0xf09a3b, 1.912, 0.176, 4.51, v(0, 1.381, 0))
  metal.box(0xfad16a, 1.24, 0.176, 0.22, v(0, 2.45, 1.91), 0, lightM)
  metal.box(0x151924, 1.02, 0.326, 0.125, v(0, 0.99, 2.175))
  for (let i = 0; i < 3; i++) metal.box(0x9ea3a9, 0.83, 0.041, 0.094, v(0, 0.88 + 0.099 * i, 2.209))
  for (const x of [-1, 1]) {
    metal.bar(0x19161c, 0.05, v(x * 0.61, 2.21, 2.265), v(x * 0.39, 1.55, 2.265))
    metal.box(0xffcd69, 0.1, 0.12, 0.125, v(x * 0.853, 2.295, 2.206), 0, lightM)
    metal.box(0xe78e21, 0.12, 0.74, 0.13, v(x * 0.87, 1.85, 2.197))
  }
  for (let s of [-1, 1]) {
    for (let j = -2; j <= 2; j++) metal.box(0xe7a941, 2.026, 0.746, 0.071, v(0, 1.891, j * 0.949))
    for (let z of [-1.45, 1.45]) metal.bar(0x111924, 0.282, v(s * 0.52, 0.334, z), v(s * 1.047, 0.334, z), 12)
    metal.box(0xfff4db, 0.38, 0.203, 0.071, v(0.61 * s, 1.06, 2.193), 0, lightM)
    lamps.add(v(0.62 * s, 1.06, 2.263), 3.73, 0xffb34d, 1.81)
    lamps.add(v(0.79 * s, 2.32, 1.72), 2.4, 0xffcf88, 0.92)
    lamps.add(v(s * 0.65, 1.06, -2.256), 2.1, 0xff5429, 1)
  }
  metal.bake(car)
  lamps.bake(k, car)
  let start = -1,
    previous = -1
  return (time: number) => {
    if (start < 0 || time - previous > 1 || time < previous) start = time
    previous = time
    // Re-enter on the far side of the estuary after passing below the lens.
    const d = 46.9 - 3.49 * (time - start) + Math.floor((time - start + 46.36) / 59) * 205.91
    car.visible = d > 3.4
    const { a, xyz } = path.sample(d)
    car.position.copy(xyz(5.92, 0.03))
    car.quaternion.setFromUnitVectors(v(0, 0, 1), a.negate())
  }
}

// The same flange and support profiles appear once more as a foreground
// silhouette when the camera breaks through the lower cloud bank.
export function crossing(k: Kit, scene: T.Scene, maps: SceneMaps, time: NumberField) {
  const run = new Survey([
    [-511, 326, 776],
    [-254, 261, 411],
    [-192, 248, 268],
    [-141, 268, 193],
    [-70, 314, 81],
    [172, 606, -251],
    [431, 791, -551]
  ])
  const metal = surface(
    k,
    maps,
    time,
    `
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
    }`
  )
  const b = new Stock(k, metal)
  const beacon = new Beacons()
  run.run(k, scene, metal, 22.8, 130, 48)
  run.run(k, scene, metal, 1.456, 120, 10, 11.67, -22.14)
  run.run(k, scene, metal, 2.14, 141, 14, 21.3, 11.2)
  run.run(k, scene, metal, 1.272, 141, 10, 23.7, -4.071)
  for (let d = 51; d < run.length - 47; d += 46) {
    const loc = run.sample(d)
    collar(b, loc, 22.8, d > 338 && d < 783 ? 2 : 1)
    const next = run.sample(d + 46)
    b.beam(0x51484a, 4.21, 2.67, loc.xyz(0, -25), next.xyz(0, -25))
    b.beam(0x51484a, 2.13, 1.64, loc.xyz(9, -25), next.xyz(9, -25))
    b.beam(0x51484a, 2.19, 1.38, loc.xyz(0, -25), loc.xyz(10, -25))
    beacon.add(loc.xyz(9, -26.69), 17.6, 0xffb349, 0.971)
    for (const h of [-9, 4, 8.6, 15]) {
      b.beam(0x445669, 0.82, 1.177, loc.xyz(25.77, h), next.xyz(25.77, h))
      b.beam(0xb69452, 0.86, 0.96, loc.xyz(20, h), loc.xyz(26, h))
    }
    for (let j = 0; j < 5; j++) {
      const a = run.sample(d + j * 9.2),
        c = run.sample(d + (j + 1) * 9.2)
      b.beam(frame, 0.573, 0.838, a.xyz(25.79, 3.98), c.xyz(25.79, 8.65))
      b.beam(0xffab48, 0.67, 0.448, a.xyz(25.9, -9.66), c.xyz(25.9, -9.66))
      if (j === 1 || j === 4) beacon.add(a.xyz(26.61, -9.84), 17.77, 0xffa655, 1.27)
    }
    if (d % 184 === 51 && d < 734) {
      const top = loc.xyz(-8, -22.461)
      for (const side of [-1, 1]) {
        const foot = top
          .clone()
          .add(v(side * 16, 0, 0))
          .setY(0)
        b.beam(frame, 6.22, 6.124, foot, top)
        for (let s = 1; s < 9; s++) {
          const left = top.clone().lerp(foot, s * 0.1)
          const right = top.clone().lerp(foot, (s + 1) * 0.1)
          right.x = 2 * top.x - right.x
          b.beam(brace, 1.066, 1.263, left, right)
        }
      }
    }
  }
  b.bake(scene)
  beacon.bake(k, scene)
}

export function flyover(k: Kit, scene: T.Scene, maps: SceneMaps, clock: NumberField) {
  const lighting = { matte: { value: maps.estuaries } }
  const hull = surface(k, maps, clock, steel, { ...lighting, hull: { value: 1 } })
  const metal = surface(k, maps, clock, steel, { ...lighting, hull: { value: 0 } })
  const rock = surface(k, maps, clock, basalt, lighting, { side: T.DoubleSide })
  const lamps = new Beacons()
  const lights = surface(k, maps, clock, 'void main(){gl_FragColor=vec4(C*1.53,1.);}')
  const batch = new Stock(k, metal)
  const path = new Survey(trunk)
  path.run(k, scene, hull, 4, 608, 54)
  path.run(k, scene, hull, 0.351, 170, 12, 4.29, 0.75)
  for (let d = 17.1; d < path.length; d += d > 344 ? 20 : 11) {
    const at = path.sample(d)
    collar(batch, at, 4, d < 60 ? 2 : d < 218 ? 1 : 0)
    if (d < 225) {
      for (let i = 1; i < 3; i++) {
        const { p, a } = path.sample(d + i * 3.58)
        batch.collar(0x586473, p, a, 4, weld, 52)
      }
    }
  }
  railBed(batch, lamps, path, lights)
  // Close transfer pipe below the incoming lens. Its upper contour is
  // parallel to the orbital main as the inspection railway comes into view.
  const lintel = new Survey([
    [-22, -7.46, 8.32],
    [-6, -3.032, 8.5],
    [5.3, 0.284, 8.5],
    [16, 4.04, 8.44],
    [29, 12.49, 7.26]
  ])
  lintel.run(k, scene, hull, 1.311, 66, 36)
  for (const d of [17.4, 24.9, 31.6, 39.2]) {
    const at = lintel.sample(d)
    collar(batch, at, 1.311, 2)
    batch.beam(brace, 0.164, 0.163, at.xyz(0, -1.34), at.xyz(0, -17.4))
  }
  // Cross-line and overpass. The camera threads the two levels as it accelerates.
  for (const [i, points] of [
    [
      [-17, -3, 0],
      [-10, 0.44, -3],
      [-6.1, 4.95, -7],
      [-2.5, 12, -10],
      [11, 21, -16],
      [27, 30, -32]
    ],
    [
      [-99, -19, -84],
      [-44, -17, -119],
      [2, -20, -184],
      [66, -27, -139],
      [136, -46, -82]
    ],
    [
      [-64, 6, -261],
      [-31, -4, -220],
      [9, -18, -197],
      [81, -14, -209],
      [164, -25, -238],
      [239, -29, -261]
    ]
  ].entries()) {
    const branch = new Survey(points)
    const r = [3.17, 2.17, 4.7][i]
    branch.run(k, scene, hull, r, 122, 36)
    for (let d = 13; d < branch.length; d += 12) {
      const pos = branch.sample(d)
      collar(batch, pos, r, d < 56 && i === 0 ? 2 : 0)
      const foot = pos.xyz(0, -r)
      batch.beam(brace, 0.88, 1.3, foot, branch.sample(d + 12).xyz(0, -r))
      lamps.add(foot.clone().add(v(0, -0.57, 0)), 3.33)
      if (i > 0 && d % 36 === 13) trestle(batch, branch, d, 0)
    }
  }
  for (const a of [-1, 1]) {
    const p = v(-7.14 + a * 0.56, -5, -7.2 + a * 1.51)
    batch.beam(brace, 0.525, 0.544, p, p.clone().add(v(1.85, 10.25, -1.12)))
    batch.beam(brace, 0.52, 0.626, p, p.clone().add(v(-1.01, 8.94, 0)))
  }
  escarpments(k, scene, rock)
  batch.bake(scene)
  lamps.bake(k, scene)
  return inspection(k, scene, metal, lights, path)
}
