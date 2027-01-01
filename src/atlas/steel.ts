import * as T from 'three'
import { hash, type Float, type Light } from './shell'
import { seed } from './geo'
import { bore } from './bore'

const up = new T.Vector3(0, 1, 0)
export const tau = Math.PI * 2
export const turn = 1000 * tau
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
// Survey distance around the equator. All brackets, cables, and pipe axes use
// the same radial frame, including those spanning the 180 degree meridian.
export const rim = (s: number, y: number, r: number) => V(r * Math.sin(s * 0.001), y, r * Math.cos(s * 0.001))
export const radial = (s: number) => rim(s, 0, 1)
export const east = (s: number) => V(Math.cos(s * 0.001), 0, -Math.sin(s * 0.001))

type Batch = { geo: T.BufferGeometry; matrix: T.Matrix4[]; tint: T.Color[] }
function decode(n: number) {
  if (n < 0) return new T.Color().setRGB(n, 0.1, 0.13)
  const a = (n >> 16) & 255,
    b = (n >> 8) & 255,
    c = n & 255
  // Signalled lamps share the same buffer as unlit hardware.
  const m = n >= 0x1000000 ? 3 : 1
  return new T.Color().setRGB((a * m) / 255, (b * m) / 255, (c * m) / 255)
}
const colour = new Map<number, T.Color>()
function tint(n: number) {
  if (!colour.has(n)) colour.set(n, decode(n))
  return colour.get(n)!
}
function pigment(light: Light, clock: Float, open: Float, buried = false) {
  const rng = seed(2806)
  const px = Uint8Array.from({ length: 256 * 256 }, () => Math.round(rng() * 255))
  const grain = new T.DataTexture(px, 256, 256, T.RedFormat)
  grain.magFilter = T.LinearFilter
  grain.minFilter = T.LinearMipmapLinearFilter
  grain.generateMipmaps = true
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.needsUpdate = true
  return new T.ShaderMaterial({
    defines: buried ? { UNDERSEA: 1 } : {},
    uniforms: { sun: light, clock, opening: open, grain: { value: grain } },
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `
   varying vec3 N,P,V,C,D,L; varying vec2 st;
   uniform float opening;
   void main(){
     vec4 p=vec4(position,1.);
     vec3 a=normal;
     C=color;
     #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      mat3 mat=mat3(instanceMatrix);
      a=mat*(normal/vec3(dot(mat[0],mat[0]),dot(mat[1],mat[1]),dot(mat[2],mat[2])));
     #endif
     #ifdef USE_INSTANCING_COLOR
      C*=instanceColor;
     #endif
     // Only the fault follows the edges of the opening. The mechanical
     // layer stays circular behind it, even partway through the reveal.
     if(C.r<-.5 && C.r> -1.5){
       p.y*=opening;
       float k=1.-smoothstep(.38,1.,opening);
       p.xz*=(1.+.036*(1.-opening*opening))/(1.-.103*k);
     }
     vec4 m=modelViewMatrix*p;
     st=uv; P=p.xyz;V=-m.xyz;
     N=normalize(normalMatrix*a);
     D=normalize(normalMatrix*vec3(p.x,0.,p.z));
     L=normalize(normalMatrix*vec3(0.,1.,0.));
     gl_Position=projectionMatrix*m;
   }
  `,
    fragmentShader: `
   varying vec3 N,P,V,C,D,L; varying vec2 st;
   uniform vec3 sun;
   uniform float clock,opening;
   uniform sampler2D grain;
   ${hash}
   ${bore}
   void main(){
    vec3 v=normalize(V),n=normalize(N)*(gl_FrontFacing?1.:-1.);
    float r=length(P.xz);
    vec2 g=vec2(1000.*atan(P.x,P.z)+r*.42,P.y-r*.56);
    if(C.r< -2.5){
      // Rock face and recessed access lights on the inside of the vault.
      vec2 q=vec2(atan(P.x,P.z)*664.,P.y);
      float bed=fbm(q*vec2(.013,.019)+fbm(q*.005)*1.27);
      float shale=texture2D(grain,q*.00127).r;
      float ridge=.5+.5*sin(.38*q.y+bed*18.+sin(.021*q.x)*3.);
      float lamp=pow(max(0.,.73*cos(.025*q.x-.014*q.y)+.27*cos(q.y*.048+bed)),16.);
      float pits=step(.926,hash21(floor(q*vec2(.046,.132))));
      vec3 rock=mix(vec3(.009,.015,.026),vec3(.112,.168,.236),bed*bed);
      rock*=.59+.28*ridge+.51*shale;
      rock+=vec3(.274,.137,.052)*lamp*(.326+pits);
      rock+=vec3(.014,.022,.037)*(1.-max(0.,dot(n,v)));
      gl_FragColor=vec4(rock,1.);return;
    }
    if(C.r< -1.5){
      vec3 eye=vec3(dot(v,normalize(cross(L,D))),dot(v,L),dot(v,D));
      gl_FragColor=vec4(intoPipe(st,eye),1.);return;
    }
    if(C.r<0.){
      // Fractured, horizontally bedded stone on the lips of the cut.
      vec2 bed=vec2(g.x*.015,P.y*.063+r*.035);
      float q=fbm(bed+fbm(bed*vec2(.24,.42))*1.6);
      float vein=sin(1.18*P.y+q*3.9+sin(.051*g.x)*1.3);
      float z=texture2D(grain,g*.00105).r;
      float t=clamp(.62+.32*dot(n,sun)+.19*dot(n,normalize(vec3(-.24,.35,1.))),.18,1.);
      vec3 rock=mix(vec3(.067,.048,.034),vec3(.34,.286,.25),q);
      rock*=.90+.22*vein+.52*z;
      rock+=vec3(.06,.081,.13)*smoothstep(.61,1.,q);
      rock*=t*(.24+.76*smoothstep(891.,966.,r))*(1.-.56*smoothstep(.25,1.,st.y));
      rock+=vec3(.012,.023,.03)+vec3(.065,.14,.184)*pow(1.-smoothstep(0.,.12,st.y),3.);
      rock+=vec3(.24,.122,.052)*pow(q,3.)*smoothstep(.26,.81,st.y)*
        (.43+.51*cos(g.x*.034-1.4))*(.57+.31*vein);
      rock+=vec3(.014,.025,.039)*max(0.,1.-dot(v,n));
      gl_FragColor=vec4(rock,1.);return;
    }
    if(max(max(C.r,C.g),C.b)>1.08){
       gl_FragColor=vec4(min(vec3(1.),C*.52),1.);
       return;
    }
    float a=texture2D(grain,g*.00031).r;
    float sc=texture2D(grain,g*.00122).r;
    float scar=texture2D(grain,g*.00314).r;
    vec2 fuv=g*.0021;
    vec3 nick=vec3(texture2D(grain,fuv).r,texture2D(grain,fuv+.00054).r,texture2D(grain,fuv-.00054).r);
    n=normalize(n+.165*(nick-.5));
    float lit=dot(v,n);float edge=pow(clamp(1.-lit,0.,1.),3.);
    float cavity=smoothstep(737.,975.,r);
    float occlusion=(.17+.82*cavity)*(.23+.77*smoothstep(12.,119.,235.-abs(P.y)));
    #ifdef UNDERSEA
      cavity=smoothstep(632.,924.,length(P));
      occlusion=.168+.76*cavity;
    #endif
    float theta=atan(P.x,P.z);
    float solar=clamp(.25+.75*dot(D,normalize(vec3(-.54,.06,.56))),0.,1.);
    float temper=.27+.44*solar+.26*pow(cos(5.*theta-3.),2.);
    #ifdef UNDERSEA
      temper=.527+.24*solar+.09*cos(4.*theta);
    #endif
    float pr=sin(theta*9.-.09);
    float lon=cos(theta*9.+2.58);
    vec3 ds=normalize(cross(L,D));
    vec3 lampDelta = L*(-112.-P.y)+ D*(972.-r)+ds*pr*136.;
    vec3 stripDelta= L*(113.-P.y)+ D*(966.-r)+ds*lon*150.;
    float light1=exp(-.011*length(lampDelta))*max(0.,dot(n,normalize(lampDelta)));
    float light2=exp(-.011*length(stripDelta))*max(0.,dot(n,normalize(stripDelta)));
    float gloss=smoothstep(.07,.4,C.b);
    vec3 hsv=C*(.78+a*.22+sc*.25+scar*.24);
    float rust=smoothstep(.738,.955, .41*a+.38*sc+.21*scar);
    hsv=mix(hsv,vec3(.282,.135,.048),rust*.81);
    vec3 exposure=vec3(.122,.207,.32)*(.43+.72*max(0.,n.y*1.32));
    vec3 dir=normalize(vec3(-.41,.75,.55));
    vec3 amber=vec3(1.,.56,.255);
    float diffuse=max(0.,dot(n,dir));
    exposure+=vec3(.87,.933,.99)*(.13+.83*diffuse);
    exposure+=vec3(.68,.78,.95)*max(0.,dot(n,sun))*.41;
    vec3 bounce=normalize(.44*D-.73*L);
    float work=.59+.41*cos(P.x*.025+P.z*.022+P.y*.008);
    exposure+=amber*(.06+.69*work)*max(0.,dot(n,bounce));
    vec3 b=reflect(-v,n);
    float band=pow(max(0.,dot(b,dir)),24.);
    float key=pow(max(0.,dot(b,normalize(vec3(-.74,.29,.6)))),9.);
    float rail=pow(clamp(1.-abs(dot(b,L)-.7),0.,1.),25.);
    float kick=pow(max(0.,dot(b,bounce)),23.);
    float peak=pow(max(0.,dot(b,sun)),14.);
    vec3 spec=vec3(.73,.859,1.)*(band*.95+rail*.49+key*.66+peak);
    spec+=amber*kick*work;
    spec+=vec3(.43,.68,.95)*edge*(.69+.4*max(0.,n.y));
    spec*=(.19+gloss*.83)*(a*.41+sc*.26+scar*.4+.38)*(1.-.87*rust);
    vec3 col=(hsv*exposure+spec*.785)*occlusion*temper;
    col+=hsv*vec3(1.,.435,.104)*light1*2.67;
    col+=hsv*vec3(.463,.756,.95)*light2*1.43;
    col+=amber*pow(max(dot(normalize(lampDelta),b),0.),10.)*.68*gloss*exp(-.008*length(lampDelta));
    col+=vec3(.017,.032,.053)*(1.-cavity);
    col+=vec3(.031,.061,.108)*pow(max(.0,1.-dot(D,v)),1.7);
    #ifdef UNDERSEA
      float grid=.5+.5*cos(g.x*.026+g.y*.034);
      col*=.801+.199*grid;
      col+=amber*pow(grid,8.)*pow(max(.0,dot(b,v)),2.)*.172;
      col+=vec3(.043,.074,.132)*(1.-cavity)*(.531+sc);
    #endif
    col+=(hash21(gl_FragCoord.xy)-.5)*.021;
    gl_FragColor=vec4(col,1.);
   }
  `
  })
}

const M = new T.Matrix4(),
  orient = new T.Quaternion()
function plane(geo: T.BufferGeometry): Batch {
  return { geo, matrix: [], tint: [] }
}
export class Foundry {
  group = new T.Group()
  material: T.ShaderMaterial
  random = seed(78236)
  private boxBatch = plane(new T.BoxGeometry(1, 1, 1))
  private cylinders = new Map<number, Batch>()
  private hoops = new Map<number, Batch>()
  private verts: number[] = []
  private normals: number[] = []
  private cols: number[] = []
  private uv: number[] = []
  private faces: number[] = []
  private batches: Batch[] = [this.boxBatch]
  private lamps: number[] = []
  private intensity: number[] = []
  constructor(
    private light: Light,
    private clock: Float,
    opening: Float,
    buried = false
  ) {
    this.material = pigment(this.light, clock, opening, buried)
  }
  stamp(batch: Batch, c: number, p: T.Vector3, q: T.Quaternion, scale: T.Vector3) {
    batch.matrix.push(new T.Matrix4().compose(p, q, scale))
    batch.tint.push(tint(c))
  }
  box(c: number, p: T.Vector3, w: number, h: number, d: number, az = 0, roll = 0, pitch = 0) {
    this.stamp(this.boxBatch, c, p, orient.setFromEuler(new T.Euler(pitch, az, roll, 'YXZ')), V(w, h, d))
  }
  slab(c: number, s: number, y: number, r: number, width: number, h: number, depth: number, roll = 0) {
    this.box(c, rim(s, y, r), width, h, depth, s * 0.001, roll)
  }
  cyl(c: number, centre: T.Vector3, axis: T.Vector3, r: number, len: number, segments = 12) {
    if (!this.cylinders.has(segments)) {
      const batch = plane(new T.CylinderGeometry(1, 1, 1, segments))
      this.cylinders.set(segments, batch)
      this.batches.push(batch)
    }
    this.stamp(this.cylinders.get(segments)!, c, centre, orient.setFromUnitVectors(up, axis), V(r, len, r))
  }
  rod(c: number, a: T.Vector3, b: T.Vector3, r: number, n = 8) {
    const d = b.clone().sub(a),
      length = d.length()
    this.cyl(c, a.clone().lerp(b, 0.5), d.normalize(), r, length, n)
  }
  ring(c: number, p: T.Vector3, axis: T.Vector3, r: number, width: number, n = 32) {
    const key = 1000 * n + Math.round((100 * width) / r)
    if (!this.hoops.has(key)) {
      const batch = plane(new T.TorusGeometry(1, width / r, 6, n))
      this.hoops.set(key, batch)
      this.batches.push(batch)
    }
    this.stamp(this.hoops.get(key)!, c, p, orient.setFromUnitVectors(V(0, 0, 1), axis), V(r, r, r))
  }
  // Concatenate the surface of each separately bent pipe to one indexed mesh.
  skin(c: number, g: T.BufferGeometry) {
    const { position, normal, uv } = g.attributes
    const col = tint(c),
      start = this.verts.length / 3
    for (let i = 0; i < position.count; i++) {
      this.verts.push(position.getX(i), position.getY(i), position.getZ(i))
      this.normals.push(normal.getX(i), normal.getY(i), normal.getZ(i))
      this.uv.push(uv?.getX(i) ?? 0, uv?.getY(i) ?? 0)
      this.cols.push(col.r, col.g, col.b)
    }
    const index = g.index
    if (index) for (let i = 0; i < index.count; i++) this.faces.push(start + index.getX(i))
    else for (let i = 0; i < position.count; i++) this.faces.push(start + i)
    g.dispose()
  }
  tube(c: number, ps: T.Vector3[], r: number, steps = 32, sides = 12, closed = false) {
    const path = new T.CatmullRomCurve3(ps, closed, 'centripetal')
    this.skin(c, new T.TubeGeometry(path, steps, r, sides, closed))
    return path
  }
  lamp(p: T.Vector3, size: number, warm = true, pulse = 0) {
    this.lamps.push(p.x, p.y, p.z)
    this.intensity.push(size, warm ? 1 : 0, pulse)
  }
  finish() {
    const mesh = new T.BufferGeometry()
    for (const [k, src, d] of [
      ['position', this.verts, 3],
      ['normal', this.normals, 3],
      ['uv', this.uv, 2],
      ['color', this.cols, 3]
    ] as const)
      mesh.setAttribute(k, new T.Float32BufferAttribute(src, d))
    mesh.setIndex(this.faces)
    this.group.add(new T.Mesh(mesh, this.material))
    for (const { geo, matrix, tint } of this.batches) {
      if (!matrix.length) continue
      const m = new T.InstancedMesh(geo, this.material, matrix.length)
      matrix.forEach((a, i) => {
        m.setMatrixAt(i, M.copy(a))
        m.setColorAt(i, tint[i])
      })
      m.computeBoundingSphere()
      this.group.add(m)
    }
    const lights = new T.BufferGeometry()
    lights.setAttribute('position', new T.Float32BufferAttribute(this.lamps, 3))
    lights.setAttribute('flare', new T.Float32BufferAttribute(this.intensity, 3))
    const mat = new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      uniforms: { clock: this.clock, scale: { value: 1 } },
      vertexShader: `
      uniform float scale;
      attribute vec3 flare;
      varying vec3 lamp;
      void main(){
        lamp=flare;
        vec4 p=modelViewMatrix*vec4(position,1.);p.z+=.002;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(scale*flare.x/(-p.z),3.,210.);
      }
    `,
      fragmentShader: `
     uniform float clock;varying vec3 lamp;
     void main(){
       vec2 p=gl_PointCoord-.5;
       float d=length(p);
       float f=1.07*exp(-d*d*510.)+.48*exp(-d*14.)+.14*exp(-d*6.);
       f+=.16*exp(-abs(p.y)*112.-abs(p.x)*8.);
       f*=1.-smoothstep(.38,.50,d);
       vec3 c=mix(vec3(.32,.71,1.),vec3(1.,.414,.098),lamp.y);
       if(lamp.z>0.)f*=.26+.87*pow(.5+.5*sin(clock*4.4+lamp.z),4.);
       gl_FragColor=vec4(c*f*1.51+smoothstep(.52,1.25,f)*.91,1.);
     }`
    })
    const points = new T.Points(lights, mat)
    points.renderOrder = 3
    this.group.add(points)
    this.group.scale.setScalar(0.001)
    return { group: this.group, lampSize: mat.uniforms.scale }
  }
}
