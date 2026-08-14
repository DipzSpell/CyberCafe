import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { formatMachineNo } from '../../state/SessionContext'
import { playPowerOn } from '../../audio/engine'
import { startAmbience } from '../../audio/ambience'
import { startSfx } from '../../audio/sfx'
import { useRadio } from '../../audio/RadioContext'
import './register.css'

interface RegisterProps {
  machineNo: number
  onCheckIn: (name: string) => void
}

export default function Register({ machineNo, onCheckIn }: RegisterProps) {
  const reduceMotion = useReducedMotion()
  const radio = useRadio()
  const inputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState(false)
  const [time] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }),
  )

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) {
      setError(true)
      setName('')
      inputRef.current?.focus()
      return
    }
    // this click is the one user gesture that unlocks audio for the session —
    // every layer must be kicked off synchronously inside it
    playPowerOn()
    radio.start()
    startAmbience()
    startSfx()
    onCheckIn(n)
  }

  return (
    <motion.div
      className="register-overlay"
      exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.4, delay: 0.1 } }}
    >
      {/* board and card are one stack: whatever the tube's size, they are
          measured and centred together, never independently */}
      <div className="register-stack">
        {/* the board on the wall, above the counter — first thing you see */}
        <div className="register-board">
          <span className="register-board-text" lang="hi">
            साइबर कैफे
          </span>
        </div>

        <motion.form
          className="register-card"
          onSubmit={handleSubmit}
          initial={{ rotate: -1.5 }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0 } }
              : {
                  // its own height, not the viewport — it has to clear the tube
                  // it is clipped by, whatever size that tube is
                  y: '140%',
                  rotate: -10,
                  opacity: 0,
                  transition: { duration: 0.55, ease: [0.4, 0, 1, 1] },
                }
          }
        >
          <svg className="register-grain" aria-hidden="true">
            <filter id="register-paper-grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#register-paper-grain)" />
          </svg>

          <h1 className="register-title">ENTRY REGISTER</h1>

          <div className="register-row">
            <label className="register-label" htmlFor="register-naam">
              Naam
            </label>
            <div className="register-field">
              <input
                ref={inputRef}
                id="register-naam"
                className={`register-input${error ? ' register-input--error' : ''}`}
                type="text"
                maxLength={20}
                autoComplete="off"
                spellCheck={false}
                placeholder={error ? 'bhaiya naam toh likho' : 'naam likho'}
                value={name}
                onChange={(e) => {
                  // start fetching the YouTube API now so the player is ready by
                  // the time they click — the gesture window is unforgiving on iOS
                  radio.prepare()
                  setName(e.target.value)
                  if (error) setError(false)
                }}
                aria-invalid={error}
                aria-describedby={error ? 'register-naam-error' : undefined}
                autoFocus
              />
              <span className="register-caret" aria-hidden="true">
                <span className="register-ghost">{name}</span>
                <span className="register-nib" />
              </span>
            </div>
            {error && (
              <span id="register-naam-error" className="sr-only" role="alert">
                bhaiya naam toh likho
              </span>
            )}
          </div>

          <div className="register-row">
            <label className="register-label" htmlFor="register-time">
              Time
            </label>
            <input id="register-time" className="register-input" type="text" value={time} disabled />
          </div>

          <div className="register-row">
            <span className="register-label">Machine No.</span>
            <span className="register-value">{formatMachineNo(machineNo)}</span>
          </div>

          <div className="register-actions">
            <button className="register-stamp" type="submit">
              &#8377;20 de diye
            </button>
          </div>
        </motion.form>
      </div>
    </motion.div>
  )
}
