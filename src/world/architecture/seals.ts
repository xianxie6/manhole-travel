import type { Ctx } from '../kit'
import { type City, type Well } from '../../game/network'
import { buildingType } from './style'

// A small maker's mark on the public side of a casting. The lettering and
// the pattern are generated in the same local coordinates as the Bund die.
export function cityStamp(g: Ctx, city: City, letter: Well) {
  const style = buildingType(city)
  const local = city.i
  g.strokeStyle = '#cc5100'
  g.fillStyle = '#cb2300'
  g.lineJoin = 'round'
  const line = (thick: number, ...points: number[]) => {
    g.lineWidth = thick
    g.beginPath()
    g.moveTo(points[0], points[1])
    for (let j = 2; j < points.length; j += 2) g.lineTo(points[j], points[j + 1])
    g.stroke()
  }
  const dot = (x: number, y: number, r: number) => {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  const name = city.name
  if (name === '天津' || name === '横滨') {
    for (let i = 0; i < 20; i++) {
      const t = (i * Math.PI) / 10
      const x = Math.sin(t) * 106,
        y = -135 + Math.cos(t) * 106
      line(5, 0, -135, x, y)
      dot(x, y, 9)
    }
    g.lineWidth = 9
    g.beginPath()
    g.arc(0, -135, 107, 0, Math.PI * 2)
    g.stroke()
    line(15, -87, 0, 0, -135, 87, 0)
    dot(0, -135, 18)
    line(11, -247, -11, 247, -11)
  } else if (name === '吉隆坡') {
    for (const d of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const w = 83 - 5 * i
        g.fillRect(81 * d - w / 2, -24 - i * 21, w, 17)
      }
      line(14, d * 81, -171, d * 81, -203)
      line(6, d * 81, -197, d * 81, -248)
      line(7, d * 81, -46, 0, -96)
    }
    line(14, -81, -96, 81, -96)
  } else if (['旧金山', '里斯本', '重庆', '波尔图', '纽卡斯尔'].includes(name)) {
    line(16, -261, -36, 262, -36)
    g.beginPath()
    g.moveTo(-218, -37)
    if (['重庆', '波尔图', '纽卡斯尔'].includes(name)) {
      g.bezierCurveTo(-176, -244, 176, -244, 218, -37)
      g.lineWidth = 11
      g.stroke()
      for (let i = -4; i <= 4; i++) line(7, i * 37, -37, i * 37, -192 + i * i * 5.76)
    } else {
      for (const d of [-1, 1]) {
        line(17, d * 136, 0, d * 136, -197)
        line(9, d * 136, -194, d * 224, -42)
      }
      g.beginPath()
      g.moveTo(-136, -184)
      g.bezierCurveTo(-71, -44, 71, -44, 136, -184)
    }
    g.lineWidth = 11
    g.stroke()
  } else if (['巴黎', '东京'].includes(name)) {
    for (const d of [-1, 1]) {
      line(22, 153 * d, 0, d * 56, -97, d * 21, -181, 0, -236)
      line(8, 93 * d, 0, d * 17, -98, d * 5, -151)
    }
    line(19, -76, -98, 76, -98)
    line(13, -33, -183, 33, -183)
    line(8, 0, -243, 0, -274)
  } else if (style === 'timber' || style === 'machiya' || style === 'veranda') {
    const tiers = style === 'timber' ? 4 : 3
    for (let i = 0; i < tiers; i++) {
      const y = -16 - i * 55,
        w = 142 - i * 21
      g.fillRect(-w * 0.527, y - 54, w * 1.054, 53)
      line(11, -w, y - 42, -w + 19, y - 35, -33, y - 66, 33, y - 66, w - 19, y - 35, w, y - 42)
      g.fillStyle = '#350000'
      for (let j = -1; j <= 1; j++) g.fillRect(w * j * 0.282 - 6, y - 41, 12, 26)
      g.fillStyle = '#c95300'
    }
    line(9, 0, -179, 0, -262)
    dot(0, -246, 9)
    for (const x of [-1, 1]) line(11, x * 176, -7, x * 191, -64, x * 206, -13, x * 226, -74, x * 238, -16)
  } else if (style === 'loft' || style === 'deco' || city.style === 'skyline') {
    for (let i = -7; i <= 7; i++) {
      const h = 41 + ((i * 157 + local * 73 + 2902) % 127) * (1 - 0.074 * Math.abs(i))
      g.fillRect(i * 35 - 14, -h, 26, h)
      g.fillStyle = '#490600'
      for (let j = 9; j < h - 4; j += 17) g.fillRect(i * 35 - 8, -j, 14, 7)
      g.fillStyle = '#cf2c00'
    }
    for (let i = 0; i < 7; i++) g.fillRect(-44 + i * 4, -156 - i * 15, 88 - i * 8, 24)
    line(8, 0, -273, 0, -198)
  } else if (style === 'medina' || style === 'portico' || style === 'colonial') {
    dot(0, -108, 93)
    g.fillRect(-114, -111, 228, 111)
    for (const d of [-1, 1]) {
      g.fillRect(d * 154 - 24, -142, 48, 140)
      line(15, d * 177, -143, d * 154, -189, d * 131, -143)
      line(12, d * 184, -122, d * 124, -122)
    }
    line(8, 0, -243, 0, -155)
    dot(0, -236, 9)
    g.fillStyle = '#410000'
    for (let i = -2; i <= 2; i++) {
      const x = i * 43
      dot(x, -66, 11)
      g.fillRect(x - 11, -66, 22, 69)
    }
  } else if (style === 'harbour' || style === 'chalet') {
    line(13, -261, -9, -174, -92, -120, -46, 28, -199, 217, -22, 262, -59)
    line(7, -43, -124, -8, -114, 25, -135, 65, -105, 100, -128)
    dot(-116, -147, 31)
    g.fillStyle = '#4a0400'
    dot(-111, -142, 21)
    g.fillStyle = '#ce3100'
    for (let j = -2; j <= 2; j++) {
      const x = j * 63
      g.fillRect(x - 22, -38, 44, 39)
      line(11, x - 29, -36, x, -61, x + 29, -36)
    }
  } else {
    // Stone arcades and a clock turret.
    for (const d of [-1, 1]) {
      line(8, d * 244, -22, d * 56, -113)
      g.fillRect(d * 147 - 92, -44, 184, 44)
      for (let i = 0; i < 5; i++) g.fillRect(d * (64 + 37 * i), -107 + 17 * i, 12, 107 - 17 * i)
    }
    g.fillRect(-54, -174, 108, 174)
    line(16, -61, -171, 0, -238, 61, -171)
    line(9, 0, -228, 0, -269)
    g.fillStyle = '#360000'
    dot(0, -115, 32)
    line(7, 0, -141, 0, -115, 19, -115)
  }
  g.fillStyle = '#ec8500'
  g.strokeStyle = '#de7400'
  line(9, -297, 3, 297, 3)
  g.font = 'bold 38px "DIN Alternate",monospace'
  g.textAlign = 'center'
  g.fillText(city.id + '  /  ' + letter, 0, 64, 359)
  g.fillStyle = '#f9ca00'
  g.font = 'bold 81px "Songti SC","Noto Serif CJK SC",serif'
  g.fillText(city.name, 0, 158, 410)
  line(8, -156, 196, 156, 196)
  line(9, -18, 213, -18, 282)
  line(9, 18, 213, 18, 282)
  for (const d of [-1, 1]) line(9, -35, 248 + d * 15, 35, 248 + d * 15)
}
