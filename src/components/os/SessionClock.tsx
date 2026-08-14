import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { formatClock, formatMachineNo, useSession, WARN_MS } from '../../state/SessionContext'
import { useCountdown } from '../../state/useCountdown'
import { playBhaiyaKnock } from '../../audio/engine'

/**
 * The billing readout and the one interruption the cafe ever makes.
 *
 * Both hang off a single countdown so the colour change and the knock on the
 * partition land on the same tick.
 */
export default function SessionClock() {
  const reduceMotion = useReducedMotion()
  const { endsAt, machineNo, canExtend, extend, timeUp } = useSession()
  const remaining = useCountdown(endsAt, timeUp)

  const warning = endsAt !== null && remaining <= WARN_MS
  const [dismissed, setDismissed] = useState(false)

  // extending pushes the clock back past 2:00, which re-arms the ask for the
  // next time it falls through — that's how you get the second and third one
  useEffect(() => {
    if (!warning) setDismissed(false)
  }, [warning])

  const asking = warning && !dismissed && remaining > 0

  useEffect(() => {
    if (asking) playBhaiyaKnock()
  }, [asking])

  return (
    <>
      <div className={`os-readout${warning ? ' os-readout--warn' : ''}`} aria-hidden="true">
        <span>MACHINE {formatMachineNo(machineNo)}</span>
        <span className="os-readout-sep">|</span>
        <span>{formatClock(remaining)} LEFT</span>
      </div>

      <AnimatePresence>
        {asking && (
          <motion.div
            className="os-bhaiya"
            role="alertdialog"
            aria-labelledby="bhaiya-title"
            aria-describedby="bhaiya-text"
            initial={
              reduceMotion
                ? { x: '-50%', y: '-50%' }
                : { opacity: 0, scale: 0.94, x: '-50%', y: '-50%' }
            }
            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
            exit={{ opacity: 0, scale: 0.97, x: '-50%', y: '-50%' }}
            transition={{ duration: reduceMotion ? 0 : 0.12 }}
          >
            <div className="os-bhaiya-titlebar">
              <span className="os-title" id="bhaiya-title">
                cybercafe.wtf
              </span>
              <button
                className="os-titlebtn os-titlebtn--close"
                type="button"
                aria-label="Band karo"
                onClick={() => setDismissed(true)}
              >
                &#10005;
              </button>
            </div>

            <div className="os-bhaiya-body">
              <span className="os-bhaiya-icon" aria-hidden="true">
                ?
              </span>
              <p className="os-bhaiya-text" id="bhaiya-text">
                Bhaiya 10 minute aur?
              </p>
            </div>

            <div className="os-bhaiya-actions">
              <button className="os-btn" type="button" onClick={extend} disabled={!canExtend} autoFocus>
                Haan
              </button>
              <button className="os-btn" type="button" onClick={() => setDismissed(true)}>
                Nahi
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
