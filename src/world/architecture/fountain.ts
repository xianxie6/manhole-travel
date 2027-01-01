import * as T from 'three'
import { type Obj, type Kit, random, tau, v } from '../kit'
import { colors } from '../wet'

// A stream is continuous near the nozzle and breaks into beads on the way
// down. Time of flight is derived from the changing head of water.
export function spray(k: Kit, root: Obj, colour: number, seed: number) {
  const rnd = random(seed + 3862)
  const axes: number[] = [],
    data: number[] = []
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9
    const height = 0.83 + 0.585 * rnd()
    for (let j = 0; j < 133; j++) {
      axes.push(Math.sin(a), height, Math.cos(a))
      data.push((j + rnd()) / 133, rnd(), rnd(), rnd())
    }
  }
  const shape = k.own(new T.BufferGeometry())
  shape.setAttribute('position', new T.Float32BufferAttribute(axes, 3))
  shape.setAttribute('bead', new T.Float32BufferAttribute(data, 4))
  shape.boundingSphere = new T.Sphere(v(0, 0.69, 0), 1.328)
  const tint = new T.Color(colour)
  const clock = { value: 0 },
    pixels = { value: 420 }
  const mat = k.own(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock, pixels, tint: { value: tint } },
      vertexShader: `
      attribute vec4 bead;
      uniform float clock,pixels;
      varying vec2 weight;
      void main(){
        float h=position.y;
        float age=fract(bead.x+clock*inversesqrt(h));
        float arch=4.*age*(1.-age);
        float fall=smoothstep(.17,1.,age);
        float fine=step(.738,bead.w);
        float variation=mix(.018,.121,fine)*fall;
        float spread=.0019+variation;
        vec2 axis=position.xz;
        vec2 xz=axis*(.144+age*(.507+spread*(bead.z-.5)))+
          vec2(-axis.y,axis.x)*spread*(bead.y-.5);
        float y=h*arch*(1.+(bead.z-.5)*variation);
        // Deflected droplets skipping off the drain.
        if(bead.w>.92){
          xz=axis*(.651+.136*(bead.z-.5)*age)+vec2(axis.y,-axis.x)*.157*age*(bead.y-.5);
          y=arch*.138*h*bead.z;
        }
        vec4 view=modelViewMatrix*vec4(xz.x,y,xz.y,1.);
        gl_Position=projectionMatrix*view;
        float scale=pixels*projectionMatrix[1][1]/max(.25,-view.z);
        float radius=(.009+.013*bead.z)*(1.-.34*fall)*(1.-fine*.32)*scale;
        gl_PointSize=clamp(radius,1.08,11.);
        weight=vec2((.48+.17*bead.w-.287*fall)*min(1.,radius*.841),bead.y);
      }`,
      fragmentShader: `
      varying vec2 weight;
      uniform vec3 tint;
      void main(){
        vec2 q=gl_PointCoord-.5;
        float d=dot(q,q);
        float a=1.-smoothstep(.037,.246,d);
        vec2 h=q+vec2(.07,.19);
        float highlight=exp(-dot(h,h)*55.)*weight.y;
        vec3 c=mix(tint,vec3(.324,.493,.724),.82)+vec3(.93,.89,.761)*(highlight*2.3+d);
        gl_FragColor=vec4(c,a*weight.x*(.625+highlight));
        ${colors}
      }`
    })
  )
  const mist = new T.Points(shape, mat)
  const size = new T.Vector4()
  mist.onBeforeRender = (r) => {
    pixels.value = r.getCurrentViewport(size).w * 0.5
  }
  root.add(mist)
  return (t: number) => {
    clock.value = t * 1.06
  }
}
