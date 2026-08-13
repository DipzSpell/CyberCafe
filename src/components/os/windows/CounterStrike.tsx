import { useEffect, useRef, useState } from 'react'

export default function CounterStrike() {
  const [checking, setChecking] = useState(false)
  const timer = useRef<number>()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function retry() {
    setChecking(true)
    timer.current = window.setTimeout(() => setChecking(false), 900)
  }

  return (
    <div className="os-cs-body">
      <div className="os-cs-dialog">
        <div className="os-cs-dialog-title">Connection Error</div>
        <div className="os-cs-dialog-body">
          <p>{checking ? 'cable check ho raha hai…' : 'LAN cable nikal gaya'}</p>
          <button className="os-btn mt-3" type="button" onClick={retry} disabled={checking}>
            Retry
          </button>
        </div>
      </div>
    </div>
  )
}
