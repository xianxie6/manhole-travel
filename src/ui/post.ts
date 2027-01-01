import { bellCount, type Shot } from '../game/letter'
import type { Walker } from '../game/street'
import { btn, icon, control } from './controls'

const seal = (location: string) => '<span class="chop">' + icon('paw') + '<b>' + location + '</b></span>'

export function offer() {
  return (
    '<div class="promise"><div><p>' +
    icon('paw') +
    ' 苏州 · 橘子</p><strong>“能把这封信捎给杭州的小白吗？”</strong><span>“她脖子上系着一只金铃，就在湖堤井边。”</span></div>' +
    '<div class="promise-actions">' +
    btn('decline', 'left', '稍后再来', '', 'Esc') +
    btn('accept', 'envelope', '接信去杭州', 'primary', 'E') +
    '</div></div>'
  )
}

export function guide(w: Walker) {
  const m = w.letter
  const prompt =
    m.chapter === 'landed' ? '送信给小白' : m.chapter === 'reading' ? '和小白一起拆信' : '替小白回信'
  const progress =
    m.chapter === 'reply'
      ? '<span class="bell-tally">' +
        [0, 1, 2].map((n) => icon('bell', m.bells & (1 << n) ? 'rung' : '')).join('') +
        '<small>' +
        bellCount(m) +
        '/3</small></span>'
      : ''
  return '<button class="quest" data-act="guideLetter">' + icon('envelope') + prompt + progress + '</button>'
}

export function sceneCaption(shot: Shot) {
  const text = {
    accept: ['桥头井 · 苏州', '“替我跟她说，桥洞里的水又通啦。”'],
    handoff: ['柳下 · 杭州', '“这个爪印……是橘子的！”'],
    send: ['西湖 · 杭州', '“橘子，我到家了。”'],
    answer: ['此刻 · 苏州', '']
  }[shot]
  return (
    '<div class="letter-scene"><p>' +
    text[0] +
    '</p><strong>' +
    text[1] +
    '</strong><div class="scene-buttons">' +
    control('framing', 'photo', '拍照') +
    control('pause', 'pause', '暂停') +
    btn('finishShot', 'arrow', '跳过') +
    '</div></div>'
  )
}

const sketch =
  '<svg viewBox="0 0 310 76" aria-hidden="true" class="stationery-sketch" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
  '<g stroke-width="1.25"><path d="M2 57Q21 53 48 56T137 56M64 61L109 60M17 65H43M39 60H54M189 59Q213 55 248 58T307 57M257 62H298M231 64H258M281 68L289 67"/>' +
  '<path d="M35 55L19 45L46 49L87 29L98 41L121 37L104 55Z M19 45L67 54L121 37 M46 49L87 29L67 54M87 29L84 48"/>' +
  '<path d="M122 37C136 21 157 11 165 26C171 37 153 40 156 27Q161 13 212 16" stroke-dasharray="2 4"/>' +
  '<path d="M232 54Q225 34 235 29Q226 25 228 7L237 13Q246 9 253 14L261 7Q265 27 253 31Q261 40 255 55Z" fill="currentColor"/>' +
  '<path d="M252 52C272 54 267 35 282 43" stroke-width="5"/><path d="M235 30Q245 34 254 30" stroke="#f3dab5" stroke-width="3"/></g></svg>'

export function paper(kept = false) {
  return (
    '<section class="reading-room"><article class="stationery"><header>苏　州　寄　杭　州 ' +
    icon('envelope') +
    '</header><h2>小白，</h2><p>桥洞里的水又通啦。昨晚我放了只纸船，它在井边打了一宿的转。</p>' +
    '<p>我想，它也在等你回信。</p><p>还记得小时候的暗号吗？到家了，就让湖边的三只铃各响一声。</p>' +
    '<p>我把耳朵贴在井盖上呢。</p><footer>橘子' +
    seal('苏州') +
    '</footer>' +
    sketch +
    '</article>' +
    (kept
      ? btn('read', 'left', '收好信', 'primary', 'E')
      : btn('read', 'bell', '陪小白去敲铃', 'primary', 'E')) +
    '</section>'
  )
}

export function postmark(home: boolean, photograph = false) {
  const souvenir = photograph
    ? '<img class="postcard" alt="三声回信，苏州与杭州双城纪念照。一声、两声、三声。小白到家了。">'
    : '<div class="post-print"><div class="post-border"><header>' +
      icon('envelope') +
      ' 杭州　·　苏州</header><h1>三声回信</h1>' +
      sketch +
      '<p>“一声、两声、三声。小白到家了。”</p><div class="impressions">' +
      seal('杭州') +
      '<i></i>' +
      [0, 1, 2].map(() => icon('bell')).join('') +
      '<i></i>' +
      seal('苏州') +
      '</div>' +
      '<small>杭州湖堤井　·　苏州桥头井</small></div></div>'
  return (
    '<section class="post-room"><div class="keepsake"><div class="kept-actions">' +
    '<span>' +
    icon('check') +
    ' 双城邮戳已收藏</span>' +
    btn('reread', 'envelope', '重读信件') +
    (photograph ? btn('keepsake', 'photo', '保存明信片') : '') +
    '</div>' +
    souvenir +
    '</div><div class="post-actions">' +
    (home
      ? btn('back', 'left', '返回地图') + btn('retell', 'turn', '再送一次', 'outline')
      : btn('home', 'globe', '返回地图')) +
    btn('backLake', 'pin', '漫游西湖', 'primary', 'E') +
    '</div></section>'
  )
}
