import * as T from 'three'
import { mesh, random, type Obj } from '../kit'
import type { ClockUniform, Workshop } from '../chambers'
import { grain, colors } from '../wet'

/** Elliptical stream along a quadratic ballistic arc. The ribbons, spray
 * and spray at impact evaluate the same trajectory in local metres. */
export function waterfall(
  host: Workshop,
  src: Obj,
  start: T.Vector3,
  end: T.Vector3,
  arch: number,
  radius: number,
  clock: ClockUniform,
  seed = 41
) {
  const { k, mirror } = host
  const uniforms = {
    A: { value: start },
    B: { value: end },
    radius: { value: radius },
    clock,
    arch: { value: arch },
    salt: { value: seed * 0.391 }
  }
  const fn = `
  uniform vec3 A,B;
  uniform float clock,radius,arch,salt;
  vec3 along(float s) {return mix(A,B,s)+vec3(0.,arch*s*(1.-s),0.);}
  vec3 tangent(float s){return normalize(B-A+vec3(0.,arch*(1.-2.*s),0.));}
  vec3 right=vec3(1.);
  void frame(){right=normalize(cross(B-A,vec3(0.,1.,0.)));}
 `
  const shader = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms,
      vertexShader:
        fn +
        grain +
        `
      varying vec2 st;
      varying vec3 outward,toEye;
      varying float bubbles;
      void main(){
       frame();
       float s=uv.y,theta=uv.x*6.283185;
       float a=sin(theta);
       vec3 n=normalize(cross(right,tangent(s)));
       vec3 pos=along(s);
       float u=3.67*s-clock*2.78+salt;
       float f=noise(vec2(u,a*6.))+.37*noise(vec2(u*4.49,cos(theta)*17.));
       float r=radius*(.91+(.56*f-.13)*smoothstep(.01,.78,s));
       vec3 e=right*cos(theta)*(1.+.34*s)+n*a*(1.-.44*s);
       pos+=e*r;
       st=uv;
       vec4 eye=modelViewMatrix*vec4(pos,1.);
       gl_Position=projectionMatrix*eye;
       toEye=-eye.xyz;
       outward=normalMatrix*e;
       bubbles=f;
      }`,
      fragmentShader:
        fn +
        grain +
        `
      varying vec2 st;
      varying vec3 outward,toEye;
      varying float bubbles;
      void main(){
       float flow=st.y-clock*.854+salt;
       float c=sin(st.x*6.283185);
       vec2 u=vec2(c*11.2+1.26*bubbles,flow*6.1);
       float n=.46*noise(u)+.22*noise(u*2.56)+.19*noise(u*vec2(6.34,10.3))+.13*noise(u*18.);
       vec3 normal=normalize(outward);
       float rim=pow(max(0.,1.-abs(dot(normalize(toEye),normal))),2.23);
       float bead=smoothstep(.438,.79,n+.19*(bubbles-.65));
       vec3 tint=mix(vec3(.012,.039,.057),vec3(.29,.468,.543),n);
       tint+=vec3(.813,.921,1.04)*(bead+.24*rim)*(.47+.926*st.y);
       tint+=vec3(.56,.827,.91)*rim*pow(max(0.,1.-abs(c)),7.);
       gl_FragColor=vec4(tint,1.);
       ${colors}
      }`
    })
  )
  const field = mesh(src, k.own(new T.PlaneGeometry(1, 1, 31, 48)), shader)
  const center = start.clone().lerp(end, 0.5)
  const sphere = new T.Sphere(center, 0.5 * start.distanceTo(end) + Math.abs(arch) * 0.25 + radius * 5)
  field.geometry.boundingSphere = sphere
  const foam = k.own(
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader:
        fn +
        `
     varying float density;
     void main(){
      frame();
      float phase=fract(clock*(.78+.101*position.z)+position.x);
      float a=6.283185*position.y, r=position.z;
      vec3 n=normalize(cross(right,tangent(phase)));
      vec3 pos;
      if(position.x<.58){
        pos=along(phase)+radius*(cos(a)*right+sin(a)*n*.74)*(.89+phase*(.59+r*r*1.15));
      }else{
        vec3 dir=vec3(cos(a),0.,sin(a));
        pos=B+radius*(dir*(.56+phase*3.72)*(.81+.443*r)+vec3(0.,(1.5+11.*r*r)*phase*(1.-phase),0.));
      }
      vec4 view=modelViewMatrix*vec4(pos,1.);
      float range=length(view.xyz);
      gl_PointSize=clamp((41.+76.*r*r)*radius/max(.01,-view.z),1.,27.);
      density=smoothstep(0.,.227,phase)*(1.-smoothstep(.77,1.,phase))*(1.-smoothstep(27.,65.,range))*(.38+.33*r);
      gl_Position=projectionMatrix*view;
     }`,
      fragmentShader: `
    varying float density;
    void main(){
      float a=1.-smoothstep(.047,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(.52,.711,.823,density*a);
      ${colors}
    }`
    })
  )
  const rng = random(seed)
  const pts = k.own(new T.BufferGeometry())
  pts.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 3 * (host.stage.low ? 920 : 2760) }, () => rng()),
      3
    )
  )
  pts.boundingSphere = sphere
  const spray = new T.Points(pts, foam)
  src.add(spray)
  mirror.special.push(spray)
  return field
}
