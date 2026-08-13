import type { ReactNode } from 'react'

interface DesktopIconProps {
  label: string
  icon: ReactNode
  onOpen: () => void
}

export default function DesktopIcon({ label, icon, onOpen }: DesktopIconProps) {
  return (
    <button className="os-icon" type="button" onClick={onOpen}>
      {icon}
      <span className="os-icon-label">{label}</span>
    </button>
  )
}
