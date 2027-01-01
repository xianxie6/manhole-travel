import * as T from 'three'
import { v, mesh, group } from '../kit'
import { ease, sat, c } from './sculpt'
import { whiskerRibbons } from './whiskers'
import { catOrbit, catLids } from './cat-lids'

// The cats face -X. The cornea follows the cheek in Y/Z. At a blink
// the lens recedes under a curved seam and the actual fleece shows through.
const vertexShader = `
attribute vec2 field;
uniform float side;
uniform vec4 look;
varying vec3 st,viewRay;
void main(){
  float depth=max(0.,1.-dot(field,field));
  vec3 n=normalize(vec3(-.94,.108,.332*side));
  vec3 p=position+n*(.00215+.0143*depth*(1.-look.z));
  vec4 view=modelViewMatrix*vec4(p,1.);
  vec3 ray=normalize(-view.xyz)*mat3(normalize(modelViewMatrix[0].xyz),normalize(modelViewMatrix[1].xyz),normalize(modelViewMatrix[2].xyz));
  viewRay=vec3(.94*ray.z+.332*ray.x*side,.975*ray.y+.108*ray.x,-ray.x);
  st=vec3(field,depth);
  gl_Position=projectionMatrix*view;
}`
const fragmentShader =
  catLids +
  `
uniform vec4 look;
uniform vec2 pupil;
uniform float side, snow;
varying vec3 st,viewRay;
float oval(vec2 p,vec2 size,float edge){
  return 1.-smoothstep(1.-edge,1.+edge,length(p/size));
}
void main(){
  vec2 p=st.xy;
  float radius=length(p);
  float a=clamp(.47*length(fwidth(p)),.004,.188);
  float span=sqrt(max(0.,1.-p.x*p.x));
  float blink=look.z;
  vec2 lids=eyelids(p.x,side,look.zw);
  float top=lids.x,bottom=lids.y;
  float edge=min(top-p.y,p.y-bottom);
  float seamWidth=.014+.046*blink*span;
  if(radius>1. || edge < -seamWidth) discard;
  vec2 source=p-look.xy-st.z*viewRay.xy*vec2(.089,.05);
  float r=length(source);
  float angle=atan(source.y,source.x);
  float strand=(.39*sin(43.*angle+5.*r)+.36*sin(81.*angle-9.*r+.42*cos(29.*angle))+.25*cos(60.*angle-5.*r))*(1.-smoothstep(.014,.09,a));
  float sun=smoothstep(-.75,.78,-source.y-.22*source.x);
  vec3 dark=mix(vec3(.087,.030,.011),vec3(.009,.044,.049),snow);
  vec3 honey=mix(vec3(.557,.225,.057),vec3(.122,.402,.343),snow);
  vec3 edgeTint=mix(vec3(1.,.686,.178),vec3(.542,.954,.76),snow);
  vec3 iris=mix(dark,honey,sun)*(.83+.298*strand);
  iris+=edgeTint*(.027+.14*sun)*smoothstep(.516,.684,r)*(1.-smoothstep(.657,.929,r));
  iris=mix(iris,dark*.69,smoothstep(.744,.946,r));
  float dilate=pupil.x;
  float open=length(source/vec2(.524+.141*dilate,.621+.125*dilate));
  vec3 ink=vec3(.017,.008,.006)+snow*vec3(.002,.005,.007);
  vec3 color=mix(ink,iris,smoothstep(.957-a,1.024+a,open));
  // A narrow hydrated rim and a sliver of warm sclera are revealed by a
  // sideways glance. Neither is painted on the pupil.
  float farSide=smoothstep(.879,1.06,r)*(1.-smoothstep(.35,.852,abs(p.y)));
  color=mix(color,mix(vec3(.239,.134,.084),vec3(.211,.226,.198),snow),farSide*.67);
  color*=mix(.46,1.,smoothstep(.05,.48,top-p.y))*(.52+.48*smoothstep(.0,.183,edge));
  // The bright window glints stay on the clear cornea, independent of pupil motion.
  vec2 h=p-viewRay.xy*.185;
  float shine=smoothstep(.012,.173,edge)*(1.-smoothstep(.74,.972,radius));
  vec2 glint=h-vec2(-.247+.082*side,.284+.037*side);
  color+=shine*vec3(.048,.054,.063)*smoothstep(.02,.723,h.y+.09*sin(h.x*5.))*(1.-.41*smoothstep(.41,.613,h.y));
  color+=shine*vec3(.113,.087,.061)*exp(-dot(glint,glint)*13.);
  color+=shine*vec3(1.71,1.58,1.44)*oval(vec2(glint.x-.157*glint.y,glint.y),vec2(.117,.15),.11+a*4.2);
  color+=shine*vec3(.565,.543,.483)*oval(h-vec2(-.039+.056*side,.394+.035*side),vec2(.039,.042),a*11.);
  color+=shine*vec3(.098,.082,.069)*exp(-dot(h-vec2(.411+.023*side,-.271),h-vec2(.411+.023*side,-.271))*121.);
  color+=shine*vec3(.011,.009,.012)*oval(h-vec2(.353,-.391),vec2(.251,.038),a*8.);
  color+=.038*edgeTint*(1.-smoothstep(.006,.042+a,p.y-bottom))*smoothstep(.094,.41,top-p.y);
  float upper=smoothstep(-.09,.168,2.*p.y-bottom-top);
  vec3 liner=mix(vec3(.114,.055,.032),vec3(.028,.015,.011),max(upper,blink));
  float rim=1.-smoothstep(.003-.48*a,.034+.064*upper+a,edge);
  color=mix(color,liner,max(rim,smoothstep(.834,.982,blink)));
  color=mix(color,liner,smoothstep(.91,1.,radius));
  gl_FragColor=vec4(color*(.92+.069*pupil.y),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function glass(k, head, side, at, snow) {
  const { w, h, z, r } = catOrbit
  const rows = 24,
    cols = 30,
    pts = [],
    uv = [],
    index = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = (i / cols) * 2 - 1,
        v = (j / rows) * 2 - 1
      const Y = h + r * v,
        Z = side * z + w * u
      pts.push(at(Y, Z), Y, Z)
      uv.push(u, v)
      if (i && j) {
        const a = j * (cols + 1) + i,
          b = a - cols - 1
        index.push(b - 1, b, a, b - 1, a, a - 1)
      }
    }
  const g = k.own(new T.BufferGeometry())
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('field', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  const look = new T.Vector4(),
    pupil = new T.Vector2()
  const m = k.own(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { look: { value: look }, side: { value: side }, pupil: { value: pupil }, snow }
    })
  )
  const cornea = mesh(head, g, m)
  cornea.name = 'Kitten lens'
  const pose = (x, y, blink, smile, interest) => {
    look.set(
      -0.083 * side + Math.min(0.269, Math.max(-0.269, x)),
      Math.min(0.244, Math.max(-0.249, y)),
      blink,
      smile
    )
    pupil.set(0.412 + 0.481 * interest + 0.091 * smile, interest)
  }
  return Object.assign(pose, { look })
}

function petalNose(k, head, at) {
  const nose = group(head, at(-0.056, 0) - 0.004, -0.056, 0)
  const g = k.own(new T.SphereGeometry(1, 46, 30)),
    p = g.attributes.position
  const pigment = [],
    berry = c(0xf7887f),
    pink = c(0xffaf9a),
    recess = c(0xaf483d)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const r = Math.hypot((Math.abs(z) - 0.6) / 0.175, (y + 0.065 - 0.4 * (Math.abs(z) - 0.6)) / 0.18)
    const indent = ease(0, 0.54, -x) * (1 - ease(0.39, 1.32, r))
    const shade = berry
      .clone()
      .lerp(pink, 0.72 * ease(-0.26, 0.82, y))
      .lerp(recess, 0.21 * ease(0, -1, y) + 0.77 * indent)
    pigment.push(shade.r, shade.g, shade.b)
    p.setXYZ(
      i,
      x * 0.012 + 0.003 * indent,
      y * 0.0142 + 0.0043 * z * z - 0.001 * y * y,
      z * 0.025 * (1 + 0.27 * y)
    )
  }
  g.setAttribute('color', new T.Float32BufferAttribute(pigment, 3))
  g.computeVertexNormals()
  const obj = mesh(
    nose,
    g,
    k.own(
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.582,
        emissive: 0xad4a39,
        emissiveIntensity: 0.274
      })
    )
  )
  obj.name = 'Petal nose'
  return nose
}

export function milkSmile(q, joy = 0.63) {
  return -0.081 - 0.0098 * Math.sin(q * Math.PI * 0.884) + (0.002 + 0.0095 * joy) * q * q
}

function muzzle(k, head, at) {
  const g = k.own(new T.BufferGeometry())
  const shade = [],
    index = []
  const pigment = c(0x814032),
    tint = c(0xce8f72)
  function shape(relax) {
    const p = []
    for (const side of [0, -1, 1]) {
      const start = p.length / 3
      const count = side ? 26 : 8
      for (let j = 0; j <= count; j++) {
        const u = j / count,
          z = side * (0.041 + 0.007 * relax) * u,
          y = side ? milkSmile(u, relax) : -0.061 - 0.021 * u
        const w = side ? 0.00186 * (1 - 0.758 * u ** 3) : 0.00128
        for (let i = 0; i < 5; i++) {
          const d = i * 0.5 - 1,
            Y = side ? y + d * w : y,
            Z = side ? z : z + d * w
          p.push(at(Y, Z) - 0.0024 - 0.0003 * (1 - d * d), Y, Z)
          if (!relax) {
            const col = pigment.clone().lerp(tint, 0.625 * d * d)
            shade.push(col.r, col.g, col.b)
            if (i < 4 && j < count) {
              const a = start + j * 5 + i
              index.push(a, a + 1, a + 5, a + 5, a + 1, a + 6)
            }
          }
        }
      }
    }
    return new T.Float32BufferAttribute(p, 3)
  }
  g.setAttribute('position', shape(0))
  g.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  g.setIndex(index)
  g.morphAttributes.position = [shape(1)]
  const obj = mesh(head, g, k.own(new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true })))
  obj.name = 'Kitten smile'
  return (joy) => (obj.morphTargetInfluences[0] = joy)
}

function whiskers(k, head, at) {
  const fans = []
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const h = -0.063 - 0.0081 * i
      const w = 0.081 + 0.0038 * i
      const tip = 0.29 + 0.016 * Math.sin(i * 1.581) - 0.011 * i
      fans.push([
        new T.CubicBezierCurve3(
          v(at(h, w) + 0.001, h, s * w),
          v(-0.258, h + 0.014 - i * 0.002, s * 0.143),
          v(-0.273 + 0.004 * i, h + 0.024 - i * 0.007, s * (tip - 0.049)),
          v(-0.241 - 0.017 * Math.sin(i * 1.81), h + 0.015 - 0.014 * i, s * tip)
        ),
        0.917 - 0.072 * i
      ])
    }
  }
  return whiskerRibbons(k, head, fans, 'Moustache')
}

export function kittenBlink(t) {
  const phase = ((t % 5.16) + 5.16) % 5.16
  const beat = (at, duration) =>
    ease(at, at + 0.098, phase) * (1 - ease(at + duration - 0.142, at + duration, phase))
  return Math.max(beat(2.985, 0.326), beat(4.596, 0.264) * 0.73)
}
export function kittenFace(k, head, field) {
  const at = (y, z) => {
    let a = -0.32,
      b = -0.064
    for (let i = 0; i < 15; i++) {
      const mid = (a + b) * 0.5
      if (field(mid, y, z) > 0) a = mid
      else b = mid
    }
    return (a + b) * 0.5
  }
  const snow = { value: 0 }
  const eyes = [-1, 1].map((s) => glass(k, head, s, at, snow))
  const nose = petalNose(k, head, at)
  const whisk = whiskers(k, head, at)
  const smile = muzzle(k, head, at)
  const still = nose.position.clone()
  const aim = v()
  let clock = 0,
    closing = 0,
    glad = 0,
    interest = 0,
    smallX = 0,
    smallY = 0
  function pose(x, y, joy, focus, slow = 0) {
    const happiness = sat(glad + joy)
    const attentive = sat(interest + 0.23 * focus)
    for (const eye of eyes) eye(x, y, Math.max(closing, sat(slow)), happiness, attentive)
    smile(happiness)
  }
  return {
    snow,
    lids: eyes[0].look,
    play(t, attention) {
      clock = t
      const phase = ((t % 5.16) + 5.16) % 5.16
      closing = kittenBlink(t)
      const study = ease(0.464, 0.69, phase) * (1 - ease(1.56, 1.934, phase))
      const sniff = (0.5 + 0.5 * Math.cos(22 * t)) ** 2 * study
      interest = sat(0.38 + 0.365 * attention + 0.213 * study)
      glad = sat(0.397 + 0.247 * attention + 0.12 * Math.sin(1.67 * t) + 0.36 * closing)
      smallX = 0.062 * Math.sin(t * 1.38) - 0.057 * study
      smallY = 0.028 * Math.sin(t * 2.23) + 0.073 * study
      nose.position.copy(still)
      nose.position.y += 0.00154 * sniff
      nose.position.x -= 0.00211 * sniff
      whisk(sniff, glad, clock)
      pose(smallX, smallY, 0, 0)
    },
    attend(target, weight = 1, joy = 0, slow = 0) {
      head.updateWorldMatrix(true, false)
      head.worldToLocal(aim.copy(target))
      const ahead = Math.max(0.088, -aim.x - 0.163)
      const amount = sat(weight) * ease(0.038, -0.17, aim.x)
      const x = 0.43 * Math.atan2(aim.z, ahead),
        y = 0.398 * Math.atan2(aim.y - catOrbit.h, Math.hypot(aim.z, ahead))
      pose(smallX + amount * (x - smallX), smallY + amount * (y - smallY), joy, amount, slow)
    }
  }
}
