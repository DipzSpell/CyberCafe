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
import { fetchLinkInfo, parseMusicLink, type MusicLink } from './link'
import type { SpotifyController } from './spotify'

interface YTPlayer {
  loadVideoById(id: string): void
  loadPlaylist(options: { list: string; listType: 'playlist' }): void
  /** empty or null until a playlist has actually been fetched */
  getPlaylist(): string[] | null
  nextVideo(): void
  previousVideo(): void
  setLoop(loop: boolean): void
  /** undocumented, so never assumed to be there */
  getVideoData?(): { title?: string; video_id?: string } | undefined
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
/** Tracks in a visitor's playlist that may fail in a row before we give up. */
const MAX_LIST_FAILURES = 8
const LIST_PROBLEM = 'Playlist nahi khuli. Dekho kahin private toh nahi hai.'

/** Whose music is on: the cafe's own, or a playlist the visitor brought. */
export type RadioSource = 'cafe' | 'youtube' | 'spotify'

interface RadioState {
  title: string
  /** YouTube id of the current track, if that is what is on */
  trackId: string | null
  /** cover of the visitor's Spotify link; YouTube art goes by trackId */
  coverUrl: string | null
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

  source: RadioSource
  /** name of the visitor's playlist, once known */
  listTitle: string | null
  /** why their last link did not play; already worded for them */
  problem: string | null
  /** Play a pasted link. Returns a message if it is not one we can play. */
  playLink: (text: string) => string | null
  /** Back to the cafe's own music, optionally saying why. */
  playCafe: (problem?: string) => void
  /** set while Spotify is on: its player must be mounted for this */
  spotifyUri: string | null
  attachSpotify: (controller: SpotifyController | null) => void
  spotifyState: (playing: boolean) => void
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

  // the visitor's own music. The ref is what player callbacks read; the state
  // is what gets drawn.
  const linkRef = useRef<MusicLink | null>(null)
  const [link, setLink] = useState<MusicLink | null>(null)
  const [listTitle, setListTitle] = useState<string | null>(null)
  const [songTitle, setSongTitle] = useState<string | null>(null)
  const [songId, setSongId] = useState<string | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const listPlayedRef = useRef(false)
  const listNamedRef = useRef(false)
  const spotifyRef = useRef<SpotifyController | null>(null)
  const spotifyPlayingRef = useRef(false)
  /** paused by the mute button, not by the listener */
  const spotifyMutedRef = useRef(false)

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

  const switchTo = useCallback((next: MusicLink | null) => {
    clearWatchdog()
    linkRef.current = next
    setLink(next)
    setListTitle(null)
    setSongTitle(null)
    setSongId(null)
    setCoverUrl(null)
    setProblem(null)
    setPlaying(false)
    setDead(false)
    failuresRef.current = 0
    listPlayedRef.current = false
    listNamedRef.current = false
    spotifyPlayingRef.current = false
    spotifyMutedRef.current = false
  }, [])

  const playCafe = useCallback(
    (why?: string) => {
      switchTo(null)
      setProblem(why ?? null)
      wantPlayRef.current = true
      playerRef.current?.setLoop(false)
      playerRef.current?.setVolume(volumeRef.current)
      loadCurrent()
    },
    [switchTo, loadCurrent],
  )

  /** Hand the visitor's YouTube link to the same hidden player. */
  const loadLink = useCallback(() => {
    const player = playerRef.current
    const current = linkRef.current
    if (!player || current?.kind !== 'youtube') return
    clearWatchdog()
    if (current.video) {
      // one song; ENDED plays it again, onError says so if it cannot be played
      player.loadVideoById(current.video)
      return
    }

    // Asked for a list it cannot open, the player just carries on with the one
    // it has. Any single video makes it forget that one first — silently, as
    // it can be heard for a moment before the new list arrives.
    if (player.getPlaylist()?.length) {
      player.setVolume(0)
      player.loadVideoById(queue[indexRef.current].id)
    }
    player.loadPlaylist({ list: current.list!, listType: 'playlist' })
    player.setLoop(true)

    // No event says "no such playlist": the list simply stays empty. An unknown
    // name as well means it is private or gone; a known one is a slow line.
    const check = (final: boolean) => {
      if (listPlayedRef.current) return
      // it opened but is silent: autoplay was refused, play is a tap away
      if (playerRef.current?.getPlaylist()?.length) {
        playerRef.current.setVolume(volumeRef.current)
        return
      }
      if (final || !listNamedRef.current) playCafe(LIST_PROBLEM)
      else watchdogRef.current = window.setTimeout(() => check(true), WATCHDOG_MS)
    }
    watchdogRef.current = window.setTimeout(() => check(false), WATCHDOG_MS)
  }, [playCafe, queue])

  const listError = useCallback(() => {
    const player = playerRef.current
    const length = player?.getPlaylist()?.length ?? 0
    failuresRef.current += 1
    if (!player || length < 2 || failuresRef.current >= Math.min(length, MAX_LIST_FAILURES)) {
      const single = linkRef.current?.kind === 'youtube' && linkRef.current.video
      playCafe(single ? 'Ye gaana yahan nahi chalta. Koi aur link daalo.' : LIST_PROBLEM)
      return
    }
    player.nextVideo()
  }, [playCafe])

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
            if (linkRef.current?.kind === 'youtube') loadLink()
            else if (wantPlayRef.current) loadCurrent()
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === PLAYING) {
              const own = linkRef.current
              // an empty list means this is still the song from before it, so
              // the watchdog has to go on waiting for theirs
              const opening = own?.kind === 'youtube' && !own.video && !playerRef.current?.getPlaylist()?.length
              if (!opening) clearWatchdog()
              // paused, or time ran out, while this was still loading
              if (!wantPlayRef.current) {
                playerRef.current?.pauseVideo()
                return
              }
              playedRef.current = true
              failuresRef.current = 0
              setPlaying(true)
              if (own && !opening) {
                listPlayedRef.current = true
                playerRef.current?.setVolume(volumeRef.current)
                const song = playerRef.current?.getVideoData?.()
                setSongTitle(song?.title || null)
                setSongId(song?.video_id || null)
              }
            } else {
              setPlaying(false)
              // ENDED → next track; a visitor's playlist moves on by itself,
              // their single song goes round again
              if (e.data === 0) {
                if (!linkRef.current) advance(1, false)
                else if (linkRef.current.kind === 'youtube' && linkRef.current.video && wantPlayRef.current)
                  playerRef.current?.playVideo()
              }
            }
          },
          // dead / private / embedding-disabled / region-blocked
          onError: () => (linkRef.current ? listError() : advance(1)),
        },
      })
    })
  }, [loadCurrent, advance, loadLink, listError])

  const start = useCallback(() => {
    // whoever sat here before took their playlist with them
    switchTo(null)
    wantPlayRef.current = true
    playerRef.current?.setLoop(false)
    playerRef.current?.setVolume(volumeRef.current)
    prepare()
    const player = playerRef.current
    if (player) loadCurrent() // ready already; play inside the gesture
  }, [prepare, loadCurrent, switchTo])

  const playLink = useCallback(
    (text: string): string | null => {
      const next = parseMusicLink(text)
      if (next.kind === 'error') return next.message
      switchTo(next)
      if (next.kind === 'youtube') {
        wantPlayRef.current = true
        prepare()
        loadLink() // now, inside the tap; onReady does it if the API is still loading
      } else {
        // its player mounts in the window and starts itself
        wantPlayRef.current = false
        playerRef.current?.pauseVideo()
      }
      void fetchLinkInfo(next).then(({ title, cover }) => {
        if (linkRef.current !== next) return
        listNamedRef.current = !!title
        setListTitle(title)
        // a YouTube list changes picture with every song; a Spotify one cannot
        if (next.kind === 'spotify') setCoverUrl(cover)
      })
      return null
    },
    [switchTo, prepare, loadLink],
  )

  const attachSpotify = useCallback((controller: SpotifyController | null) => {
    spotifyRef.current = controller
  }, [])

  const spotifyState = useCallback((isPlaying: boolean) => {
    if (linkRef.current?.kind !== 'spotify') return
    spotifyPlayingRef.current = isPlaying
    setPlaying(isPlaying)
  }, [])

  const toggle = useCallback(() => {
    if (linkRef.current?.kind === 'spotify') {
      spotifyRef.current?.togglePlay()
      return
    }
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
      if (linkRef.current?.kind === 'spotify') return // its API has no such thing
      wantPlayRef.current = true
      failuresRef.current = 0
      if (linkRef.current?.video) {
        loadLink() // a list of one: skipping either way lands on it again
        return
      }
      if (linkRef.current) {
        if (delta > 0) playerRef.current?.nextVideo()
        else playerRef.current?.previousVideo()
        return
      }
      setDead(false)
      advance(delta, false)
    },
    [advance, loadLink],
  )

  const setVolume = useCallback((v: number) => {
    setVolumeState(v)
    volumeRef.current = v
    playerRef.current?.setVolume(v)
  }, [])

  useEffect(
    () =>
      subscribeMute((m) => {
        if (m) playerRef.current?.mute()
        else playerRef.current?.unMute()

        // Spotify has no volume to turn down, so mute holds it at pause
        if (m && spotifyPlayingRef.current) {
          spotifyMutedRef.current = true
          spotifyRef.current?.pause()
        } else if (!m && spotifyMutedRef.current) {
          spotifyMutedRef.current = false
          spotifyRef.current?.resume()
        }
      }),
    [],
  )

  // 0:00 — the song stops mid-bar, same as everything else. The watchdog goes
  // too, or a track that was still loading would "advance" onto a dead screen.
  useEffect(
    () =>
      subscribeCut(() => {
        clearWatchdog()
        wantPlayRef.current = false
        playerRef.current?.pauseVideo()
        spotifyRef.current?.pause()
        setPlaying(false)
      }),
    [],
  )

  useEffect(() => () => clearWatchdog(), [])

  const value = useMemo<RadioState>(
    () => ({
      title: link
        ? (songTitle ?? listTitle ?? 'tumhari playlist')
        : dead
          ? 'radio band ho gaya'
          : queue[index].title,
      trackId: link ? songId : dead ? null : queue[index].id,
      coverUrl,
      playing,
      dead,
      volume,
      prepare,
      start,
      toggle,
      next: () => skip(1),
      prev: () => skip(-1),
      setVolume,
      source: link?.kind ?? 'cafe',
      listTitle,
      problem,
      playLink,
      playCafe,
      spotifyUri: link?.kind === 'spotify' ? link.uri : null,
      attachSpotify,
      spotifyState,
    }),
    [
      dead, queue, index, playing, volume, prepare, start, toggle, skip, setVolume,
      link, songTitle, songId, coverUrl, listTitle, problem, playLink, playCafe, attachSpotify, spotifyState,
    ],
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
