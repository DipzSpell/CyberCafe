import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { SPOTIFY_PLAYLIST_URL } from '../../audio/playlist'
import {
  BILLED_MINUTES,
  PROMISED_MINUTES,
  formatMachineNo,
  useSession,
} from '../../state/SessionContext'
import BillPreview, { SHARE_TEXT } from './BillPreview'
import { renderBill } from './billImage'
import './ending.css'

/** The tube discharging. Short, and deliberately not a fade. */
const CUT_MS = 200
/** How long the dead screen stays dead before the bill comes up. */
const DEAD_MS = 900

/** After the bill has finished appearing, so drawing it never costs a frame. */
const PICTURE_MS = 1600
const FILE_NAME = 'cyber-cafe-bill.jpg'

const SHARE_LABEL = {
  idle: 'bill share karo',
  busy: 'photo ban rahi hai',
  fail: 'photo nahi bani',
} as const

type ShareState = keyof typeof SHARE_LABEL

const isTouch = () => window.matchMedia('(pointer: coarse)').matches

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
  const [shareState, setShareState] = useState<ShareState>('idle')
  const [preview, setPreview] = useState<string | null>(null)
  const pictureRef = useRef<Promise<Blob> | null>(null)

  useEffect(() => {
    if (reduceMotion) return
    const t = window.setTimeout(() => setLit(true), CUT_MS + DEAD_MS)
    return () => window.clearTimeout(t)
  }, [reduceMotion])

  // he said ten minutes each time. The bill takes him at his word, and still
  // says twenty rupees.
  const minutes = BILLED_MINUTES + extensionsUsed * PROMISED_MINUTES
  const billName = name.trim().toUpperCase() || 'GUEST'

  const picture = useCallback(() => {
    pictureRef.current ??= renderBill({
      name: billName,
      machine: formatMachineNo(machineNo),
      minutes,
      stamp: printedAt,
      site: window.location.host,
    })
    return pictureRef.current
  }, [billName, machineNo, minutes, printedAt])

  // drawn before it is asked for: phones only open the share sheet straight
  // from a tap, and a slow drawing would use the tap up
  useEffect(() => {
    if (!lit) return
    const t = window.setTimeout(() => void picture().catch(() => {}), PICTURE_MS)
    return () => window.clearTimeout(t)
  }, [lit, picture])

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview)
  }, [preview])

  async function shareBill() {
    setShareState('busy')
    let blob: Blob
    try {
      blob = await picture()
    } catch {
      pictureRef.current = null // let another tap try again
      setShareState('fail')
      return
    }
    setShareState('idle')

    const file = new File([blob], FILE_NAME, { type: blob.type })
    if (isTouch() && navigator.canShare?.({ files: [file] })) {
      // The link goes along where it can. On an iPhone, text beside the photo
      // makes Instagram drop out of the list, and the photo has the address.
      const text = /android/i.test(navigator.userAgent) ? SHARE_TEXT : undefined
      try {
        await navigator.share(text ? { files: [file], text } : { files: [file] })
        return
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return // changed their mind
      }
    }
    setPreview(URL.createObjectURL(blob))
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
            <button className="ending-btn" type="button" onClick={shareBill} aria-live="polite">
              {SHARE_LABEL[shareState]}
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

      {preview && (
        <BillPreview
          src={preview}
          fileName={FILE_NAME}
          touch={isTouch()}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  )
}
