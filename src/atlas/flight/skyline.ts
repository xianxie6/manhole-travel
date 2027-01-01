import { dusk } from './aerial'
import * as T from 'three'
import {
  Kit,
  Stock,
  Beacons,
  v,
  tau,
  triangles,
  surface,
  type NumberField,
  type SceneMaps
} from './construction'

import { eastBank } from './pudong'
import { neighbourhoods } from './blocks'
import { glass, facadeMaps } from './glazing'

const structural =
  dusk +
  `
void main(){
 vec3 n=normalize(N),ray=normalize(pos-cameraPosition);
 float key=visibility(pos,n);
 float l=max(0.,dot(n,keyAxis))*key;
 float spec=pow(max(0.,dot(reflect(ray,n),normalize(vec3(-.44,.13,-.9)))),16.);
 float edge=1.-abs(dot(n,ray));
 float s=texture2D(steel,vec2(pos.x+pos.z,pos.y)*.014).r;
 vec3 rgb=C*(vec3(.238,.29,.36)+l*vec3(.91,.68,.43)+.149*edge+.461*s+.129*key);
 rgb+=vec3(1.,.818,.592)*spec*.474*key;
 rgb*=vec3(.761,.818,.917)+key*vec3(.239,.182,.083);
 if(C.r>.94||C.b>.95)rgb=C*1.26;
 gl_FragColor=vec4(air(rgb),1.);
}`
const pearl =
  dusk +
  `
void main(){
 vec3 n=normalize(N),ray=normalize(pos-cameraPosition);
 float fres=pow(max(0.,1.-abs(dot(n,ray))),2.);
 vec2 p=st*vec2(49.,22.);
 vec2 panels=vec2(p.x+p.y,p.x-p.y);
 vec2 cell=fract(panels);
 float fade=1.-smoothstep(.21,1.54,length(fwidth(panels)));
 float etch=(1.-smoothstep(.012,.134,min(cell.x,cell.y)))*fade;
 float tint=hash21(floor(panels));
 vec3 reflectance=reflect(ray,n);
 float gleam=pow(max(0.,dot(reflectance,normalize(vec3(.265,.211,-.895)))),15.);
 float sky=smoothstep(-.076,.382,reflectance.y);
 float height=smoothstep(.036,.68,n.y);
 vec3 color=mix(vec3(.112,.042,.055),vec3(.612,.182,.22),.22+height*.63);
 color+=vec3(.611,.445,.321)*etch*(.23+.46*fres);
 color+=vec3(.277,.34,.454)*fres+vec3(.78,.486,.218)*gleam;
 color+=mix(vec3(.11,.012,.036),vec3(.196,.162,.226),sky)*(.48+.45*tint*fade);
 color+=vec3(.397,.128,.067)*exp(-abs(n.y+.333)*10.76);
 color+=vec3(.401,.172,.084)*exp(-abs(reflectance.y)*13.);
 color*=.947+.114*tint*fade;
 gl_FragColor=vec4(air(color),1.);
}`

export function buildings(k: Kit, scene: T.Scene, maps: SceneMaps, time: NumberField, bulbs: Beacons) {
  const pane = surface(k, maps, time, glass, facadeMaps(maps))
  const body = surface(k, maps, time, structural)
  const shell = surface(k, maps, time, pearl)
  const b = new Stock(k, body)
  neighbourhoods(b, bulbs, maps, time, pane)
  eastBank(b, bulbs, maps, time, pane)

  // Oriental Pearl. Three inclined struts, twin observation decks and antenna.
  const p = (y: number, a = 0, r = 0) => v(528 + Math.sin(a) * r, y, -372 + Math.cos(a) * r)
  for (let j = 0; j < 3; j++) {
    const a = (tau * j) / 3
    b.bar(0xbebec3, 6.3, p(0, a, 11), p(312, a, 11), 10)
    b.bar(0xc3866b, 6.8, p(0, a, 68), p(92, a, 15), 10)
    b.bar(0xe08b62, 1.33, p(0, a, 73), p(86, a, 22))
    b.bar(0x8b7477, 1.18, p(0, a, 62), p(89, a, 9))
    for (let ring = 1; ring < 12; ring++) {
      const y = ring * 6.75,
        rad = 68 - (53 * y) / 92
      const axis = p(92, a, 15)
        .sub(p(0, a, 68))
        .normalize()
      b.bar(0x6b5859, 7.07, p(y, a, rad), p(y, a, rad).addScaledVector(axis, 0.513))
    }
    for (let j = 0; j < 6; j++) {
      const y = 131 + 20.3 * j
      b.bar(0x8d7772, 0.62, p(y, a, 16), p(y + 20, a + tau / 3, 16))
      b.bar(0x8d7772, 0.62, p(y, a, 16), p(y, a + tau / 3, 16))
    }
    for (let l = 0; l < 9; l++) {
      const y = 132 + l * 12
      b.box(0xac9684, 4.15, 7.33, 3.3, p(y, a, 17.3), a)
    }
    b.bar(0xe0ac7a, 0.746, p(128, a, 16), p(252, a, 16))
  }
  for (const [y, r] of [
    [92, 43],
    [267, 33],
    [337, 11]
  ]) {
    b.ball(0x972c47, p(y), r, r, r, 30, shell)
    for (const dy of [-0.531, -0.363, 0.309]) {
      const h = r * dy
      const dia = r * Math.sqrt(1 - dy * dy)
      b.bar(0x78555b, dia * 1.062, p(y + h - r * 0.069), p(y + h + r * 0.054), 48)
      b.bar(0x452c39, dia * 1.063, p(y + h - r * 0.042), p(y + h + r * 0.045), 48)
      b.bar(0xf6b182, dia * 1.072, p(y + h - r * 0.043), p(y + h - r * 0.022), 48)
      if (r > 16)
        for (let j = 0; j < 38; j++) {
          const u = (tau * j) / 38
          const point = (t: number) => p(y + h + t, u, dia * 1.063)
          b.bar(0xa89a89, 0.281, point(-r * 0.045), point(r * 0.052), 5)
          if ((j + Math.round(y * dy)) % 7 !== 0) b.box(0xf4c696, dia * 0.114, 0.819, 0.237, point(0), u)
        }
    }
    for (let j = 0; j < 18; j++) bulbs.add(p(y - r * 0.3, (tau * j) / 18, r), r * 0.56, 0xff7c5d, 0.28)
  }
  for (const [y, h, r] of [
    [290, 45, 9],
    [337, 44, 4.73],
    [381, 28, 2.67],
    [409, 24, 1.04]
  ]) {
    b.bar(0xd1c5b8, r, p(y), p(y + h))
    b.bar(0xdf453e, r * 1.09, p(y + h * 0.5), p(y + h * 0.74))
    bulbs.add(p(y + h), 18, 0xf52b1f, 0.93)
  }

  // The foot of the tower rests on a tiered podium. A smaller sequence
  // of red spheres is suspended between the three central concrete shafts.
  for (let j = 0; j < 5; j++) {
    const y = 133 + j * 23.9
    b.ball(0x952348, p(y), 13.2, 9.6, 13.2, 14, shell)
    b.bar(0xe8ac71, 13.7, p(y - 3.22), p(y - 1.81), 16)
  }
  for (const [y, r, height] of [
    [0, 78, 4],
    [4, 57, 6],
    [10, 43, 4]
  ]) {
    b.bar(0x493636, r, p(y), p(y + height), 32)
    b.bar(0xffad53, r + 0.55, p(y + height - 1.57), p(y + height - 0.85), 32)
    for (let i = 0; i < 29; i++) {
      const a = (tau * i) / 29
      b.bar(0x8d6753, 1.14, p(y, a, r), p(y + height, a, r), 5)
      bulbs.add(p(y + height - 1.4, a + 0.07, r + 1.3), 21, 0xff9833, 0.84)
    }
  }

  // Jin Mao's stepped crown.
  let h = 0
  for (let i = 0; i < 11; i++) {
    const r = 49 - i * 3.49,
      dy = 52 - i * 3.9
    const q = v(805, h + dy * 0.5, -267)
    b.box(0x756971, r * 1.93, dy, r * 1.7, q, 0.52, pane)
    b.box(0x776d63, r * 1.93, dy, r * 1.7, q, -0.07, pane)
    b.box(0xd7a076, r * 1.96, 1.34, r * 1.72, v(q.x, h + dy, q.z), 0.52)
    h += dy
  }
  b.bar(0xc9afa1, 1.11, v(805, h, -267), v(805, h + 43, -267))
  bulbs.add(v(805, h + 43, -267), 30, 0xffdb87)
  // SWFC has a real void below the top chord. There is sky through it.
  const tower = (u: number, y: number, w = 0) => v(953 + u * 0.59 + w * 0.807, y, -217 + u * 0.807 - w * 0.59)
  const rot = -0.94
  b.box(0x425874, 93, 372, 59, tower(0, 186), rot, pane)
  for (const s of [-1, 1]) {
    b.box(0x516885, 13, 48, 59, tower(40 * s, 396), rot, pane)
    b.bar(0x92c7ff, 1.24, tower(47 * s, 0, -30), tower(47 * s, 426, -30))
    b.bar(0x97d8ff, 2.37, tower(33 * s, 417, -30), tower(24 * s, 372, -30))
  }
  for (const y of [372, 421]) {
    b.box(0x6593cf, 94, 7, 60, tower(0, y), rot)
    b.box(0x88c4ff, 94, 2, 2, tower(0, y, -31), rot)
  }
  // Twisting rounded triangular floor plates. Same parametric edge for the
  // curtain wall, crown light and the corner mullions.
  const edge = (i: number, t: number) => {
    const a = i * tau
    const rad = (67 - 26 * t) * (1 + 0.101 * Math.sin(a * 3))
    const u = a + 2.11 * t
    return v(999 + rad * Math.cos(u), 483 * t, -124 + rad * Math.sin(u))
  }
  const coords: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (let j = 0; j <= 41; j++) {
    for (let i = 0; i <= 36; i++) {
      const a = coords.length / 3
      coords.push(...edge(i / 36, j / 41).toArray())
      uv.push(i / 36, j / 41)
      if (j * i) idx.push(a - 38, a - 1, a, a, a - 37, a - 38)
      if ((i % 12 === 3 && j && j % 2 === 0) || (i && j === 41)) {
        const start = j === 41 ? edge((i - 1) / 36, 1) : edge(i / 36, (j - 2) / 41)
        b.bar(j === 41 ? 0x6ba3cb : 0x9fb2bd, 1.18, start, edge(i / 36, j / 41), 5)
      }
    }
  }
  const skin = k.own(triangles(coords, uv, idx))
  skin.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      coords.map((_, i) => [0.26, 0.35, 0.467][i % 3]),
      3
    )
  )
  const mat = surface(k, maps, time, glass, facadeMaps(maps), { vertexColors: true })
  scene.add(new T.Mesh(skin, mat))
  for (let i = 2; i <= 120; i++) {
    const u = i / 120
    if (i < 109 && i % 8 > 0) continue
    for (let j = 0; j < 24; j++)
      b.bar(i < 109 ? 0x969fa7 : 0x739afa, i < 109 ? 0.69 : 0.51, edge(j / 24, u), edge((j + 1) / 24, u), 4)
  }
  b.bar(0x517fcc, 40, v(999, 477, -124), v(999, 482, -124), 24)
  bulbs.add(v(999, 484, -124), 24, 0x8eb5ff, 0.92)
  b.bake(scene)
  return { pane, body }
}
