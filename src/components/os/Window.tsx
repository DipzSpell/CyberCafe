import { useEffect, useRef, type ReactNode } from 'react'
import { motion, useDragControls, useReducedMotion } from 'framer-motion'

export interface WindowFrame {
  left: string
  top: string
  width: string
  height: string
}

interface WindowProps {
  title: string
  icon?: ReactNode
  frame: WindowFrame
  zIndex: number
  focused: boolean
  maximized: boolean
  /** out of sight but still running: a player inside must not be torn down */
  hidden?: boolean
  /** false on a phone, where full-screen is the only size a window has */
  allowMaximize?: boolean
  dragArea: React.RefObject<HTMLDivElement>
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleMaximize: () => void
  children: ReactNode
}

export default function Window({
  title,
  icon,
  frame,
  zIndex,
  focused,
  maximized,
  hidden = false,
  allowMaximize = true,
  dragArea,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  children,
}: WindowProps) {
  const dragControls = useDragControls()
  const reduceMotion = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)

  // take the keyboard when opened, so Escape and Tab act on this window
  useEffect(() => {
    if (!hidden) rootRef.current?.focus({ preventScroll: true })
  }, [hidden])

  return (
    <motion.div
      ref={rootRef}
      className={`os-window${focused ? ' os-window--focused' : ''}${maximized ? ' os-window--max' : ''}${hidden ? ' os-window--hidden' : ''}`}
      style={{ ...frame, zIndex }}
      drag={!maximized}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={dragArea}
      dragElastic={0}
      dragMomentum={false}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.12 }}
      role="group"
      tabIndex={-1}
      aria-label={title}
      onPointerDownCapture={onFocus}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div
        className="os-titlebar"
        onPointerDown={(e) => {
          // presses on the title buttons must never start a drag
          if ((e.target as HTMLElement).closest('.os-titlebtn')) return
          if (!maximized) dragControls.start(e)
        }}
        onDoubleClick={(e) => {
          // two quick clicks on a button are two clicks, not a maximise
          if ((e.target as HTMLElement).closest('.os-titlebtn')) return
          if (allowMaximize) onToggleMaximize()
        }}
      >
        {icon}
        <span className="os-title">{title}</span>
        <button className="os-titlebtn" type="button" aria-label={`Minimize ${title}`} onClick={onMinimize}>
          &#8212;
        </button>
        {allowMaximize && (
          <button
            className="os-titlebtn"
            type="button"
            aria-label={maximized ? `Restore ${title}` : `Maximize ${title}`}
            onClick={onToggleMaximize}
          >
            &#9633;
          </button>
        )}
        <button
          className="os-titlebtn os-titlebtn--close"
          type="button"
          aria-label={`Close ${title}`}
          onClick={onClose}
        >
          &#10005;
        </button>
      </div>
      <div className="os-window-body">{children}</div>
    </motion.div>
  )
}
