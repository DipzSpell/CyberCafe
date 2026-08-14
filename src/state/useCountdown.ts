import { useEffect, useRef, useState } from 'react'

const TICK_MS = 250

/**
 * Milliseconds left on the session clock.
 *
 * Derived from wall-clock each tick rather than decremented: a backgrounded
 * tab throttles timers to once a second or worse, and time in the cafe passes
 * whether you are looking at the screen or not. `onZero` fires exactly once.
 */
export function useCountdown(endsAt: number | null, onZero: () => void): number {
  const [remaining, setRemaining] = useState(() =>
    endsAt === null ? 0 : Math.max(0, endsAt - Date.now()),
  )

  // kept in a ref so a fresh callback identity never restarts the interval
  const zeroRef = useRef(onZero)
  zeroRef.current = onZero

  useEffect(() => {
    if (endsAt === null) return
    let id = 0
    let fired = false

    const tick = () => {
      const left = Math.max(0, endsAt - Date.now())
      setRemaining(left)
      if (left > 0 || fired) return
      fired = true
      window.clearInterval(id)
      zeroRef.current()
    }

    tick()
    if (!fired) id = window.setInterval(tick, TICK_MS)
    return () => window.clearInterval(id)
  }, [endsAt])

  return remaining
}
