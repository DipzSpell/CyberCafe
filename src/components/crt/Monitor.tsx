import type { ReactNode } from 'react'
import Screen from './Screen'
import './crt.css'

interface MonitorProps {
  children: ReactNode
  powered?: boolean
}

export default function Monitor({ children, powered = true }: MonitorProps) {
  return (
    <div className="crt-monitor">
      <svg className="crt-grain" aria-hidden="true">
        <filter id="crt-plastic-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.07 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#crt-plastic-grain)" />
      </svg>
      <div className="crt-opening">
        <Screen off={!powered}>{children}</Screen>
      </div>
      <div className="crt-chin">
        <span className="crt-sticker">SAMTRON 15&Prime;</span>
        <span className="crt-vents" aria-hidden="true" />
        <span className="crt-controls" aria-hidden="true">
          <span className="crt-knob" />
          <span className="crt-knob" />
          <span className={`crt-led${powered ? ' crt-led--on' : ''}`} />
          <span className="crt-power" />
        </span>
      </div>
    </div>
  )
}
