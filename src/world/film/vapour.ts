import * as T from 'three'
import { mesh, type Kit, type Obj } from '../kit'
import { colors, grain } from '../wet'

export type Vent = { origin: T.Vector3; direction: T.Vector3; size: number }

// Condensate escaping a short distance from an outlet before the plume
// warms, rises and disperses. Twelve whorls per vent share one draw.
// Each has a distinct position in the room and an independent depth test.
export function vapour(k: Kit, root: Obj, vents: Vent[], clock: { value: number }, map: T.Texture) {
  const geo = k.own(new T.InstancedBufferGeometry())
  const plane = new T.PlaneGeometry(1, 1)
  geo.index = plane.index
  geo.setAttribute('position', plane.getAttribute('position'))
  geo.setAttribute('uv', plane.getAttribute('uv'))
  const spot: number[] = [],
    flow: number[] = []
  vents.forEach(({ origin, direction, size }, i) => {
    for (let j = 0; j < 12; j++) {
      spot.push(...origin.toArray(), size)
      flow.push(...direction.toArray(), (j + 0.31 * i) / 12)
    }
  })
  geo.instanceCount = spot.length / 4
  geo.setAttribute('vent', new T.InstancedBufferAttribute(new Float32Array(spot), 4))
  geo.setAttribute('flow', new T.InstancedBufferAttribute(new Float32Array(flow), 4))
  const sim = k.own(
    new T.ShaderMaterial({
      uniforms: { clock, puffs: { value: map } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      attribute vec4 vent,flow;
      uniform float clock;
      varying vec2 st;
      varying float alpha,seed,age;
      void main(){
        float phase=flow.w+clock*.59;
        float q=fract(phase);
        vec3 axis=flow.xyz;
        vec3 air=vec3(-axis.z,0.,axis.x);
        float phi=flow.w*115.3+clock*.61;
        vec3 loc=vent.xyz+vent.w*(
          axis*(.076+sqrt(q)*.709)+
          air*(q*(.28*sin(phi)+.32*q+.17*cos(clock*2.36+flow.w*67.3)))+
          vec3(0.,q*(.116+.917*q+.137*cos(phi)),0.));
        vec4 view=modelViewMatrix*vec4(loc,1.);
        float rot=1.43*q+.503*cos(phi)+flow.w*7.31;
        float radius=vent.w*(.16+1.44*pow(q,1.27));
        view.xy+=position.xy*radius;
        gl_Position=projectionMatrix*view;
        st=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*(uv-.5);
        alpha=.167*(.43+.57*smoothstep(-.83,.64,cos(clock*1.06+vent.z*.76)));
        alpha*=smoothstep(0.,.109,q)*(1.-smoothstep(.11,.979,q));
        alpha*=smoothstep(1.319,3.52,-view.z)*(1.-smoothstep(16.,35.,-view.z));
        seed=flow.w;
        age=q;
      }`,
      fragmentShader: `
      uniform sampler2D puffs;
      uniform float clock;
      varying vec2 st;
      varying float alpha,seed,age;
      ${grain}
      void main(){
        float edge=1.-smoothstep(.08,.482,length(st));
        vec2 p=st*.663+vec2(seed*.541,seed*1.462-age*.126);
        float whorl=noise(p*9.+age*.643);
        float n=noise(p*16.3+whorl*1.94+vec2(age*.31,0.));
        vec3 mist=texture2D(puffs,p*.54+vec2(-n,whorl)*.108).rgb;
        float density=smoothstep(.167,.817,.32*mist.g+.28*n+.29*whorl+.13*mist.r);
        vec3 color=mix(vec3(.43,.414,.381),vec3(.478,.663,.829),age);
        gl_FragColor=vec4(color,edge*density*alpha);
        ${colors}
      }`
    })
  )
  const result = mesh(root, geo, sim)
  result.frustumCulled = false
  return result
}
