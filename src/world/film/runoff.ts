import * as T from 'three'
import { group, mesh, type Kit, type Obj } from '../kit'
import { colors, grain } from '../wet'

// A curling sheet forms between the falling jet and the shallow pool.
// The travelling rings continue downstream along the tangent of the deck.
// Everything is parented to the repairable marker to share its lifecycle.
export function runoff(
  k: Kit,
  parent: Obj,
  target: number,
  curve: string,
  uniforms: Record<string, T.IUniform>
) {
  const root = group(parent, target, -2.884, 0)
  const film = k.own(
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader: `
      varying vec2 st;
      varying vec3 coord;
      void main(){
        st=(uv-.5)*vec2(3.4,4.1);
        vec4 p=modelMatrix*vec4(st.x,0.,st.y,1.);
        coord=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
      fragmentShader:
        curve +
        grain +
        `
      varying vec2 st;
      varying vec3 coord;
      void main(){
        vec2 q=st*vec2(.92,1.19);
        q.x-=sign(target)*.19;
        float r=length(q);
        float d=distance(cameraPosition,coord);
        float n=noise(q*5.37-time*.44);
        float ruffled=r+.078*n;
        vec2 cells=normalize(q+vec2(.001))*8.+vec2(0.,time*.59);
        float breakup=noise(cells+time*.248);
        float angular=noise(cells*3.-time*.91);
        float pulse=ruffled-.137*breakup-time*1.14;
        float advance=abs(mod(pulse+.218,.436)-.218);
        float wave=exp(-advance*31.)*(.32+.68*angular);
        float froth=smoothstep(.52,.81,noise(q*32.-time*1.81)*.46+.54*angular);
        float sheet=1.-smoothstep(.27,.867,ruffled+breakup*.182);
        float ring=wave*(1.-smoothstep(.59,1.483,r));
        vec3 c=mix(vec3(.042,.104,.123),vec3(.544,.753,.864),.09+froth*.79+wave*.74);
        c+=vec3(.34,.47,.57)*sheet*(n+froth);
        float fade=smoothstep(.77,2.45,d)*(1.-smoothstep(23.,42.,d))*sight(coord);
        float alpha=(sheet*(.22+.63*froth+.296*breakup)+ring*.773);
        gl_FragColor=vec4(c,clamp(alpha*fade,0.,.86));
        ${colors}
      }`
    })
  )
  const foam = mesh(root, k.own(new T.PlaneGeometry(1, 1)), film)
  foam.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 2.79)
  foam.renderOrder = 1
  const lip = k.own(
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader:
        curve +
        `
      varying vec3 coord;
      varying vec2 st;
      varying float splash;
      void main(){
        st=uv;
        float a=uv.x*6.2831853;
        float f=uv.y;
        float breakUp=.5+.19*sin(13.*a+8.*time)+.16*cos(19.*a-12.*time)+.15*sin(41.*a+4.*time);
        splash=breakUp;
        float r=.127+f*(.389+breakUp*.371);
        float y=(1.-f)*.077+sin(2.23*f)*(.037+.437*pow(breakUp,2.));
        vec3 at=vec3(cos(a)*r+.264*f*sign(target),y,sin(a)*r*.881);
        vec4 p=modelMatrix*vec4(at,1.);
        coord=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
      fragmentShader:
        curve +
        grain +
        `
      varying vec3 coord;
      varying vec2 st;
      varying float splash;
      void main(){
        vec2 q=vec2(st.x*90.,st.y*4.-time*8.);
        float n=.52*noise(q)+.48*noise(q*2.8);
        float sea=.23+.61*smoothstep(.18,.86,n);
        float fold=1.-smoothstep(.063,.243,abs(st.y-.86));
        vec3 c=mix(vec3(.128,.298,.39),vec3(.673,.888,1.),sea*(.58+splash));
        c+=vec3(.34,.428,.482)*fold*n;
        float fade=sight(coord)*smoothstep(.77,2.18,distance(cameraPosition,coord));
        float cut=1.-smoothstep(.71,.997,st.y);
        gl_FragColor=vec4(c,fade*sea*cut*(.29+.83*splash));
        ${colors}
      }`
    })
  )
  const crown = mesh(root, k.own(new T.PlaneGeometry(1, 1, 83, 6)), lip)
  crown.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 1.34)
  crown.renderOrder = 2
  return root
}
