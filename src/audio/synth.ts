/**
 * Stand-ins for the four ambience loops, computed rather than shipped. A real
 * recording in /public/sfx always wins; these exist so that the room is never
 * silent and the toggles always do something.
 *
 * Every loop is written with wrapped indices, so the seam is inaudible.
 */

import type { LayerId } from './ambience'

const noise = () => Math.random() * 2 - 1
const between = (a: number, b: number) => a + Math.random() * (b - a)

/** One-pole lowpass, run twice round the loop so its state matches at the seam. */
function lowpass(data: Float32Array, hz: number, rate: number): void {
  const k = 1 - Math.exp((-2 * Math.PI * hz) / rate)
  let y = 0
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < data.length; i++) {
      y += k * (data[i] - y)
      if (pass === 1) data[i] = y
    }
}

function level(data: Float32Array, rms: number): void {
  let sum = 0
  for (const v of data) sum += v * v
  const gain = rms / (Math.sqrt(sum / data.length) || 1)
  for (let i = 0; i < data.length; i++) data[i] = Math.max(-1, Math.min(1, data[i] * gain))
}

/** Mains hum: 50Hz and the harmonics a cheap transformer adds. */
function hum(d: Float32Array, rate: number): void {
  const parts = [
    [50, 0.5],
    [100, 1],
    [150, 0.3],
    [200, 0.35],
    [300, 0.15],
  ]
  for (let i = 0; i < d.length; i++)
    for (const [hz, amp] of parts) d[i] += amp * Math.sin((2 * Math.PI * hz * i) / rate)
  level(d, 0.14)
}

/** Ceiling fan: moving air, with each blade passing and one of them bent. */
function fan(d: Float32Array, rate: number): void {
  for (let i = 0; i < d.length; i++) d[i] = noise()
  lowpass(d, 420, rate)
  lowpass(d, 900, rate)
  const seconds = d.length / rate
  for (let i = 0; i < d.length; i++) {
    const t = (2 * Math.PI * i) / d.length
    d[i] *= 1 + 0.32 * Math.sin(t * 4.5 * seconds) + 0.18 * Math.sin(t * 1.5 * seconds)
  }
  level(d, 0.16)
}

/** Somebody two machines down, typing in bursts. */
function typing(d: Float32Array, rate: number): void {
  let t = 0.2
  while (t < d.length / rate - 0.3) {
    for (let n = Math.floor(between(3, 12)); n > 0; n--) {
      const start = Math.floor(t * rate)
      const len = Math.floor(between(0.02, 0.045) * rate)
      const amp = between(0.25, 0.7)
      const pitch = between(170, 260)
      for (let i = 0; i < len; i++) {
        const fall = (1 - i / len) ** 4
        d[(start + i) % d.length] +=
          amp * fall * (0.7 * noise() + 0.5 * Math.sin((2 * Math.PI * pitch * i) / rate))
      }
      t += between(0.08, 0.24)
    }
    t += between(0.4, 1.5)
  }
  lowpass(d, 3200, rate)
}

/** A room of people talking, none of them close enough to make out. */
function chatter(d: Float32Array, rate: number): void {
  for (let voice = 0; voice < 7; voice++) {
    const base = between(95, 220)
    let at = Math.floor(between(0, 1.5) * rate)
    let phase = 0
    while (at < d.length) {
      for (let s = Math.floor(between(4, 13)); s > 0; s--) {
        const len = Math.floor(between(0.11, 0.24) * rate)
        const pitch = base * between(0.88, 1.18)
        // two resonances per syllable: enough to be a vowel, not a word
        const bands = [between(300, 780), between(900, 2000)].map((hz) => {
          const r = Math.exp((-Math.PI * 110) / rate)
          return { a: 2 * r * Math.cos((2 * Math.PI * hz) / rate), b: -r * r, y1: 0, y2: 0 }
        })
        for (let i = 0; i < len; i++) {
          phase = (phase + pitch / rate) % 1
          const src = (phase * 2 - 1) * 0.8 + noise() * 0.2
          let v = 0
          for (const f of bands) {
            const y = src + f.a * f.y1 + f.b * f.y2
            f.y2 = f.y1
            f.y1 = y
            v += y
          }
          d[(at + i) % d.length] += v * Math.sin((Math.PI * i) / len)
        }
        at += Math.floor(len * between(0.9, 1.25))
      }
      at += Math.floor(between(0.4, 1.8) * rate)
    }
  }
  lowpass(d, 1100, rate)
  level(d, 0.12)
}

const RECIPES: Record<LayerId, { seconds: number; rate: number; fill: typeof hum }> = {
  hum: { seconds: 2, rate: 16000, fill: hum },
  fan: { seconds: 4, rate: 16000, fill: fan },
  keyboard: { seconds: 12, rate: 22050, fill: typing },
  chatter: { seconds: 12, rate: 16000, fill: chatter },
}

export function renderLayer(id: LayerId): Float32Array {
  const { seconds, rate, fill } = RECIPES[id]
  const data = new Float32Array(seconds * rate)
  fill(data, rate)
  return data
}

/** Rendered in a worker: a third of a second of maths would freeze the boot screen. */
export function synthLayer(ac: BaseAudioContext, id: LayerId): Promise<AudioBuffer> {
  return new Promise<Float32Array>((resolve) => {
    try {
      const worker = new Worker(new URL('./synth.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (e: MessageEvent<Float32Array>) => {
        worker.terminate()
        resolve(e.data)
      }
      // no worker to be had: a short stutter beats a silent room
      worker.onerror = () => {
        worker.terminate()
        resolve(renderLayer(id))
      }
      worker.postMessage(id)
    } catch {
      resolve(renderLayer(id))
    }
  }).then((data) => {
    const buffer = ac.createBuffer(1, data.length, RECIPES[id].rate)
    buffer.getChannelData(0).set(data)
    return buffer
  })
}
