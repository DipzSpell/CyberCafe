/**
 * Hand-made pixel-art desktop icons. Original art only — vibes, not logos.
 * Drawn as 16px grids rendered at 32×32 with crisp edges.
 */

interface PixelGridProps {
  rows: string[]
  palette: Record<string, string>
}

function PixelGrid({ rows, palette }: PixelGridProps) {
  return (
    <svg
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      width="32"
      height="32"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          ch === '.' ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[ch]} />
          ),
        ),
      )}
    </svg>
  )
}

/* Orkut-vibe: a pink heart */
export function HeartIcon() {
  return (
    <PixelGrid
      palette={{ d: '#8E1250', r: '#F0368A', l: '#FF8CC0', w: 'rgba(255,255,255,0.9)' }}
      rows={[
        '................',
        '..ddd.....ddd...',
        '.dlrrd...drrrd..',
        'dlwlrrd.drrrrrd.',
        'dlwrrrrdrrrrrrd.',
        'dlrrrrrrrrrrrrd.',
        'dlrrrrrrrrrrrrd.',
        'drrrrrrrrrrrrrd.',
        '.drrrrrrrrrrrd..',
        '..drrrrrrrrrd...',
        '...drrrrrrrd....',
        '....drrrrrd.....',
        '.....drrrd......',
        '......drd.......',
        '.......d........',
        '................',
      ]}
    />
  )
}

/* Counter-Strike-vibe: a crosshair */
export function CrosshairIcon() {
  return (
    <PixelGrid
      palette={{ k: '#1B1B1B', g: '#FF9A1F', r: '#FF2D2D' }}
      rows={[
        '.......kk.......',
        '.......kk.......',
        '.....kkkkkk.....',
        '....kg....gk....',
        '...kg......gk...',
        '..kg........gk..',
        '.kk..........kk.',
        'kkk....rr....kkk',
        'kkk....rr....kkk',
        '.kk..........kk.',
        '..kg........gk..',
        '...kg......gk...',
        '....kg....gk....',
        '.....kkkkkk.....',
        '.......kk.......',
        '.......kk.......',
      ]}
    />
  )
}

/* Yahoo-vibe: a grinning messenger face */
export function SmileyIcon() {
  return (
    <PixelGrid
      palette={{
        k: '#1A1A1A',
        f: '#FFD91F',
        s: '#E89A00',
        w: 'rgba(255,255,255,0.95)',
      }}
      rows={[
        '.....kkkkkk.....',
        '...kkffffffkk...',
        '..kffffffffffk..',
        '.kffwfffffffffk.',
        '.kfwffffffffffk.',
        'kffffkkffkkffffk',
        'kffffkkffkkffffk',
        'kffffffffffffffk',
        'kffffffffffffffk',
        'kffkffffffffkffk',
        '.kffkffffffkffk.',
        '.kfffkkkkkkfffk.',
        '..kffffffffffk..',
        '...kksffffskk...',
        '.....kkkkkk.....',
        '................',
      ]}
    />
  )
}

/* Stands in for cover art that has not been dropped into /public/covers yet */
const LCD_NOTE = { p: '#8FE3C4', d: 'rgba(143,227,196,0.45)' }

export function MusicNoteIcon({ palette = LCD_NOTE }: { palette?: Record<string, string> }) {
  return (
    <PixelGrid
      palette={palette}
      rows={[
        '................',
        '.....pppppppp...',
        '.....pppppppp...',
        '.....pdddddpp...',
        '.....pd....pp...',
        '.....pd....pp...',
        '.....pd....dd...',
        '.....pd.........',
        '.....pd.........',
        '..ppppd...ppp...',
        '.pppppd..ppppp..',
        'ppppppd.pppppp..',
        'pppppp...pppp...',
        '.pppp...........',
        '................',
        '................',
      ]}
    />
  )
}

/**
 * Speaker — the phone dock's one-tap door to everything the desktop widget
 * shows inline. Stroked rather than pixel-gridded so it inherits the button's
 * colour and reads at 18px, the size the other transport glyphs sit at.
 */
export function SpeakerIcon({ muted = false }: { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <path d="M4 6.4h2.2L9.4 3.4v9.2L6.2 9.6H4z" fill="currentColor" strokeLinejoin="round" />
      {muted ? (
        <path d="M11.6 6l3.2 4M14.8 6l-3.2 4" strokeLinecap="round" />
      ) : (
        <>
          <path d="M11.7 6.3a2.9 2.9 0 0 1 0 3.4" strokeLinecap="round" />
          <path d="M13.6 4.7a5.4 5.4 0 0 1 0 6.6" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/* A manila folder, the second one */
export function FolderIcon() {
  return (
    <PixelGrid
      palette={{
        o: '#9A6200',
        m: '#FFD45C',
        s: '#E9A820',
        h: 'rgba(255,255,255,0.6)',
      }}
      rows={[
        '................',
        '................',
        '.ooooooo........',
        'ohmmmmmso.......',
        'ohmmmmmmsoooooo.',
        'ohmmmmmmmmmmmso.',
        'ommmmmmmmmmmmso.',
        'ommmmmmmmmmmmso.',
        'ommmmmmmmmmmmso.',
        'ommmmmmmmmmmmso.',
        'ommmmmmmmmmmmso.',
        'omsssssssssssso.',
        '.oooooooooooooo.',
        '................',
        '................',
        '................',
      ]}
    />
  )
}
