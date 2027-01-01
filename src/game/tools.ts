import type { Soundscape } from './audio'
import { CRACK, type Repair } from './repair'

type Foley = Pick<Soundscape, 'cue'>

export function repairKey(m: Repair, code: string) {
  if (m.kind === 2) return code === 'Digit1' ? 'elbow:0' : code === 'Digit2' ? 'elbow:1' : undefined
  if (code === 'Space' || code === 'KeyE') return m.kind === 1 ? 'patch' : 'lock'
}

export function useTool(m: Repair, command: string, audio: Foley) {
  if (m.done) return
  if (command === 'assist') m.help()
  if (command === 'lock' && m.kind === 0) {
    m.lock()
    if (!m.done) audio.cue(m.sluice ? 'ratchet' : 'miss')
  }
  if (command === 'patch' && m.kind === 1 && !m.tracing) {
    const point = CRACK.find((_, i) => !m.covered.has(i))
    if (point) {
      m.trace(...point, true)
      m.release()
      audio.cue('solder')
    }
  }
  if ((command === 'elbow:0' || command === 'elbow:1') && m.kind === 2) {
    m.rotate(command === 'elbow:0' ? 0 : 1)
    audio.cue('swivel')
  }
}

export function guideTool(m: Repair, x: number, y: number, start: boolean, audio: Foley) {
  if (m.done) return
  if (m.sluice) {
    const before = Math.floor(m.degrees / 30)
    m.turnWheel(x, y, start)
    if (before !== Math.floor(m.degrees / 30)) audio.cue('ratchet')
  } else if (m.kind === 1) {
    const before = m.covered.size
    m.trace(x, y, start)
    if (before !== m.covered.size) audio.cue('solder')
  } else if (m.kind === 0 && start) useTool(m, 'lock', audio)
}

export function finishTool(m: Repair, audio: Foley) {
  audio.cue('latch')
  if (m.sluice || m.kind === 2) audio.cue('water')
}
