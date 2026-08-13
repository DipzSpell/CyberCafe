/**
 * Discrete key clicks — the user's own typing.
 *
 * Deliberately separate from the `keyboard` ambience loop, which represents
 * everyone else in the cafe. Both run at once on independent gain nodes.
 *
 * The four click variants are synthesized into buffers at first use rather than
 * shipped as files: zero bytes, and it makes the per-keystroke pitch and
 * timbre jitter trivial. Without that jitter a fast typist sounds like a
 * machine gun, because every keystroke is bit-identical.
 */

import { ensureAudio, keysBus } from './engine'

const VARIANTS = 4

let clickBuffers: AudioBuffer[] = []

/** Short noise transients with differing decay curves — the "clack". */
function ensureBuffers(ac: AudioContext): void {
  if (clickBuffers.length) return
  clickBuffers = Array.from({ length: VARIANTS }, (_, v) => {
    const duration = 0.02 + v * 0.006
    const length = Math.floor(ac.sampleRate * duration)
    const buffer = ac.createBuffer(1, length, ac.sampleRate)
    const data = buffer.getChannelData(0)
    const sharpness = 2.4 + v * 1.3
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** sharpness
    }
    return buffer
  })
}

/** Space and Enter are bigger keys — deeper, longer, more body. */
function isDeepKey(code: string): boolean {
  return code === 'Space' || code === 'Enter' || code === 'NumpadEnter'
}

export function playKeyClick(code: string): void {
  const ac = ensureAudio()
  ensureBuffers(ac)
  const out = keysBus()
  const t = ac.currentTime
  const deep = isDeepKey(code)

  // the click transient
  const source = ac.createBufferSource()
  source.buffer = clickBuffers[Math.floor(Math.random() * clickBuffers.length)]
  source.playbackRate.value = (deep ? 0.7 : 1) * (0.9 + Math.random() * 0.2)

  const band = ac.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = (deep ? 850 : 2050) * (0.85 + Math.random() * 0.3)
  band.Q.value = 0.8

  const clickGain = ac.createGain()
  const peak = (deep ? 0.5 : 0.34) * (0.85 + Math.random() * 0.3)
  clickGain.gain.setValueAtTime(peak, t)
  clickGain.gain.exponentialRampToValueAtTime(0.0005, t + (deep ? 0.09 : 0.05))

  source.connect(band).connect(clickGain).connect(out)
  source.start(t)

  // the plastic "thock" underneath it
  const body = ac.createOscillator()
  body.type = 'triangle'
  const f0 = (deep ? 116 : 194) * (0.92 + Math.random() * 0.16)
  body.frequency.setValueAtTime(f0, t)
  body.frequency.exponentialRampToValueAtTime(f0 * 0.6, t + 0.05)

  const bodyGain = ac.createGain()
  bodyGain.gain.setValueAtTime(deep ? 0.2 : 0.1, t)
  bodyGain.gain.exponentialRampToValueAtTime(0.0005, t + (deep ? 0.11 : 0.06))

  body.connect(bodyGain).connect(out)
  body.start(t)
  body.stop(t + 0.14)
}
