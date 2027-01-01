import type { Shot } from '../game/letter'

const key = 'manhole:lake:picture:1'
const sheet = (w: number, h: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d')!
}
const type = (px: number) => 'bold ' + px + 'px "Kaiti SC","STKaiti","KaiTi","Songti SC",serif'
function stamp(c: CanvasRenderingContext2D, x: number, y: number, name: string, ink: string, angle: number) {
  c.save()
  c.fillStyle = c.strokeStyle = ink
  c.translate(x, y)
  c.rotate(angle)
  c.textAlign = 'center'
  for (const r of [73, 65]) {
    c.lineWidth = r === 73 ? 4.2 : 1.8
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.stroke()
  }
  const disc = (x: number, y: number, r: number, ry: number, angle = 0) => {
    c.beginPath()
    c.ellipse(x, y, r, ry, angle, 0, Math.PI * 2)
    c.fill()
  }
  disc(0, -7, 18, 13)
  for (const side of [-1, 1]) {
    disc(side * 13, -4, 8, 10, -side * 0.44)
    disc(side * 9, -33, 6.75, 10, side * 0.16)
    disc(side * 25, -23, 6.16, 9.33, side * 0.436)
  }
  c.font = type(31)
  c.fillText(name, 0, 39)
  c.restore()
}
function print(lake: HTMLCanvasElement | undefined, canal: HTMLCanvasElement) {
  const c = sheet(1728, 1080)
  const paper = c.createLinearGradient(0, 0, 1221, 1353)
  paper.addColorStop(0, '#ead4b4')
  paper.addColorStop(0.45, '#fff7e3')
  paper.addColorStop(1, '#efdcbf')
  c.fillStyle = paper
  c.fillRect(0, 0, 1728, 1080)
  c.lineWidth = 2
  c.strokeStyle = '#89451688'
  c.strokeRect(23, 23, 1682, 1034)
  c.strokeRect(30, 30, 1668, 1020)
  c.fillStyle = '#854124'
  c.font = type(41)
  c.fillText('井盖旅行社', 66, 103)
  c.textAlign = 'right'
  c.font = '600 23px "Helvetica Neue", sans-serif'
  // This card is the reply. Its two stamps sit under their respective cities.
  c.fillText('S02–06     /     S02–02', 1661, 98)
  c.textAlign = 'center'
  c.font = type(33)
  c.fillText('杭　州　　　 苏　州', 864, 99)
  c.lineWidth = 2.5
  c.beginPath()
  c.moveTo(822, 88)
  c.lineTo(906, 88)
  c.lineTo(890, 78)
  c.moveTo(906, 88)
  c.lineTo(890, 98)
  c.stroke()
  const tile = (frame: HTMLCanvasElement, x: number, width: number, weight: number) => {
    const h = 646
    const srcWidth = Math.min(frame.width, (width / h) * frame.height)
    const srcHeight = Math.min(frame.height, (frame.width * h) / width)
    const top = (frame.height - srcHeight) * (frame.height > frame.width ? 0.558 : 0.51)
    c.imageSmoothingQuality = 'high'
    c.drawImage(frame, (frame.width - srcWidth) * weight, top, srcWidth, srcHeight, x, 142, width, h)
  }
  if (lake) {
    tile(lake, 62, 831, 0.551)
    tile(canal, 906, 760, 0.649)
  } else if (canal.width < canal.height) {
    // A skipped shot or a reload can leave one vertical exposure.
    // Preserve the whole width at the centre and letterpress the margins.
    c.fillStyle = '#052535'
    c.fillRect(62, 142, 1604, 646)
    tile(canal, 448, 832, 0.5)
    c.fillStyle = '#ffe9b5'
    c.font = type(52)
    for (let i = 0; i < 3; i++) {
      c.fillText('湖堤井'[i], 258, 400 + 92 * i)
      c.fillText('桥头井'[i], 1460, 400 + 92 * i)
    }
  } else tile(canal, 62, 1604, 0.51)
  c.fillStyle = '#633619'
  c.font = type(85)
  c.fillText('三 声 回 信', 864, 918)
  c.font = type(36)
  c.fillText('“一声、两声、三声。小白到家了。”', 864, 990)
  stamp(c, 232, 915, '杭州', '#246770', -0.24)
  stamp(c, 1496, 915, '苏州', '#b13c24', 0.188)
  return c.canvas.toDataURL('image/jpeg', 0.936)
}

/** Capture the actual two live scenes at the shared musical cue. The postcard
 * is expendable and stored separately so a full photo cache cannot block play. */
export class Keepsake {
  private lake?: HTMLCanvasElement
  private canal?: HTMLCanvasElement
  private image = ''
  constructor(private storage?: Storage) {
    try {
      const saved = storage?.getItem(key)
      if (saved?.startsWith('data:image/jpeg;base64,')) this.image = saved
    } catch {
      /* Private browsing may block persistence. */
    }
  }
  get current() {
    return this.image
  }
  begin() {
    this.lake = this.canal = undefined
  }
  has(shot: Shot) {
    return shot === 'send' ? !!this.lake : shot === 'answer' ? !!this.canal : true
  }
  expose(shot: Shot, time: number, canvas: HTMLCanvasElement, forced = false) {
    if (this.has(shot) || (!forced && time < (shot === 'send' ? 2.53 : 1.46))) return
    try {
      const scale = Math.min(1, 1920 / Math.max(canvas.width, canvas.height))
      const ctx = sheet(Math.round(canvas.width * scale), Math.round(canvas.height * scale))
      ctx.drawImage(canvas, 0, 0, ctx.canvas.width, ctx.canvas.height)
      if (shot === 'send') this.lake = ctx.canvas
      else if (shot === 'answer') this.canal = ctx.canvas
    } catch {
      /* The paper stamp remains available when capture is disabled. */
    }
  }
  bind() {
    if (!this.canal) return
    try {
      this.image = print(this.lake, this.canal)
      this.storage?.setItem(key, this.image)
    } catch {
      /* Keep the game save independent of optional photo storage. */
    }
    this.begin()
  }
  download() {
    if (!this.image) return
    const a = document.createElement('a')
    a.download = '井盖旅行社-三声回信.jpg'
    a.href = this.image
    a.click()
  }
}
