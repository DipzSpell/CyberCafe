import { useCallback, useEffect, useRef, useState } from 'react'
import StartMenu, { type StartEntry } from './StartMenu'

export interface TaskEntry {
  id: string
  title: string
  minimized: boolean
  focused: boolean
}

interface TaskbarProps {
  tasks: TaskEntry[]
  onTaskClick: (id: string) => void
  apps: StartEntry[]
  onLaunch: (id: string) => void
}

function useClock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const tick = window.setInterval(() => setTime(new Date()), 15_000)
    return () => window.clearInterval(tick)
  }, [])
  return time.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

export default function Taskbar({ tasks, onTaskClick, apps, onLaunch }: TaskbarProps) {
  const clock = useClock()
  const [menuOpen, setMenuOpen] = useState(false)
  const startRef = useRef<HTMLButtonElement>(null)

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    startRef.current?.focus()
  }, [])

  return (
    <div className="os-taskbar">
      {menuOpen && (
        <StartMenu
          entries={apps}
          onPick={(id) => {
            closeMenu()
            onLaunch(id)
          }}
          onClose={closeMenu}
        />
      )}
      <button
        ref={startRef}
        className={`os-start${menuOpen ? ' os-start--open' : ''}`}
        type="button"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
      >
        start
      </button>
      <div className="os-tasks">
        {tasks.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`os-task-btn${t.focused && !t.minimized ? ' os-task-btn--active' : ''}`}
            onClick={() => onTaskClick(t.id)}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div className="os-clock">{clock}</div>
    </div>
  )
}
