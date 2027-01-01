import * as T from 'three'
import {
  type Kit,
  Stock,
  Beacons,
  v,
  random,
  group,
  triangles,
  surface,
  type SceneMaps,
  type NumberField
} from './construction'
import { east, west, dusk } from './aerial'

// Rings of constant height trace the sill, shoulder, windscreen and roof.
// The top of the cab leans back. A separate lacquer and glazing response
// keeps the silhouettes legible even during the fast pass beside the trees.
function panels(rows: number[][]) {
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const facets = 12
  for (let j = 0; j < rows.length; j++) {
    const [y, w, a, b] = rows[j]
    const corners = [
      [-w + 0.09, a],
      [w - 0.09, a],
      [w - 0.027, a + 0.012],
      [w, a + 0.045],
      [w, b - 0.045],
      [w - 0.027, b - 0.012],
      [w - 0.09, b],
      [-w + 0.09, b],
      [-w + 0.027, b - 0.012],
      [-w, b - 0.045],
      [-w, a + 0.045],
      [-w + 0.027, a + 0.012]
    ]
    for (let i = 0; i < facets; i++) {
      const [x, z] = corners[i]
      pos.push(x, y, z)
      uv.push(i / facets, y)
      const m = j * facets + i,
        n = j * facets + ((i + 1) % facets)
      if (j) indices.push(m - facets, m, n, n, n - facets, m - facets)
    }
  }
  const top = (rows.length - 1) * facets
  for (let i = 1; i < facets - 1; i++) indices.push(top, top + i + 1, top + i)
  return triangles(pos, uv, indices)
}
const finish =
  dusk +
  `
void main(){
  vec3 view=normalize(pos-cameraPosition),normal=normalize(N);
  vec3 r=reflect(view,normal);
  float sky=smoothstep(-.17,.81,r.y);
  float fresnel=pow(1.-abs(dot(view,normal)),3.);
  float key=visibility(pos,normal);
  float gloss=pow(max(.0,dot(r,keyAxis)),47.);
  vec3 c=C*(vec3(.29,.353,.433)+max(.0,dot(keyAxis,normal))*vec3(.683,.565,.423)*key);
  bool glass=localP.y>.914&&localP.y<1.373;
  float pillar=1.-smoothstep(.009,.017,abs(localP.z+.05));
  if(glass){
    c=vec3(.066,.089,.122)+vec3(.23,.272,.316)*sky;
    c*=.83+.17*abs(normal.z);
    if(abs(normal.x)>.79)c*=1.-.644*pillar;
  }
  float edge=1.-smoothstep(.0,.018,abs(localP.y-.88));
  c+=.167*edge+vec3(.311,.357,.399)*fresnel;
  c+=vec3(.987,.715,.446)*gloss*.863*key;
  c*=smoothstep(.0,.59,localP.y);
  gl_FragColor=vec4(air(c),1.);
}`
/** A distant cable-stayed crossing closes the river bend. The street alignment
 * follows the game world; it is not intended as a navigable survey of Shanghai. */
export function span(b: Stock, lamps: Beacons) {
  const z = -1326
  const mid = (west(z) + east(z)) * 0.5
  const p = (u: number, y: number, d = 0) => v(mid + u * 0.92, y, z + 0.39 * u + d)
  const steel = 0x8c695f
  const dark = 0x50565b
  for (let side = -1; side <= 1; side += 2) {
    const u = 173 * side
    b.box(dark, 29, 6, 53, p(u, 1), -0.392)
    for (const s of [-1, 1]) {
      b.beam(steel, 7, 9, p(u, 1, s * 19), p(u, 51, s * 14))
      b.beam(steel, 6, 6, p(u, 51, s * 14), p(u, 144, s * 1.9))
      b.beam(0xbd947e, 5, 6, p(u, 143, s * 1.9), p(u, 156, s * 1.9))
      for (let i = 0; i < 18; i++) {
        const y = 93 + i * 3.11
        for (const j of [-1, 1]) {
          const tx = u + j * (23 + i * 8.17)
          b.bar(0xb39d8d, 0.536, p(u, y, s * (14 - (y - 51) * 0.128)), p(tx, 45, s * 13), 4)
        }
      }
    }
    b.beam(0x72717a, 5.53, 9, p(u, 55, -15), p(u, 55, 15))
    lamps.add(p(u, 157), 24, 0xff643a, 0.83)
    for (let j = 0; j < 3; j++) b.box(dark, 7.6, 43, 23, p(side * (252 + 53 * j), 20), -0.392)
  }
  b.beam(dark, 27, 6, p(-413, 41), p(413, 41))
  for (const s of [-1, 1]) {
    b.beam(0xcf9476, 0.7, 1.41, p(-396, 44.4, s * 13), p(396, 44.4, s * 13))
    for (let j = -24; j < 25; j++) {
      lamps.add(p(15 * j, 46, s * 12), 13.85, 0xffbd79, 0.77)
      if (j % 2 === 0) b.bar(dark, 0.33, p(15 * j, 44, s * 12), p(15 * j, 50, s * 12), 4)
    }
  }
}

// All headlamps, tyres, glints and their pools on the asphalt travel together.
// Relative speeds are lane based; cars never pass through the next car.
export function boulevard(k: Kit, root: T.Scene, maps: SceneMaps, time: NumberField, body: T.Material) {
  const rnd = random(17773)
  const sheet = k.shape('headlamp-throw', () => new T.PlaneGeometry().rotateX(-Math.PI * 0.5))
  const pool = surface(
    k,
    maps,
    time,
    `
    void main(){
      float x=abs(st.x-.5)*2.;
      float t=st.y;
      float white=smoothstep(.51,.68,C.g);
      float width=mix(.41,1.,t);
      float a=exp(-6.*pow(max(0.,x-.19)/width,2.))*exp(-3.72*t);
      a*=.77+.36*texture2D(basalt,pos.xz*.266).g;
      gl_FragColor=vec4(C*a*(.34+.26*white),1.);
    }
  `,
    {},
    { transparent: true, depthWrite: false, blending: T.AdditiveBlending }
  )
  const lanes: T.Group[] = []
  const paint = [0xa89990, 0x27282e, 0x414856, 0x6b7275, 0xc6bbae, 0x222633, 0x565968, 0x96342c, 0x406768]
  const car = surface(k, maps, time, finish)
  const shapes = [0, 1].map((wagon) =>
    k.shape('car-profile' + wagon, () =>
      panels([
        [0.143, 0.417, -0.437, 0.44],
        [0.282, 0.482, -0.489, 0.489],
        [0.561, 0.5, -0.5, 0.5],
        [0.736, 0.498, -0.493, 0.49],
        [0.843, 0.478, -0.468, 0.377],
        [0.901, 0.464, wagon ? -0.42 : -0.33, 0.268],
        [1.259, 0.424, wagon ? -0.391 : -0.247, 0.155],
        [1.382, 0.4, wagon ? -0.364 : -0.193, 0.097],
        [1.428, 0.35, wagon ? -0.33 : -0.161, 0.057]
      ])
    )
  )
  const contact = surface(
    k,
    maps,
    time,
    `
    void main(){
      vec2 p=abs(st-.5);
      float a=1.-smoothstep(.24,.49,max(p.x,p.y));
      gl_FragColor=vec4(.019,.022,.027,.679*a);
    }`,
    {},
    { transparent: true, depthWrite: false }
  )
  for (const dir of [-1, 1])
    for (let lane = 0; lane < 3; lane++) {
      const x = -30 - dir * (1.92 + lane * 3.94)
      const g = group(root, x)
      g.userData.dynamic = true
      g.userData.speed = dir * (12.9 - 2.41 * lane)
      if (dir < 0) g.rotation.y = Math.PI
      const b = new Stock(k, body)
      const light = new Beacons()
      let z = -574 + rnd() * 29
      while (z < 548) {
        const bus = lane === 2 && rnd() < 0.153
        const taxi = !bus && rnd() < 0.21
        const color = bus ? 0x758986 : taxi ? 0x2f8878 : paint[Math.floor(rnd() * paint.length)]
        const w = bus ? 2.438 : 1.863 + rnd() * 0.123
        const l = bus ? 10.8 : 4.082 + rnd() * 0.816
        const p = (u: number, y: number, d: number) => v(u, y, z + d)
        b.put(sheet, contact, 0x111111, p(0, 0.036, 0), v(w * 1.58, 1, l * 1.338))
        if (bus) {
          b.box(color, w, 1.311, l, p(0, 0.851, 0))
          b.box(0x25313b, w * 0.983, 1.519, l * 0.992, p(0, 2.192, 0))
          b.box(0xd6cfc1, w, 0.239, l, p(0, 3.047, 0))
          b.box(0x879195, w * 0.732, 0.354, l * 0.56, p(0, 3.22, -0.64))
          for (let j = -4; j <= 4; j++)
            for (const s of [-1, 1]) {
              b.box(j % 4 === 0 ? 0x725e53 : 0x938372, 0.024, 0.978, 0.995, p(s * w * 0.498, 2.094, j * 1.117))
              b.box(0x353940, 0.027, 0.093, 0.998, p(s * w * 0.5, 2.368, j * 1.117))
            }
        } else {
          const wagon = !taxi && color % 3 === 0
          b.put(shapes[+wagon], car, color, p(0, 0, 0), v(w, 1, l))
          if (Math.abs(z) < 146) {
            b.box(0x171921, 0.837, 0.221, 0.046, p(0, 0.472, l * 0.501))
            b.box(0x517089, 0.427, 0.126, 0.035, p(0, 0.543, -l * 0.501))
            for (const s of [-1, 1]) {
              b.ball(color, p(s * w * 0.525, 0.999, l * 0.216), 0.122, 0.086, 0.108, 6)
              b.box(0x969086, 0.027, 0.045, 0.188, p(s * w * 0.496, 0.794, 0.22))
            }
          }
          if (taxi) b.box(0xffe3ab, 0.883, 0.185, 0.363, p(0, 1.556, 0))
        }
        for (const side of [-1, 1]) {
          const off = w * 0.375 * side
          b.box(0xffedc3, 0.393, 0.153, 0.127, p(off, 0.71, l * 0.5))
          b.box(0xff3121, 0.34, 0.139, 0.108, p(off, 0.74, -l * 0.5))
          light.add(p(off, 0.696, l * 0.5 + 0.117), 4.62, 0xffedc9, 0.96)
          light.add(p(off, 0.744, -l * 0.5 - 0.08), 3.881, 0xff4a2b, 0.85)
          if (Math.abs(z) < 303)
            for (const axle of [-1, 1]) {
              const r = bus ? 0.477 : 0.328
              b.bar(
                0x18171a,
                r,
                p(side * w * 0.513, r, axle * l * 0.333),
                p(side * w * 0.394, r, axle * l * 0.333),
                9
              )
              b.bar(
                0x666771,
                r * 0.536,
                p(side * w * 0.519, r, axle * l * 0.333),
                p(side * w * 0.512, r, axle * l * 0.333),
                9
              )
            }
        }
        b.put(sheet, pool, 0xffddac, p(0, 0.039, 0.5 * l + 4.891), v(5.971, 1, 9.8))
        b.put(sheet, pool, 0xef3621, p(0, 0.044, -0.5 * l - 1.056), v(3.63, 1, 2.11), Math.PI)
        z += l + 7.8 + Math.pow(rnd(), 0.77) * 38
      }
      b.bake(g)
      light.bake(k, g)
      lanes.push(g)
    }
  return (t: number) => {
    for (const lane of lanes) lane.position.z = (t - 2.64) * lane.userData.speed
  }
}
