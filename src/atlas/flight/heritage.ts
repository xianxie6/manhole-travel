import * as T from 'three'
import { type Beacons, type Stock, type NumberField, type SceneMaps, surface, v, tau } from './construction'
import { dusk } from './aerial'

// The old quay is lit from the pavement as well as by the sky. Windows,
// services and the mouldings don't all share the same surface or colour.
const masonry =
  dusk +
  `
uniform sampler2D arcade,wallBlock;
void main(){
  vec3 n=normalize(N);
  vec3 ray=normalize(pos-cameraPosition);
  float broad=step(.55,abs(n.x));
  float wd=mix(extent.x,extent.z,broad);
  float seed=hash21(floor(extent.xz+.491));
  float nBay=clamp(floor(wd/4.52+.6),2.,14.);
  float floorCount=clamp(floor(extent.y/4.46+.56),1.,12.);
  vec2 g=st*vec2(nBay,floorCount);
  vec2 cell=floor(g),f=fract(g);
  vec2 uv=f-.5;
  vec2 blockUV=vec2((pos.z+pos.x)*.208,pos.y*.231);
  vec3 block=texture2D(wallBlock,blockUV).rgb;
  vec3 face=texture2D(arcade,vec2(g.x*.1778,1.-g.y*.229)).rgb;
  float variation=hash21(cell+floor(extent.xz));
  float atrium=smoothstep(.764,.854,variation);
  float spandrel=(1.-smoothstep(.22,.30,abs(uv.x)))*(1.-smoothstep(.31,.389,abs(uv.y)));
  vec3 c=face*(C*1.31+.12)*(block*.51+.618);
  float top=step(.62,abs(n.y));
  c=mix(c,block*C*1.07,top);
  float sun=visibility(pos,n);
  float key=max(0.,dot(n,keyAxis))*sun;
  float ao=smoothstep(-.1,6.,pos.y);
  vec3 body=c*(vec3(.347,.399,.526)+vec3(.857,.575,.292)*key+.2*abs(n.y))*(.53+.47*ao);
  vec3 reflected=mix(vec3(.122,.207,.278),vec3(.836,.487,.238),pow(max(0.,dot(reflect(ray,n),keyAxis)),8.));
  float window=spandrel*(1.-smoothstep(.194,.481,face.g));
  body+=window*(reflected*.36+vec3(1.,.677,.299)*atrium*(.47+variation*.23))*(1.-top);
  // The fittings are pitched upwards from the ledges. Each bay gets a
  // separate pool of light with a narrow occlusion directly under the lip.
  float h=mod(pos.y+1.433,10.48);
  float shaft=pow(max(.0,.5+.5*cos(g.x*6.283)),1.+(9.-h)*.045);
  float uplight=(.21+.84*shaft)*(.31+.75*exp(-h*.2));
  float cornice=1.-smoothstep(.04,2.8,(1.-st.y)*extent.y);
  vec3 tungsten=vec3(1.,.533,.198);
  float intensity=(.628+.894*seed)*(.41+.58*max(0.,n.x+.21*n.z));
  body+=tungsten*c*(.07+uplight*1.52+cornice*.833)*intensity*(1.-top);
  body+=vec3(.052,.045,.033)*window;
  gl_FragColor=vec4(air(body),1.);
}`

const cast =
  dusk +
  `
uniform sampler2D wallBlock;
void main(){
  vec3 n=normalize(N);
  vec3 ashlar=triPlanar(wallBlock,pos*.196,n);
  vec3 rough=triPlanar(basalt,pos*.73,n);
  vec3 bronze=triPlanar(steel,pos*.071,n);
  float copper=step(1.04*C.r,C.g);
  float sun=visibility(pos,n);
  vec3 normal=emboss(pos,n,(ashlar.g*.061+rough.r*.064+bronze.b*.041),.65);
  vec3 eye=normalize(pos-cameraPosition);
  float rim=pow(1.-abs(dot(eye,normal)),3.);
  vec3 reflected=reflect(eye,normal);
  float shine=pow(max(0.,dot(reflected,keyAxis)),18.);
  float hit=max(0.,dot(normal,keyAxis))*sun;
  vec3 base=mix(ashlar*1.28,bronze*1.24+rough*.38,copper);
  vec3 c=C*base*(vec3(.39,.452,.552)+vec3(.821,.632,.456)*hit+.25*n.y);
  c+=sun*vec3(.871,.585,.323)*shine*(.27+.34*copper);
  c+=rim*vec3(.26,.334,.424)*(.29+.54*copper);
  float ledge=exp(-.19*abs(mod(pos.y-6.3,19.)-1.));
  c+=vec3(.53,.317,.124)*(.26+.68*ledge)*(.73+.27*n.x)*(.81-.49*copper);
  // Cool zinc crowns and warm limestone blocks have different roughness.
  float oxide=smoothstep(.52,.882,bronze.r*.76+rough.g*.441);
  c*=mix(vec3(1.),mix(vec3(.628,.912,.958),vec3(.476,1.146,1.149),oxide),copper*.674);
  c+=vec3(.248,.319,.366)*copper*rim*rim*(.26+.67*oxide);
  gl_FragColor=vec4(air(c),1.);
}`

export function trim(b: Stock, maps: SceneMaps, time: NumberField) {
  const extras = {
    arcade: { value: maps.arcade ?? maps.curtain },
    wallBlock: { value: maps.courses ?? maps.bluestone }
  }
  return {
    facade: surface(b.kit, maps, time, masonry, extras),
    carved: surface(b.kit, maps, time, cast, extras)
  }
}

// The lens skims the copper caps at the edge of the bank. Rib positions
// follow the ellipse, including where the sphere disappears into its drum.
export function cupola(b: Stock, masonry: T.Material, axis: T.Vector3, scale = 1, small = false) {
  const p = (y: number, x = 0, z = 0) => axis.clone().add(v(x * scale, y * scale, z * scale))
  const band = (color: number, width: number, h: number, y: number, depth = width) =>
    b.box(color, width * scale, h * scale, depth * scale, p(y), 0, masonry)
  const dark = 0x695848,
    sand = 0xcdb896,
    copper = small ? 0x715745 : 0x4b675d
  band(dark, 10.12, 0.31, 0.56)
  band(sand, 9.684, 0.41, 0.897)
  band(dark, 9.88, 0.236, 4.823)
  band(sand, 10.29, 0.391, 5.124)
  for (const s of [-1, 1]) {
    for (const a of [-1, 1]) {
      b.box(sand, 0.58 * scale, 3.661 * scale, 0.58 * scale, p(2.918, s * 4.504, a * 4.772), 0, masonry)
    }
    for (const off of [-2.44, 0, 2.44]) {
      const loc = (y: number, r: number) => p(y, off, r * s)
      b.box(0x41392e, 1.657 * scale, 2.784 * scale, 0.13 * scale, loc(2.95, 4.972), 0, masonry)
      b.box(0xb88450, 1.32 * scale, 2.48 * scale, 0.112 * scale, loc(2.95, 5.045))
      for (let j = 0; j < 4; j++)
        b.box(dark, 1.351 * scale, 0.077 * scale, 0.139 * scale, loc(2.01 + j * 0.576, 5.116), 0, masonry)
      b.box(dark, 0.096 * scale, 2.527 * scale, 0.145 * scale, loc(2.95, 5.114))
      b.box(sand, 2.01 * scale, 0.198 * scale, 0.432 * scale, loc(1.467, 5.103), 0, masonry)
    }
  }
  for (const [y, r, dy] of [
    [5.33, 4.94, 0.43],
    [5.76, 4.69, 0.18],
    [8.99, 1.704, 0.195],
    [9.16, 1.084, 0.278]
  ])
    b.bar(y === 5.76 ? dark : sand, r * scale, p(y), p(y + dy), 24, masonry)
  b.ball(copper, p(5.677), 4.58 * scale, 3.517 * scale, 4.587 * scale, 24, masonry)
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14
    const q = (n: number) => {
      const r = 4.618 * Math.cos(n * 0.197)
      return p(5.689 + 3.575 * Math.sin(n * 0.197), r * Math.cos(a), r * Math.sin(a))
    }
    for (let n = 0; n < 7; n++) b.bar(i % 2 ? 0x8c815c : 0x75624a, 0.069 * scale, q(n), q(n + 1), 5, masonry)
  }
  b.bar(0xa38657, 0.367 * scale, p(9.164), p(9.954), 8, masonry)
  b.ball(0xcfa262, p(9.997), 0.431 * scale, 0.436 * scale, 0.431 * scale, 9, masonry)
  b.bar(0x9d8058, 0.083 * scale, p(10.14), p(12.273), 6, masonry)
}

export function frontage(
  b: Stock,
  bulbs: Beacons,
  mat: ReturnType<typeof trim>,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  i: number
) {
  const style = (i + 15) % 4
  const ashlar = [0xc4a67c, 0xc4b297, 0xbab1a7, 0xae8972][style]
  const limestone = 0xd9c5a8
  const dark = 0x665040
  const cap = 0x957760
  const stone = mat.carved
  const front = x + w * 0.5
  const gateway = i === 2 || i === -1 || i === -3
  const near = i > -6 && i < 7
  const count = gateway ? 10 : style === 1 ? 8 : 12
  const module = d / count
  const deck = h - 3.45
  b.box(ashlar, w, h, d, v(x, h * 0.5, z), 0, mat.facade)
  for (const [y, extra, t, color] of [
    [0.77, 1.22, 1.18, cap],
    [6.6, 1.127, 0.71, limestone],
    [deck, 1.79, 0.64, ashlar],
    [h, 1.46, 0.71, limestone]
  ]) {
    b.box(color, w + extra, t, d + extra, v(x, y, z), 0, stone)
    if (near) {
      b.box(dark, w + extra + 0.083, t * 0.151, d + extra + 0.083, v(x, y - t * 0.578, z), 0, stone)
      b.box(cap, w + extra + 0.577, t * 0.27, d + extra + 0.577, v(x, y + t * 0.39, z), 0, stone)
    }
  }
  if (!gateway && (i < -4 || i > 6)) {
    b.box(ashlar, w * 0.61, 2.91, d * 0.46, v(x - 2, h + 1.43, z), 0, mat.facade)
    b.box(0x716661, w * 0.63, 0.61, d * 0.483, v(x - 2, h + 3.12, z), 0, stone)
  }
  for (const side of [-1, 1]) {
    const p = v(x, h - 0.68, z + side * (0.5 * d + 0.826))
    b.box(0xbd8b5a, w + 1.73, 0.37, 0.281, p, 0, stone)
    for (let q = 0; q < 8; q++)
      bulbs.add(p.clone().add(v(w * (q / 8 - 0.422), 0.16, side * 0.31)), 7.03, 0xffb362, 0.59)
    if (near) {
      b.box(ashlar, w * 0.958, h * 0.767, 2.31, v(x, h * 0.44, z + side * (d * 0.5 + 0.495)), 0, mat.facade)
      for (let j = -4; j <= 4; j++) {
        const u = x + j * w * 0.104
        b.box(cap, 0.65, deck - 6.4, 0.6, v(u, (deck + 6.4) * 0.5, z + side * (d * 0.5 + 1.71)), 0, stone)
        b.box(limestone, 1.061, 0.7, 0.87, v(u, deck - 0.51, z + side * (d * 0.5 + 1.849)), 0, stone)
      }
    }
  }
  for (let j = 0; j <= count; j++) {
    const a = z + module * (j - count / 2)
    const capital = v(front + 0.79, deck - 0.72, a)
    const root = v(front + 0.79, 7.22, a)
    const onWing = j < 2 || j > count - 2
    if (gateway || (style === 1 && !onWing))
      b.bar(ashlar, onWing ? 0.756 : 0.585, root, capital, near ? 12 : 6, stone)
    else
      b.box(
        onWing ? limestone : cap,
        style === 0 ? 1.93 : 1.39,
        deck - 6.384,
        onWing ? 1.478 : 0.67,
        v(front + 0.486, (deck + 6.4) / 2, a),
        0,
        stone
      )
    if (near) {
      b.box(limestone, 1.76, 0.63, 1.53, capital, 0, stone)
      b.box(dark, 1.428, 0.18, 1.38, capital.clone().add(v(0, -0.35, 0)), 0, stone)
      b.box(ashlar, 1.73, 0.636, 1.79, root, 0, stone)
      b.box(cap, 1.38, 6.03, 1.269, v(front + 0.51, 3.241, a), 0, stone)
      if (gateway && j < count) {
        const door = (step: number) => {
          const u = (step * Math.PI) / 9
          return v(
            front + 0.917,
            3.82 + Math.sin(u) * module * 0.39,
            a + module * 0.5 + Math.cos(u) * module * 0.424
          )
        }
        for (let e = 0; e < 9; e++) b.beam(e === 4 ? limestone : cap, 0.411, 0.374, door(e), door(e + 1), stone)
        b.box(0x614938, 2.71, 0.248, module * 0.733, v(front + 1.354, 3.312, a + module * 0.5), 0, stone)
      }
      for (const y of [6.14, deck - 0.44]) {
        b.box(0xe4cfad, 0.84, 0.62, 0.887, v(front + 1.418, y, a), 0, stone)
        b.box(0x845738, 1.257, 0.19, 0.972, v(front + 1.264, y - 0.37, a), 0, stone)
      }
    }
    bulbs.add(v(front + 1.64, 7.375, a), 7.6, 0xffa350, 0.716)
    if (j % 2 === 0) bulbs.add(v(front + 1.425, h - 0.917, a), 10.6, 0xffac54, 0.872)
  }
  // Corner pavilions give the smaller lots independent silhouettes.
  if (near && style === 0 && !gateway)
    for (const dir of [-1, 1]) {
      const p = v(front - 5, h + 2.6, z + dir * (d * 0.5 - 5.9))
      b.box(ashlar, 9.4, 5.126, 9.8, p, 0, mat.facade)
      cupola(b, stone, v(p.x, h, p.z))
    }
  if (i === -3 || i === 4 || i === -8) {
    const rise = i === -3 ? 39 : 17
    const u = front - 16.5
    const centre = (y: number) => v(u, h + y, z)
    const copper = 0x447066
    b.box(ashlar, 23, rise, 25, centre(rise * 0.5), 0, mat.facade)
    for (const side of [-1, 1])
      for (const wall of [-1, 1]) {
        const q = centre(rise * 0.472).add(v(11.43 * side, 0, 12.25 * wall))
        b.box(cap, 1.89, rise * 0.925, 2.27, q, 0, stone)
        b.box(limestone, 1.281, rise * 0.926, 1.46, q.clone().add(v(0.515 * side, 0, 0.512 * wall)), 0, stone)
        bulbs.add(q.clone().setY(h + rise * 0.89), 10.3, 0xffb269, 0.75)
      }
    for (let p = 0; p < 3; p++)
      b.box(
        p === 1 ? cap : limestone,
        27 - p * 1.46,
        1.01,
        28 - p * 0.96,
        centre(rise - 0.231 + p * 0.91),
        0,
        stone
      )
    const shape = b.kit.shape('copper-pyramid', () => new T.CylinderGeometry(0.097, 1, 1, 4))
    const height = i === -3 ? 22.31 : 10
    b.put(shape, stone, copper, centre(rise + 2 + height * 0.5), v(17.02, height, 17.4), Math.PI * 0.25)
    for (let k = 0; k < 4; k++) {
      const t = (tau * (k + 0.5)) / 4
      const q = centre(rise + 2).add(v(17.12 * Math.sin(t), 0, 17.53 * Math.cos(t)))
      b.bar(
        0x947652,
        0.237,
        q,
        centre(rise + 2 + height).add(v(1.64 * Math.sin(t), 0, 1.661 * Math.cos(t))),
        6,
        stone
      )
    }
    b.bar(0x8b7957, 0.21, centre(rise + height), centre(rise + height + 10), 6, stone)
    bulbs.add(centre(rise + height + 9), 9.4, 0xff7258, 0.68)
  }
}
