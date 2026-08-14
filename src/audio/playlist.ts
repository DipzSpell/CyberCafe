/**
 * Cafe radio playlist.
 *
 * Every ID below was verified against YouTube's oEmbed endpoint and comes from
 * an official label channel (least likely to vanish). Swap freely — one line
 * each. If a video is unavailable or region-blocked at runtime the player skips
 * it silently; nothing here is load-bearing.
 */

export interface Track {
  id: string
  title: string
}

/**
 * Paste the playlist URL here and the quiet "ye playlist Spotify pe" links
 * appear on the radio and on the bill. Left empty they are not rendered at
 * all — a dead outbound link is worse than none.
 */
export const SPOTIFY_PLAYLIST_URL = ''

export const PLAYLIST: Track[] = [
  { id: '-LESbtPT8uw', title: 'Kaho Naa Pyaar Hai — Udit Narayan, Alka Yagnik' },
  { id: 'g0eO74UmRBs', title: 'Kal Ho Naa Ho — Sonu Nigam' },
  { id: '2uUmHTgT65I', title: 'Dhoom Machale — Sunidhi Chauhan' },
  { id: '4dsFQFCvVGU', title: 'Kajra Re — Alisha Chinai, Shankar Mahadevan' },
  { id: '19E65tOn3tI', title: 'Aashiq Banaya Aapne — Himesh Reshammiya, Shreya Ghoshal' },
  { id: 'WeY9hdsmIaQ', title: 'Bheegi Bheegi — James' },
  { id: 'zWEOx7TSM6I', title: 'Chand Sifarish — Shaan, Kailash Kher' },
  { id: 'PaDaoNnOQaM', title: 'Mauja Hi Mauja — Mika Singh' },
  { id: 'cKs83ZQxYKA', title: 'Dard-E-Disco — Sukhwinder Singh' },
  { id: 'BadBAMnPX0I', title: 'Pehli Nazar Mein — Atif Aslam' },
]

export function shuffle(tracks: Track[]): Track[] {
  const out = [...tracks]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
