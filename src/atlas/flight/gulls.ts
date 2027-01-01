import * as T from 'three'
import { type Kit, type SceneMaps, type NumberField, surface, triangles, v, tau } from './construction'
import { dusk } from './aerial'

// Each bird has a rigid body and a two-bone wing. Rotate the primaries about
// the moving wrist. On the upstroke the wrist folds before the outer feathers
// follow. World positions, not screen coordinates, drive the reflected flock.
export function gulls(kit: Kit, scene: T.Scene, maps: SceneMaps, clock: NumberField) {
  const positions: number[] = [],
    faces: number[] = [],
    shades: number[] = []
  const add = (x: number, y: number, z: number, c: number) => {
    positions.push(x, y, z)
    shades.push(c, c * 0.986, c * 0.977)
    return positions.length / 3 - 1
  }
  // Elliptical sections from the tail to the beak; -z is forward.
  const stations = [
    [0.352, 0.033, 0.112, 0.008, 0.547],
    [0.19, 0.01, 0.062, 0.036, 0.728],
    [0.08, 0.011, 0.08, 0.079, 0.743],
    [-0.041, 0.018, 0.092, 0.086, 0.946],
    [-0.112, 0.046, 0.064, 0.063, 0.873],
    [-0.172, 0.081, 0.054, 0.054, 0.896],
    [-0.216, 0.085, 0.046, 0.043, 0.96],
    [-0.235, 0.079, 0.017, 0.018, 0.38],
    [-0.308, 0.075, 0.004, 0.005, 0.21]
  ]
  for (const [j, [z, up, w, h, c]] of stations.entries())
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9
      const id = add(w * Math.sin(a), up + h * Math.cos(a), z, c)
      if (j && i) faces.push(id - 10, id - 1, id, id, id - 9, id - 10)
      if (j && i === 8) faces.push(id - 9, id, id - 8, id - 8, id - 17, id - 9)
    }
  const spans = [
    [0.047, -0.099, 0.163, 0.031, 0.782],
    [0.182, -0.116, 0.145, 0.049, 0.717],
    [0.317, -0.119, 0.104, 0.081, 0.672],
    [0.405, -0.152, 0.077, 0.081, 0.792],
    [0.473, -0.107, 0.049, 0.047, 0.824],
    [0.555, -0.049, 0.063, 0.024, 0.819],
    [0.624, 0.018, 0.096, -0.013, 0.57],
    [0.708, 0.082, 0.143, -0.036, 0.12],
    [0.777, 0.149, 0.164, -0.024, 0.156]
  ]
  for (const d of [-1, 1])
    for (const [j, [x, f, b, y, c]] of spans.entries()) {
      for (let i = 0; i < 3; i++) {
        const a = add(d * x, y + (i === 1 ? 0.021 : 0), f + (b - f) * i * 0.5, i === 2 ? c * 0.91 : c)
        if (!j || !i) continue
        if (d === 1) faces.push(a - 4, a - 3, a, a, a - 1, a - 4)
        else faces.push(a - 4, a - 1, a, a, a - 3, a - 4)
      }
    }
  const geo = kit.own(triangles(positions, undefined, faces))
  geo.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  const ink = surface(
    kit,
    maps,
    clock,
    dusk +
      `
    void main(){
      vec3 n=normalize(N);
      float direct=abs(dot(n,keyAxis));
      vec3 c=C*(vec3(.47,.498,.567)+vec3(.943,.837,.683)*direct);
      c+=vec3(.286,.173,.072)*smoothstep(.33,.9,direct);
      gl_FragColor=vec4(air(c),1.);
    }
  `,
    {},
    {
      side: T.DoubleSide,
      vertexColors: true,
      vertexShader: `
    attribute vec4 flight;
    uniform float time;
    varying vec3 pos,N,C,localP,extent;
    varying vec2 st;
    mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      float dt=time-2.72;
      float p=flight.x*dt+flight.y;
      float thrust=.25+.75*smoothstep(.04,.74,cos(4.9*dt+flight.y));
      float elbow=.145+.537*sin(p)*thrust;
      float wrist=-.154+(.431*sin(p-1.276)-.137)*thrust;
      vec3 point=position,n=normal;
      float side=sign(point.x);
      if(abs(point.x)>.124){
        if(abs(point.x)>.408){
          vec2 pivot=vec2(side*.405,.081);
          point.xy=turn(wrist*side)*(point.xy-pivot)+pivot;
          n.xy=turn(wrist*side)*n.xy;
        }
        point.xy=turn(elbow*side)*point.xy;
        n.xy=turn(elbow*side)*n.xy;
      }
      float roll=flight.z+.134*sin(dt*4.17+flight.y);
      point.xy=turn(roll)*point.xy;
      n.xy=turn(roll)*n.xy;
      point.y+=dt*flight.w+.043*sin(p-2.211);
      point.z-=dt*12.1;
      localP=position;extent=vec3(1.);st=uv;C=color;
      mat4 m=modelMatrix*instanceMatrix;
      pos=(m*vec4(point,1.)).xyz;
      N=normalize(mat3(m)*n);
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`
    }
  )
  const flock = [
    [-23.7, 40.91, 65.48, -0.721, 1.081, 0.172],
    [-17.33, 44.76, 59.3, -0.913, 1.051, -0.171],
    [-10.11, 41.83, 53.2, -0.683, 0.93, 0.074],
    [-10.17, 47.18, 55.1, -0.876, 1.03, 0.219],
    // The trailing three skim along the river. Stagger their depth so that
    // as the camera leaves the slate roofs it catches up with one at a time.
    [0.692, 8.728, 27.479, -0.423, 1.085, -0.23],
    [3.811, 10.95, 25.43, -0.521, 1.092, 0.157],
    [7.12, 13.11, 16.2, -0.394, 0.976, 0.132],
    [17.52, 18.21, 12.11, -0.443, 1.02, -0.23]
  ]
  const batch = kit.own(new T.InstancedMesh(geo, ink, flock.length))
  const controls: number[] = []
  flock.forEach(([x, y, z, yaw, scale, roll], i) => {
    const q = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), yaw)
    const m = new T.Matrix4().compose(v(x, y, z), q, v(scale, scale, scale))
    batch.setMatrixAt(i, m)
    controls.push(17.45 + Math.cos(i * 4.07) * 1.855, i * 1.334 - 2.67, roll, 1.21 * Math.sin(7.1 * i) - 0.551)
  })
  geo.setAttribute('flight', new T.InstancedBufferAttribute(new Float32Array(controls), 4))
  batch.userData.dynamic = true
  batch.boundingSphere = new T.Sphere(v(3, 26, 37), 76)
  scene.add(batch)
}
