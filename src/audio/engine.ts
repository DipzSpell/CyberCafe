/**
 * Shared audio surface for the whole cafe.
 *
 * The register's ₹20 button click is the one user gesture that unlocks audio
 * for the session. Two independent layers hang off this engine:
 *
 *   - ambience + sfx  → Web Audio, routed through masterBus()
 *   - cafe radio      → a YouTube iframe, which CANNOT be routed through Web
 *                       Audio. setMuted() therefore notifies subscribers so the
 *                       radio can mute itself in step with everything else.
 */

const MUTE_KEY = 'cybercafe.muted'

let ctx: AudioContext | null = null
const cutListeners = new Set<() => void>()
let master: GainNode | null = null
let ambience: GainNode | null = null
let sfx: GainNode | null = null
let keys: GainNode | null = null

const muteListeners = new Set<(muted: boolean) => void>()
let muted = readStoredMute()

function readStoredMute(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function ensureAudio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)

    ambience = ctx.createGain()
    ambience.gain.value = 0.15
    ambience.connect(master)

    sfx = ctx.createGain()
    sfx.gain.value = 0.35
    sfx.connect(master)

    // the user's own keystrokes — deliberately its own bus, independent of the
    // ambience loop (which is everyone *else* in the cafe typing)
    keys = ctx.createGain()
    keys.gain.value = 0.5
    keys.connect(master)
  }
  // not just 'suspended': iOS parks it as 'interrupted' after a call or a lock
  if (ctx.state !== 'running') void ctx.resume()
  return ctx
}

/** Everything Web Audio connects here, never to ctx.destination directly. */
export function masterBus(): GainNode {
  ensureAudio()
  return master!
}

export function ambienceBus(): GainNode {
  ensureAudio()
  return ambience!
}

export function sfxBus(): GainNode {
  ensureAudio()
  return sfx!
}

export function keysBus(): GainNode {
  ensureAudio()
  return keys!
}

export function isMuted(): boolean {
  return muted
}

export function setMuted(next: boolean): void {
  muted = next
  try {
    localStorage.setItem(MUTE_KEY, next ? '1' : '0')
  } catch {
    // private mode — mute still works for this session
  }
  if (master && ctx) {
    // short ramp so muting never clicks
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(next ? 0 : 1, ctx.currentTime, 0.02)
  }
  muteListeners.forEach((fn) => fn(next))
}

export function subscribeMute(fn: (muted: boolean) => void): () => void {
  muteListeners.add(fn)
  return () => muteListeners.delete(fn)
}

/**
 * 0:00 — bijli gayi. Every layer stops in the same tick. The 12ms ramp exists
 * only so the speaker doesn't pop; it is far too short to read as a fade.
 * The YouTube iframe can't be gain-controlled, so it is told separately.
 */
export function cutAudio(): void {
  if (master && ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.012)
  }
  cutListeners.forEach((fn) => fn())
}

/** Paid again — put the master bus back wherever the mute button left it. */
export function restoreAudio(): void {
  if (master && ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime)
  }
}

export function subscribeCut(fn: () => void): () => void {
  cutListeners.add(fn)
  return () => cutListeners.delete(fn)
}

/** CRT power-on: a low thunk plus a short static crackle. Fully synthesized. */
export function playPowerOn(): void {
  const ac = ensureAudio()
  const out = masterBus()
  const t = ac.currentTime

  const thunk = ac.createOscillator()
  thunk.type = 'sine'
  thunk.frequency.setValueAtTime(130, t)
  thunk.frequency.exponentialRampToValueAtTime(45, t + 0.14)
  const thunkGain = ac.createGain()
  thunkGain.gain.setValueAtTime(0.5, t)
  thunkGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22)
  thunk.connect(thunkGain).connect(out)
  thunk.start(t)
  thunk.stop(t + 0.25)

  const len = Math.floor(ac.sampleRate * 0.3)
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2
  }
  const crackle = ac.createBufferSource()
  crackle.buffer = buf
  const highpass = ac.createBiquadFilter()
  highpass.type = 'highpass'
  highpass.frequency.value = 2500
  const crackleGain = ac.createGain()
  crackleGain.gain.setValueAtTime(0.0001, t)
  crackleGain.gain.exponentialRampToValueAtTime(0.12, t + 0.06)
  crackleGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
  crackle.connect(highpass).connect(crackleGain).connect(out)
  crackle.start(t)
}

/** Bhaiya rapping his knuckles on the partition before he asks. Two taps. */
export function playBhaiyaKnock(): void {
  const ac = ensureAudio()
  const out = masterBus()

  ;[0, 0.15].forEach((offset, i) => {
    const t = ac.currentTime + offset
    const len = Math.floor(ac.sampleRate * 0.07)
    const buf = ac.createBuffer(1, len, ac.sampleRate)
    const data = buf.getChannelData(0)
    // a knuckle on plywood: broadband click, decaying fast
    for (let s = 0; s < len; s++) data[s] = (Math.random() * 2 - 1) * (1 - s / len) ** 6

    const knock = ac.createBufferSource()
    knock.buffer = buf
    const body = ac.createBiquadFilter()
    body.type = 'bandpass'
    body.frequency.value = i === 0 ? 230 : 195 // second tap sits lower, as they do
    body.Q.value = 1.6
    const gain = ac.createGain()
    gain.gain.value = 0.45
    knock.connect(body).connect(gain).connect(out)
    knock.start(t)
  })
}
