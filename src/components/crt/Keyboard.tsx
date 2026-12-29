import { useCallback, useEffect, useRef } from 'react'
import { playKeyClick } from '../../audio/keys'

/**
 * The keyboard on the desk, wired to whatever the user actually types.
 *
 * Keys are addressed by `event.code` (physical position) and never by
 * `event.key` (the character produced) — otherwise a non-QWERTY layout, a
 * different language, or a held Shift would light up the wrong cap.
 */

interface KeyDef {
  /** KeyboardEvent.code */
  code: string
  /** width in standard keyboard units */
  w?: number
}

const k = (code: string, w?: number): KeyDef => ({ code, w })

// every row sums to 15u
const ROWS: KeyDef[][] = [
  [
    k('Backquote'),
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => k(`Digit${d}`)),
    k('Minus'),
    k('Equal'),
    k('Backspace', 2),
  ],
  [
    k('Tab', 1.5),
    ...[...'QWERTYUIOP'].map((c) => k(`Key${c}`)),
    k('BracketLeft'),
    k('BracketRight'),
    k('Backslash', 1.5),
  ],
  [
    k('CapsLock', 1.75),
    ...[...'ASDFGHJKL'].map((c) => k(`Key${c}`)),
    k('Semicolon'),
    k('Quote'),
    k('Enter', 2.25),
  ],
  [
    k('ShiftLeft', 2.25),
    ...[...'ZXCVBNM'].map((c) => k(`Key${c}`)),
    k('Comma'),
    k('Period'),
    k('Slash'),
    k('ShiftRight', 2.75),
  ],
  [
    k('ControlLeft', 1.25),
    k('MetaLeft', 1.25),
    k('AltLeft', 1.25),
    k('Space', 6.25),
    k('AltRight', 1.25),
    k('MetaRight', 1.25),
    k('ContextMenu', 1.25),
    k('ControlRight', 1.25),
  ],
]

/** Caps stay down for at least this long, even on the fastest tap. */
const MIN_DOWN_MS = 60

/** Plausible keys to flash for on-screen keyboards, which emit no keydown. */
const VIRTUAL_POOL = [...'QWERTYUIOPASDFGHJKLZXCVBNM'].map((c) => `Key${c}`)

export default function Keyboard() {
  const caps = useRef(new Map<string, HTMLSpanElement>())
  const downAt = useRef(new Map<string, number>())
  const timers = useRef(new Map<string, number>())
  const lastKeydown = useRef(0)

  const release = useCallback((code: string) => {
    caps.current.get(code)?.classList.remove('kb-key--down')
    downAt.current.delete(code)
    window.clearTimeout(timers.current.get(code))
    timers.current.delete(code)
  }, [])

  /** Press a cap. Multiple keys can be down at once; each tracks its own timer. */
  const press = useCallback(
    (code: string, autoRelease: boolean) => {
      const cap = caps.current.get(code)
      if (!cap) return
      cap.classList.add('kb-key--down')
      downAt.current.set(code, performance.now())
      window.clearTimeout(timers.current.get(code))
      if (autoRelease) {
        timers.current.set(
          code,
          window.setTimeout(() => release(code), MIN_DOWN_MS),
        )
      }
    },
    [release],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      lastKeydown.current = Date.now()
      // auto-repeat would machine-gun the click; the cap is already down
      if (e.repeat) return
      press(e.code, false)
      playKeyClick(e.code)
    }

    const onKeyUp = (e: KeyboardEvent) => {
      const held = performance.now() - (downAt.current.get(e.code) ?? 0)
      if (held >= MIN_DOWN_MS) {
        release(e.code)
      } else {
        // a very fast tap still gets its full 60ms of travel
        timers.current.set(
          e.code,
          window.setTimeout(() => release(e.code), MIN_DOWN_MS - held),
        )
      }
    }

    // on-screen keyboards fire `input` with no keydown — flash something
    // plausible so the keyboard still feels alive on a phone
    const onInput = (e: Event) => {
      // the volume slider fires `input` too, but only typing has an inputType
      if (!(e as InputEvent).inputType) return
      if (Date.now() - lastKeydown.current < 300) return // a real key did this
      const data = (e as InputEvent).data
      const type = (e as InputEvent).inputType
      let code: string
      if (type === 'deleteContentBackward') code = 'Backspace'
      else if (data === ' ') code = 'Space'
      else code = VIRTUAL_POOL[Math.floor(Math.random() * VIRTUAL_POOL.length)]
      press(code, true)
      playKeyClick(code)
    }

    /** Alt-tabbing away swallows the keyup, which would strand a cap down. */
    const onBlur = () => [...downAt.current.keys()].forEach(release)

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('input', onInput, true)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('input', onInput, true)
      window.removeEventListener('blur', onBlur)
      timers.current.forEach((id) => window.clearTimeout(id))
    }
  }, [press, release])

  return (
    <div className="desk-keyboard" aria-hidden="true">
      <div className="kb-rows">
        {ROWS.map((row, i) => (
          <div className="kb-row" key={i}>
            {row.map((key) => (
              <span
                key={key.code}
                className="kb-key"
                data-code={key.code}
                style={{ flexGrow: key.w ?? 1 }}
                ref={(el) => {
                  if (el) caps.current.set(key.code, el)
                  else caps.current.delete(key.code)
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
