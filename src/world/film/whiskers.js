import * as T from 'three'
import { mesh, v } from '../kit'

// Six individual 3D curves, projected to camera-facing strips. The guard
// band carries the pixel integral of a narrow line, not a bright opaque dot.
// Only these separated strands blend. The dense coat still writes depth.
export function whiskers(k, head, surface) {
  const fans = []
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const y = -0.085 - 0.012 * i,
        z = 0.07 + 0.006 * i
      const arc = new T.CubicBezierCurve3(
        v(surface(y, z) - 0.0006, y, z * side),
        v(0.367 - 0.002 * i, y + 0.009 - 0.007 * i, side * 0.108),
        v(0.351 - 0.001 * i, y + 0.016 - 0.013 * i, side * (0.168 - 0.004 * i)),
        v(0.303 + 0.009 * i, y + 0.007 - 0.021 * i, side * (0.226 - 0.012 * i))
      )
      fans.push([arc, 1 - 0.057 * i])
    }
  return whiskerRibbons(k, head, fans, 'Whisker fan')
}

export function whiskerRibbons(k, head, fans, name) {
  const points = [],
    tangents = [],
    bars = [],
    indices = []
  const segments = 14
  for (const [arc, thickness] of fans) {
    const base = points.length / 3
    for (let j = 0; j <= segments; j++) {
      const t = j / segments
      const p = arc.getPoint(t),
        tangent = arc.getTangent(t)
      for (const s of [-1, 1]) {
        points.push(p.x, p.y, p.z)
        tangents.push(tangent.x, tangent.y, tangent.z)
        bars.push(s, t, thickness)
      }
      if (j === segments) continue
      const a = base + 2 * j
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = k.own(new T.BufferGeometry())
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('sweep', new T.Float32BufferAttribute(tangents, 3))
  g.setAttribute('across', new T.Float32BufferAttribute(bars, 3))
  g.setIndex(indices)
  const height = { value: 720 },
    breath = { value: new T.Vector2() }
  const mat = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      depthWrite: false,
      transparent: true,
      forceSinglePass: true,
      uniforms: { height, breath },
      vertexShader: `
      attribute vec3 sweep,across;
      uniform float height;
      uniform vec2 breath;
      varying vec4 coverage;
      void main(){
        vec3 tip=position;
        // Let the hair bend at the follicle without sliding its root.
        tip.xy+=breath*across.y*across.y*across.z;
        vec4 p=modelViewMatrix*vec4(tip,1.);
        vec3 dir=normalize(mat3(modelViewMatrix)*sweep);
        vec3 normal=cross(dir,normalize(-p.xyz));
        float strength=smoothstep(.05,.52,length(normal));
        float pixel=2.*abs(p.z)/(height*abs(projectionMatrix[1][1]));
        float base=.00076*length(modelViewMatrix[0].xyz)/pixel;
        float width=clamp(base,.36,1.38)*across.z*(1.-.65*across.y);
        float offset=across.x*(width+.86);
        p.xyz+=normalize(normal+.000001)*offset*pixel;
        gl_Position=projectionMatrix*p;
        coverage=vec4(offset,width,across.y,strength*smoothstep(.03,.13,base));
      }`,
      fragmentShader: `
      varying vec4 coverage;
      void main(){
        float w=coverage.y;
        float d=abs(coverage.x);
        float a=clamp(min(d+.56,w)-max(d-.56,-w),0.,1.);
        a*=coverage.w*smoothstep(.025,.26,coverage.z)*(1.-smoothstep(.77,1.,coverage.z));
        gl_FragColor=vec4(vec3(1.2,.907,.679),.47*a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
    })
  )
  mat.onBeforeRender = (r) => (height.value = r.getRenderTarget()?.height ?? r.domElement.height)
  const ribbon = mesh(head, g, mat)
  ribbon.name = name
  return (sniff, joy, t) => {
    breath.value.set(
      0.012 * sniff + 0.0025 * Math.sin(3 * t),
      0.006 * sniff + 0.009 * (joy - 0.59) + 0.002 * Math.sin(3.2 * t - 0.31)
    )
  }
}
