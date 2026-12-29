import { useEffect, useRef, type ReactNode } from 'react'
import { useSession } from '../../state/SessionContext'

export interface StartEntry {
  id: string
  title: string
  icon: ReactNode
}

interface StartMenuProps {
  entries: StartEntry[]
  onPick: (id: string) => void
  onClose: () => void
}

export default function StartMenu({ entries, onPick, onClose }: StartMenuProps) {
  const { name } = useSession()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.querySelector('button')?.focus()
  }, [])

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement
      // the start button closes the menu itself
      if (!ref.current?.contains(target) && !target.closest('.os-start')) onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="os-startmenu" ref={ref}>
      <div className="os-startmenu-user">{name}</div>
      {entries.map((e) => (
        <button key={e.id} className="os-startmenu-item" type="button" onClick={() => onPick(e.id)}>
          {e.icon}
          <span>{e.title}</span>
        </button>
      ))}
    </div>
  )
}
