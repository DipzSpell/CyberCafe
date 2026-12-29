import { useEffect, useRef, useState } from 'react'
import { useRadio } from '../../../audio/RadioContext'
import { loadSpotifyApi, type SpotifyController } from '../../../audio/spotify'

const LINK_KEY = 'cybercafe.playlist'

function readLink(): string {
  try {
    return localStorage.getItem(LINK_KEY) ?? ''
  } catch {
    return ''
  }
}

function saveLink(link: string) {
  try {
    localStorage.setItem(LINK_KEY, link)
  } catch {
    // private mode — they paste it again next time
  }
}

function SpotifyPlayer({ uri }: { uri: string }) {
  const { attachSpotify, spotifyState, playCafe } = useRadio()
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    host.closest('.os-window-body')?.scrollTo(0, 0)
    let gone = false
    let controller: SpotifyController | null = null

    loadSpotifyApi()
      .then((api) => {
        if (gone) return
        // the API replaces the element it is given, so give it one React
        // does not know about
        const slot = document.createElement('div')
        host.appendChild(slot)
        api.createController(slot, { uri, width: '100%', height: '100%' }, (c) => {
          if (gone) {
            c.destroy()
            return
          }
          controller = c
          attachSpotify(c)
          c.addListener('ready', () => c.play()) // refused on some phones: tap play inside
          c.addListener('playback_update', (e) => spotifyState(!e.data.isPaused))
        })
      })
      .catch(() => {
        if (!gone) playCafe('Spotify nahi khula. Net check karo ya ad blocker band karke dekho.')
      })

    return () => {
      gone = true
      attachSpotify(null)
      controller?.destroy()
      host.replaceChildren()
    }
  }, [uri, attachSpotify, spotifyState, playCafe])

  return <div className="pl-spotify" ref={hostRef} />
}

/** Bring your own songs: a link in, and the cafe radio plays that instead. */
export default function MyPlaylist() {
  const radio = useRadio()
  const [link, setLink] = useState(readLink)
  const [error, setError] = useState<string | null>(null)
  const problem = error ?? radio.problem

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const message = radio.playLink(link)
    setError(message)
    if (!message) saveLink(link.trim())
  }

  const now = (
    <div className="pl-now">
      <span className="pl-now-title">
        {radio.listTitle ?? (radio.playing ? 'Tumhari playlist' : 'Khul rahi hai…')}
      </span>
      <button className="os-btn" type="button" onClick={() => radio.playCafe()}>
        Cafe radio wapas
      </button>
    </div>
  )

  return (
    <div className="pl">
      {/* above the form: on a phone the window has room for little else */}
      {radio.spotifyUri && (
        <>
          {now}
          <SpotifyPlayer uri={radio.spotifyUri} />
        </>
      )}

      <form className="pl-form" onSubmit={handleSubmit}>
        <label className="pl-label" htmlFor="pl-link">
          Apni playlist ka link
        </label>
        <div className="pl-row">
          <input
            id="pl-link"
            className="pl-input"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="Spotify ya YT Music ka link"
            value={link}
            onChange={(e) => {
              setLink(e.target.value)
              setError(null)
            }}
            onFocus={(e) => e.target.select()}
            aria-invalid={!!problem}
            aria-describedby="pl-problem"
          />
          <button className="os-btn pl-go" type="submit">
            Bajao
          </button>
        </div>
        <p id="pl-problem" className="pl-problem" role="alert">
          {problem}
        </p>
      </form>

      {radio.source === 'youtube' && now}

      {radio.spotifyUri ? (
        <p className="pl-note">
          Poore gaane ke liye isi browser mein Spotify login chahiye, warna chhota preview bajta hai.
          Gaana Spotify wale player se badlo.
        </p>
      ) : (
        <ol className="pl-steps">
          <li>Spotify, YouTube ya YT Music mein apni playlist kholo.</li>
          <li>Share dabao, phir Copy link.</li>
          <li>Link upar daalo aur Bajao dabao.</li>
          <li className="pl-steps-note">Playlist public honi chahiye, private wali nahi khulegi.</li>
        </ol>
      )}
    </div>
  )
}
