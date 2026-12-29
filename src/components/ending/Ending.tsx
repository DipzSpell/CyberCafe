import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { SPOTIFY_PLAYLIST_URL } from '../../audio/playlist'
import {
  BILLED_MINUTES,
  PROMISED_MINUTES,
  formatMachineNo,
  useSession,
} from '../../state/SessionContext'
import './ending.css'

/** Wherever the site is actually being served from, so the link always opens. */
const SHARE_URL = window.location.origin

/** The line the share button puts on the clipboard, above the URL. */
const SHARE_LINE = '₹20 mein ek ghanta mila tha. Ab time khatam.'

/** The tube discharging. Short, and deliberately not a fade. */
const CUT_MS = 200
/** How long the dead screen stays dead before the bill comes up. */
const DEAD_MS = 900

const COPY_LABEL = {
  idle: 'ye line copy karo',
  done: 'copy ho gaya',
  fail: 'copy nahi hua',
} as const

type CopyState = keyof typeof COPY_LABEL

/** Clipboard API is https-only and can be denied; the old trick still works. */
function legacyCopy(text: string): boolean {
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.top = '-1000px'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(field)
  return ok
}

/** The line every thermal receipt carries under the header. */
function receiptStamp(): string {
  const now = new Date()
  const date = now.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${date}  ${time}`
}

export default function Ending() {
  const reduceMotion = useReducedMotion()
  const { name, machineNo, extensionsUsed, restart } = useSession()
  // stamped once, when the bill prints — not re-read on every render
  const [printedAt] = useState(receiptStamp)

  // nothing on screen until the tube has finished going out
  const [lit, setLit] = useState(!!reduceMotion)
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(() => {
    if (reduceMotion) return
    const t = window.setTimeout(() => setLit(true), CUT_MS + DEAD_MS)
    return () => window.clearTimeout(t)
  }, [reduceMotion])

  // he said ten minutes each time. The bill takes him at his word, and still
  // says twenty rupees.
  const minutes = BILLED_MINUTES + extensionsUsed * PROMISED_MINUTES
  const billName = name.trim().toUpperCase() || 'GUEST'

  async function copyShare() {
    const text = `${SHARE_LINE}\n${SHARE_URL}`
    try {
      await navigator.clipboard.writeText(text)
      setCopyState('done')
    } catch {
      setCopyState(legacyCopy(text) ? 'done' : 'fail')
    }
  }

  const appear = (delay: number) =>
    reduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] as const },
        }

  return (
    <div className="ending">
      {!reduceMotion && (
        <motion.div
          className="crt-wake"
          aria-hidden="true"
          initial={{ scaleX: 1, scaleY: 1, opacity: 0.9 }}
          animate={{ scaleX: [1, 1, 0], scaleY: [1, 0.008, 0.008], opacity: [0.9, 0.85, 0] }}
          transition={{ duration: CUT_MS / 1000, times: [0, 0.4, 1], ease: 'linear' }}
        />
      )}

      {lit && (
        <div className="ending-inner" role="status">
          <motion.p className="ending-headline crt-text" {...appear(0)}>
            TIME KHATAM
          </motion.p>

          <motion.div className="bill" {...appear(0.3)}>
            <div className="bill-paper">
              <p className="bill-head">CYBER CAFE</p>
              <p className="bill-sub">** BILL **</p>
              <p className="bill-stamp">{printedAt}</p>

              <div className="bill-rule" aria-hidden="true" />

              <dl className="bill-rows">
                <div className="bill-row">
                  <dt>NAAM</dt>
                  <dd>{billName}</dd>
                </div>
                <div className="bill-row">
                  <dt>MACHINE</dt>
                  <dd>{formatMachineNo(machineNo)}</dd>
                </div>
                <div className="bill-row">
                  <dt>DURATION</dt>
                  <dd>{minutes} MIN</dd>
                </div>
              </dl>

              <div className="bill-rule" aria-hidden="true" />

              <div className="bill-row bill-row--total">
                <span>TOTAL</span>
                <span>&#8377;20.00</span>
              </div>

              <div className="bill-rule" aria-hidden="true" />

              <p className="bill-foot">DHANYAVAAD</p>
              <p className="bill-foot">PHIR AANA</p>
            </div>
          </motion.div>

          <motion.div className="ending-actions" {...appear(0.65)}>
            <button className="ending-btn ending-btn--pay" type="button" onClick={restart}>
              Phir se &#8377;20 de do
            </button>
            <button className="ending-btn" type="button" onClick={copyShare} aria-live="polite">
              {COPY_LABEL[copyState]}
            </button>
          </motion.div>

          {SPOTIFY_PLAYLIST_URL && (
            <motion.a
              className="ending-playlist"
              href={SPOTIFY_PLAYLIST_URL}
              target="_blank"
              rel="noreferrer noopener"
              {...appear(0.8)}
            >
              ye playlist Spotify pe
            </motion.a>
          )}
        </div>
      )}
    </div>
  )
}
