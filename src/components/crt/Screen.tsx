import type { ReactNode } from 'react'

interface ScreenProps {
  children: ReactNode
  off?: boolean
}

export default function Screen({ children, off = false }: ScreenProps) {
  return (
    <div className={`crt-screen${off ? ' crt-screen--off' : ''}`}>
      <div className="crt-content">{children}</div>
      <div className="crt-bloom" aria-hidden="true" />
      <div className="crt-scanlines" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />
      <div className="crt-glare" aria-hidden="true" />
    </div>
  )
}
