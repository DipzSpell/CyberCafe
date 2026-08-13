import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { formatMachineNo } from '../../state/SessionContext'

interface BootSequenceProps {
  machineNo: number
  onDone: () => void
}

const WAKE_S = 0.6
const LINE_MS = 320
const HOLD_MS = 750

export default function BootSequence({ machineNo, onDone }: BootSequenceProps) {
  const reduceMotion = useReducedMotion()
  const lines = [
    'SAMTRON DIGITAL DISPLAY',
    'RAM 640K ... OK',
    'KEYBOARD ... OK',
    `MACHINE ${formatMachineNo(machineNo)} TAIYAAR HAI`,
  ]
  const [visible, setVisible] = useState(reduceMotion ? lines.length : 0)

  useEffect(() => {
    if (reduceMotion) {
      const t = window.setTimeout(onDone, 500)
      return () => window.clearTimeout(t)
    }
    const start = WAKE_S * 1000 * 0.6 // text starts as the wake flash decays
    const timers: number[] = []
    for (let i = 1; i <= lines.length; i++) {
      timers.push(window.setTimeout(() => setVisible(i), start + i * LINE_MS))
    }
    timers.push(window.setTimeout(onDone, start + lines.length * LINE_MS + HOLD_MS))
    return () => timers.forEach(window.clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="h-full p-[5%] font-screen text-phosphor">
      {lines.slice(0, visible).map((line) => (
        <p key={line} className="crt-text text-[clamp(0.95rem,2.6vw,1.35rem)] leading-snug">
          {line}
        </p>
      ))}
      {visible === lines.length && <span className="crt-cursor mt-1" aria-hidden="true" />}
      {!reduceMotion && (
        <motion.div
          className="crt-wake"
          aria-hidden="true"
          initial={{ scaleX: 0, scaleY: 0.006, opacity: 1 }}
          animate={{
            scaleX: [0, 1, 1, 1],
            scaleY: [0.006, 0.006, 1, 1],
            opacity: [1, 1, 0.85, 0],
          }}
          transition={{ duration: WAKE_S, times: [0, 0.3, 0.75, 1], ease: 'easeOut' }}
        />
      )}
    </div>
  )
}
