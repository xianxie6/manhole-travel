import { pipes } from './windchest'
import { createRoom, type acoustics } from './acoustics'
import type { Settings } from './save'
import { clamp } from './travel'
export type Sound =
  | 'tap'
  | 'unseal'
  | 'drop'
  | 'cover'
  | 'down'
  | 'repair'
  | 'latch'
  | 'access'
  | 'ratchet'
  | 'swivel'
  | 'solder'
  | 'miss'
  | 'boost'
  | 'water'
  | 'paper'
  | 'hinge'
  | 'oar'
  | 'scrape'
  | 'turn'
  | 'arrive'
  | 'unlock'
  | 'step'
  | 'cat'
  | 'whistle'
  | 'click'
  | 'select'
type Arrangement = 'normal' | 'glass' | 'shore' | 'paper' | 'echo'
const pentatonic = [
  261.6256, 293.6648, 329.6276, 391.9954, 440, 523.2512, 587.3295, 659.2552, 783.9908, 880, 1046.5024
]

/** Procedural score and foley. The graph only starts after a gesture. */
export class Soundscape {
  ctx?: AudioContext
  master?: GainNode
  wind?: GainNode
  city?: GainNode
  filter?: BiquadFilterNode
  noise?: AudioBuffer
  next = 0
  step = 0
  lastStep = 0
  paused = false
  private arrangement: Arrangement = 'normal'
  private rooms?: ReturnType<typeof createRoom>
  private bucketAt = 0
  private lastPipe = -1
  private measure = 0
  private duckUntil = 0
  constructor(public settings: Settings) {}
  private standby?: AudioContext
  /** Negotiate the output device alongside the loading screen. No source,
   * compressor or music is connected until a real input unlocks the graph. */
  prepare() {
    if (this.settings.mute || this.ctx || this.standby || document.hidden) return
    try {
      const context = new AudioContext()
      this.standby = context
      if (context.state === 'running') void context.suspend().catch(() => {})
    } catch {
      // Strict gesture-only browsers can still initialise on pointerdown.
    }
  }
  unlock() {
    if (this.settings.mute) return
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
      return
    }
    try {
      const ctx = (this.ctx = this.standby ?? new AudioContext())
      this.standby = undefined
      void ctx.resume().catch(() => {})
      const master = (this.master = ctx.createGain())
      master.gain.value = 0.66
      const limit = ctx.createDynamicsCompressor()
      limit.threshold.value = -13
      limit.knee.value = 16
      master.connect(limit)
      limit.connect(ctx.destination)
      const samples = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 3.6), ctx.sampleRate)
      const data = samples.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      this.noise = samples
      const loop = (hz: number) => {
        const node = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          gain = ctx.createGain()
        node.buffer = samples
        node.loop = true
        filter.type = 'lowpass'
        filter.frequency.value = hz
        filter.Q.value = 0.43
        node.connect(filter)
        filter.connect(gain)
        gain.connect(master)
        gain.gain.value = 0
        node.start()
        return { filter, gain }
      }
      const tunnel = loop(293)
      this.filter = tunnel.filter
      this.wind = tunnel.gain
      this.city = loop(795).gain
      this.next = ctx.currentTime + 0.78
      if (typeof ctx.createStereoPanner === 'function') this.rooms = createRoom(ctx, master, samples, this.wind)
    } catch {
      /* Continue to support browsers with restricted audio. */
    }
  }
  refresh() {
    if (this.master && this.ctx)
      this.master.gain.setTargetAtTime(
        this.settings.mute || this.paused ? 0 : 0.61,
        this.ctx.currentTime,
        0.045
      )
  }
  setPaused(value: boolean) {
    this.paused = value
    this.refresh()
  }
  /** Bellows attack, foundation rank, two overtones and a quiet octave.
   * A gate is struck once per crossing. A parked or paused player cannot
   * retrigger it on the next frame. */
  private windpipe(id: number, side: number) {
    const context = this.ctx
    if (!context || !this.master || id < 0 || id >= pipes.length) return
    const at = context.currentTime
    this.hiss(914, 0, 0.172, 0.142)
    if (!this.settings.music) return
    const envelope = context.createGain()
    const rank = envelope.gain
    rank.setValueAtTime(0, at)
    rank.linearRampToValueAtTime(0.116, at + 0.041)
    rank.linearRampToValueAtTime(0.078, at + 0.29)
    rank.exponentialRampToValueAtTime(0.0001, at + 1.271)
    if (typeof context.createStereoPanner === 'function') {
      const pan = context.createStereoPanner()
      pan.pan.value = side
      envelope.connect(pan).connect(this.master)
    } else envelope.connect(this.master)
    for (const [harmonic, gain] of [
      [1, 1],
      [0.5, 0.683],
      [2, 0.236],
      [3, 0.116],
      [4, 0.039]
    ]) {
      const o = context.createOscillator(),
        g = context.createGain()
      g.gain.value = gain
      const f = pipes[id] * harmonic
      o.frequency.setValueAtTime(f * 0.992, at)
      o.frequency.linearRampToValueAtTime(f, at + 0.046)
      o.connect(g).connect(envelope)
      o.start(at)
      o.stop(at + 1.29)
    }
  }
  private note(
    hz: number,
    delay: number,
    length: number,
    amp = 0.16,
    shape: OscillatorType = 'sine',
    end?: number
  ) {
    if (!this.ctx || !this.master || this.settings.mute || this.paused) return
    const ctx = this.ctx,
      start = ctx.currentTime + delay
    const osc = ctx.createOscillator(),
      gain = ctx.createGain()
    osc.type = shape
    osc.frequency.setValueAtTime(hz, start)
    if (end) osc.frequency.exponentialRampToValueAtTime(end, start + length * 0.79)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(amp, start + Math.min(0.016, length * 0.15))
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(gain)
    gain.connect(this.master)
    osc.start(start)
    osc.stop(start + length + 0.03)
  }
  private hiss(hz: number, delay: number, length: number, amp = 0.26) {
    if (!this.ctx || !this.master || !this.noise || this.settings.mute || this.paused) return
    const ctx = this.ctx,
      start = ctx.currentTime + delay
    const s = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    s.buffer = this.noise
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(hz, start)
    filter.Q.value = 0.92
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(amp, start + 0.024)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    s.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    s.start(start, Math.random())
    s.stop(start + length + 0.02)
  }
  bell(id: number, delay = 0, amp = 0.17) {
    const a = pentatonic[id % pentatonic.length]
    this.note(a, delay, 1.24, amp)
    this.note(a * 2.012, delay, 0.63, amp * 0.29)
    this.note(a * 3.84, delay, 0.39, amp * 0.088)
  }
  private strings(hz: number, delay: number, duration: number, gain: number) {
    const ctx = this.ctx
    if (!ctx || !this.master || this.paused || this.settings.mute) return
    const start = ctx.currentTime + delay
    for (const [ratio, level] of [
      [1, 1],
      [2.002, 0.27],
      [0.997, 0.41]
    ]) {
      const voice = ctx.createOscillator(),
        env = ctx.createGain()
      voice.frequency.setValueAtTime(hz * ratio, start)
      voice.detune.setValueAtTime(-5, start)
      voice.detune.linearRampToValueAtTime(0, start + 0.42)
      env.gain.setValueAtTime(0.00001, start)
      env.gain.linearRampToValueAtTime(gain * level, start + 0.327)
      env.gain.exponentialRampToValueAtTime(0.00008, start + duration)
      voice.connect(env)
      env.connect(this.master)
      voice.start(start)
      voice.stop(start + duration + 0.08)
    }
  }
  // Three notes common to a plucked lakeside motif and the bells' partials.
  // When a bell rings, leave room around it instead of doubling its melody.
  private silk(theme: Arrangement, time: number) {
    const glass = theme === 'glass',
      reading = theme === 'paper',
      echo = theme === 'echo'
    const beat = this.measure++ % 32
    const interval = glass ? 0.295 : reading ? 0.63 : 0.48
    const phrase = [
      440, 554.365, 659.255, 0, 987.767, 880, 659.255, 0, 554.365, 493.883, 440, 329.628, 369.994, 0, 329.628,
      0, 277.183, 329.628, 440, 493.883, 554.365, 659.255, 880, 0, 659.255, 554.365, 493.883, 440, 329.628, 0,
      440, 0
    ]
    const root = [110, 146.832, 92.499, 110][Math.floor(beat / 8)]
    const hz = phrase[beat]
    const amp = glass ? 0.071 : reading ? 0.042 : 0.063
    if (this.settings.music) {
      if (beat % 4 === 0) {
        this.strings(root, 0, 5.4 * interval, 0.062)
        this.strings(root * 1.498, 0.035, 6.12 * interval, 0.031)
        if (!echo) this.note(root * 0.5, 0, 2.26 * interval, 0.072)
      }
      if (hz && !echo && time > this.duckUntil) {
        this.note(hz, 0, 1.56, amp)
        this.note(hz * 2.002, 0.004, 0.677, amp * 0.335)
        this.note(hz * 3.009, 0.009, 0.342, amp * 0.239)
        this.note(hz * 0.998, interval * 1.5, 1.17, amp * 0.23)
        if (glass) this.note(74, 0, 0.202, 0.08, 'sine', 36)
        if (!glass && beat % 4 === 2) this.strings(hz / 2, 0.01, interval * 4.18, 0.043)
      }
    }
    if (glass && beat % 4 === 1) {
      this.note(353, 0.012, 0.184, 0.033, 'sine', 674)
      this.note(621, 0.151, 0.147, 0.023, 'sine', 932)
      this.hiss(516, 0.135, 0.56, 0.088)
    }
    if (theme === 'shore' && beat % 16 === 11) {
      this.cue('oar')
      this.note(2112, 0.278, 0.215, 0.016, 'sine', 1722)
      this.note(1699, 0.479, 0.16, 0.013, 'sine', 1946)
    }
    this.next = time + interval
  }
  signal(index: number, distant = false) {
    if (this.ctx) this.duckUntil = this.ctx.currentTime + 1.37
    const f = [440, 554.37, 659.26][index] ?? 440
    const level = distant ? 0.11 : 0.19
    // Bronze partials, then a softer, delayed reflection from the wet wall.
    for (const [ratio, gain, length] of [
      [1, 1, 2.3],
      [1.997, 0.44, 1.74],
      [2.718, 0.25, 1.27],
      [4.068, 0.12, 0.81],
      [6.02, 0.056, 0.39]
    ]) {
      this.note(f * ratio, 0, length, level * gain)
      this.note(f * ratio * 0.996, distant ? 0.18 : 0.093, length * 0.68, level * gain * 0.31)
    }
    this.hiss(distant ? 458 : 2015, 0, 0.105, level * 0.67)
    this.note(f * 0.5, 0.021, 0.934, level * 0.29)
  }
  chime() {
    ;[2, 3, 5, 4, 3, 6, 5, 7, 5].forEach((n, i) => this.bell(n, i * 0.235, 0.16))
  }
  // Driven by the camera crossing each threshold, never a delayed playlist.
  // A slow first frame, a muted tab and a skipped descent stay in sync.
  approach(beat: number) {
    if (beat === 0) {
      this.cue('drop')
      this.hiss(332, 0.062, 0.81, 0.145)
      this.note(72, 0.24, 0.838, 0.086, 'triangle', 38)
    } else if (beat === 1) {
      this.hiss(936, 0, 0.782, 0.224)
      this.hiss(425, 0.114, 0.826, 0.181)
      this.note(142, 0.03, 0.821, 0.069, 'sine', 107)
      this.note(211.5, 0.081, 0.719, 0.041, 'triangle', 168)
    } else if (beat === 2) {
      // Doppler-shifted slipstream as the copper lantern passes camera.
      this.hiss(324, 0, 0.81, 0.162)
      this.hiss(1752, 0.062, 0.365, 0.112)
      this.note(137, 0, 0.75, 0.049, 'triangle', 65)
    } else if (beat === 3) {
      // The last street pass is quieter so that the hinge reads clearly.
      this.hiss(822, 0, 0.69, 0.094)
      this.hiss(413, 0.04, 0.52, 0.087)
      this.note(292, 0, 0.535, 0.023, 'sine', 239)
    } else if (beat === 4) {
      this.hiss(2133, 0.013, 0.117, 0.275)
      this.note(142, 0, 0.287, 0.127, 'triangle', 80)
      this.note(582, 0.029, 0.373, 0.062, 'sine', 611)
      this.note(336, 0.064, 0.331, 0.033, 'triangle', 288)
      this.cue('down')
    } else {
      this.hiss(473, 0.0, 0.316, 0.29)
      this.hiss(192, 0.24, 0.492, 0.34)
      this.note(157, 0.05, 0.667, 0.161, 'sine', 37)
      this.note(49, 0.31, 0.729, 0.079, 'triangle', 43)
    }
  }
  cue(name: Sound) {
    if (name === 'unseal' || name === 'drop') {
      const ctx = this.ctx
      if (!ctx || !this.noise || !this.master || this.paused || this.settings.mute) return
      const dive = name === 'drop',
        at = ctx.currentTime
      const width = dive ? 1.24 : 1.57
      const air = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      air.buffer = this.noise
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(dive ? 177 : 301, at)
      filter.frequency.exponentialRampToValueAtTime(dive ? 1690 : 705, at + width * 0.82)
      filter.frequency.exponentialRampToValueAtTime(105, at + width)
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(dive ? 0.47 : 0.32, at + width * (dive ? 0.84 : 0.49))
      gain.gain.exponentialRampToValueAtTime(0.0001, at + width + 0.19)
      air.connect(filter).connect(gain).connect(this.master)
      air.start(at)
      air.stop(at + width + 0.25)
      this.note(dive ? 186 : 98, 0.03, width, 0.14, 'sine', dive ? 48 : 54)
      if (!dive) {
        this.hiss(370, 0.15, 0.48, 0.31)
        this.note(134, 1.19, 0.67, 0.087, 'triangle', 56)
        this.hiss(1225, 1.22, 0.25, 0.14)
      }
      return
    }
    if (name === 'access') {
      this.hiss(602, 0, 0.458, 0.29)
      this.note(90, 0.048, 0.382, 0.068, 'triangle', 170)
      this.hiss(2108, 0.274, 0.29, 0.18)
      return
    }
    if (name === 'ratchet') {
      this.hiss(3130, 0, 0.072, 0.124)
      this.note(529, 0, 0.101, 0.075, 'triangle', 261)
      this.note(1191, 0.013, 0.083, 0.024)
      return
    }
    if (name === 'swivel') {
      this.hiss(741, 0, 0.235, 0.236)
      this.note(121, 0, 0.178, 0.103, 'triangle', 64)
      this.note(365, 0.112, 0.16, 0.085, 'triangle', 224)
      this.hiss(1943, 0.114, 0.109, 0.135)
      return
    }
    if (name === 'solder') {
      this.hiss(3463, 0, 0.136, 0.163)
      this.note(491, 0.006, 0.156, 0.061, 'sine', 736)
      this.note(1173, 0.008, 0.102, 0.022)
      return
    }
    if (name === 'latch') {
      this.hiss(1940, 0, 0.402, 0.206)
      this.hiss(367, 0.131, 0.324, 0.28)
      this.note(166, 0.124, 0.295, 0.165, 'triangle', 68)
      this.note(717, 0.127, 0.225, 0.041)
      return
    }
    if (name === 'tap') {
      this.note(728, 0, 0.085, 0.065, 'triangle', 360)
      return
    }
    if (name === 'click' || name === 'select') {
      this.note(340, 0, 0.16, 0.19, 'triangle', 205)
      this.hiss(2900, 0, 0.134, 0.136)
      return
    }
    if (name === 'cover' || name === 'down') {
      const delays = name === 'cover' ? [0, 0.18, 0.48] : [0]
      for (const d of delays) {
        this.hiss(680, d, 0.288, 0.42)
        ;[116, 201, 438, 806, 1192].forEach((f, i) =>
          this.note(f, d, 0.35 + i * 0.068, 0.178 / (1 + i), 'triangle')
        )
      }
      return
    }
    if (name === 'repair' || name === 'unlock' || name === 'arrive') {
      const notes = name === 'repair' ? [2, 4, 5] : name === 'unlock' ? [2, 4, 5, 6, 8] : [5, 3, 4, 5]
      notes.forEach((n, i) => this.bell(n, i * 0.128, 0.155))
    }
    if (name === 'miss') {
      this.note(235, 0, 0.38, 0.14, 'triangle', 103)
      this.hiss(480, 0, 0.155)
    }
    if (name === 'boost' || name === 'turn') {
      this.hiss(1035, 0, 0.75, 0.24)
      this.note(name === 'boost' ? 237 : 366, 0, 0.63, 0.069, 'sine', name === 'boost' ? 784 : 133)
    }
    if (name === 'water') {
      this.hiss(2703, 0, 1.1, 0.46)
      this.hiss(535, 0.09, 1, 0.256)
    }
    if (name === 'hinge') {
      this.hiss(880, 0, 0.204, 0.18)
      this.note(159, 0.028, 0.174, 0.089, 'triangle', 102)
      this.note(342, 0.085, 0.517, 0.038, 'sine', 163)
      this.note(156, 0.677, 0.238, 0.043, 'triangle', 92)
      this.bell(8, 0.735, 0.034)
      this.bell(6, 1.023, 0.029)
    }
    if (name === 'paper') {
      this.hiss(2524, 0.014, 0.238, 0.142)
      this.note(164, 0.012, 0.247, 0.093, 'triangle', 72)
      this.hiss(1071, 0.072, 0.428, 0.209)
      this.hiss(3888, 0.084, 0.319, 0.139)
      this.note(431, 0.128, 0.126, 0.034, 'sine', 840)
      this.note(618, 0.214, 0.142, 0.024, 'sine', 1193)
    }
    if (name === 'oar') {
      this.note(147, 0, 0.37, 0.044, 'triangle', 121)
      this.hiss(407, 0.071, 0.678, 0.134)
      this.hiss(1652, 0.19, 0.613, 0.113)
      this.note(477, 0.251, 0.155, 0.019, 'sine', 861)
    }
    if (name === 'scrape') {
      this.hiss(3600, 0, 0.43, 0.37)
      this.note(1452, 0, 0.185, 0.037, 'triangle', 732)
    }
    if (name === 'step') {
      this.hiss(682, 0, 0.116, 0.142)
      this.note(100, 0, 0.09, 0.065, 'sine', 68)
    }
    if (name === 'cat') {
      this.note(568, 0, 0.34, 0.16, 'triangle', 778)
      this.note(782, 0.15, 0.54, 0.18, 'triangle', 396)
    }
    if (name === 'whistle') {
      this.note(192, 0, 1, 0.081, 'triangle', 168)
      this.note(261, 0, 0.88, 0.081, 'sine', 210)
    }
  }
  update(
    zone: 'silent' | 'street' | 'tunnel' | 'repair' | 'menu',
    speed: number,
    index: number,
    walking = 0,
    opening = 1,
    arrangement: Arrangement = 'normal',
    room?: ReturnType<typeof acoustics>
  ) {
    if (
      !this.ctx ||
      !this.master ||
      !this.wind ||
      !this.city ||
      !this.filter ||
      this.settings.mute ||
      this.paused
    )
      return
    const time = this.ctx.currentTime
    this.rooms?.(room)
    const stop = room?.pipe ?? -1
    if (stop !== this.lastPipe) {
      if (stop >= 0) this.windpipe(stop, room?.pan ?? 0)
      this.lastPipe = stop
    }
    if (room?.beat && time > this.bucketAt) {
      this.bucketAt = time + 0.517
      this.hiss(713, 0, 0.15, 0.141 * room.beat)
      this.note(124, 0, 0.206, 0.075 * room.beat, 'sine', 76)
      this.hiss(1937, 0.082, 0.374, 0.128 * room.beat)
    }
    if (arrangement !== this.arrangement) {
      this.arrangement = arrangement
      this.measure = 0
      this.next = time + 0.037
    }
    const high = zone === 'street',
      dark = zone === 'tunnel'
    this.wind.gain.setTargetAtTime(
      dark
        ? 0.158 + speed * 0.011
        : zone === 'repair'
          ? 0.043 + 0.109 * opening
          : high
            ? 0.012 + 0.14 * (1 - opening)
            : 0.012,
      time,
      0.19
    )
    this.filter.frequency.setTargetAtTime(
      200 + clamp(speed / 24, 0, 1) * (arrangement === 'glass' ? 578 : 1240),
      time,
      0.268
    )
    this.city.gain.setTargetAtTime(
      high ? 0.012 + 0.107 * opening : zone === 'repair' ? 0.012 + 0.2 * opening : 0.018,
      time,
      0.16
    )
    if (walking > 1 && time > this.lastStep) {
      this.lastStep = time + 0.93 / walking
      this.cue('step')
    }
    if (room?.gallery) {
      this.next = time + 0.136
      return
    }
    if (time > this.next && zone !== 'silent') {
      if (arrangement !== 'normal') {
        this.silk(arrangement, time)
        return
      }
      const motif = high
        ? [0, 2, 4, 5, 3, 2, 6, 5, 4, 2, 1, 3, 4, 3, 1, 0]
        : [0, 3, 4, 2, 0, 3, 6, 4, 1, 4, 6, 3, 0, 2, 3, 1]
      const beat = this.step++ % motif.length,
        pitch = [1, 0.89, 1.122, 1.334, 0.7937][index % 5]
      const interval = dark && speed > 1 ? 0.32 : 0.568
      if (this.settings.music) {
        const freq = pentatonic[motif[beat]] * pitch
        if (beat % 4 !== 3 || dark) this.note(freq, 0, interval * 2.11, 0.046, 'triangle')
        this.note(freq * 0.5, interval * 0.34, 1.35, 0.036)
        if (beat % 4 === 0) this.note(pentatonic[motif[beat]] * 0.25 * pitch, 0, interval * 4.75, 0.116)
        if (dark && speed > 4 && beat % 2 === 0) this.note(86, 0, 0.21, 0.148, 'sine', 45)
      }
      if (high && beat % 13 === 7) {
        this.note(1630, 0, 0.169, 0.034, 'sine', 2297)
        this.note(1851, 0.143, 0.251, 0.033, 'sine', 1388)
      }
      if (dark && beat % 8 === 5) this.note(480, 0, 0.139, 0.028, 'sine', 902)
      this.next = time + interval
    }
  }
}
