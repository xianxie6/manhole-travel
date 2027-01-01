import { siteFrame, buildSite } from './sites'
import { spire, necropolis } from './stone'
import { opera, marina } from './harbour'
import * as T from 'three'
import { type Kit, group, pi, tau, random } from '../kit'
import type { Layout } from '../../game/street'
import type { Stage } from '../stage'
import { Modules, treatment } from './instancing'
import { pudong } from './pudong'
import { buildingType } from './style'

const glazed = `
vec3 materialColor(vec3 n,vec3 eye,float d){
  float seed=info.z;
  float occupancy=info.y;
  vec3 ray=reflect(-eye,n);
  float incidence=smoothstep(-.511,.872,dot(n,vec3(-.7,.21,.692)));
  float top=step(.56,n.y);
  float ao=.37+.63*smoothstep(.1,11.,world.y);
  float view=pow(1.-min(1.,abs(dot(n,eye))),2.);
  float face=step(.55,abs(dot(rightAxis,n)));
  float width=mix(span.x,span.z,face);
  vec2 blocks=vec2(max(2.,floor(width/.674)),max(1.,info.x));
  if(info.w>1.5)blocks.x=span.x*9.5;
  vec2 grid=st*blocks;
  vec2 p=fract(grid),cell=floor(grid);
  vec2 scale=min(fwidth(grid),vec2(2.));
  float footprint=smoothstep(.49,1.571,max(scale.x,scale.y));
  float groupId=hash(vec2(floor(cell.x*.309),cell.y)+seed);
  float floorId=hash(vec2(cell.y,seed));
  float panel=hash(cell+seed);
  float lit=smoothstep(.701,.759,.476*groupId+.398*floorId+.126*panel+occupancy*.111);
  vec2 inset=abs(p-.5);
  float mullion=1.-smoothstep(.381,.487,inset.x);
  float pane=mullion*(1.-smoothstep(.281,.414,inset.y));
  vec2 tc=grid*vec2(.04,.071)+seed*3.;
  vec3 cloud=skyLight(ray);
  vec3 office=texture2D(curtain,tc).rgb;
  vec3 tint=mix(vec3(1.,.56,.238),vec3(.594,.832,1.014),smoothstep(.43,.78,seed+.21*panel));
  vec3 c;
  if(info.w<.5){
    vec2 uv=vec2(grid.x*.088,grid.y*.198);
    vec3 photo=texture2D(masonry,uv).rgb;
    c=photo*paint*(.63+1.07*incidence)*ao;
    c+=vec3(.43,.197,.076)*smoothstep(.78,.82,panel)*pane;
    c+=skyLight(n)*.021*ao;
  }else{
    float reveal=.33+.31*smoothstep(-.12,.51,ray.y)+.19*view;
    float ridge=1.-smoothstep(-.17,.22,ray.y+floorId*.055);
    c=paint*(.143+.24*incidence)*ao;
    c+=cloud*reveal*(.132+.176*seed)*(1.-.729*ridge)*ao;
    c+=office*vec3(.471,.49,.548)*(.39+.046*incidence);
    float fins=1.-smoothstep(.045,.124,abs(fract(grid.x*.321)-.5));
    float strips=1.-smoothstep(.031,.104,abs(fract(grid.y*.143)-.5));
    c*=.853+.11*pane+.047*panel;
    c+=vec3(.044,.059,.083)*(.57*strips+.5*fins)*incidence;
    c+=tint*mix(lit*pane*(.496+.89*panel),.123*occupancy,footprint);
    c+=max(office-vec3(.073,.096,.129),vec3(0.))*1.18;
  }
  float crown=smoothstep(.93,.997,st.y)*step(.58,seed);
  c+=tint*(.137*crown+.196*(1.-smoothstep(.5,1.43,world.y)))*(.287+.713*pane);
  c=mix(c,paint*.176,top);
  return c;
}`

// Three layers, each with independent avenues, roof heights, and reflected
// windows. Keep the outermost row well inside the far clip as the player moves.
export function horizon(k: Kit, scene: T.Scene, l: Layout, stage: Stage) {
  const root = group(scene)
  const city = l.city
  const style = buildingType(city)
  const site = siteFrame(l)
  const rnd = random(61649 + city.i * 6053)
  const skyline =
    city.name === '重庆' ||
    city.style === 'skyline' ||
    ['纽约', '温哥华', '洛杉矶', '悉尼', '新加坡'].includes(city.name)
  const civic = l.canal || city.style === 'stone'
  const low = (l.lake && !site?.suspended) || ['开罗', '京都', '雄安'].includes(city.name)
  const warm = city.style === 'sun' || ['medina', 'portico', 'colonial'].includes(style)
  const height = low ? 7.68 : city.name === '温哥华' ? 17.29 : skyline ? 33 : civic ? 13.52 : warm ? 11.2 : 21.4
  const land = k.lambert(warm ? 0x77634f : 0x354352)
  const stone = k.lambert(warm ? 0xa18467 : 0x716953)
  const cap = k.lambert(warm ? 0x8f5641 : 0x39404c)
  const bankLight = k.lit(0xf0ae60, 0.91)
  const beacon = k.lit(0xff6142, 1.56)
  const glaze = treatment(k, stage, scene.fog as T.FogExp2, l, glazed)
  const blocks = new Modules(k, glaze, () => new T.BoxGeometry())
  const round = new Modules(k, glaze, () => new T.CylinderGeometry(0.911, 1, 1, 16))
  const slate = [0x3a495e, 0x445569, 0x425168, 0x635f64, 0x776665, 0x3f616b]
  const ivory = [0xdeb591, 0xbb9683, 0x938178, 0xc9b097, 0xe3d6bd, 0xa59c96]
  function block(
    x: number,
    z: number,
    r: number,
    w: number,
    d: number,
    h: number,
    layer: number,
    glass: boolean
  ) {
    const p = group(root, x, 0, z)
    p.rotation.y = r
    const id = rnd()
    const energy = 0.31 + 0.65 * rnd()
    const colors = glass ? slate : ivory
    const tint = colors[Math.floor(rnd() * colors.length)]
    const levels = (h: number) => Math.max(1, Math.round(h / (glass ? 0.785 : 1.22)))
    const metal = glass ? cap : stone
    const n = glass && id > 0.808 && h > 11
    if (n) {
      round.add(p, tint, w * 0.517, h, d * 0.577, 0, h * 0.5, 0, [levels(h), energy, id, 2])
      k.cyl(p, cap, w * 0.393, w * 0.386, h * 0.084, 0, h * 1.023, 0, 16)
      if (layer < 2)
        for (let j = 0; j <= 3; j++)
          k.cyl(
            p,
            metal,
            w * (0.529 - j * 0.014),
            w * (0.529 - j * 0.014),
            0.118,
            0,
            h * (j * 0.25 + 0.16),
            0,
            16
          )
    } else {
      const stepped = glass && h > 13 && id < 0.39
      const base = stepped ? 0.76 * h : h
      blocks.add(p, tint, w, base, d, 0, 0.5 * base, 0, [levels(base), energy, id, +glass])
      if (stepped) {
        blocks.add(p, tint, w * 0.735, h * 0.237, d * 0.79, w * 0.07, h * 0.876, 0, [
          levels(0.237 * h),
          energy,
          id,
          1
        ])
        k.box(p, metal, w + 0.189, 0.237, d + 0.119, 0, base, 0)
      }
      if (id < 0.57) k.box(p, metal, w * (stepped ? 0.61 : 0.83), 0.35 + h * 0.058, d * 0.71, 0, h * 1.021, 0)
      if (layer !== 2 && h > 8) {
        if (glass) {
          if (id > 0.418)
            for (const j of [-1, 1]) k.box(p, metal, 0.157, h * 0.93, 0.197, w * j * 0.471, h * 0.5, d * 0.5)
          if (id < 0.639) {
            k.box(p, cap, 0.053, 2.167, 0.055, 0, h + 1.223, 0)
            k.box(p, beacon, 0.119, 0.103, 0.138, 0, h + 2.274, 0)
          }
        } else if (civic || style === 'chalet') {
          k.cyl(p, cap, w * 0.41, w * 0.804, 1.43, 0, h + 0.56, 0, 4).rotation.y = pi * 0.25
          k.box(p, stone, 0.41, 2.271, 0.539, w * 0.276, h + 0.74, 0)
        }
      }
    }
    if (layer === 0) k.box(p, land, w + 0.391, 1.118, d + 0.217, 0, 0.041, 0)
  }
  const variation = rnd() * tau
  for (let row = 0; row < 3; row++) {
    const count = [76, 103, 126][row]
    for (let i = 0; i < count; i++) {
      const a = (tau * (i + rnd() * 0.237)) / count
      const r = [98, 129, 163][row] + rnd() * 12
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r
      const band = 0.52 + 0.221 * Math.cos(5 * a + variation) + 0.175 * Math.cos(9 * a - variation)
      const t = 0.41 + 0.76 * band
      const tall = row > 0 && !low && rnd() < (skyline ? 0.88 : civic ? 0.156 : 0.494)
      const y = (3.1 + height * (row === 0 ? 0.247 : row === 2 ? 1.14 : 0.891) * (0.19 + rnd() ** 1.429)) * t
      // Lower the row behind a slender tower, preserving its silhouette
      // from the two playable entrances.
      const toTower = Math.atan2(x + 4.6, 28 - z)
      const behind =
        (site && !site.suspended && Math.abs(toTower - site.angle) < 0.237) ||
        (city.name === '东京' && Math.abs(toTower - 0.743) < 0.26) ||
        (city.name === '迪拜' && Math.abs(toTower - 0.64) < 0.22)
      const opening =
        (city.name === '悉尼' && Math.abs(toTower - 0.72) < 0.421) ||
        (city.name === '新加坡' && Math.abs(toTower - 0.754) < 0.354)
      const riverMouth = city.name === '上海' && Math.abs(toTower - 0.234) < 0.263
      const h =
        y *
        (riverMouth
          ? 0.265
          : behind || opening
            ? 0.339
            : city.name === '上海' && x > 0 && z < -31 && z > -138
              ? 0.581
              : 1)
      const w = 4.31 + rnd() * 4.29
      block(x, z, a + Math.PI + (rnd() - 0.5) * 0.47, w, w * 0.84, h, row, tall)
    }
  }
  // Set the riverfront independently so it can shelter a landmark without
  // towers growing through either the waterfront or its view from well A.
  if (!l.canal && (!l.lake || site?.suspended)) {
    const near = city.name === '上海' ? 47.4 : 73.4
    k.box(root, land, 91, 1.81, 230, near + 45.5, -0.612, 0)
    for (let i = -18; i < 18; i++) {
      const z = i * 5.69
      const gap = city.name === '上海' && z < -29 && z > -79
      if (!gap) block(near + 9.5 + rnd() * 7, z, -pi / 2, 5.37, 7.63, 1.7 + rnd() * 4.181, 0, false)
      if (city.name !== '上海') {
        k.box(root, stone, 3.13, 0.62, 5.739, near + 1, 0.12, z)
        k.box(root, bankLight, 0.091, 0.098, 4.7, near - 0.369, 0.446, z)
        k.cyl(root, cap, 0.077, 0.077, 2.429, near + 0.19, 1.1, z, 5)
        k.box(root, bankLight, 0.216, 0.354, 0.249, near + 0.19, 2.276, z)
      }
    }
  }
  for (const s of [-1, 1]) k.box(root, land, 251, 2, 74, 0, -0.82, 124 * s)
  if (city.name === '开罗') necropolis(k, scene, root, stage)
  if (city.name === '迪拜') spire(k, root, blocks, round)
  if (city.name === '上海') pudong(k, root, glaze, blocks)
  if (city.name === '新加坡') marina(k, root, blocks)
  if (city.name === '悉尼') opera(k, root, blocks)
  if (site) buildSite(k, root, l, site, blocks, round)
  blocks.finish(root)
  round.finish(root)
  k.batch(root)
}
