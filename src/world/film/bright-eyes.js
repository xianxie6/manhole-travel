import * as T from 'three'
import { group, mesh, pi } from '../kit'
import { ease, sat } from './sculpt'
const { sin, cos, max, min } = Math

// Local +Z is the corneal normal. On the left side of the picture (+Z cheek),
// the eye's +X axis points in toward the bridge of the nose.
export const orbit = {
  y: -0.029,
  z: 0.146,
  rx: 0.0559,
  ry: 0.0591,
  depth: 0.0185
}
// Conform the lens to the surface net, then lift its clear centre. The entire
// aperture can disappear into the face without a skin-coloured disk.
const vertexShader = `
attribute vec2 aperture;
varying vec3 p,viewer;
uniform float side, dome;
uniform vec4 glance;
void main(){
 vec3 pos=position;
 float bulge=max(0.,1.-dot(aperture,aperture));
 pos+=vec3(.945,.25,.225*side)*(.0032+dome*bulge*(1.-.96*glance.z));
 p=vec3(aperture,bulge);
 vec4 view=modelViewMatrix*vec4(pos,1.);
 vec3 dir=normalize(-view.xyz);
 vec3 e=dir*mat3(normalize(modelViewMatrix[0].xyz),normalize(modelViewMatrix[1].xyz),normalize(modelViewMatrix[2].xyz));
 viewer=vec3(.21*e.x*side-.978*e.z,.965*e.y-.26*e.x,.95*e.x);
 gl_Position=projectionMatrix*view;
}`
const fragmentShader = `
varying vec3 p,viewer;
uniform vec4 glance;
uniform vec2 warmth;
uniform vec2 lids;
uniform float side;
float disc(vec2 v, vec2 radius, float aa){
 return 1.-smoothstep(1.-aa,1.+aa,length(v/radius));
}
void main(){
 vec2 st=p.xy;
 float aa=clamp(.47*length(fwidth(st)),.003,.22);
 float u=st.x*side;
 float span=sqrt(max(0.,1.-u*u));
 // A small inner canthus and a flatter rising lower lid where the cheek presses up.
 float blink=glance.z, squint=glance.w;
 float seam=(.178+.102*warmth.x-.518*u*u)*span-.075*u-.082;
 float top=mix((.942-.094*squint+.098*lids.x)*span-.091*u-.011,seam,blink);
 float lower=mix(-(.831-.261*squint)*span+.047*u-.059+(.167+.071*warmth.x)*span*span,seam,blink);
 float edge=min(top-st.y,st.y-lower);
 float d=length(st);
 float fringe=mix(st.y>0.?.071:.018,.011+.052*span,blink);
 if(d>1.||edge < -fringe)discard;
 vec2 projected=viewer.xy*vec2(.105,.104)*p.z;
 // Stroma and pupil sit behind the clear lens. Reflections move with the
 // view, not the eyeball. A light occlusion gradient sits under the upper lid.
 vec2 q=(st-glance.xy-projected)*vec2(1.,.936);
 float r=length(q);
 float angle=atan(q.y,q.x);
 float strand=.45*sin(angle*61.+r*8.+.42*sin(angle*17.))+.34*sin(angle*109.-r*6.)+.21*cos(angle*35.+r*26.);
 strand*=1.-smoothstep(.013,.071,aa);
 float light=smoothstep(-.57,.66,-q.y-.267*q.x+.068);
 vec3 iris=mix(vec3(.085,.022,.008),vec3(.397,.142,.033),light);
 iris+=vec3(.129,.061,.007)*smoothstep(.322,.68,-q.y);
 iris*=1.+.268*strand;
 // Amber at the lower iris, with a dark limbal ring just inside the sclera.
 iris+=vec3(.141,.054,.009)*smoothstep(.47,.68,r)*(1.-smoothstep(.706,.847,r))*light;
 iris=mix(iris,vec3(.052,.011,.0028),smoothstep( .711,.812,r));
 float pupil=.549+.049*warmth.x+.047*lids.y;
 iris=mix(vec3(.026,.014,.009),iris,smoothstep(pupil-aa-.044,pupil+aa+.042,r));
 vec3 white=mix(vec3(.94,.762,.579),vec3(.704,.393,.21),.64*smoothstep(.36,1.,d));
 vec3 color=mix(iris,white,smoothstep(.806-aa,.835+aa,r));
 float occlusion=smoothstep(.0,.275,edge);
 color*=mix(.42,1.,occlusion)*(.71+.29*smoothstep(.06,.57,top-st.y));
 vec2 h=st-vec2(.18,.18)*viewer.xy;
 color+=vec3(.026,.024,.023)*smoothstep(-.084,.65,h.y-.12*h.x*h.x)*(1.-smoothstep(.68,.91,r));
 // A broad reflected window with two softer pin highlights on the lower wet rim.
 vec2 spot=h-vec2(-.224+.138*side,.275);
 float gleam=smoothstep(-.01,.144,edge);
 color+=gleam*vec3(.035,.032,.026)*disc(h-vec2(-.208,.35),vec2(.415,.161),.58);
 color+=vec3(.074,.053,.041)*exp(-dot(spot,spot)*34.);
 // The softbox and the smaller amber return move in corneal space.
 // Roll the second reflection off at the lid and the edge of the iris.
 color+=gleam*vec3(1.23,1.073,.89)*disc(vec2(spot.x-.11*spot.y,spot.y),vec2(.094,.112),.16+aa*6.53);
 color+=gleam*vec3(.59,.444,.276)*disc(spot-vec2(.032,.031),vec2(.046,.05),aa*13.);
 vec2 ember=h-vec2(.175+.097*side,-.269);
 float inside=(1.-smoothstep(.67,.86,r))*smoothstep(.015,.115,edge);
 color+=inside*vec3(.314,.19,.133)*disc(ember,vec2(.037,.03),.41+aa*14.);
 color+=inside*vec3(.105,.056,.023)*disc(h-vec2(.118,-.433),vec2(.211,.025),aa*7.);
 color+=.047*inside*vec3(.66,.291,.063)*exp(-9.*dot(ember,ember));
 float rim=1.-smoothstep(.002-aa,.052+aa,st.y-lower);
 color+=vec3(.092,.045,.018)*rim*smoothstep(-.04,.37,top-st.y);
 // Surround the almond with velvet and a soft crease. At full blink only
 // the curved seam remains, with no white sliver or floating iris.
 float upper=smoothstep(-.04,.12,2.*st.y-top-lower);
 float band=mix(.004,.151,upper)*mix(1.,.43,blink);
 float line=1.-smoothstep(.001-aa*.4,band+aa,edge);
 color=mix(color,mix(vec3(.264,.112,.046),vec3(.041,.015,.009),max(upper,blink)),max(line,smoothstep(.87,.986,blink)));
 color=mix(color,vec3(.05,.019,.008),smoothstep(.957,1.,d));
 gl_FragColor=vec4(color*warmth.y,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`

export function brightEye(k, head, s, forehead) {
  const { y, z, rx, ry, depth } = orbit
  const lids = new T.Vector2(),
    glance = new T.Vector4(),
    warmth = new T.Vector2(0, 1)
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: {
        glance: { value: glance },
        lids: { value: lids },
        warmth: { value: warmth },
        side: { value: s },
        dome: { value: depth }
      },
      vertexShader,
      fragmentShader
    })
  )
  const vertices = [],
    uv = [],
    tri = []
  const across = 36,
    rows = 24
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= across; i++) {
      const u = (2 * i) / across - 1,
        h = (2 * j) / rows - 1
      const Z = s * z - rx * u,
        Y = y + ry * h
      vertices.push(forehead(Y, Z), Y, Z)
      uv.push(u, h)
      if (i && j) {
        const a = j * (across + 1) + i,
          b = a - across - 1
        tri.push(b - 1, b, a, b - 1, a, a - 1)
      }
    }
  const lens = k.own(new T.BufferGeometry())
  lens.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  lens.setAttribute('aperture', new T.Float32BufferAttribute(uv, 2))
  lens.setIndex(tri)
  const cornea = mesh(head, lens, mat)
  cornea.name = 'Amber iris'
  const brow = group(head)
  const center = 0.153
  // Align each eyebrow to the curved forehead at rest. Rotate around its own
  // mid-point so an inquisitive brow can lift independently of the other.
  const by = 0.058,
    bx = forehead(by, s * center)
  const positions = [],
    index = []
  for (let j = 0; j <= 22; j++) {
    const u = j / 11 - 1
    const radius = 0.0085 * (0.036 + 0.964 * max(0, 1 - u * u) ** 0.64) * (1 + 0.27 * u)
    const z = -s * u * 0.042,
      y = 0.012 * (1 - u * u) + 0.007 * u - 0.01
    const x = forehead(by + y, z + s * center) - bx
    for (let i = 0; i < 10; i++) {
      const a = i * pi * 0.2
      positions.push(x + sin(a) * radius * 0.83, y + cos(a) * radius, z)
      if (j < 22) {
        const l = j * 10 + i,
          r = j * 10 + ((i + 1) % 10)
        if (s === 1) index.push(l, r, l + 10, r, r + 10, l + 10)
        else index.push(l, l + 10, r, r, l + 10, r + 10)
      }
    }
  }
  const shape = k.own(new T.BufferGeometry())
  shape.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  shape.setIndex(index)
  shape.computeVertexNormals()
  const arch = mesh(brow, shape, k.mat(0x482f26, 0.97))
  arch.material.side = T.DoubleSide
  arch.name = 'Brow'
  return (blink, horizontal, vertical, lift, squint, joy, aperture, dilate) => {
    // Keep conjugate motion even if the character is looking at a near object.
    const bias = 0.211 * s
    glance.set(
      bias + min(0.336, max(-0.336, horizontal)),
      min(0.314, max(-0.245, vertical)) + 0.093,
      blink,
      squint
    )
    warmth.set(joy, 0.91 + 0.084 * joy)
    lids.set(aperture + vertical * 1.14 - 0.13 * squint, dilate)

    const byDelta = 0.0172 * lift - 0.0062 * blink - 0.011 * squint + 0.0036 * aperture
    brow.position.set(bx + 0.008 - 0.4 * byDelta, by + byDelta, s * center)
    brow.rotation.x = s * (0.297 * lift - 0.146 * squint + 0.068 * aperture)
  }
}

const pulse = (t, start, length) =>
  ease(start, start + 0.074, t) * (1 - ease(start + length - 0.123, start + length, t))
// Sample the nearest open pose for a photo. A constant offset can land
// on the second half of a double blink. Do not advance the live clock.
export function openEyeTime(t) {
  if (expression(t).blink <= 0.025) return t
  for (let i = 1; i <= 18; i++) {
    const delta = i / 120
    if (expression(t + delta).blink <= 0.025) return t + delta
    if (expression(t - delta).blink <= 0.025) return t - delta
  }
  return t
}
export function expression(t, mood = 0) {
  const cycle = ((t % 10.5) + 10.5) % 10.5
  const blink = max(
    pulse(cycle, 2.255, 0.224),
    pulse(cycle, 6.17, 0.242),
    pulse(cycle, 6.514, 0.208),
    pulse(cycle, 9.03, 0.219)
  )
  const attention = ease(0.42, 0.73, cycle) * (1 - ease(1.38, 1.72, cycle))
  const turn = ease(3.17, 3.39, cycle) * (1 - ease(4.64, 4.81, cycle))
  // The gaze leads, the brow follows, and the mouth softens last. These
  // envelopes are sampled in seconds, including during photo/replay seeks.
  const beat = (at, rise, hold, release) =>
    ease(at, at + rise, cycle) * (1 - ease(at + rise + hold, at + rise + hold + release, cycle))
  const check =
    beat(1.13, 0.096, 0.267, 0.115) - beat(4.91, 0.109, 0.183, 0.166) + 0.88 * beat(7.27, 0.115, 0.285, 0.16)
  const lit =
    beat(0.318, 0.23, 0.318, 0.46) +
    0.89 * beat(4.537, 0.23, 0.39, 0.61) +
    0.67 * beat(7.25, 0.223, 0.261, 0.47)
  const pleased =
    beat(0.64, 0.45, 0.606, 0.62) + beat(4.834, 0.342, 0.574, 0.64) + 0.81 * beat(7.53, 0.416, 0.602, 0.565)
  const sniff =
    (0.47 + 0.53 * cos(20 * t)) ** 2 *
    (beat(1.35, 0.116, 0.293, 0.2) + beat(3.58, 0.18, 0.208, 0.229) + beat(8.005, 0.18, 0.135, 0.16)) *
    (1 - 0.64 * mood)
  return {
    blink,
    sniff,
    check,
    lit,
    pleased,
    x: 0.092 * turn - 0.048 * attention + 0.008 * cos(3.82 * t) + 0.034 * check,
    y: 0.059 * attention - 0.042 * turn + 0.012 * sin(1.69 * t) + 0.013 * check,
    lift: 0.209 + 0.269 * attention + 0.358 * lit + 0.127 * sin(t * 2.21) - 0.227 * turn,
    squint: 0.239 + 0.454 * mood + 0.073 * sin(t * 1.94) + 0.188 * pleased - 0.056 * lit,
    joy: sat(0.476 + 0.114 * attention + 0.072 * sin(t * 1.97) - 0.267 * mood - 0.056 * turn + 0.261 * pleased)
  }
}
