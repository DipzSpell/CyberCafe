/**
 * One-shot cafe noises, fired at random every 20–45s.
 *
 * Same contract as the ambience bed: a missing file is simply dropped from the
 * pool. If none of the files exist, the scheduler quietly stops.
 */

import { ensureAudio, sfxBus } from './engine'

const POOL = [
  '/sfx/modem.mp3',
  '/sfx/printer.mp3',
  '/sfx/chair.mp3',
  '/sfx/bhaiya.mp3', // "bhaiya print nikal do" — drop the file in and it joins the pool
]

const MIN_GAP_MS = 20_000
const MAX_GAP_MS = 45_000

const buffers: AudioBuffer[] = []
let timer: number | undefined
let started = false

async function loadInto(ac: AudioContext, url: string): Promise<void> {
  try {
    const res = await fetch(url)
    if (!res.ok) return
    buffers.push(await ac.decodeAudioData(await res.arrayBuffer()))
  } catch {
    // absent or undecodable — just not in the pool
  }
}

function scheduleNext(): void {
  const delay = MIN_GAP_MS + Math.random() * (MAX_GAP_MS - MIN_GAP_MS)
  timer = window.setTimeout(fire, delay)
}

function fire(): void {
  if (!buffers.length) return // nothing loaded; stop scheduling
  const ac = ensureAudio()
  const source = ac.createBufferSource()
  source.buffer = buffers[Math.floor(Math.random() * buffers.length)]
  source.connect(sfxBus())
  source.start()
  scheduleNext()
}

/** Call once, after the unlock gesture. */
export function startSfx(): void {
  if (started) return
  started = true
  const ac = ensureAudio()
  void Promise.all(POOL.map((url) => loadInto(ac, url))).then(() => {
    if (buffers.length) scheduleNext()
  })
}

export function stopSfx(): void {
  window.clearTimeout(timer)
  started = false
}
