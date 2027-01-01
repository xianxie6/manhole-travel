import * as T from 'three'
import { v, group, mesh, drawTex, type Kit } from '../kit'
import { grain, colors } from '../wet'
import type { Layout } from '../../game/street'

export const WOOD = 0,
  PLASTER = 1,
  TILE = 2,
  STONE = 3,
  PAVER = 4,
  MOSS = 5,
  PAPER = 6,
  SILK = 7,
  FIRED = 8,
  METAL = 9,
  BARK = 10,
  CLOTH = 11,
  SKIN = 12,
  PARASOL = 13

// RGB is bounced storefront light. The fourth component stores ground occlusion.
// Bake in the shared navigation coordinates. Keep water, alleys and bridge heads dark.
function pools(k: Kit, l: Layout) {
  const tex = k.own(
    drawTex(1024, 1024, (c) => {
      c.fillStyle = '#0a111f'
      c.fillRect(0, 0, 1024, 1024)
      c.setTransform(8, 0, 0, -8, 512, 512)
      c.globalCompositeOperation = 'lighter'
      function lamp(x: number, z: number, w: number, d: number, colour: string) {
        c.save()
        c.translate(x, z)
        c.scale(w, d)
        const gr = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        gr.addColorStop(0, colour)
        gr.addColorStop(0.27, colour + 'b4')
        gr.addColorStop(0.61, colour + '45')
        gr.addColorStop(1, colour + '00')
        c.fillStyle = gr
        c.fillRect(-1, -1, 2, 2)
        c.restore()
      }
      for (const shop of l.shops) {
        const x = shop.front
        for (const z of [-1, 1]) {
          lamp(x + shop.side * 0.59, shop.z + z * 2.1, 5.7, 3.41, '#e58c39')
          lamp(x + shop.side * 1.09, shop.z + z * 3.14, 2.81, 2.27, '#b5330c')
        }
        lamp(x - shop.side * 2.476, shop.z + shop.d / 2, 1.94, 5.17, '#de8442')
        const back = x - shop.side * (shop.w + 0.349)
        lamp(back, shop.z + 1.137, 3.37, 2.82, '#cc5d21')
        lamp(back, shop.z - shop.d * 0.32, 2.44, 2.53, '#ffae56')
        lamp(back, shop.z + shop.d * 0.32, 2.47, 2.31, '#bb7032')
      }
      if (l.lake) {
        for (let z = -54; z < 57; z += 5.5) {
          lamp(-7.2, z + 0.96, 4.09, 3.39, '#eb6f1c')
          lamp(-12.1, z - 1.7, 3.81, 3.4, '#ff9933')
        }
        for (const site of l.sites) lamp(site.x + 0.59, site.z, 3.47, 2.72, '#e8842e')
        lamp(-1.18, 16.19, 3.1, 3.3, '#dc4523')
      } else
        for (const z of [10, -21, 44, -48]) {
          for (const sign of [-1, 1]) {
            for (const x of [-3, 2, 7, 12, 17]) lamp(x, z + 2.364 * sign, 2.35, 2.37, '#d98835')
          }
        }
      c.globalCompositeOperation = 'destination-out'
      for (const b of l.barriers) {
        c.fillStyle = 'rgba(0,0,0,.22)'
        for (let i = 1; i <= 6; i++) {
          const margin = i * 0.121
          c.fillRect(b.x - b.w * 0.5 - margin, b.z - b.d * 0.5 - margin, b.w + 2 * margin, b.d + 2 * margin)
        }
      }
    })
  )
  tex.colorSpace = T.NoColorSpace
  tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping
  return tex
}

const pass = `
 attribute vec3 pigment;
 attribute vec2 finish;
 varying vec3 paint, modelP, wn, wp;
 varying vec2 info;
 varying float shade;
 uniform sampler2D pools;
 varying vec3 spill;
 void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  modelP=position;
  paint=pigment;info=finish;
  wn=normalize(mat3(modelMatrix)*normal);
  vec4 pool=texture2D(pools,wp.xz/128.+.5);
  shade=pool.a;
  spill=pool.rgb;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`
const plaster = `
 uniform sampler2D slate, metal;
 uniform vec3 player;
 #ifdef WALKER
   uniform float visibility;
 #endif
 varying vec3 paint, wp,wn,modelP,spill;
 varying vec2 info;
 varying float shade;
 ${grain}
 void main(){
  #ifdef WALKER
    if(visibility<.999 && hash(gl_FragCoord.xy)>visibility)discard;
  #endif
  float cat=info.x;
  vec3 N=normalize(wn);
  vec3 ve=cameraPosition-wp;
  float dist=length(ve);
  vec3 eye=normalize(ve);
  float rim=pow(max(0.,1.-abs(dot(N,eye))),3.);
  vec3 norm=abs(N);
  vec2 layUV=norm.y>.671?wp.xz:norm.x>norm.z?wp.zy:wp.xy;
  if(cat>9.5) layUV=norm.y>.61?modelP.xz:norm.x>norm.z?modelP.zy:modelP.xy;
  float x=layUV.x,y=layUV.y;
  vec2 uv=vec2(x,y);
  vec3 stone=texture2D(slate,uv*.329).rgb;
  vec3 stain=texture2D(metal,uv*.246).rgb;
  float grain1=noise(uv*10.89);
  float grit=noise(uv*101.);
  float wear=grain1*.37+grit*.19+noise(uv*.83)*.24+noise(uv*3.475)*.2;
  float below=(1.-smoothstep(-.13,.95,wp.y));
  float patina=1.-smoothstep(.255,.467,wear-below*.061);
  vec3 ink=paint;
  float moisture=.087;
  bool canopy=(cat>=1.5&&cat<2.5);
  if(cat>10.5){
    float yarn=noise(uv*94.);
    ink*=.817+.29*grain1+.157*yarn;
    moisture=cat>12.5?.91:cat>11.5?.073:.046;
  }else if(cat<.5||cat>9.5){
    float knots=noise(uv*vec2(18.,2.7));
    float vein=sin(x*158.+2.3*knots+1.6*grain1);
    float plank=1.-smoothstep(.009,.025,abs(fract(x*3.653)-.5));
    ink*=.49+.37*knots+.49*grain1+.26*grit+.14*vein;
    ink*=1.-plank*.27;
    ink=mix(ink,vec3(.026,.017,.012),patina*.59);
    moisture=cat<.5?.305:.146;
  }else if(cat<1.5){
    float soot=pow(max(.0,noise(vec2(x*5.7,y*1.36))*.51+wear*.65),3.);
    float line=noise(vec2(x*41.3,y*4.7));
    float damage=clamp(patina*.52+soot*.93+line*.146+below*.29,0.,.97);
    ink=mix(ink,vec3(.07,.076,.086),damage);
    ink*=.83+grain1*.21+.19*grit;
    float jaw=mod(wp.y+.32,3.17);
    ink*=.42+.58*smoothstep(.0,1.,3.17-jaw);
    moisture=.043;
  }else if(canopy){
    ink*=.73+.71*stain.b+.117*grit;
    moisture=.42;
  }else if(cat<4.5){
    vec3 stonewear=stone*.91+vec3(.21,.209,.194);
    ink*=stonewear*(.76+.77*grit+.54*grain1);
    float moss=clamp((.84-grain1)*below*.94+patina*below*.64,0.,1.);
    ink=mix(ink,vec3(.036,.043,.022),moss);
    moisture=.083+.142*noise(uv*8.);
    if(cat>3.5){
      vec2 slab=vec2(layUV.x*1.21,layUV.y*2.47);
      slab.x+=floor(slab.y)*.5;
      vec2 joint=abs(fract(slab)-.5);
      ink*=1.-.71*smoothstep(.476,.495,max(joint.x,joint.y));
      moisture+=.177;
    }
  }else if(cat<5.5){
    ink*=.78+.53*grain1;
  }else if(cat<7.5){
    float edge=smoothstep(.03,.66,abs(dot(N,eye)));
    float reeds=(1.-smoothstep(.06,.35,abs(fract(wp.y*(cat>6.5?31.:71.))-.5)));
    ink*=1.14+.36*grit+.37*grain1;
    ink*=.59+.48*edge;
    ink*=1.-.267*reeds;
  }else if(cat<9.5){
    ink*=.75+.25*grit+stain;
    moisture=.374;
  }
  vec3 cool=vec3(.473,.709,1.);
  vec3 hot=vec3(1.,.479,.142);
  float sun=clamp(dot(N,normalize(vec3(-.36,.68,-.62))),.0,1.);
  float zenith=clamp(.59+.41*N.y,.0,1.);
  float age=1.-smoothstep(.7,6.34,abs(wp.y-1.87));
  vec3 ambient=vec3(.118,.15,.211)+cool*(.41*zenith+.71*sun);
  ambient+=vec3(.38,.505,.732)*smoothstep(1.9,6.,wp.y);
  ambient+=vec3(.24,.144,.097)*max(0.,-N.y);
  vec3 light=spill*spill*age*vec3(2.9,2.16,1.04);
  if(cat<1.5)light+=hot*pow(.5+.5*cos(wp.z*2.367),3.)*.223*age;
  vec3 normal=normalize(N+(vec3(grit,wear,grain1)-.5)*(.143+.125*patina));
  vec3 r=reflect(-eye,normal);
  float wick=pow(max(.0,1.-abs(r.y-.233)),11.);
  float sky=pow(max(.0,r.y),3.1);
  vec3 reflection=cool*(.43*sky+.16*rim)+hot*wick*(.56+.29*sun)+light*.123;
  float wet=moisture*(1.-.48*patina)*(.34+grit*.88);
  vec3 rgb=ink*(ambient+light)*info.y+reflection*wet;
  float occl=mix(.33+shade*.67,1.,smoothstep(0.,1.14,wp.y));
  rgb*=occl*(.66+.34*smoothstep(-.38,.44,wp.y));
  if(cat>5.5&&cat<7.5)rgb=ink*info.y;
  rgb+=hot*max(0.,.24-dot(wp-player,wp-player)*.017)*paint*.81;
  if(cat>10.5){
    rgb+=vec3(.303,.241,.106)*rim*max(0.,-N.x);
    rgb+=vec3(.052,.098,.161)*pow(rim,1.3);
  }
  #ifdef WALKER
    if(cat>11.5 && cat<12.5) {
      float edgeLight=pow(max(0.,dot(normalize(vec3(.8,.65,.2)),N)),2.);
      rgb=paint*vec3(1.22,.866,.598)*(.392+.549*zenith+.347*sun)+paint*light*.32;
      rgb+=vec3(.137,.063,.033)*edgeLight+hot*rim*.211;
    }else if(cat>10.5&&cat<11.5) {
      rgb*=.79+.34*noise(uv*65.);
      rgb+=ink*(.1*sun+rim*.115);
    }
  #endif
  if(cat>12.5)rgb+=cool*(.123+.15*rim)+hot*pow(wick,5.)*.276;
  #ifdef WEST_LAKE
    float fog=1.-exp(-.000058*dist*dist);
    float glow=exp(-length(normalize(wp-cameraPosition)-normalize(vec3(.81,.147,-.568)))*3.776);
    float edge=abs(dot(N,normalize(vec3(.79,.27,-.55))));
    if(cat<5.5 || cat>7.5)rgb+=vec3(.71,.288,.076)*ink*(.095+edge*.41);
    vec3 haze=vec3(.158,.226,.261)+vec3(.707,.223,.058)*glow;
    rgb=mix(rgb,haze,fog)+glow*vec3(.106,.038,.012)*smoothstep(.0,32.,dist);
    gl_FragColor=vec4(rgb,1.);
  #else
    float fog=1.-exp(-.000131*dist*dist);
    gl_FragColor=vec4(mix(rgb,vec3(.102,.181,.247),fog),1.);
  #endif
  ${colors}
 }`

/** One draw for a fixed building, stone bridge or ferry. Vertices are packed in
 * that object's own space, so all moving and distant parts can be culled. */
export class Carpentry {
  player = v()
  mat: T.ShaderMaterial
  pools: T.Texture
  private paints = new Map<string, T.MeshBasicMaterial>()
  constructor(
    public k: Kit,
    layout: Layout,
    src: Record<string, T.Texture>
  ) {
    this.pools = pools(k, layout)
    this.mat = k.own(
      new T.ShaderMaterial({
        uniforms: {
          pools: { value: this.pools },
          slate: { value: src.bluestone },
          metal: { value: src.steel },
          player: { value: this.player }
        },
        defines: layout.city.name === '杭州' ? { WEST_LAKE: 1 } : {},
        vertexShader: pass,
        fragmentShader: plaster,
        side: T.DoubleSide
      })
    )
  }
  paint(hex: number, id = WOOD, intensity = 1) {
    const key = [hex, id, intensity].join()
    let m = this.paints.get(key)
    if (!m) {
      m = this.k.own(new T.MeshBasicMaterial({ color: hex }))
      m.userData.finish = [id, intensity]
      this.paints.set(key, m)
    }
    return m
  }
  pack(parent: T.Object3D) {
    const packed = group(parent)
    parent.updateWorldMatrix(true, true)
    const inv = parent.matrixWorld.clone().invert()
    const matrix = new T.Matrix4(),
      nm = new T.Matrix3()
    const list: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = []
    let vertices = 0,
      indices = 0
    parent.traverse((node) => {
      if (!(node instanceof T.Mesh) || !node.material.userData?.finish) return
      list.push(node)
      vertices += node.geometry.attributes.position.count
      indices += node.geometry.index?.count ?? node.geometry.attributes.position.count
    })
    const p = new Float32Array(vertices * 3),
      n = new Float32Array(vertices * 3),
      rgb = new Float32Array(vertices * 3)
    const styles = new Float32Array(vertices * 2),
      faces = vertices < 65535 ? new Uint16Array(indices) : new Uint32Array(indices)
    const a = v()
    let offset = 0,
      u = 0
    for (const m of list) {
      const geo = m.geometry,
        attr = geo.attributes
      matrix.multiplyMatrices(inv, m.matrixWorld)
      nm.getNormalMatrix(matrix)
      // The same finish covers the entire mesh. Keep conversion out of the
      // inner loop and write into each of the three flat attributes directly.
      const [finish, strength] = m.material.userData.finish
      const { r, g, b } = m.material.color
      const { position, normal } = attr
      for (let j = 0; j < position.count; j++) {
        const i = offset + j,
          o = 3 * i
        a.fromBufferAttribute(position, j).applyMatrix4(matrix)
        p[o] = a.x
        p[o + 1] = a.y
        p[o + 2] = a.z
        a.fromBufferAttribute(normal, j).applyNormalMatrix(nm)
        n[o] = a.x
        n[o + 1] = a.y
        n[o + 2] = a.z
        rgb[o] = r
        rgb[o + 1] = g
        rgb[o + 2] = b
        styles[2 * i] = finish
        styles[2 * i + 1] = strength
      }
      const index = geo.index
      if (index) for (let j = 0; j < index.count; j++) faces[u++] = index.getX(j) + offset
      else for (let j = 0; j < attr.position.count; j++) faces[u++] = j + offset
      offset += attr.position.count
      m.removeFromParent()
    }
    const cleaned: T.Object3D[] = []
    parent.traverse((n) => {
      if (n !== parent && n !== packed && n instanceof T.Group) cleaned.push(n)
    })
    for (const node of cleaned.reverse()) if (!node.children.length) node.removeFromParent()
    const g = this.k.own(new T.BufferGeometry())
    g.setAttribute('position', new T.BufferAttribute(p, 3))
    g.setAttribute('normal', new T.BufferAttribute(n, 3))
    g.setAttribute('pigment', new T.BufferAttribute(rgb, 3))
    g.setAttribute('finish', new T.BufferAttribute(styles, 2))
    g.setIndex(new T.BufferAttribute(faces, 1))
    return mesh(packed, g, this.mat)
  }
}
