import { useEffect, useRef, useState } from 'react'
import { hasAsset } from '../../assets'
import { useRadio } from '../../audio/RadioContext'
import { isMuted, setMuted, subscribeMute } from '../../audio/engine'
import { LAYERS, isLayerEnabled, setLayerEnabled, type LayerId } from '../../audio/ambience'
import { SPOTIFY_PLAYLIST_URL } from '../../audio/playlist'
import { useIsHandheld } from '../../state/useMediaQuery'
import { MusicNoteIcon, SpeakerIcon } from './icons'

const BARS = 14

/**
 * Cover art. A file dropped in at /covers/<id>.jpg wins; otherwise it is the
 * picture YouTube or Spotify itself serves for the track, loaded from them and
 * never copied here. Failing both, the note: the row never changes size.
 */
function Cover({ size }: { size: number }) {
  const { trackId, coverUrl } = useRadio()
  const [failed, setFailed] = useState<string[]>([])

  const src = [
    trackId && hasAsset(`/covers/${trackId}.jpg`) && `/covers/${trackId}.jpg`,
    trackId && `https://i.ytimg.com/vi/${trackId}/mqdefault.jpg`,
    coverUrl,
  ].find((s): s is string => !!s && !failed.includes(s))

  const style = { width: size, height: size }
  if (!src)
    return (
      <span className="wa-cover wa-cover--empty" style={style} aria-hidden="true">
        <MusicNoteIcon />
      </span>
    )
  return (
    <img
      // a new element per picture, so the last song's never lingers
      key={src}
      className="wa-cover"
      style={style}
      src={src}
      alt=""
      aria-hidden="true"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed((f) => [...f, src])}
    />
  )
}

function Spectrum({ active }: { active: boolean }) {
  return (
    <div className={`wa-spectrum${active ? '' : ' wa-spectrum--idle'}`} aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          className="wa-bar"
          style={{ animationDelay: `${(i % 5) * 0.13}s`, animationDuration: `${0.55 + (i % 4) * 0.14}s` }}
        />
      ))}
    </div>
  )
}

/**
 * The cafe radio.
 *
 * On a desktop it is the Winamp-shaped widget that has always been there. On a
 * phone the same controls dock to the bottom edge of the glass: transport and
 * title stay out, and the mute, volume and four ambience layers fold behind a
 * speaker icon that opens a sheet. Nothing is dropped — only stacked.
 */
export default function Winamp({ onOwnPlaylist }: { onOwnPlaylist: () => void }) {
  const handheld = useIsHandheld()
  const radio = useRadio()
  const [muted, setMutedState] = useState(isMuted)
  const [layers, setLayers] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(LAYERS.map((l) => [l.id, isLayerEnabled(l.id)])),
  )
  const [sheetOpen, setSheetOpen] = useState(false)
  const speakerRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => subscribeMute(setMutedState), [])

  function toggleLayer(id: LayerId) {
    const next = !layers[id]
    setLayerEnabled(id, next)
    setLayers((l) => ({ ...l, [id]: next }))
  }

  function closeSheet() {
    setSheetOpen(false)
    speakerRef.current?.focus()
  }

  // a sheet you can only leave by tapping is a keyboard trap
  useEffect(() => {
    if (!sheetOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSheet()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // closeSheet only touches a setter and a ref, so this render's copy is fine
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen])

  // opening it moves focus in, so the first toggle is one Tab away
  useEffect(() => {
    if (sheetOpen) sheetRef.current?.querySelector('button')?.focus()
  }, [sheetOpen])

  // rotating to landscape swaps the layout out from under an open sheet
  useEffect(() => {
    if (!handheld) setSheetOpen(false)
  }, [handheld])

  // Spotify's player does its own skipping and has no volume to set
  const spotify = radio.source === 'spotify'

  const ownPlaylist = (
    <button
      className="wa-own"
      type="button"
      onClick={() => {
        setSheetOpen(false)
        onOwnPlaylist()
      }}
    >
      + apni playlist bajao
    </button>
  )

  const muteButton = (
    <button
      className="wa-mute"
      type="button"
      onClick={() => setMuted(!muted)}
      aria-pressed={muted}
      title={muted ? 'sab chalu karo' : 'sab band karo'}
    >
      {muted ? 'MUTED' : 'SOUND'}
    </button>
  )

  const volumeSlider = (
    <label className="wa-vol">
      <span className="sr-only">Volume</span>
      <input
        type="range"
        min={0}
        max={100}
        value={radio.volume}
        disabled={spotify}
        onChange={(e) => radio.setVolume(Number(e.target.value))}
      />
    </label>
  )

  const layerButtons = LAYERS.map((l) => (
    <button
      key={l.id}
      className={`wa-layer${layers[l.id] ? ' wa-layer--on' : ''}`}
      type="button"
      onClick={() => toggleLayer(l.id)}
      aria-pressed={layers[l.id]}
    >
      {l.label}
    </button>
  ))

  const transport = (
    <>
      <button className="wa-btn" type="button" onClick={radio.prev} disabled={spotify} aria-label="Previous track">
        &#9198;
      </button>
      <button
        className="wa-btn"
        type="button"
        onClick={radio.toggle}
        aria-label={radio.playing ? 'Pause' : 'Play'}
      >
        {radio.playing ? '⏸' : '▶'}
      </button>
      <button className="wa-btn" type="button" onClick={radio.next} disabled={spotify} aria-label="Next track">
        &#9197;
      </button>
    </>
  )

  const title = (
    <div className="wa-marquee">
      <span className={radio.playing ? 'wa-marquee-text' : undefined}>{radio.title}</span>
    </div>
  )

  if (handheld) {
    return (
      <>
        <div className="wa-dock">
          {transport}
          <Cover size={26} />
          <div className="wa-dock-title">{title}</div>
          <button
            ref={speakerRef}
            className={`wa-speaker${muted ? ' wa-speaker--muted' : ''}`}
            type="button"
            onClick={() => (sheetOpen ? closeSheet() : setSheetOpen(true))}
            aria-expanded={sheetOpen}
            aria-label={muted ? 'Awaaz settings — abhi muted hai' : 'Awaaz settings'}
          >
            <SpeakerIcon muted={muted} />
          </button>
        </div>

        {sheetOpen && (
          <>
            <div className="wa-scrim" onClick={closeSheet} aria-hidden="true" />
            <div className="wa-sheet" ref={sheetRef} role="dialog" aria-label="Awaaz">
              <div className="wa-sheet-head">
                <span className="wa-sheet-title">AWAAZ</span>
                {muteButton}
                <button
                  className="wa-btn"
                  type="button"
                  onClick={closeSheet}
                  aria-label="Sheet band karo"
                >
                  &#10005;
                </button>
              </div>
              <div className="wa-sheet-row">{volumeSlider}</div>
              <div className="wa-sheet-layers">{layerButtons}</div>
              {ownPlaylist}
            </div>
          </>
        )}
      </>
    )
  }

  return (
    <div className="wa">
      <div className="wa-titlebar">
        <span className="wa-titletext">CAFE RADIO</span>
        {muteButton}
      </div>

      <div className="wa-display">
        <div className="wa-now">
          <Cover size={50} />
          <div className="wa-now-meta">
            <Spectrum active={radio.playing && !muted} />
            {title}
          </div>
        </div>
        {SPOTIFY_PLAYLIST_URL && (
          <a className="wa-playlist" href={SPOTIFY_PLAYLIST_URL} target="_blank" rel="noreferrer noopener">
            ye playlist Spotify pe
          </a>
        )}
      </div>

      <div className="wa-controls">
        {transport}
        {volumeSlider}
      </div>

      <div className="wa-layers">{layerButtons}</div>
      {ownPlaylist}
    </div>
  )
}
