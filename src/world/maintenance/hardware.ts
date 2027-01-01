import * as T from 'three'
import { Kit, drawTex, group, pi, random, tau, type Obj, type Paint } from '../kit'

// Dimensions on the bench are in hundredths of a scene unit. The front of the
// part sits on z = 0, the same plane as the player's hand.
function rolledMetal() {
  const rand = random(71023)
  const map = drawTex(
    512,
    512,
    (g, w, h) => {
      const image = g.createImageData(w, h)
      for (let y = 0; y < h; y++) {
        const scratch = rand() ** 12 * 30
        for (let x = 0; x < w; x++) {
          const i = (x + w * y) * 4
          const d = 185 + rand() * 65 - scratch - (rand() > 0.996 ? 88 : 0)
          image.data[i] = image.data[i + 1] = image.data[i + 2] = d
          image.data[i + 3] = 255
        }
      }
      g.putImageData(image, 0, 0)
      // Smudged oil, pitting and fine tool marks across the rolled surface.
      for (let i = 0; i < 770; i++) {
        const x = rand() * w,
          y = rand() * h,
          r = 2 + rand() ** 4 * 44
        const oil = g.createRadialGradient(x, y, 0, x, y, r)
        oil.addColorStop(0, i % 4 ? '#13090339' : '#ffffef3b')
        oil.addColorStop(1, '#29160800')
        g.fillStyle = oil
        g.fillRect(x - r, y - r, 2 * r, 2 * r)
      }
      for (let i = 0; i < 1050; i++) {
        const x = rand() * w,
          y = rand() * h,
          len = rand() ** 4 * 51
        g.strokeStyle = i % 2 ? '#fffbea96' : '#150e044d'
        g.lineWidth = 0.23 + rand() * 0.94
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + len, y + len * (rand() - 0.5) * (i % 7 ? 0.22 : 1.9))
        g.stroke()
      }
    },
    true
  )
  map.colorSpace = T.NoColorSpace
  return map
}

export class Hardware extends Kit {
  private wear = this.own(rolledMetal())
  private finish(color: string, rough: number, metal: number, relief = 0.0017) {
    return this.own(
      new T.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: metal,
        map: this.wear,
        roughnessMap: this.wear,
        bumpMap: this.wear,
        bumpScale: relief
      })
    )
  }
  iron = this.finish('#455664', 0.51, 0.78)
  shell = this.finish('#23677a', 0.52, 0.58, 0.0024)
  nickel = this.finish('#becbd2', 0.39, 0.87)
  brass = this.finish('#e0984a', 0.43, 0.81)
  copper = this.finish('#a1542e', 0.47, 0.72)
  enamel = this.finish('#d22e14', 0.4, 0.32)
  safety = this.finish('#ffa527', 0.44, 0.4)
  black = this.mat('#091620', 0.69, 0.19)
  rubber = this.mat('#10151b', 0.76, 0.04)
  ivory = this.mat('#ebdbb0', 0.64, 0.09)
  lamp = this.lit('#ffca71', 3.85)
  fresh = this.lit('#64fff0', 2.4)
  wet = this.lit('#60dfff', 2.15)

  // The workbench has sliding and rotating parts. Sample their own UVs so
  // fingerprints, damp patches and oxide travel with every moving piece.
  patina(map: T.Texture) {
    for (const [finish, wear] of [
      [this.iron, 0.86],
      [this.shell, 0.73],
      [this.nickel, 0.29],
      [this.brass, 0.48],
      [this.copper, 0.68],
      [this.enamel, 0.28],
      [this.safety, 0.31]
    ] as const) {
      finish.onBeforeCompile = (s) => {
        s.uniforms.surfaceMarks = { value: map }
        s.uniforms.ageFactor = { value: wear }
        s.fragmentShader =
          'uniform sampler2D surfaceMarks; uniform float ageFactor;\n' +
          s.fragmentShader
            .replace(
              '#include <map_fragment>',
              `
            #include <map_fragment>
            vec3 varnish=texture2D(surfaceMarks,vMapUv*vec2(1.,2.)).rgb;
            float salt=smoothstep(.57,.82,varnish.g)*ageFactor;
            float damp=varnish.b*(1.-salt);
            diffuseColor.rgb*=1.025+.11*(varnish.r-.5)-.075*damp;
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.123,.043,.011),salt*.78);
          `
            )
            .replace(
              '#include <roughnessmap_fragment>',
              `
            #include <roughnessmap_fragment>
            roughnessFactor=clamp(roughnessFactor+.257*salt+.065*(varnish.g-.36)-.159*damp,.147,.81);
          `
            )
            .replace(
              '#include <metalnessmap_fragment>',
              `
            #include <metalnessmap_fragment>
            metalnessFactor*=1.-.76*salt;
          `
            )
      }
      finish.customProgramCacheKey = () => 'bench-aged-1'
    }
  }
  shaft(p: Obj, mat: Paint, r: number, len: number, x: number, y: number, z: number, n = 48) {
    const m = this.cyl(p, mat, r, r, len, x, y, z, n)
    m.rotation.z = -pi / 2
    return m
  }
  disk(p: Obj, mat: Paint, r: number, len: number, x: number, y: number, z: number, n = 48) {
    const m = this.cyl(p, mat, r, r, len, x, y, z, n)
    m.rotation.x = pi / 2
    return m
  }
  rim(p: Obj, mat: Paint, r: number, section: number, x: number, y: number, z: number) {
    const m = this.ring(p, mat, r, section, x, y, z, 56)
    m.rotation.y = pi / 2
    return m
  }
  bolt(p: Obj, x: number, y: number, z: number, r = 3, mat: Paint = this.nickel, slot = false) {
    const b = group(p, x, y, z)
    this.disk(b, this.black, r * 1.29, r * 0.29, 0, 0, 0, 16)
    this.disk(b, mat, r, r * 0.82, 0, 0, r * 0.44, slot ? 14 : 6)
    if (slot) this.box(b, this.rubber, r * 1.75, r * 0.18, 0.19, 0, 0, r * 0.86).rotation.z = (x + y) * 0.173
    else this.disk(b, this.iron, r * 0.49, 0.16, 0, 0, r * 0.86, 6)
    return b
  }
  flange(p: Obj, x: number, y: number, z: number, r: number, w: number, mat: Paint = this.brass) {
    const f = group(p, x, y, z)
    this.shaft(f, this.rubber, r * 1.06, w + 6, 0, 0, 0)
    this.shaft(f, mat, r * 1.15, w, 0, 0, 0)
    for (const i of [-1, 1]) {
      this.rim(f, mat, r * 1.15 - 1.2, 1.7, i * w * 0.5, 0, 0)
      this.shaft(f, this.nickel, r * 1.07, 1.8, i * (w * 0.5 + 3.5), 0, 0)
    }
    for (let j = -3; j <= 3; j++) {
      const a = group(f)
      a.rotation.x = (j * pi) / 6
      this.bolt(a, 0, 0, r * 1.15, Math.min(w * 0.29, r * 0.083))
    }
    return f
  }
  // Condensation clings to the near side of a cold barrel. A dark underside
  // and a separate wet highlight read even without HDR post-processing.
  condensate(p: Obj, radius: number, z: number, half: number, count: number) {
    const rand = random(95112)
    const drop = this.own(
      new T.MeshPhysicalMaterial({
        color: '#305466',
        roughness: 0.093,
        metalness: 0.46,
        clearcoat: 1,
        clearcoatRoughness: 0.09
      })
    )
    const glint = this.mat('#c8f5ff', 0.12, 0.68)
    for (let j = 0; j < count; j++) {
      const x = (rand() * 2 - 1) * half
      const roll = (rand() - 0.53) * 2.6
      const y = radius * Math.sin(roll),
        d = z + radius * Math.cos(roll)
      const w = 0.26 + rand() ** 3 * 1.14,
        h = w * (1 + rand() * 0.54)
      this.ball(p, drop, w, h, w * 0.67, x, y, d, 7).rotation.x = -roll
      if (w > 0.71)
        this.ball(p, glint, w * 0.29, h * 0.26, w * 0.21, x - w * 0.26, y + h * 0.29, d + w * 0.56, 6)
    }
  }
  stencil(p: Obj, words: string, w: number, h: number, x: number, y: number, z: number, color = '#ffe5ac') {
    const label = this.own(
      drawTex(512, 128, (g) => {
        g.fillStyle = color
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = 'bold 96px "DIN Condensed", "PingFang SC", sans-serif'
        g.fillText(words, 256, 69, 500)
        const rng = random(519)
        for (let j = 0; j < 850; j++) g.clearRect(rng() * 512, rng() * 128, 1 + rng() * 5, 1 + rng() * 2)
      })
    )
    const ink = this.own(new T.MeshStandardMaterial({ map: label, alphaTest: 0.36, roughness: 0.8 }))
    this.plane(p, ink, w, h, x, y, z)
  }
}

// A real pointer sweeps the painted face as pressure returns. Only the pointer
// is dynamic. The bezel, fasteners and dial face are baked into the fixed kit.
export function manometer(k: Hardware, fixed: Obj, moving: Obj, x: number, y: number, z: number, r: number) {
  const body = group(fixed, x, y, z)
  k.cyl(body, k.brass, r * 0.21, r * 0.21, r * 0.56, 0, -r * 1.18, -8, 6)
  k.disk(body, k.iron, r * 1.09, 18, 0, 0, -8)
  k.ring(body, k.brass, r, 2.8, 0, 0, 1, 52)
  k.ring(body, k.black, r * 0.92, 1.35, 0, 0, 1, 52)
  const face = k.own(
    drawTex(512, 512, (g) => {
      const tint = g.createRadialGradient(235, 190, 90, 256, 256, 255)
      tint.addColorStop(0, '#f5e4b9')
      tint.addColorStop(0.76, '#cebf9b')
      tint.addColorStop(1, '#735c40')
      g.fillStyle = tint
      g.fillRect(0, 0, 512, 512)
      g.translate(256, 256)
      g.fillStyle = '#1a2326'
      g.font = 'bold 33px Arial'
      g.textAlign = 'center'
      g.fillText('bar', 0, 94)
      g.font = 'bold 29px Arial'
      for (let i = 0; i <= 50; i++) {
        const a = (i / 50 - 0.5) * 4.46
        g.save()
        g.rotate(a)
        g.fillStyle = i < 8 ? '#b52d13' : i > 31 && i < 45 ? '#117b72' : '#151f27'
        g.fillRect(-3, -222, i % 5 ? 6 : 9, i % 5 ? 21 : 37)
        g.restore()
        if (i % 5 === 0) g.fillText(String(i / 5), 148 * Math.sin(a), -148 * Math.cos(a) + 10)
      }
    })
  )
  k.disk(
    body,
    k.own(new T.MeshStandardMaterial({ map: face, roughness: 0.87, emissive: '#140e04' })),
    r * 0.92,
    1,
    0,
    0,
    0.7,
    48
  )
  const hand = group(moving, x, y, z + 1.65)
  k.box(hand, k.enamel, 1.95, r * 0.99, 1.3, 0, r * 0.31, 0)
  k.disk(hand, k.black, r * 0.128, 2.1, 0, 0, 1, 20)
  k.disk(hand, k.nickel, r * 0.06, 1.2, 0, 0, 2, 12)
  return (pressure: number, time: number) => {
    hand.rotation.z = 2.23 - 4.46 * pressure + 0.018 * Math.sin(34 * time) * (1 - pressure)
  }
}

export function workRoom(k: Hardware, fixed: Obj) {
  const rng = random(116)
  const wall = group(fixed, 0, 0, -435)
  k.box(wall, k.black, 2000, 3600, 25, 0, 0, -90)
  for (let i = -5; i <= 5; i++) {
    const x = i * 144
    k.box(wall, k.iron, 137, 3200, 40, x, 0, -60)
    k.box(wall, k.black, 12, 3200, 48, x + 64, 0, -48)
    for (let j = -6; j <= 6; j++) k.box(wall, k.iron, 112, 11, 12, x, j * 57, -34)
    if (i % 3 !== 0) {
      k.cyl(wall, i % 2 ? k.shell : k.iron, 18, 18, 3000, x + 31, 0, 45, 22)
      for (let j = -4; j <= 4; j++) k.cyl(wall, k.copper, 23, 23, 18, x + 31, 154 * j + i * 29, 45, 24)
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const y = side * (217 + 43 * i + rng() * 40)
      const r = i === 0 ? 26 : 5 + rng() * 8
      k.shaft(wall, i % 3 === 0 ? k.iron : k.copper, r, 1700, 0, y, 142 + i * 6, 28)
      for (let j = -3; j <= 3; j++) k.shaft(wall, k.iron, r + 3, 10, j * 217 - 96, y, 142 + i * 6, 24)
    }
    const bank = group(fixed, side * 338, 0, -185)
    k.cyl(bank, k.shell, 35, 35, 1800, 0, 0, 0, 32)
    for (let j = -5; j <= 5; j++) {
      k.cyl(bank, k.iron, 43, 43, 20, 0, 171 * j + 54, 0, 32)
      k.cyl(bank, k.brass, 39, 39, 5, 0, 171 * j + 69, 0, 32)
    }
    for (let j = 0; j < 3; j++) {
      const x = (53 + 16 * j) * side
      k.cyl(bank, j ? k.iron : k.copper, j ? 5 : 9, j ? 5 : 9, 1700, x, 0, 8)
      for (let i = -2; i <= 2; i++) k.box(bank, k.iron, 18, 9, 24, x, i * 168, 6)
    }
    const lights = group(bank, -side * 19, side === 1 ? 134 : 166, 8)
    k.box(lights, k.black, 39, 98, 28)
    k.box(lights, k.lamp, 16, 72, 14, 0, 0, 16, 6)
    for (let j = -2; j <= 2; j++) k.box(lights, k.iron, 26, 3, 9, 0, j * 14, 26)
    k.glow(lights, '#ffa451', 0, 0, 29, 170, 187, 0.6)
    for (let i = 0; i < 3; i++) {
      const lead = [0, 0.22, 0.58, 1].map(
        (t, j) =>
          new T.Vector3(
            side * (132 + 363 * t),
            325 - (side === 1 ? 178 : 139) * Math.sin(t * pi) - i * 11,
            -245 + 96 * t + 8 * j
          )
      )
      k.tube(fixed, i === 0 ? k.copper : k.rubber, 3.3, lead, 7, 20)
    }
    for (let j = 0; j < 8; j++) {
      const x = side * (110 + rng() * 350),
        y = -190 - rng() * 145
      const warm = j % 3 !== 0
      k.disk(wall, warm ? k.lamp : k.wet, rng() * 4 + 2, 12, x, y, 198, 10)
      k.glow(wall, warm ? '#fda04e' : '#63e6ff', x, y, 211, 55, 55, 0.36)
    }
    // Grated service deck.
    for (let j = -11; j <= 11; j++) k.box(fixed, k.black, 16, 9, 680, j * 37, side * 390, -205)
    for (let j = 0; j < 7; j++) k.box(fixed, k.black, 1310, 16, 12, 0, side * 403, 130 - j * 82)
  }
  const cable = group(wall, -400, 61, 84)
  for (let i = 0; i < 3; i++) {
    k.ring(cable, i ? k.black : k.copper, 103 + i * 7, 4, 0, 0, i * 4, 48, tau)
  }
}
