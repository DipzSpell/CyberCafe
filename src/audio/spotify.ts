/**
 * Spotify's own embedded player, through its iFrame API. It has to stay
 * visible — it is the only player Spotify allows — and it exposes play and
 * pause but no volume and no next/previous. Loaded only if someone asks.
 */

export interface SpotifyController {
  play(): void
  pause(): void
  resume(): void
  togglePlay(): void
  destroy(): void
  addListener(event: 'ready', fn: () => void): void
  addListener(event: 'playback_update', fn: (e: { data: { isPaused: boolean } }) => void): void
}

export interface SpotifyApi {
  createController(
    el: HTMLElement,
    options: { uri: string; width: string; height: string },
    cb: (controller: SpotifyController) => void,
  ): void
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyApi) => void
  }
}

let apiPromise: Promise<SpotifyApi> | null = null

export function loadSpotifyApi(): Promise<SpotifyApi> {
  apiPromise ??= new Promise<SpotifyApi>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve
    const tag = document.createElement('script')
    tag.src = 'https://open.spotify.com/embed/iframe-api/v1'
    tag.async = true
    tag.onerror = () => {
      apiPromise = null // blocked or offline; the next attempt starts clean
      tag.remove()
      reject(new Error('spotify api'))
    }
    document.head.appendChild(tag)
  })
  return apiPromise
}
