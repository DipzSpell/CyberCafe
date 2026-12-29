/**
 * The ambience bed: four seamless loops running continuously, each with its own
 * gain so it can be toggled without stopping the source.
 *
 * Files live in /public/sfx/ and are supplied separately. Where one is missing
 * or undecodable, a synthesized stand-in plays instead — never an error.
 */

import { hasAsset } from '../assets'
import { ambienceBus, ensureAudio } from './engine'
import { synthLayer } from './synth'

export type LayerId = 'hum' | 'fan' | 'keyboard' | 'chatter'

export interface Layer {
  id: LayerId
  label: string
  file: string
}

export const LAYERS: Layer[] = [
  { id: 'hum', label: 'CRT hum', file: '/sfx/hum.mp3' },
  { id: 'fan', label: 'Pankha', file: '/sfx/fan.mp3' },
  // everyone *else* in the cafe — the user's own keystrokes are synthesized
  // per-key in audio/keys.ts on a separate bus
  { id: 'keyboard', label: 'Baaki log', file: '/sfx/keyboard.mp3' },
  { id: 'chatter', label: 'Chatter', file: '/sfx/chatter.mp3' },
]

interface RunningLayer {
  gain: GainNode
  source: AudioBufferSourceNode
}

const running = new Map<LayerId, RunningLayer>()
const enabled = new Map<LayerId, boolean>(LAYERS.map((l) => [l.id, true]))
let started = false
/** Bumped on stop, so a file still loading at 0:00 cannot start afterwards. */
let run = 0

async function loadBuffer(ac: AudioContext, url: string): Promise<AudioBuffer | null> {
  if (!hasAsset(url)) return null
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    return await ac.decodeAudioData(await res.arrayBuffer())
  } catch {
    return null
  }
}

/** Call once, after the unlock gesture. Safe to call again; it no-ops. */
export function startAmbience(): void {
  if (started) return
  started = true
  const ac = ensureAudio()
  const bus = ambienceBus()
  const thisRun = run

  for (const layer of LAYERS) {
    void loadBuffer(ac, layer.file).then(async (file) => {
      const buffer = file ?? (await synthLayer(ac, layer.id))
      if (thisRun !== run) return
      const gain = ac.createGain()
      gain.gain.value = enabled.get(layer.id) ? 1 : 0
      gain.connect(bus)

      const source = ac.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.connect(gain)
      source.start()

      running.set(layer.id, { gain, source })
    })
  }
}

/**
 * 0:00 — the loops stop dead, no release. `enabled` survives so the layer
 * toggles a returning user set are still honoured next session.
 */
export function stopAmbience(): void {
  running.forEach(({ source, gain }) => {
    try {
      source.stop()
    } catch {
      // already stopped — nothing to do
    }
    source.disconnect()
    gain.disconnect()
  })
  running.clear()
  run += 1
  started = false
}

export function isLayerEnabled(id: LayerId): boolean {
  return enabled.get(id) ?? true
}

export function setLayerEnabled(id: LayerId, on: boolean): void {
  enabled.set(id, on)
  const live = running.get(id)
  if (!live) return
  const ac = ensureAudio()
  live.gain.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, 0.05)
}
