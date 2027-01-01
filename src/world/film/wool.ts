import * as T from 'three'
import { mesh, type Kit } from '../kit'

// Each tuft references the animated position and normal buffers of the cloth.
// A strand stays on its fold through a turn without another cloth solver.
// Draw only at close range, after the camera and the render target are known.
export function brushedEdge(k: Kit, cloth: T.Mesh) {
  const sheet = cloth.geometry
  const source = sheet.attributes.position as T.BufferAttribute
  const normal = sheet.attributes.normal as T.BufferAttribute
  const g = k.own(new T.InstancedBufferGeometry())
  const root = new T.InstancedBufferAttribute(source.array, 3)
  const up = new T.InstancedBufferAttribute(normal.array, 3)
  root.setUsage(source.usage)
  up.setUsage(source.usage)
  const blade = []
  for (let j = 0; j < 5; j++) blade.push(-1, 0, j, 1, 0, j, 0, 1, j)
  g.setAttribute('position', new T.Float32BufferAttribute(blade, 3))
  g.setAttribute('pin', root)
  g.setAttribute('outward', up)
  const height = { value: 720 }
  const m = k.own(
    new T.ShaderMaterial({
      uniforms: { height },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
      uniform float height;
      attribute vec3 pin,outward;
      varying vec4 nap;
      vec3 hash(float s){
        vec3 h=fract(vec3(s)*vec3(.1031,.11369,.13787));
        h+=dot(h,h.yzx+19.19);
        return fract((h.xxy+h.yzz)*h.zyx);
      }
      void main(){
        float id=float(gl_InstanceID)*5.+position.z;
        vec3 rand=hash(id+.73),r=hash(id+73.74);
        vec3 n=normalize(outward+vec3(.00001));
        vec3 p=pin+n*.00009;
        vec3 tangent=normalize(cross(n,rand-.5)+.00001);
        p+=tangent*(r.x-.5)*.0051;
        vec4 v=modelViewMatrix*vec4(p,1.);
        vec3 eye=normalize(-v.xyz);
        vec3 nv=normalize(normalMatrix*n);
        vec3 blade=mat3(modelViewMatrix)*(n*(.26+.617*r.z)+tangent*(r.y*1.39-.71));
        float length0=.00136+.00292*rand.x*rand.x;
        float px=2.*abs(v.z)/(height*projectionMatrix[1][1]);
        vec3 edge=normalize(cross(eye,blade)+.00001);
        v.xyz+=blade*length0*position.y + edge*position.x*max(.000195,px*.636);
        gl_Position=projectionMatrix*v;
        float rim=pow(1.-clamp(abs(dot(nv,eye)),0.,1.),1.46);
        vec3 color=mix(vec3(.23,.038,.018),vec3(.648,.172,.084),rand.y)+vec3(.8,.412,.241)*rim;
        float fade=smoothstep(.23,1.84,.0013/max(px,1.e-6));
        nap=vec4(color,fade*(.119+.551*rim)*(.76+.234*rand.z)*(1.-position.y));
      }`,
      fragmentShader: `
      varying vec4 nap;
      void main(){
        gl_FragColor=nap;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
    })
  )
  const fuzz = mesh(cloth, g, m)
  fuzz.name = 'Wool edge'
  fuzz.frustumCulled = false
  m.forceSinglePass = true
  m.onBeforeRender = (renderer, _, camera) => {
    const h = (height.value = renderer.getRenderTarget()?.height ?? renderer.domElement.height)
    const e = fuzz.modelViewMatrix.elements
    const size =
      (h * camera.projectionMatrix.elements[5] * Math.hypot(e[0], e[1], e[2]) * 0.042) /
      Math.max(0.03, Math.abs(e[14]))
    g.instanceCount = size > 24 ? source.count : 0
  }
  g.instanceCount = 0
  // Update before the renderer uploads the attributes, not in the
  // material hook. The render list can be built one pass in advance.
  return () => {
    root.needsUpdate = up.needsUpdate = true
  }
}
