/**
 * One-shot cafe noises, fired at random every 20–45s.
 *
 * Same contract as the ambience bed: a missing file is simply dropped from the
 * pool. If none of the files exist, the scheduler quietly stops.
 */

import { hasAsset } from '../assets'
import { ensureAudio, sfxBus } from './engine'

const POOL = [
  '/sfx/modem.mp3',
  '/sfx/printer.mp3',
  '/sfx/chair.mp3',
  '/sfx/bhaiya.mp3', // "bhaiya print nikal do" — drop the file in and it joins the pool
]

const MIN_GAP_MS = 20_000
const MAX_GAP_MS = 45_000

const buffers = new Map<string, AudioBuffer>()
let timer: number | undefined
let started = false
/** Bumped on stop, so a load finishing after 0:00 cannot start the timer. */
let run = 0

async function loadInto(ac: AudioContext, url: string): Promise<void> {
  if (buffers.has(url) || !hasAsset(url)) return
  try {
    const res = await fetch(url)
    if (!res.ok) return
    buffers.set(url, await ac.decodeAudioData(await res.arrayBuffer()))
  } catch {
    // absent or undecodable — just not in the pool
  }
}

function scheduleNext(): void {
  const delay = MIN_GAP_MS + Math.random() * (MAX_GAP_MS - MIN_GAP_MS)
  timer = window.setTimeout(fire, delay)
}

function fire(): void {
  if (!buffers.size) return // nothing loaded; stop scheduling
  const ac = ensureAudio()
  const source = ac.createBufferSource()
  const pool = [...buffers.values()]
  source.buffer = pool[Math.floor(Math.random() * pool.length)]
  source.connect(sfxBus())
  source.start()
  scheduleNext()
}

/** Call once, after the unlock gesture. */
export function startSfx(): void {
  if (started) return
  started = true
  const ac = ensureAudio()
  const thisRun = run
  void Promise.all(POOL.map((url) => loadInto(ac, url))).then(() => {
    if (thisRun === run && buffers.size) scheduleNext()
  })
}

export function stopSfx(): void {
  window.clearTimeout(timer)
  run += 1
  started = false
}
