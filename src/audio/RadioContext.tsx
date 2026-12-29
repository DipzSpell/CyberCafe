/**
 * The cafe radio: a hidden YouTube iframe.
 *
 * Hard rule — music plays only through the IFrame Player API. No audio file of
 * any song is ever downloaded, bundled, or stored.
 *
 * Failure is always silent. A dead, private, or region-blocked video is skipped
 * via onError, and a watchdog catches the ones that fail without ever raising
 * an error. A YouTube error is never surfaced to the user.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { PLAYLIST, shuffle, type Track } from './playlist'
import { isMuted, subscribeCut, subscribeMute } from './engine'

interface YTPlayer {
  loadVideoById(id: string): void
  playVideo(): void
  pauseVideo(): void
  setVolume(volume: number): void
  mute(): void
  unMute(): void
  getPlayerState(): number
  destroy(): void
}

declare global {
  interface Window {
    YT?: {
      Player: new (el: HTMLElement | string, options: unknown) => YTPlayer
      PlayerState: { ENDED: number; PLAYING: number; PAUSED: number; BUFFERING: number }
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

const PLAYING = 1
const BUFFERING = 3
const WATCHDOG_MS = 6000

interface RadioState {
  title: string
  /** YouTube id of the current track — cover art is looked up by it */
  trackId: string | null
  playing: boolean
  dead: boolean
  volume: number
  /** Begin loading the YouTube API — called well before playback is needed. */
  prepare: () => void
  /** Called inside the unlock gesture. */
  start: () => void
  toggle: () => void
  next: () => void
  prev: () => void
  setVolume: (v: number) => void
}

const RadioContext = createContext<RadioState | null>(null)

let apiPromise: Promise<void> | null = null

function loadApi(): Promise<void> {
  if (apiPromise) return apiPromise
  apiPromise = new Promise<void>((resolve) => {
    if (window.YT?.Player) {
      resolve()
      return
    }
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      resolve()
    }
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(tag)
  })
  return apiPromise
}

export function RadioProvider({ children }: { children: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null)
  /** Null until onReady: the object YT.Player returns has no methods before then. */
  const playerRef = useRef<YTPlayer | null>(null)
  const createdRef = useRef(false)
  const wantPlayRef = useRef(false)
  const watchdogRef = useRef<number>()
  const failuresRef = useRef(0)
  /** Has any track played yet? Until one has, silence means autoplay was refused. */
  const playedRef = useRef(false)

  const [queue] = useState<Track[]>(() => shuffle(PLAYLIST))
  const indexRef = useRef(0)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [dead, setDead] = useState(false)
  const [volume, setVolumeState] = useState(50)
  const volumeRef = useRef(volume)

  const clearWatchdog = () => window.clearTimeout(watchdogRef.current)

  // the watchdog needs advance(), and advance() needs loadCurrent() — a ref
  // breaks the cycle without making either callback unstable
  const advanceRef = useRef<(delta: number, isFailure?: boolean) => void>(() => {})

  /** Load track at the current index and arm the watchdog. */
  const loadCurrent = useCallback(() => {
    const player = playerRef.current
    if (!player) return
    const track = queue[indexRef.current]
    player.loadVideoById(track.id)
    if (wantPlayRef.current) player.playVideo()

    clearWatchdog()
    watchdogRef.current = window.setTimeout(() => {
      const state = playerRef.current?.getPlayerState()
      if (state === PLAYING || state === BUFFERING) return
      // The browser refused to autoplay, as phones do. The track is fine and
      // so are the rest: wait for a tap on play instead of burning through them.
      // Still wanted, though — on a slow line it may yet start by itself.
      if (!playedRef.current) return
      // played before, will not now → a dead video, move on
      advanceRef.current(1)
    }, WATCHDOG_MS)
  }, [queue])

  const advance = useCallback(
    (delta: number, isFailure = true) => {
      if (isFailure) {
        failuresRef.current += 1
        if (failuresRef.current >= queue.length) {
          // every track failed — let the ambience carry the room
          clearWatchdog()
          setDead(true)
          setPlaying(false)
          return
        }
      }
      indexRef.current = (indexRef.current + delta + queue.length) % queue.length
      setIndex(indexRef.current)
      loadCurrent()
    },
    [queue.length, loadCurrent],
  )
  advanceRef.current = advance

  const prepare = useCallback(() => {
    if (createdRef.current) return
    createdRef.current = true
    void loadApi().then(() => {
      if (!hostRef.current || !window.YT) return
      new window.YT.Player(hostRef.current, {
        host: 'https://www.youtube-nocookie.com',
        playerVars: {
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
        },
        events: {
          onReady: (e: { target: YTPlayer }) => {
            const player = e.target
            playerRef.current = player
            player.setVolume(volumeRef.current)
            if (isMuted()) player.mute()
            if (wantPlayRef.current) loadCurrent()
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === PLAYING) {
              clearWatchdog()
              // paused, or time ran out, while this was still loading
              if (!wantPlayRef.current) {
                playerRef.current?.pauseVideo()
                return
              }
              playedRef.current = true
              failuresRef.current = 0
              setPlaying(true)
            } else {
              setPlaying(false)
              if (e.data === 0) advance(1, false) // ENDED → next track
            }
          },
          // dead / private / embedding-disabled / region-blocked
          onError: () => advance(1),
        },
      })
    })
  }, [loadCurrent, advance])

  const start = useCallback(() => {
    wantPlayRef.current = true
    failuresRef.current = 0
    setDead(false)
    prepare()
    const player = playerRef.current
    if (player) loadCurrent() // ready already; play inside the gesture
  }, [prepare, loadCurrent])

  const toggle = useCallback(() => {
    const player = playerRef.current
    if (!player) return
    if (playing) {
      clearWatchdog()
      wantPlayRef.current = false
      player.pauseVideo()
    } else if (dead) {
      start() // the network may be back; give the whole list another go
    } else {
      wantPlayRef.current = true
      player.playVideo()
    }
  }, [playing, dead, start])

  /** ⏮ ⏭ — asking for a track is asking to hear it. */
  const skip = useCallback(
    (delta: number) => {
      wantPlayRef.current = true
      failuresRef.current = 0
      setDead(false)
      advance(delta, false)
    },
    [advance],
  )

  const setVolume = useCallback((v: number) => {
    setVolumeState(v)
    volumeRef.current = v
    playerRef.current?.setVolume(v)
  }, [])

  useEffect(() => subscribeMute((m) => (m ? playerRef.current?.mute() : playerRef.current?.unMute())), [])

  // 0:00 — the song stops mid-bar, same as everything else. The watchdog goes
  // too, or a track that was still loading would "advance" onto a dead screen.
  useEffect(
    () =>
      subscribeCut(() => {
        clearWatchdog()
        wantPlayRef.current = false
        playerRef.current?.pauseVideo()
        setPlaying(false)
      }),
    [],
  )

  useEffect(() => () => clearWatchdog(), [])

  const value = useMemo<RadioState>(
    () => ({
      title: dead ? 'radio band ho gaya' : queue[index].title,
      trackId: dead ? null : queue[index].id,
      playing,
      dead,
      volume,
      prepare,
      start,
      toggle,
      next: () => skip(1),
      prev: () => skip(-1),
      setVolume,
    }),
    [dead, queue, index, playing, volume, prepare, start, toggle, skip, setVolume],
  )

  return (
    <RadioContext.Provider value={value}>
      {children}
      {/* the hidden player — never visible, never unmounted */}
      <div aria-hidden="true" className="radio-host">
        <div ref={hostRef} />
      </div>
    </RadioContext.Provider>
  )
}

export function useRadio(): RadioState {
  const value = useContext(RadioContext)
  if (!value) throw new Error('useRadio must be used inside RadioProvider')
  return value
}
