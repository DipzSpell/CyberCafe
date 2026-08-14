import { useEffect, useState } from 'react'

/**
 * The phone breakpoint, in one place.
 *
 * Read as a media query rather than a width so it matches the CSS exactly —
 * the layout and the components have to agree on what "handheld" means, or a
 * window renders full-screen while the CSS still reserves room for a titlebar.
 */
/**
 * Kept byte-identical to the `@media` blocks in crt.css and os.css. If the two
 * ever disagree, a window renders full-screen while the CSS still reserves room
 * for a titlebar it no longer has.
 *
 * The second clause catches a phone turned sideways — 844×390 is wider than the
 * breakpoint but has less height than a portrait phone, and a floating,
 * draggable window inside a 250px tube is worse there than anywhere. The
 * max-width guard keeps a merely short desktop window out of it.
 */
export const HANDHELD = '(max-width: 720px), (max-height: 520px) and (max-width: 1000px)'

function match(query: string): boolean {
  return typeof window !== 'undefined' && window.matchMedia(query).matches
}

/**
 * Initial state is read synchronously, before first paint — a `useEffect`
 * default of `false` would mount the desktop layout and then swap it, which is
 * a layout shift on every phone load.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => match(query))

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches)
    setMatches(mql.matches) // rotation between mount and effect
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

export function useIsHandheld(): boolean {
  return useMediaQuery(HANDHELD)
}
