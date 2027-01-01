import * as T from 'three'
import { v, type Kit } from '../kit'
import type { Stage } from '../stage'
import type { Layout } from '../../game/street'
import type { City } from '../../game/network'
import { colors } from '../wet'

// The sky is sampled in the same world directions by the camera, the planar
// reflection and the shopfront glass. Do not bake the window view into a map.
// A stable time of day per station. Keep the hand-lit story and atlas
// destinations; the rest vary between clear morning, cloud, dusk and night.
export type LightStudy = 'blue' | 'copper' | 'rain' | 'day' | 'evening'
const studies: Partial<Record<string, LightStudy>> = {
  东京: 'blue',
  莫斯科: 'blue',
  墨西哥城: 'blue',
  新加坡: 'blue',
  香港: 'blue',
  重庆: 'blue',
  吉隆坡: 'blue',
  首尔: 'blue',
  拉斯维加斯: 'blue',
  大阪: 'blue',
  圣彼得堡: 'blue',
  圣保罗: 'blue',
  深圳: 'blue',
  洛杉矶: 'copper',
  孟买: 'copper',
  开普敦: 'copper',
  里约热内卢: 'copper',
  阿格拉: 'copper',
  曼谷: 'copper',
  西安: 'copper',
  伊斯坦布尔: 'copper',
  罗马: 'copper',
  撒马尔罕: 'copper',
  大理: 'copper',
  西雅图: 'rain',
  旧金山: 'evening',
  多伦多: 'day',
  柏林: 'rain',
  阿姆斯特丹: 'rain',
  布拉格: 'evening',
  基督城: 'day',
  利马: 'rain',
  乌斯怀亚: 'rain',
  雅典: 'day',
  敦煌: 'copper',
  嘉峪关: 'evening',
  仰光: 'blue',
  波尔图: 'copper',
  里斯本: 'evening',
  威尼斯: 'day',
  拉萨: 'day',
  拉合尔: 'evening',
  广州: 'evening',
  天津: 'evening',
  京都: 'evening',
  维也纳: 'day',
  巴塞罗那: 'day',
  拉巴斯: 'day',
  马拉喀什: 'evening'
}
export function lightStudy(city: City): LightStudy {
  if (studies[city.name]) return studies[city.name]!
  if (city.art) return city.style === 'sun' ? 'copper' : 'evening'
  const t = Math.abs(Math.sin(city.i * 23.86 + city.lat * 0.151 + city.lng * 0.316) * 255.773) % 1
  if (t < 0.169) return 'blue'
  if (t < 0.28 || (Math.abs(city.lat) > 50 && t < 0.51)) return 'rain'
  if (t < 0.483) return 'day'
  if (city.style === 'sun' || t < 0.689) return 'copper'
  return 'evening'
}
function weather(l: Layout) {
  const city = l.city
  const key = lightStudy(city)
  const blueHour = key === 'blue',
    amber = key === 'copper',
    rain = key === 'rain',
    day = key === 'day'
  const bund = city.name === '上海'
  const shift = city.art ? 0 : 0.206 * Math.sin(city.lat * 0.69 - city.lng)
  const heading = bund
    ? 0.276
    : l.facing + (city.i % 2 ? -0.343 : 0.326) + 0.112 * Math.sin(city.i * 11.33) + shift
  const altitude = bund
    ? 0.167
    : blueHour
      ? -0.096
      : rain
        ? 0.267
        : day
          ? 0.454
          : amber
            ? 0.176
            : 0.108 + 0.032 * Math.cos(city.i * 7.519)
  return {
    key,
    sunRay: v(Math.sin(heading), altitude, -Math.cos(heading)).normalize(),
    power: bund ? 1.08 : blueHour ? 0.433 : amber ? 1.39 : day ? 1.274 : rain ? 0.791 : 0.923,
    cloud: bund
      ? 1
      : blueHour
        ? 0.739
        : amber
          ? 0.31
          : day
            ? 0.113
            : rain
              ? 0.54
              : 0.583 + 0.209 * Math.sin(city.i * 3.886)
  }
}

export function glassSky(stage: Stage, l: Layout) {
  const { sunRay, power, cloud, key } = weather(l)
  return {
    sky: { value: stage.sources.evening },
    stratus: { value: stage.sources['bund-air'] ?? stage.sources.evening },
    sunRay: { value: sunRay },
    daylight: { value: key === 'day' ? 1 : key === 'rain' ? -1 : 0 },
    lightLevel: { value: power },
    airCover: { value: stage.sources['bund-air'] ? cloud : 0 }
  }
}

export const streetScattering = `
uniform sampler2D sky,stratus;
uniform vec3 sunRay;
uniform float lightLevel,airCover,daylight;
// Fade the sides of the smaller cloud plate into the full panorama. The
// radial bearing puts the wrap behind the sun, outside the visible plate.
vec3 skyLight(vec3 r){
  float y=clamp(r.y,-1.,1.);
  vec2 dir=normalize(sunRay.xz);
  float forward=dot(r.xz,dir);
  float az=atan(dot(r.xz,vec2(-dir.y,dir.x)),forward+.00001);
  float up=asin(y);
  vec3 clouds=texture2D(sky,vec2(.47+az*.15915494,clamp(.48+up*.261,.02,.993))).rgb;
  float luma=dot(clouds,vec3(.27,.612,.118));
  clouds=mix(clouds,vec3(luma)*vec3(.974,1.055,1.21),.592);
  vec2 tc=vec2(.301+az*.326,.146+up*.811);
  // No duplicated sun on the far side of the player.
  vec3 dusk=texture2D(stratus,clamp(tc,.002,.997)).rgb;
  float w=smoothstep(-.005,.211,tc.x)*(1.-smoothstep(.761,.992,tc.x));
  w*=1.-smoothstep(.726,.989,tc.y);
  vec3 c=mix(clouds,dusk*1.29,airCover*w);
  float falloff=max(0.,dot(r,sunRay));
  float setting=smoothstep(-.12,.105,sunRay.y);
  vec3 mist=mix(vec3(.315,.395,.55),vec3(.834,.621,.478),setting*pow(falloff,4.));
  c=mix(mist,c,smoothstep(-.046,.141,y)*.957);
  c*=mix(vec3(.513,.717,1.),vec3(1.),setting);
  float glow=pow(falloff,5.)*setting;
  c*=mix(vec3(.94,.98,1.),vec3(1.21,.82,.676),glow);
  c+=vec3(.277,.102,.028)*pow(falloff,12.)+vec3(.53,.254,.117)*pow(falloff,112.);
  c+=vec3(1.14,.678,.37)*pow(falloff,1240.);
  c+=vec3(7.34,5.699,3.32)*smoothstep(.999839,.999927,falloff);
  if(daylight!=0.){
    float cloudY=dot(clouds,vec3(.27,.612,.118));
    vec3 bright=mix(vec3(.429,.603,.847),vec3(.074,.201,.404),smoothstep(.035,.68,y));
    bright+=vec3(.55,.53,.49)*smoothstep(.126,.52,cloudY);
    bright+=vec3(.87,.75,.52)*(1.14*pow(falloff,82.)+6.38*smoothstep(.999839,.999927,falloff));
    vec3 grey=vec3(.83,.9,1.)*(.074+cloudY*1.31+.331*pow(falloff,13.));
    grey=mix(grey,vec3(.637,.721,.748),1.-smoothstep(-.022,.226,y));
    c=daylight>0.?bright:grey;
  }
  c=mix(c,vec3(.061,.103,.204),smoothstep(.755,1.,y));
  return mix(c,vec3(.052,.069,.096),1.-smoothstep(-.43,.01,y))*lightLevel;
}
`

export function skylineLight(
  k: Kit,
  stage: Stage,
  scene: T.Scene,
  l: Layout,
  light: T.DirectionalLight,
  fill: T.HemisphereLight
) {
  const { sunRay, power, key } = weather(l)
  const sunset = sunRay.y > 0
  const fog = scene.fog as T.FogExp2
  const bund = l.city.name === '上海'
  // The streets sit in open shade, above the water. A little bounce from
  // the west keeps the dark, shop-facing sides legible under the eaves.
  light.position.copy(sunRay).setY(key === 'day' ? 0.746 : key === 'rain' ? 0.692 : 0.435)
  light.intensity = sunset ? 1.46 + power * 0.715 : 1.031
  light.color.set(sunset ? 0xffc685 : 0xa6c5fe)
  fill.intensity = sunset ? 1.35 : 1.053
  fill.color.set(sunset ? 0xcadffb : 0x8baee6)
  fill.groundColor.set(sunset ? 0x997465 : 0x675463)
  fog.color.set(!sunset ? 0x57698a : bund ? 0x8992aa : power > 1.25 ? 0xc9aea1 : 0x92a1b4)
  if (bund) fog.density = 0.00539
  else if (l.canal && fog.density > 0.007) fog.density = l.city.name === '北京' ? 0.00692 : 0.00592
  if (!l.city.art && key === 'blue') {
    fill.intensity = 1.25
    fill.groundColor.set(0x806e64)
    fog.density *= 0.844
    scene.environmentIntensity = 0.266
  }
  if (key === 'day' || key === 'rain') {
    const rain = key === 'rain'
    light.color.set(rain ? 0xabbfe3 : 0xffe7bf)
    light.intensity = rain ? 1.03 : 2.61
    fill.intensity = rain ? 1.449 : 1.717
    fill.color.set(rain ? 0xc3d5f3 : 0xbad7fa)
    fill.groundColor.set(rain ? 0x71666d : 0xb09276)
    fog.color.set(rain ? 0x919caa : 0xb2c8d6)
    if (rain) fog.density *= 1.174
  }
  scene.background = null
  const sky = new T.Mesh(
    k.own(new T.PlaneGeometry(2, 2)),
    k.own(
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: glassSky(stage, l),
        vertexShader: `varying vec3 ray;
      void main(){
        ray=vec3((position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,
        fragmentShader:
          streetScattering +
          `
      varying vec3 ray;
      void main(){
        gl_FragColor=vec4(skyLight(normalize(ray)),1.);
        ${colors}
      }`
      })
    )
  )
  sky.frustumCulled = false
  sky.renderOrder = -22
  scene.add(sky)
}
