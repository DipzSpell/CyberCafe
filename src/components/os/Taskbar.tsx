import { useEffect, useState } from 'react'

export interface TaskEntry {
  id: string
  title: string
  minimized: boolean
  focused: boolean
}

interface TaskbarProps {
  tasks: TaskEntry[]
  onTaskClick: (id: string) => void
}

function useClock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const tick = window.setInterval(() => setTime(new Date()), 15_000)
    return () => window.clearInterval(tick)
  }, [])
  return time.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

export default function Taskbar({ tasks, onTaskClick }: TaskbarProps) {
  const clock = useClock()

  return (
    <div className="os-taskbar">
      <button className="os-start" type="button">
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
