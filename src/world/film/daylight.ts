import * as T from 'three'
import { type Kit, mesh, random, tau, type Obj } from '../kit'
import { colors, grain } from '../wet'

type Clock = { value: number }

// The cone is only a conservative screen mask. Evaluate the chord traversed
// by the eye ray in the local shaft, including the penumbra of the grille.
// A cut against the water plane would outline the proxy, so its base is
// slightly above the surface and the density tends to zero at that height.
export function daylight(
  k: Kit,
  root: Obj,
  clock: Clock,
  height: number,
  radius: number,
  spread: number,
  shift: T.Vector2,
  warm: boolean,
  level = 1
) {
  const geo = k.own(new T.CylinderGeometry(radius * 1.14, spread * 1.14, height, 32, 1, false))
  geo.translate(0, -height * 0.5, 0)
  const pts = geo.getAttribute('position')
  for (let i = 0; i < pts.count; i++) {
    const f = -pts.getY(i) / height
    pts.setX(i, pts.getX(i) + shift.x * f)
    pts.setZ(i, pts.getZ(i) + shift.y * f)
  }
  const material = k.own(
    new T.ShaderMaterial({
      uniforms: {
        clock,
        height: { value: height },
        radii: { value: new T.Vector2(radius, spread) },
        shift: { value: shift },
        hue: { value: new T.Color(warm ? 0xffba67 : 0xa8d7ff).multiplyScalar(level) }
      },
      transparent: true,
      depthWrite: false,
      side: T.BackSide,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec3 eye,exitPoint;
      void main(){
        eye=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz);
        exitPoint=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 eye,exitPoint;
      uniform float clock,height;
      uniform vec3 hue;
      uniform vec2 shift,radii;
      ${grain}
      void main(){
        vec3 ray=exitPoint-eye;
        float toExit=length(ray);
        ray/=max(.0001,toExit);
        vec2 origin=eye.xz+eye.y/height*shift;
        vec2 across=ray.xz+ray.y/height*shift;
        float velocity=dot(across,across)+.00001;
        float middle=clamp(-dot(origin,across)/velocity,.0,toExit);
        float h=clamp(-(eye.y+middle*ray.y)/height,.0,1.);
        float span=mix(radii.x,radii.y,h);
        vec2 ij=origin+middle*across;
        float chord=sqrt(max(0.,span*span-dot(ij,ij))/velocity);
        float start=max(0.,middle-chord);
        float stop=min(toExit,middle+chord);
        float vapour=noise(vec2(ij.x*2.1+ij.y,h*5.31-clock*.36));
        float sum=0.;
        for(int i=0;i<7;i++){
          float t=mix(start,stop,(float(i)+.5)/7.);
          float q=-(eye.y+ray.y*t)/height;
          vec2 uv=(origin+across*t)/mix(radii.x,radii.y,clamp(q,0.,1.));
          float r=dot(uv,uv);
          vec2 bars=abs(fract(uv*5.+.5)-.5);
          float open=smoothstep(.045,.235+q*.18,bars.x)*smoothstep(.0,.26,bars.y);
          float air=max(0.,1.-q);
          sum+=(.29+.96*open)*(1.-smoothstep(.21,.988,r))*air*air*air*smoothstep(-.05,.061,q)*smoothstep(.065,.93,t);
        }
        float l=sum/7.*min(1.42,(stop-start)/(radii.x*1.36))*(.54+.28*vapour);
        gl_FragColor=vec4(hue,l);
        ${colors}
      }`
    })
  )
  const light = mesh(root, geo, material)
  light.renderOrder = 2
  return light
}

// One drop and its expanding capillary rings use the same seed, position
// and clock. Gravity determines the impact time. No per-frame CPU particles.
export function seep(
  k: Kit,
  root: Obj,
  clock: Clock,
  height: number,
  radius: number,
  count: number,
  seed: number
) {
  const rnd = random(seed),
    data: number[] = []
  for (let i = 0; i < count; i++) {
    const angle = ((i % 11) * tau) / 11 + 0.082 * rnd()
    const offset = radius * (0.875 + 0.107 * rnd())
    data.push(Math.cos(angle) * offset, Math.sin(angle) * offset, rnd(), rnd())
  }
  const geo = k.own(new T.InstancedBufferGeometry())
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  geo.setAttribute('drip', new T.InstancedBufferAttribute(new Float32Array(data), 4))
  geo.instanceCount = count
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: { clock, height: { value: height } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float clock,height;
      attribute vec4 drip;
      varying float impact,shine;
      varying vec2 q;
      void main(){
        float period=.49+sqrt(2.*height/9.81)+drip.w*.83;
        float life=mod(clock+period*drip.z,period);
        impact=life-sqrt(2.*height/9.81);
        q=position.xy;
        vec3 p=vec3(drip.x,max(.012,height-4.905*life*life)-height,drip.y);
        float size=.0031+.0046*drip.w;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        if(impact<0.){
          eye.xy+=q*vec2(size,size+.023*life);
        }else{
          p.xz+=q*(.041+.53*impact);
          eye=modelViewMatrix*vec4(p,1.);
        }
        shine=(.19+.64*drip.w)*smoothstep(.21,1.67,-eye.z)*(1.-smoothstep(11.,24.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      varying vec2 q;
      varying float impact,shine;
      void main(){
        float r=length(q);
        float v=exp(-dot(q,q)*3.6)*(.86+.67*q.y);
        if(impact>=0.){
          float u=r-.674;
          float ring=cos(u*36.)*exp(-u*u*19.);
          v=max(.0,.122+.158*ring)*(1.-smoothstep(.73,1.,r))*(1.-smoothstep(.01,.478,impact));
        }
        gl_FragColor=vec4(.58,.804,1.16,v*shine);
        ${colors}
      }`
    })
  )
  const drops = mesh(root, geo, mat)
  drops.frustumCulled = false
  return drops
}
