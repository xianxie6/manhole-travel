import * as T from 'three'
import {
  Kit,
  Stock,
  drawTex,
  v,
  tau,
  random,
  surface,
  triangles,
  vertex,
  type NumberField,
  type SceneMaps
} from './construction'
import { dusk } from './aerial'

// A twig at the silhouette is real folded geometry. Each leaflet has a
// raised spine, and droops under its own weight below the branch.
function planeLeaves(k: Kit) {
  const sample = random(56802)
  const positions: number[] = [],
    index: number[] = [],
    tones: number[] = []
  for (let layer = 0; layer < 3; layer++)
    for (let j = 0; j < 15; j++) {
      const a = j * 2.39996 + layer * 1.73
      const r = 0.11 + sample() * 0.344,
        sz = 0.066 + sample() * 0.078
      const point = v(Math.sin(a) * r, (sample() - 0.31) * 0.37, Math.cos(a) * r)
      const axis = v(Math.sin(a), sample() - 0.42, Math.cos(a))
        .normalize()
        .multiplyScalar(sz)
      const cross = v(Math.cos(a), sample() - 0.51, -Math.sin(a)).multiplyScalar(sz * 0.62)
      const n = positions.length / 3
      const f = 0.576 + sample() * 0.71
      for (const [t, w, h] of [
        [-0.47, 0, 0],
        [0.37, 0.83, 0.04],
        [0.26, 0, 0.255],
        [0.53, -0.96, 0],
        [1.11, 0, -0.23]
      ]) {
        const at = point.clone().addScaledVector(axis, t).addScaledVector(cross, w)
        positions.push(at.x, at.y + h * sz, at.z)
        tones.push(f * 0.57, f * 0.635, f * 0.39)
      }
      index.push(n, n + 2, n + 1, n, n + 3, n + 2, n + 1, n + 2, n + 4, n + 2, n + 3, n + 4)
    }
  const geo = k.own(triangles(positions, undefined, index))
  geo.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  return geo
}

// Branch cutouts only sit in the outer 60 cm of the crowns. Each bough has
// several orientations and a solid core behind it; no view-aligned trees.
export function branches(k: Kit, b: Stock, maps: SceneMaps, t: NumberField) {
  const rnd = random(1684)
  const leaves = k.own(
    drawTex(512, 512, (g) => {
      function sprig(x: number, y: number, angle: number, l: number, depth: number) {
        const u = x + Math.cos(angle) * l,
          w = y + Math.sin(angle) * l
        g.strokeStyle = '#544b33'
        g.lineWidth = Math.max(1, depth * 1.52)
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(u, w)
        g.stroke()
        for (let i = 0; i < 6 - depth; i++) {
          if (rnd() < 0.2) continue
          const h = 5 + rnd() * 12
          g.save()
          const n = 1 + rnd() * 0.6
          g.translate(u + (rnd() - 0.5) * 36, w + (rnd() - 0.5) * 36)
          g.rotate(rnd() * tau)
          g.fillStyle = 'rgb(' + Math.round(58 * n) + ',' + Math.round(67 * n) + ',' + Math.round(31 * n) + ')'
          g.beginPath()
          g.moveTo(0, -h)
          g.lineTo(h * 0.55, -0.33 * h)
          g.lineTo(h * 0.67, -h * 0.751)
          g.lineTo(h * 0.65, h * 0.244)
          g.lineTo(h * 0.78, h * 0.29)
          g.lineTo(0, h)
          g.lineTo(-h * 0.65, 0.18 * h)
          g.lineTo(-h * 0.72, -h * 0.54)
          g.lineTo(-h * 0.31, -h * 0.32)
          g.fill()
          g.restore()
        }
        if (depth === 0) return
        for (let i = -1; i < 2; i++)
          sprig(u, w, angle + 0.662 * i + (rnd() - 0.5) * 0.42, l * (0.54 + rnd() * 0.32), depth - 1)
      }
      for (let j = 0; j < 8; j++) sprig(256, 256, (j * tau) / 8, 59 + rnd() * 14, 3)
    })
  )
  leaves.colorSpace = T.NoColorSpace
  const wind = vertex.replace(
    '  pos=(modelMatrix*p).xyz;',
    `
  vec3 centre=instanceMatrix[3].xyz;
  float gust=sin(time*1.95+centre.z*1.24+centre.y*.52);
  float breeze=sin(time*3.62+centre.x*1.48+centre.y);
  p.xz+=vec2(gust,breeze)*vec2(.057,.031)*smoothstep(1.5,5.5,p.y);
  pos=(modelMatrix*p).xyz;`
  )
  const detail = planeLeaves(k)
  const scattering =
    dusk +
    `
   vec3 sunlitLeaf(vec3 pigment){
      float vein=noise21(pos.xz*2.75+pos.y*.87);
      float up=clamp(.38+.081*(pos.y-3.)+.23*vein,.1,1.);
      vec3 n=normalize(N);
      float sky=visibility(pos,n);
      float sun=sky*max(.0,dot(n,keyAxis));
      vec3 gaze=normalize(pos-cameraPosition);
      float scatter=pow(max(.0,dot(gaze,keyAxis)),3.);
      float light=sky*scatter*(.17+.72*vein);
      vec3 c=pigment*(vec3(.29,.415,.49)+vec3(.81,.83,.692)*(.42*up+sun*.55));
      c+=pigment.g*(vec3(.518,.277,.044)*light+vec3(.23,.134,.073)*sun);
      c+=vec3(.048,.026,.009)*max(0.,n.y)*light;
      return air(c);
   }
  `
  const vert = 'uniform float time;\n' + wind
  const tips = surface(
    k,
    maps,
    t,
    scattering +
      `
  void main(){gl_FragColor=vec4(sunlitLeaf(C),1.);}
  `,
    {},
    { vertexShader: vert, side: T.DoubleSide, vertexColors: true }
  )
  const tuft = random(2334)
  const mat = surface(
    k,
    maps,
    t,
    scattering +
      `
    uniform sampler2D sprigs;
    void main(){
      vec4 leaf=texture2D(sprigs,st);
      // Avoid the hard, straight edge of a bough seen edge-on.
      float edge=abs(dot(normalize(N),normalize(pos-cameraPosition)));
      float tip=1.-smoothstep(.42,.494,length(st-.5));
      if(leaf.a*tip*smoothstep(.016,.168,edge)<.407)discard;
      gl_FragColor=vec4(sunlitLeaf(leaf.rgb*C),1.);
    }`,
    { sprigs: { value: leaves } },
    { side: T.DoubleSide, vertexShader: vert }
  )
  const shape = k.shape('tree-bough', () => new T.PlaneGeometry())
  return (p: T.Vector3, size: number, accent = false) => {
    if (Math.abs(p.z) > 201) return
    const close = Math.abs(p.z) < 64
    const count = accent ? 6 : close ? 16 : 7
    if (close && accent)
      for (let j = 0; j < (p.y < 1.7 ? 1 : 3); j++) {
        const h = p.y < 1.7 ? 0.836 : 1.529
        const u = p.clone().add(v((tuft() - 0.5) * size, (tuft() - 0.5) * size, (tuft() - 0.5) * size))
        b.put(detail, tips, j === 0 ? 0xbfa77b : 0x738968, u, v(h * size, h * size, h * size), tuft() * tau)
      }
    for (let i = 0; i < count; i++) {
      const a = i * 2.399
      const ry = (i / count) * 2 - 1
      const axis = v(Math.sin(a) * Math.sqrt(1 - ry * ry), ry, Math.cos(a) * Math.sqrt(1 - ry * ry))
      const q = new T.Quaternion().setFromUnitVectors(v(0, 0, 1), axis)
      const d = size * (close ? 0.897 : 1.135) * (0.88 + rnd() * 1.155)
      b.put(
        shape,
        mat,
        accent ? 0xb5c898 : i % 4 ? 0x90b097 : 0xcbaa79,
        p.clone().addScaledVector(axis, size * (0.49 + 0.473 * rnd())),
        v(d, d, 1),
        q
      )
    }
  }
}

export function autumn(k: Kit, maps: SceneMaps, t: NumberField) {
  return surface(
    k,
    maps,
    t,
    `
    float line(vec2 q){
      float d=abs(q.x);
      float a=abs(q.x-abs(q.y-.33)*.69);
      return min(d,min(a,abs(abs(q.x)-.71*abs(q.y+.078))));
    }
    void main(){
      vec2 p=st-.5;
      float d=line(p);
      float vein=1.-smoothstep(.0,.016,d);
      float light=smoothstep(0.,.061,d);
      vec3 tex=texture2D(basalt,st).rgb;
      vec3 n=emboss(pos,normalize(N),tex.r*.009+vein*.0011,.61);
      float glint=pow(max(0.,dot(reflect(normalize(pos-cameraPosition),n),normalize(vec3(-.32,.75,-.39)))),13.);
      vec3 c=C*(.57+tex.r*(1.-light*.21))*(.63+.31*n.y+.13*n.z);
      c+=vein*vec3(.113,.086,.042)+vec3(.481,.391,.31)*glint;
      if(C.r<.17)c=vec3(.051,.046,.038);
      gl_FragColor=vec4(c,1.);
    }`,
    {},
    { side: T.DoubleSide }
  )
}
