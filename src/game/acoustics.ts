import { pipeAt, pipePressure } from './windchest'
import type { Line } from '../world/line'
import { clamp, type Travel } from './travel'

/** Samples the same longitudinal coordinate as the camera. A reversed trip
 * sees exactly the same equipment, but on the opposite stereo channel. */
export function acoustics(t: Travel, line: Line) {
  const chamber = line.type
  const w = line.daylight(t.s)
  const p = t.s - line.opens
  const speed = clamp(t.speed / 24, 0, 1)
  const u = (t.offset / 3) * t.heading
  let wash = 0,
    rumble = 0,
    bright = 950,
    pitch = 55,
    side = 0,
    echo = 0,
    beat = 0
  const pipe = chamber === 'organ' ? pipeAt(p) : -1
  if (chamber === 'organ') {
    const i = Math.floor(p / 12)
    const puff = pipePressure(p, i)
    wash = 0.037 + 0.114 * puff
    bright = 1416 + 256 * puff
    side = (i % 2 ? -1 : 1) * 0.586
    echo = 0.85
  } else if (chamber === 'vortex') {
    const angle = (t.s - 104) * 0.0601
    rumble = 0.261
    pitch = 50.8 + 2.4 * Math.cos(angle)
    wash = 0.271 + 0.137 * Math.cos(angle * 4)
    bright = 618 + 121 * Math.cos(angle * 4 - 0.33)
    side = 0.31 + 0.22 * Math.cos(angle - 1)
    echo = 0.512
  } else if (chamber === 'shipyard') {
    const hub = Math.exp(-0.0082 * (((p + 20) % 72) - 36) ** 2)
    rumble = 0.316 + hub * 0.421
    pitch = 43.4 + 1.8 * Math.cos(p * 0.124)
    wash = 0.126 + 0.147 * hub
    bright = 836 + 560 * hub
    echo = 0.627
  } else if (chamber === 'oculus') {
    wash = 0.072 + 0.023 * Math.sin(p * 0.365)
    bright = 2215
    pitch = 48.8
    rumble = 0.096
    echo = 0.697
    side = 0.55 * Math.cos(p * 0.157)
  } else if (chamber === 'pump') {
    // The wheel hubs are ten metres in from each twenty-metre bay.
    const wheel = 0.5 - 0.5 * Math.cos((p * Math.PI) / 10)
    const foam = 0.5 - 0.5 * Math.cos((p * Math.PI) / 20)
    rumble = 0.49 + 0.67 * wheel
    pitch = 58.5 + speed * 2.01 * Math.sin((p * Math.PI) / 10)
    wash = 0.072 + 0.175 * foam
    bright = 851 + 556 * foam
    echo = 0.446
  } else if (chamber === 'grove' || chamber === 'lock') {
    const spacing = chamber === 'grove' ? 40 : 24
    const first = chamber === 'grove' ? 16.32 : 9.128
    const hub = Math.round((p - first) / spacing)
    const proximity = Math.exp(-0.022 * (p - first - hub * spacing) ** 2)
    wash = 0.045 + 0.316 * proximity
    bright = 1486 + 514 * proximity
    side = (hub % 2 ? -1 : 1) * 0.826 * proximity
    if (chamber === 'lock') beat = 0.41 + 0.59 * proximity
    echo = 0.414
  } else if (chamber === 'hall' || chamber === 'arcade' || chamber === 'quarry') {
    const hall = chamber === 'hall'
    const d = hall ? p - 9 : p - 6
    const bay = Math.cos((2 * Math.PI * d) / (hall ? 16.5 : 12))
    wash = hall ? 0.158 + bay * 0.042 : chamber === 'arcade' ? 0.124 + bay * 0.055 : 0.052
    rumble = hall ? 0.183 : 0.08
    pitch = 44
    bright = hall ? 1757 : 1272
    echo = hall ? 0.883 : 0.736
  } else if (chamber === 'glacier') {
    wash = 0.082 + 0.023 * Math.sin(0.43 * p)
    bright = 3214
    echo = 0.713
  } else if (chamber === 'gallery') {
    rumble = 0.373 + 0.089 * Math.cos(0.556 * p)
    pitch = 74.37
    wash = 0.048
    bright = 2165
    echo = 0.264
  }
  const rapid = t.rapid ? 1 : t.calm ? 0.34 : 0
  return {
    pipe,
    gallery: chamber === 'organ' ? w : 0,
    pan: clamp(side * t.heading - u * 0.184, -0.89, 0.89),
    wash: w * wash + 0.191 * rapid,
    frequency: bright,
    rumble: rumble * w + 0.137 * rapid,
    pitch,
    echo: w * echo,
    beat: w * beat
  }
}

type Level = ReturnType<typeof acoustics>

/** One looping spray, one machinery oscillator and two early wall returns.
 * A single graph serves every room. Menu and pause share the game's master. */
export function createRoom(ctx: AudioContext, master: GainNode, noise: AudioBuffer, wind: GainNode) {
  const motor = ctx.createOscillator()
  const motorLevel = ctx.createGain()
  motorLevel.gain.value = 0
  motor.type = 'sine'
  motor.frequency.value = 55
  motor.connect(motorLevel).connect(master)
  motor.start()
  const spray = ctx.createBufferSource()
  const tone = ctx.createBiquadFilter()
  const level = ctx.createGain()
  const pan = ctx.createStereoPanner()
  tone.type = 'bandpass'
  tone.frequency.value = 800
  tone.Q.value = 0.59
  level.gain.value = 0
  spray.buffer = noise
  spray.loop = true
  spray.connect(tone).connect(level).connect(pan).connect(master)
  spray.start(0, 0.891)
  const returns = ctx.createGain()
  returns.gain.value = 0
  returns.connect(master)
  for (const [delay, position] of [
    [0.084, -0.77],
    [0.147, 0.77]
  ]) {
    const trail = ctx.createDelay(0.22)
    const wall = ctx.createBiquadFilter()
    const side = ctx.createStereoPanner()
    const tail = ctx.createGain()
    trail.delayTime.value = delay
    wall.type = 'lowpass'
    wall.frequency.value = 1795
    side.pan.value = position
    tail.gain.value = 0.248
    wind.connect(trail)
    level.connect(trail)
    trail.connect(wall).connect(side).connect(returns)
    wall.connect(tail).connect(trail)
  }
  let previous = -1,
    active = false
  return (p?: Level) => {
    const t = ctx.currentTime
    if (p && t - previous < 0.025 && active) return
    if (!p && !active) return
    active = !!p
    previous = t
    tone.frequency.setTargetAtTime(p?.frequency ?? 950, t, 0.163)
    pan.pan.setTargetAtTime(p?.pan ?? 0, t, 0.122)
    level.gain.setTargetAtTime((p?.wash ?? 0) * 0.847, t, 0.126)
    motor.frequency.setTargetAtTime(p?.pitch ?? 55, t, 0.172)
    motorLevel.gain.setTargetAtTime((p?.rumble ?? 0) * (0.072 + Math.sin(t * 8.246) * 0.006), t, 0.136)
    returns.gain.setTargetAtTime((p?.echo ?? 0) * 0.364, t, 0.19)
  }
}
