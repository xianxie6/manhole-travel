import * as T from 'three'
import { Stock, Beacons, v, random, surface, type NumberField, type SceneMaps } from './construction'
import { dusk, west, east } from './aerial'

// Secondary streets. Work in the lot's local coordinates: the parapets,
// setbacks and plant are aligned even around the bend in the river.
function footprint(x: number, z: number, r: number) {
  const c = Math.cos(r),
    s = Math.sin(r)
  return (u: number, y: number, w: number) => v(x + c * u + s * w, y, z - s * u + c * w)
}

const wall =
  dusk +
  `
uniform sampler2D punched, blocks;
void main(){
  vec3 n=normalize(N);
  float w=mix(extent.x,extent.z,step(.49,abs(n.x)));
  float form=hash21(floor(extent.xz+.5));
  vec2 bays=vec2(max(1.,floor(w/(2.88+.96*form))),max(1.,floor(extent.y/3.48)));
  vec2 p=st*bays;
  vec2 col=fract(p);
  vec2 cell=floor(p);
  vec2 uv=vec2(p.x*.167,1.-p.y*.244);
  float lamp=hash21(cell+floor(vec2(extent.xy)));
  float arch=step(.246,col.x)*step(col.x,.749)*step(.16,col.y)*step(col.y,.86);
  vec3 photograph=texture2D(punched,uv).rgb;
  vec3 grout=texture2D(blocks,vec2(pos.x+pos.z,pos.y)*.21).rgb;
  float sun=max(0.,dot(n,keyAxis));
  float ao=.53+.47*smoothstep(.1,19.,pos.y);
  vec3 base=photograph*(.24+C*1.11)*(.71+.41*sun+.12*n.y+.21*(grout.r-.57));
  float antialias=1.-smoothstep(.48,1.048,max(fwidth(p.x),fwidth(p.y)));
  float residential=hash21(floor(extent.yz*1.38));
  float occupancy=hash21(vec2(cell.y,form));
  float rowPower=hash21(vec2(cell.y+.11,form+2.31));
  float corridor=hash21(vec2(floor(cell.x*.36)+.912,cell.y+residential));
  float light=smoothstep(.555,.715,.58*lamp+.211*rowPower+.136*corridor+.073*residential);
  light*=.541+.46*occupancy;
  vec3 tint=mix(vec3(.408,.61,.867),vec3(1.,.69,.338),.44+.56*form);
  vec3 back=tint*mix(.028+.049*residential,light*arch,antialias);
  vec3 c=base*vec3(.83,.923,1.14)*ao+back*(.813+.421*form);
  float lobby=(1.-smoothstep(3.,7.,pos.y))*exp(-.094*max(pos.y,0.));
  c+=vec3(.213,.091,.027)*lobby*(.35+photograph.r)*(.3+.7*residential);
  c=mix(c,(C*.25+grout*.34)*vec3(.93,.935,.96),step(.65,n.y));
  gl_FragColor=vec4(air(c),1.);
}`

const terracotta =
  dusk +
  `
void main(){
  vec3 n=normalize(N);
  vec2 uv=vec2(pos.x+pos.z*.13,pos.z+pos.x*.144);
  vec3 patina=texture2D(basalt,uv*.24).rgb;
  float pitch=dot(keyAxis,n);
  float tile=.77+.111*cos(uv.x*29.)+.117*cos(uv.y*23.);
  float eaves=smoothstep(.01,.41,min(st.y,1.-st.y)*6.);
  vec3 c=C*(.45+.46*patina.g)*(.427+.6*max(0.,pitch)+.29*n.y);
  c*=.54+eaves*.46;
  c*=mix(1.,tile,1.-smoothstep(40.,240.,distance(cameraPosition,pos)));
  gl_FragColor=vec4(air(c),1.);
}`

export function neighbourhoods(b: Stock, lamps: Beacons, maps: SceneMaps, time: NumberField, pane: T.Material) {
  const k = b.kit
  const housing = surface(k, maps, time, wall, {
    punched: { value: maps.arcade ?? maps.curtain },
    blocks: { value: maps.courses ?? maps.bluestone }
  })
  const tiles = surface(k, maps, time, terracotta)
  const rnd = random(5718)
  const palette = [0x526986, 0x374359, 0x5d686e, 0x524e53, 0x65707a, 0x616574, 0x504445, 0x7a7979, 0x426393]
  const stone = [0xb49b84, 0xc4af96, 0x928573, 0xa7a29e, 0x956d62, 0x887468, 0xaf8d77]
  const slate = [0x665455, 0x54565b, 0x954f39, 0xa4583a, 0x5b5252, 0x6d4d45, 0x50555a]
  const round = k.shape('office.C28', () => new T.CylinderGeometry(1, 1, 1, 28))
  function lot(x: number, z: number, w: number, d: number, h: number, r = 0, profile = -1) {
    const p = footprint(x, z, r)
    const seed = rnd()
    const style = profile >= 0 ? profile : h < 54 ? 0 : seed < 0.14 ? 3 : seed < 0.32 ? 2 : seed < 0.54 ? 1 : 4
    const col = palette[Math.floor(rnd() * palette.length)]
    const detailed = x < 1290 && x > -635 && z > -760 && z < 455
    const building = style === 0 ? housing : pane
    function slab(a: number, f: number, y: number, ht: number, u = 0, s = 0) {
      b.box(
        !style ? stone[Math.floor(rnd() * stone.length)] : col,
        w * a,
        ht,
        d * f,
        p(u, y + ht * 0.5, s),
        r,
        building
      )
    }
    if (style === 3) {
      const size = Math.min(w, d) * 0.53
      b.put(
        round,
        pane,
        seed > 0.32 ? 0x4f69a4 : 0x365bad,
        p(0, h * 0.486, 0),
        v(size, h * 0.972, size * 0.837),
        r
      )
      b.put(round, b.metal, 0x616469, p(0, h * 0.99, 0), v(0.774 * size, h * 0.044, 0.668 * size), r)
      b.put(round, b.metal, 0xceb287, p(0, h * 0.973, 0), v(1.001 * size, 0.93, 0.841 * size), r)
      if (detailed)
        for (let j = 1; j * 28 < h * 0.975; j++) {
          b.put(round, b.metal, 0x788295, p(0, j * 28, 0), v(1.01 * size, 0.693, 0.844 * size), r)
        }
    } else if (style === 2) {
      // Stepped short wings with a glazed stair spine showing through.
      slab(0.731, 0.887, 0, h, -w * 0.11)
      slab(0.453, 0.806, 0, h * 0.752, w * 0.262, d * 0.031)
      slab(0.487, 0.671, h, h * 0.089, -w * 0.213)
      b.box(0x646168, w * 0.102, h * 0.923, d * 0.97, p(w * 0.096, h * 0.461, 0), r)
    } else if (style === 1) {
      slab(1, 1, 0, h * 0.712)
      slab(0.787, 0.924, h * 0.712, h * 0.208)
      slab(0.583, 0.78, h * 0.92, h * 0.08)
      b.box(0xb09f8b, w * 0.842, 0.91, d * 0.94, p(0, h * 0.92, 0), r)
      b.box(0xa59890, w * 1.019, 1.05, d * 1.02, p(0, h * 0.713, 0), r)
    } else {
      slab(1, 1, 0, h)
      const h1 = Math.min(7, h * 0.116)
      b.box(
        seed < 0.37 ? 0x57545a : 0x625c59,
        w * (0.37 + 0.23 * seed),
        h1,
        d * 0.568,
        p(0, h + h1 * 0.494, 0),
        r
      )
      if (detailed && style === 4) {
        for (const dx of [-1, 1]) {
          // Deep vertical mullions and a cool lift core behind the curtain wall.
          for (let j = 0; j < 6; j++) {
            const s = d * (j / 5 - 0.5)
            b.box(0x718395, 0.917, h * 0.976, 1.16, p(dx * w * 0.5, h * 0.516, s), r)
          }
          if (seed > 0.6) b.box(0x8297a6, w * 0.4, h * 0.968, 1.36, p(-w * 0.294, h * 0.509, d * 0.494 * dx), r)
        }
        for (let y = 22 + seed * 21; y < h; y += 37 + seed * 8)
          b.box(0x52616e, w + 0.84, 2.48, d + 0.84, p(0, y, 0), r)
      }
    }
    if (style && detailed) {
      const ht = Math.min(22, h * 0.127)
      b.box(0x746359, w * 1.119, ht, d * 1.102, p(0, 0.5 * ht, 0), r, housing)
      b.box(0x92847d, w * 1.143, 0.71, d * 1.129, p(0, ht, 0), r)
      if (h > 107 && seed > 0.5) {
        const y = h * (style === 2 ? 1.088 : 1) + 3
        b.bar(0x625e59, 0.446, p(0, y - 6, 0), p(0, y + 12, 0), 6)
        lamps.add(p(0, y + 12, 0), 14, 0xff4931, 0.73)
      }
    }
    if (detailed && style === 0) {
      const industrial = seed > 0.41 && seed < 0.786
      if (industrial) {
        // An older street wall gains a smaller, lighter floor and an
        // elevator headhouse. Keep them offset from their parapet.
        const ht = Math.max(3.31, h * 0.179)
        b.box(0x8f7e73, w * 0.711, ht, d * 0.68, p(w * 0.052, h + ht * 0.5, d * 0.026), r, housing)
        b.box(0x645654, w * 0.746, 0.527, d * 0.714, p(w * 0.051, h + ht, d * 0.026), r)
        b.box(0x887868, w * 0.23, ht * 0.491, d * 0.366, p(-w * 0.156, h + ht * 1.238, -d * 0.073), r)
      }
      if (x < 0 && z > -519 && z < 401) {
        if (x > -295 && !industrial) {
          // A gallery and stair core over the lane. Some roofs instead
          // have water tanks and paired brick flues.
          const r0 = Math.min(d * 0.093, w * 0.088)
          const ax = -w * 0.284,
            az = d * 0.217
          if (seed < 0.371) {
            b.bar(0x68534a, r0, p(ax, h + 0.13, az), p(ax, h + 5.17, az), 9)
            for (let q = 0; q < 3; q++)
              b.bar(0x463f41, r0 + 0.137, p(ax, h + 1.38 + q * 1.76, az), p(ax, h + 1.63 + q * 1.76, az), 9)
            for (let q = -1; q <= 1; q++)
              b.box(
                q ? 0x798793 : 0xba995f,
                w * 0.067,
                0.39,
                d * 0.168,
                p(w * (q * 0.113 + 0.11), h + 0.417, d * 0.332),
                r
              )
          } else {
            for (let q = 0; q < 3; q++) {
              const dx = 2.2 * (q - 1)
              b.box(0x845147, 1.41, 5.91, 1.31, p(ax + dx, h + 2.911, az), r)
              b.box(0xad8f7c, 1.59, 0.633, 1.54, p(ax + dx, h + 5.89, az), r)
            }
          }
          for (const q of [-1, 1]) b.box(0x756354, 1.11, 1.28, d * 0.98, p(w * 0.489 * q, h + 0.451, 0), r)
        }
        // Lion's share of the near blocks are lit from a dark side-street.
        // The vertical recesses are narrower than the occasional light shaft.
        for (const s of [-1, 1]) {
          const rise = industrial ? h * 0.781 : h * 0.924
          for (let j = 1; j < 7; j++) {
            const u = (j / 7 - 0.5) * w
            b.box(j % 3 === 1 ? 0x5a4841 : 0x736358, 0.732, rise, 0.583, p(u, h * 0.491, d * 0.499 * s), r)
          }
          const fx = w * (s * 0.389 - 0.061)
          if (s > 0) b.box(0x655349, w * 1.026, 0.691, d * 1.04, p(0, h * 0.837, 0), r)
          if (seed < 0.61) {
            b.box(0x795545, 1.824, 5.721, 1.46, p(fx, h + 2.375, -d * 0.292), r)
            b.box(0x8e7e6b, 2.15, 0.575, 1.847, p(fx, h + 5.28, -d * 0.292), r)
          }
          for (const y of [0.2, 0.814]) {
            b.box(0x766354, 1.178, 0.773, d * 0.997, p(w * 0.496 * s, h * y, 0), r)
            if (seed + s * y > 0.743) lamps.add(p(w * 0.501 * s, h * y + 0.586, d * 0.4), 7.89, 0xffbe73, 0.745)
          }
        }
      }
      for (let j = 0; j < 5; j++) {
        const l = w * (j / 6 - 0.343)
        b.box(
          j % 2 ? 0x777272 : 0x887e73,
          0.132 * w,
          0.425 + rnd() * 1.33,
          d * 0.13,
          p(l, h + 0.28, -d * 0.377),
          r
        )
      }
      b.box(0x746961, w + 1.1, 0.532, d + 1.2, p(0, h, 0), r)
      for (const o of [-1, 1]) b.box(0x665450, w * 0.997, 0.49, 0.51, p(0, h + 0.47, o * (d / 2 - 0.1)), r)
    }
  }

  // Distant city breaks into groups around avenues and parks. Shorter blocks
  // near the river leave the supertalls readable against the sunset.
  for (let i = -32; i < 13; i++) {
    const z = 84 * i
    const depth = z < -760 ? 19 : 15
    for (const s of [-1, 1]) {
      const bank = s === -1 ? west(z) : east(z)
      for (let j = 0; j < depth; j++) {
        const x = bank + s * (89 + j * 83 + rnd() * 34)
        const l = z + rnd() * 48 - 21
        if ((s > 0 && l > -545 && l < 202 && x < 1244) || (s < 0 && l > -504 && l < 685 && x > -437)) continue
        const far = l < -1414
        const h = (22 + rnd() ** 2.31 * (s > 0 ? 199 : 142)) * (far ? 1.186 : j < 2 ? 0.593 : 1)
        const r = (Math.floor(i * 0.32) + Math.floor(j * 0.47)) * 0.134
        lot(x, l, 26 + rnd() * 36, 25 + rnd() * 34, h, r)
        if (j < 4 && rnd() < 0.82) lot(x + 27, l + 36, 27, 18, 10 + rnd() * 29, r)
      }
    }
  }

  // Lane houses, courtyards and mixed roof heights on the west bank. Each
  // pair of pitched roofs shares a ridge. No facades are painted on the ground.
  const quarter = random(44778)
  for (let i = 0; i < 16; i++) {
    const z = -462 + 64 * i
    for (let j = 0; j < 5; j++) {
      const x = -142 - 65 * j
      const angle = 0.026 + Math.floor(i / 3) * 0.036 - 0.1 * j * 0.31
      const p = footprint(x, z, angle)
      if (quarter() < 0.33) {
        lot(x, z, 37 + quarter() * 12, 32 + quarter() * 11, 17 + quarter() ** 2 * 61, angle)
        continue
      }
      const tone = stone[Math.floor(quarter() * stone.length)]
      const tile = slate[Math.floor(quarter() * slate.length)]
      for (let a = 0; a < 3; a++) {
        const w = 36 + quarter() * 18,
          h = 6 + Math.floor(quarter() * 4) * 3.35,
          d = 10 + quarter() * 4
        const offset = 18 * (a - 1)
        const half = d * 0.5 + 0.41
        const roofHeight = d * 0.209
        b.box(tone, w, h, d, p(0, h / 2, offset), angle, housing)
        for (const side of [-1, 1]) {
          const pitch = Math.atan2(roofHeight, half) * side
          const q = new T.Quaternion().setFromEuler(new T.Euler(pitch, angle, 0, 'YXZ'))
          b.box(
            tile,
            w + 0.72,
            0.476,
            Math.hypot(half, roofHeight),
            p(0, h + roofHeight * 0.5, offset + side * half * 0.5),
            q,
            tiles
          )
          if (j < 2) {
            b.box(0x65595a, w + 0.67, 0.31, 0.35, p(0, h - 0.03, offset + side * half), angle)
            for (let c = -2; c <= 2; c++) {
              b.box(
                quarter() < 0.27 ? 0x9e735f : 0x685554,
                0.717,
                2.79,
                0.717,
                p(c * w * 0.197, h + roofHeight * 0.74, offset + side * 2.441),
                angle
              )
            }
          }
        }
        b.box(0x6c6362, w + 0.81, 0.412, 0.55, p(0, h + roofHeight + 0.16, offset), angle)
      }
    }
  }
  // The river bends around the fairground at the Pearl. Terraces, park
  // openings and staggered office wings leave room around both glass domes.
  for (const [z, off, h, w, d, type, turn] of [
    [-589, 59, 33, 51, 29, 2, 0.087],
    [-528, 51, 16, 36, 47, 0, 0.073],
    [-487, 78, 39, 56, 34, 1, 0.15],
    [-443, 46, 8, 24, 29, 0, 0.16],
    [-259, 93, 26, 33, 51, 1, 0.221],
    [-188, 104, 73, 54, 62, 3, 0.087],
    [-89, 76, 38, 46, 37, 2, 0.394],
    [-45, 48, 25, 32, 36, 1, 0.11],
    [-5, 66, 33, 50, 42, 3, 0.051],
    [75, 71, 43, 48, 31, 4, 0.34],
    [108, 44, 17, 33, 27, 0, 0.072],
    [155, 61, 32, 41, 53, 2, 0.236],
    [199, 94, 81, 54, 54, 3, 0.088],
    [271, 61, 25, 27, 47, 0, -0.079],
    [319, 54, 41, 43, 29, 1, -0.031],
    [369, 63, 66, 51, 53, 4, 0.097],
    [416, 87, 37, 63, 27, 0, 0.036]
  ])
    lot(east(z) + off, z, w, d, h, turn, type)
  for (const [x, z, h, w, type] of [
    [630, -521, 156, 52, 2],
    [649, -263, 139, 54, 1],
    [559, -155, 95, 39, 3],
    [574, -64, 175, 53, 4],
    [761, -485, 196, 72, 2],
    [917, -357, 245, 59, 3],
    [1122, -333, 248, 71, 2],
    [1179, -451, 212, 57, 4],
    [722, -26, 125, 55, 3],
    [802, 88, 202, 74, 1],
    [1077, 81, 221, 68, 4],
    [714, -162, 175, 53, 4],
    [888, -60, 152, 60, 2],
    [1049, -434, 217, 54, 3],
    [569, -233, 83, 59, 4],
    [1204, 11, 169, 62, 2],
    [867, 25, 76, 61, 0],
    [854, -453, 129, 46, 1],
    [741, 136, 78, 43, 2],
    [638, 68, 128, 47, 4],
    [1154, -164, 189, 66, 1],
    [1009, 37, 112, 54, 3],
    [910, 174, 163, 61, 1],
    [678, -418, 119, 53, 3]
  ])
    lot(x, z, w, w * 0.834, h, rnd() * 0.713, type)
}
