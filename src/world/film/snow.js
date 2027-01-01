import * as T from 'three'
import { group, v, tau, pi, mesh, triangles } from '../kit'
import { ease } from './sculpt'

// The groom is shared between the cities. Keep the original per-strand colours,
// replace only the pigments, and preserve the dark eyelids and pink inner ears.
function frost(source, geo, head) {
  const original = source.array.slice()
  const pale = new Float32Array(original.length)
  const pos = geo.attributes.root || geo.attributes.position
  for (let i = 0; i < source.count; i++) {
    const j = 3 * i
    const r = original[j],
      g = original[j + 1],
      b = original[j + 2]
    const shade = 0.487 + 0.161 * r + 0.078 * g + 0.037 * b
    let cr = shade * 1.027,
      cg = shade * 1.007,
      cb = shade * 1.044
    if (head) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = Math.abs(pos.getZ(i))
      const inside =
        ease(0.145, 0.208, y) *
        ease(0.089, 0.036, Math.abs(z - 0.133 - (y - 0.105) * 0.293)) *
        ease(0.045, -0.018, x - (y - 0.1) * 0.39)
      const eye = (1 - ease(0.039, 0.077, Math.hypot(y - 0.001, z - 0.101))) * ease(-0.084, -0.16, x)
      const tint = Math.exp(-(((z - 0.146) / 0.042) ** 2 + ((y + 0.061) / 0.03) ** 2)) * ease(-0.068, -0.169, x)
      cr += 0.189 * tint
      cg -= 0.172 * tint
      cb -= 0.192 * tint
      cr = (cr + (0.95 - cr) * inside) * (1 - 0.105 * eye)
      cg = (cg + (0.294 - cg) * inside) * (1 - 0.124 * eye)
      cb = (cb + (0.239 - cb) * inside) * (1 - 0.124 * eye)
    }
    pale[j] = cr
    pale[j + 1] = cg
    pale[j + 2] = cb
  }
  return (white) => {
    source.array.set(white ? pale : original)
    source.needsUpdate = true
  }
}
// Two folded bias loops, with a pale selvedge on the rounded ends.
function ribbon(k, neck, blue, gold) {
  const pivot = group(neck, 0.018, 0.049, 0.218)
  const positions = [],
    colors = [],
    uv = [],
    indexes = []
  const cloth = k.own(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.83,
      side: T.DoubleSide
    })
  )
  const jade = new T.Color(0x00898c),
    mint = new T.Color(0x60cdbc)
  const n = 18,
    rows = 32
  for (const side of [-1, 1]) {
    for (const loop of [true, false]) {
      const start = positions.length / 3
      for (let j = 0; j <= rows; j++) {
        const u = j / rows,
          a = pi * u,
          spread = Math.sin(a)
        for (let i = 0; i <= n; i++) {
          const t = (2 * i) / n - 1
          const fold = Math.cos(4.7 * t + 0.81 * u) * (0.0026 + 0.0031 * (1 - u))
          const roll = 0.0018 * Math.cos(9.13 * t)
          if (loop) {
            const width = 0.014 + 0.024 * spread
            const length = 0.095 * spread + 0.009 - 0.013 * t * t * spread ** 5
            positions.push(
              side * (length - 0.007 * t * spread),
              0.028 * spread + 0.007 * side + t * width,
              0.028 * Math.sin(2 * a) + 0.014 * spread + fold + roll + 0.009 * t * t
            )
          } else {
            positions.push(
              0.009 * u + side * (0.06 * u + 0.021 * t),
              -0.114 * u + 0.023 * u * u + 0.013 * t * t * u ** 8 + 0.014 * t,
              0.017 * Math.sin(2.87 * u) + 0.009 + fold + 0.003 * t * t
            )
          }
          const shade =
            (loop ? 0.69 + 0.271 * spread + 0.174 * Math.sin(2 * a) : 0.712 + 0.273 * u) *
            (1 + 26 * fold + 11 * roll)
          const pigment = jade
            .clone()
            .lerp(mint, Math.abs(t) > 0.94 ? 0.533 : 0)
            .multiplyScalar(shade)
          colors.push(pigment.r, pigment.g, pigment.b)
          uv.push(u, t)
          if (i && j) {
            const b = start + j * (n + 1) + i,
              c = b - n - 1
            indexes.push(c - 1, c, b, c - 1, b, b - 1)
          }
        }
      }
    }
  }
  const geometry = k.own(triangles(positions, uv, indexes))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const knot = mesh(pivot, geometry, cloth)
  knot.name = 'Lake silk'
  k.ball(pivot, blue, 0.028, 0.029, 0.021, 0, 0, 0.012, 18)
  k.ball(pivot, gold, 0.016, 0.017, 0.01, 0, 0, 0.032, 16)
  return pivot
}
export function winterCoat(k, kitten) {
  const changers = []
  let enabled = false,
    created = false
  const neck = group(kitten.parent, 0.243, 0.36, 0)
  neck.rotation.z = 0.196
  const toNeck = new T.Matrix4()
  for (const area of [kitten.face, kitten.body]) {
    const fuzz = area.children.find((o) => o.userData.fibre)
    fuzz.material.defines.KITTY_COLLAR = 1
    fuzz.material.uniforms.toNeck = { value: toNeck }
    fuzz.material.uniforms.fitted = kitten.features.snow
    const sample = fuzz.onBeforeRender
    fuzz.onBeforeRender = (...args) => {
      sample(...args)
      if (enabled) toNeck.copy(neck.matrixWorld).invert()
    }
  }
  const blue = k.mat(0x027873, 0.743, 0.051)
  const gold = k.mat(0xffbc45, 0.23, 0.74)
  const cord = k.mat(0x043139, 0.65, 0.04)
  const band = k.cyl(neck, blue, 0.206, 0.199, 0.085, 0, 0, 0, 52, true)
  band.rotation.z = pi / 2
  band.material.side = T.DoubleSide
  for (const side of [-1, 1]) {
    k.ring(neck, gold, 0.205, 0.004, side * 0.039, 0, 0, 44).rotation.y = pi / 2
    k.ring(neck, cord, 0.204, 0.002, side * 0.03, 0, 0, 44).rotation.y = pi / 2
  }
  for (let n = 0; n < 28; n++) {
    const a = (n * tau) / 28
    k.ball(neck, gold, 0.008, 0.006, 0.006, 0, Math.cos(a) * 0.205, Math.sin(a) * 0.205, 8)
  }
  k.batch(neck, false)
  const bow = ribbon(k, neck, blue, gold)
  const charm = group(neck, -0.02, -0.137, 0.154)
  k.ring(charm, gold, 0.023, 0.006, 0, 0, 0, 28)
  k.cyl(charm, gold, 0.015, 0.017, 0.029, 0, -0.021, 0, 16)
  k.ball(charm, gold, 0.046, 0.046, 0.046, 0, -0.066, 0, 24)
  k.ring(charm, gold, 0.045, 0.004, 0, -0.066, 0, 29).rotation.x = pi / 2
  k.tube(charm, cord, 0.002, [v(-0.021, -0.101, 0.017), v(0, -0.089, 0.04), v(0.021, -0.101, 0.017)])
  k.ball(charm, cord, 0.008, 0.006, 0.003, -0.021, -0.101, 0.021, 10)
  k.ball(charm, cord, 0.008, 0.006, 0.003, 0.021, -0.101, 0.021, 10)
  k.batch(charm, false)
  neck.visible = false
  return {
    neck,
    switch(white) {
      if (white === enabled) return
      enabled = white
      if (!created) {
        created = true
        for (const mesh of [kitten.body, kitten.face, kitten.tip]) {
          for (const part of [mesh, ...mesh.children.filter((o) => o.userData.fibre)]) {
            const attr = part.geometry.attributes.fiber || part.geometry.attributes.color
            changers.push(frost(attr, part.geometry, mesh === kitten.face))
          }
        }
      }
      kitten.features.snow.value = white ? 1 : 0
      for (const fn of changers) fn(white)
      neck.visible = white
    },
    sway(t, pace, wave = 0) {
      if (!enabled) return
      neck.position.y = 0.361 + (0.141 + 0.026 * Math.sin(2 * wave)) * pace + 0.0026 * Math.sin(t * 3.46)
      bow.rotation.z = 0.061 * Math.sin(2.18 * t) + 0.083 * pace * Math.cos(wave)
      bow.rotation.y = -0.073 + 0.079 * Math.sin(t * 1.52 + 0.74)
      charm.rotation.x = 0.16 * Math.sin(t * 2.84) + 0.32 * pace
      charm.rotation.z = 0.23 * Math.sin(t * 2.36) + 0.38 * pace * Math.sin(t * 14)
    }
  }
}
