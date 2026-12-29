/**
 * Turns whatever a visitor pasted into something a player can open.
 *
 * Share sheets wrap links in all sorts of text, so the first URL in the string
 * is what counts. Everything is decided here, on the device: no lookup, no key.
 */

export type MusicLink =
  | { kind: 'youtube'; list: string; video?: undefined }
  | { kind: 'youtube'; video: string; list?: undefined }
  | { kind: 'spotify'; uri: string; list?: undefined; video?: undefined }

export type ParsedLink = MusicLink | { kind: 'error'; message: string }

const error = (message: string): ParsedLink => ({ kind: 'error', message })

const VIDEO_ID = /^[\w-]{11}$/
const LIST_ID = /^[\w-]{12,}$/
const SPOTIFY_PATH = /\/(playlist|album|track|artist)\/([A-Za-z0-9]{22})(?:\/|$)/

/** Liked songs, Watch Later: these open for their owner and nobody else. */
const PRIVATE_LISTS = new Set(['LM', 'LL', 'WL'])

export function parseMusicLink(text: string): ParsedLink {
  const input = text.trim()
  if (!input) return error('Pehle playlist ka link daalo.')

  const uri = input.match(/spotify:(playlist|album|track|artist):([A-Za-z0-9]{22})/)
  if (uri) return { kind: 'spotify', uri: uri[0] }

  const found = input.match(
    /(?:https?:\/\/)?(?:[\w-]+\.)*(?:youtube\.com|youtu\.be|spotify\.com|spotify\.link|spotify\.app\.link)\/\S*/i,
  )
  if (!found) return error('Ye link nahi chalega. Spotify, YouTube ya YT Music ka link daalo.')

  let url: URL
  try {
    url = new URL(/^https?:/i.test(found[0]) ? found[0] : `https://${found[0]}`)
  } catch {
    return error('Link adhura lag raha hai. Dobara copy karke daalo.')
  }

  const host = url.hostname.toLowerCase()

  if (host.endsWith('spotify.link') || host.endsWith('spotify.app.link'))
    return error('Ye Spotify ka chhota link hai. Ise browser mein kholo, wahan se poora link copy karo.')

  if (host.endsWith('spotify.com')) {
    const m = url.pathname.match(SPOTIFY_PATH)
    if (!m) return error('Spotify pe playlist kholo, phir Share se link copy karo.')
    return { kind: 'spotify', uri: `spotify:${m[1]}:${m[2]}` }
  }

  const list = url.searchParams.get('list')
  const path = url.pathname.split('/').filter(Boolean)
  const video =
    url.searchParams.get('v') ??
    (host.endsWith('youtu.be') ? path[0] : /^(shorts|embed|live)$/.test(path[0] ?? '') ? path[1] : null)
  const hasVideo = !!video && VIDEO_ID.test(video)

  // "RD…" is a mix YouTube invents per viewer and will not embed; the curated
  // ones (RDCLAK…) are ordinary playlists
  const personal = !!list && (PRIVATE_LISTS.has(list) || (/^RD/.test(list) && !/^RDCLAK/.test(list)))

  if (list && !personal && LIST_ID.test(list)) return { kind: 'youtube', list }
  if (hasVideo) return { kind: 'youtube', video: video! }
  if (personal)
    return error('Ye list sirf tumhare account mein khulti hai. Koi public playlist ka link daalo.')
  return error('Isme playlist nahi mili. Playlist kholo, phir Share se link copy karo.')
}

/** Playlist name for the display. Cosmetic: any failure is just no name. */
export async function fetchLinkTitle(link: MusicLink): Promise<string | null> {
  const target =
    link.kind === 'spotify'
      ? `https://open.spotify.com/${link.uri.split(':').slice(1).join('/')}`
      : link.list
        ? `https://www.youtube.com/playlist?list=${link.list}`
        : `https://www.youtube.com/watch?v=${link.video}`
  const endpoint =
    link.kind === 'spotify' ? 'https://open.spotify.com/oembed' : 'https://www.youtube.com/oembed'
  try {
    const res = await fetch(`${endpoint}?format=json&url=${encodeURIComponent(target)}`)
    if (!res.ok) return null
    const { title } = (await res.json()) as { title?: unknown }
    return typeof title === 'string' && title ? title : null
  } catch {
    return null
  }
}
