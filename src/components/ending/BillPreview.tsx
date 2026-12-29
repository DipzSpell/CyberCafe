import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/** Wherever the site is actually being served from, so the link always opens. */
const SHARE_URL = window.location.origin

/** The line that goes on the clipboard, above the URL. */
const SHARE_LINE = '₹20 mein ek ghanta mila tha. Ab time khatam.'

export const SHARE_TEXT = `${SHARE_LINE}\n${SHARE_URL}`

const COPY_LABEL = {
  idle: 'Link copy karo',
  done: 'Copy ho gaya',
  fail: 'Copy nahi hua',
} as const

type CopyState = keyof typeof COPY_LABEL

/** Clipboard API is https-only and can be denied; the old trick still works. */
function legacyCopy(text: string, within: HTMLElement): boolean {
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.top = '-1000px'
  field.style.opacity = '0'
  // inside the dialog: a modal one makes everything outside it unselectable
  within.appendChild(field)
  field.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  field.remove()
  return ok
}

interface BillPreviewProps {
  src: string
  fileName: string
  /** a finger, in a browser with no share sheet — usually one inside an app,
      where a download link does nothing either */
  touch: boolean
  onClose: () => void
}

/** The picture itself, for whenever the phone's own share sheet is not there. */
export default function BillPreview({ src, fileName, touch, onClose }: BillPreviewProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(SHARE_TEXT)
      setCopyState('done')
    } catch {
      setCopyState(ref.current && legacyCopy(SHARE_TEXT, ref.current) ? 'done' : 'fail')
    }
  }

  return createPortal(
    <dialog
      ref={ref}
      className="billshot"
      aria-label="Tumhara bill"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="billshot-inner">
        <img className="billshot-img" src={src} width={1080} height={1920} alt="Tumhare bill ki photo" />
        {touch && <p className="billshot-hint">Photo ko daba ke rakho aur save karo, ya screenshot le lo.</p>}
        <div className="billshot-actions">
          {!touch && (
            <a className="billshot-btn billshot-btn--main" href={src} download={fileName}>
              Photo save karo
            </a>
          )}
          <button className="billshot-btn" type="button" onClick={copy} aria-live="polite">
            {COPY_LABEL[copyState]}
          </button>
          <button className="billshot-btn" type="button" onClick={() => ref.current?.close()}>
            Band karo
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
