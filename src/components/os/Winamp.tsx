import { useEffect, useState } from 'react'
import { useRadio } from '../../audio/RadioContext'
import { isMuted, setMuted, subscribeMute } from '../../audio/engine'
import { LAYERS, isLayerEnabled, setLayerEnabled, type LayerId } from '../../audio/ambience'

const BARS = 14

function Spectrum({ active }: { active: boolean }) {
  return (
    <div className={`wa-spectrum${active ? '' : ' wa-spectrum--idle'}`} aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          className="wa-bar"
          style={{ animationDelay: `${(i % 5) * 0.13}s`, animationDuration: `${0.55 + (i % 4) * 0.14}s` }}
        />
      ))}
    </div>
  )
}

export default function Winamp() {
  const radio = useRadio()
  const [muted, setMutedState] = useState(isMuted)
  const [layers, setLayers] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(LAYERS.map((l) => [l.id, isLayerEnabled(l.id)])),
  )

  useEffect(() => subscribeMute(setMutedState), [])

  function toggleLayer(id: LayerId) {
    const next = !layers[id]
    setLayerEnabled(id, next)
    setLayers((l) => ({ ...l, [id]: next }))
  }

  return (
    <div className="wa">
      <div className="wa-titlebar">
        <span className="wa-titletext">CAFE RADIO</span>
        <button
          className="wa-mute"
          type="button"
          onClick={() => setMuted(!muted)}
          aria-pressed={muted}
          title={muted ? 'sab chalu karo' : 'sab band karo'}
        >
          {muted ? 'MUTED' : 'SOUND'}
        </button>
      </div>

      <div className="wa-display">
        <Spectrum active={radio.playing && !muted} />
        <div className="wa-marquee">
          <span className={radio.playing ? 'wa-marquee-text' : undefined}>{radio.title}</span>
        </div>
      </div>

      <div className="wa-controls">
        <button className="wa-btn" type="button" onClick={radio.prev} aria-label="Previous track">
          &#9198;
        </button>
        <button
          className="wa-btn"
          type="button"
          onClick={radio.toggle}
          aria-label={radio.playing ? 'Pause' : 'Play'}
        >
          {radio.playing ? '⏸' : '▶'}
        </button>
        <button className="wa-btn" type="button" onClick={radio.next} aria-label="Next track">
          &#9197;
        </button>
        <label className="wa-vol">
          <span className="sr-only">Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={radio.volume}
            onChange={(e) => radio.setVolume(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="wa-layers">
        {LAYERS.map((l) => (
          <button
            key={l.id}
            className={`wa-layer${layers[l.id] ? ' wa-layer--on' : ''}`}
            type="button"
            onClick={() => toggleLayer(l.id)}
            aria-pressed={layers[l.id]}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  )
}
