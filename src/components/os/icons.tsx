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
      palette={{ d: '#7A2019', r: '#C1352A', l: '#DA7A6F', w: 'rgba(255,255,255,0.75)' }}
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
      palette={{ k: '#111111', g: '#3A4A42', r: '#C1352A' }}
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
        f: '#D8CDB4',
        s: '#A89A7C',
        w: 'rgba(255,255,255,0.85)',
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

/* A manila folder, the second one */
export function FolderIcon() {
  return (
    <PixelGrid
      palette={{
        o: '#6B5E45',
        m: '#D8CDB4',
        s: '#A89A7C',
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
