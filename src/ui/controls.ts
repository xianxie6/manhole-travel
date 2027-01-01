const glyphs: Record<string, string> = {
  envelope: '<rect x="1.8" y="4" width="20.4" height="16" rx="2.5"/><path d="m3 6 9 7 9-7M3 18l6-6m6 0 6 6"/>',
  pin: '<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M12 23c2-4 8.5-10.1 8.5-14.4A8.5 8.5 0 1 0 3.5 8.6C3.5 12.9 10 19 12 23Zm0-10.9a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2"/>',
  map: '<path d="m1 5 7-3 8 3 7-3v17l-7 3-8-3-7 3zM8 2v17m8-14v17"/>',
  pause: '<circle cx="12" cy="12" r="10.5"/><path stroke-width="3" stroke-linecap="butt" d="M9.5 8v8m5-8v8"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 3v18l15-9z"/>',
  down: '<path d="m5 5 7 7 7-7M5 12l7 7 7-7" stroke-width="2.7"/>',
  up: '<path d="m5 19 7-7 7 7M5 12l7-7 7 7" stroke-width="2.7"/>',
  left: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  turn: '<path d="M19 21v-9a7 7 0 0 0-14 0v1m-4-3 4 5 4-5"/>',
  exit: '<path d="M12 3v18m-7-7 7 7 7-7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  arrow: '<path d="m8 5 7 7-7 7" stroke-width="2.6"/>',
  volume: '<path d="M2 8h5l6-5v18l-6-5H2zm15-1a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16"/>',
  mute: '<path d="M2 8h5l6-5v18l-6-5H2zm15 1 6 6m-6 0 6-6"/>',
  gear: '<path d="m10 1-.7 2.4-2.4 1-2.3-1.1-2.1 2.5 1.2 2.4-.9 2.1-2 .6v3.2l2.4.6 1 2.2-1 2.2 2.4 2.2 2.3-1.4 2 .7.6 2.4h3.3l.7-2.5 2.2-.9 2.3 1.2 2.2-2.4-1.2-2.3.9-2.2 2.2-.7V10L21 9.4l-.9-2.1L21 5l-2.3-2.1-2.3 1.3-2.1-.8L13.4 1z"/><circle cx="12" cy="12" r="4"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m7.5 12 3.5 3.5 6-7" stroke-width="2.6"/>',
  repair:
    '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M22.3 4.3 18 8.6l-2.8-.5-.5-2.8L19 1a6.1 6.1 0 0 0-8 7.6L1.9 17a3.7 3.7 0 1 0 5.2 5.2L15.5 13a6.1 6.1 0 0 0 6.8-8.7ZM4.6 21a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z"/>',
  bolt: '<path stroke="none" fill="currentColor" d="M15.5 0 2 14.7l8-1-2 10.2L22 8.2l-8.6 1z"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.7" ry="10"/><path d="M2 12h20M4 6.5q8 2.5 16 0M4 17.5q8-2.5 16 0"/>',
  list: '<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1" stroke-width="2.2"/>',
  search: '<circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/>',
  peek: '<path d="M1 12q11-15 22 0-11 15-22 0Z"/><circle cx="12" cy="12" r="3.8"/>',
  lid: '<ellipse cx="12" cy="15" rx="10.5" ry="5"/><path d="M1.5 14v3a10.5 5 0 0 0 21 0v-3M4 15h16m-13-3 4 6m2-6 4 6M5 9l13-6"/>',
  routes:
    '<circle cx="5" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M8 18h10a3 3 0 1 0 0-6H6a3 3 0 1 1 0-6h9"/>',
  photo: '<path d="M2 7h4l2-3h8l2 3h4v13H2z"/><circle cx="12" cy="13" r="4.2"/>',
  view: '<path d="M5 5h14M5 19h14M15 15l4 4-4 4M9 1 5 5l4 4"/><circle cx="12" cy="12" r="2"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.1"/>',
  bell: '<path d="M4 17q2-3 2-9c0-6 12-6 12 0q0 6 2 9zM10 21q2 2 4 0M12 2v2"/>',
  paw: '<path fill="currentColor" d="M12 11c4 0 10 8 7 9-4 1-5-1-7-1s-3 2-7 1c-3-1 3-9 7-9"/> <g fill="currentColor"><ellipse cx="3" cy="10" rx="1.6" ry="2.5"/><ellipse cx="20.9" cy="10" rx="1.6" ry="2.5"/><ellipse cx="8" cy="5" rx="1.6" ry="2.5"/><ellipse cx="15.8" cy="5" rx="1.6" ry="2.5"/></g>'
}
export const icon = (name: string, cls = '') =>
  '<svg class="icon ' +
  cls +
  '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">' +
  (glyphs[name] ?? '') +
  '</svg>'
export const key = (v: string) => '<kbd>' + v + '</kbd>'
export const control = (id: string, ico: string, label: string, cls = '') =>
  '<button data-act="' +
  id +
  '" title="' +
  label +
  '" aria-label="' +
  label +
  '" class="circle ' +
  cls +
  '">' +
  icon(ico) +
  '</button>'
export const btn = (id: string, ico: string, label: string, cls = '', kbd = '') =>
  '<button data-act="' +
  id +
  '" class="action ' +
  cls +
  '">' +
  (ico ? icon(ico) : '') +
  '<span>' +
  label +
  '</span>' +
  (kbd ? key(kbd) : '') +
  '</button>'
export const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
// The self-contained edition provides local object URLs for the very same WebPs.
declare global {
  interface Window {
    tripArtwork?: Record<string, string>
  }
}
// CSS resolves a relative URL in a custom property against the consuming stylesheet.
// Point both CSS and <img> at the document's art directory, including subdirectory installs.
export const art = (name: string) =>
  window.tripArtwork?.[name] ??
  new URL(import.meta.env.BASE_URL + 'art/' + name + '.webp', document.baseURI).href
export const verticalArt: Record<string, string> = {
  'S02-01': 'S02-01-v',
  suzhou: 'suzhou-v',
  'S02-06': 'S02-06-tall',
  'S08-16': 'S08-16-tall'
}
export const logo = () =>
  '<div class="logo" aria-label="井盖旅行社"><strong>井盖旅行社</strong><svg viewBox="0 0 430 77" aria-hidden="true"><defs><linearGradient id="jet" x1="0" x2="0.9" y1="0" y2="0"><stop stop-color="#ea8107" stop-opacity="0"/><stop offset="1" stop-color="#fff3a8"/></linearGradient></defs><path d="M14 69 368 19l22 9z" fill="url(#jet)"/><path d="M45 67 373 25" stroke="#ffa600" stroke-width="2"/><g transform="translate(389 21) rotate(-22) scale(1 .42)" stroke="#ffcd53" fill="#582803" stroke-width="3"><circle cy="11" r="34"/><circle r="34"/><circle r="29" stroke="#fff1cd"/><circle r="21" stroke-width="10" stroke-dasharray="4 6"/><circle r="11"/></g></svg></div>'
