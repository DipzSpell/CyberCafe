import { useState } from 'react'
import { hasAsset } from '../../assets'
import './room.css'

/**
 * The cafe behind the monitor: two-tone painted wall, jhalar along the top,
 * and whatever the owner has stuck up over the years. All original artwork —
 * no real film, brand or game is depicted. Purely decorative.
 */

const BULBS = [
  { x: 24, y: 18, c: '#FF4D5E' },
  { x: 72, y: 33, c: '#FFD23F' },
  { x: 120, y: 38, c: '#3DDC84' },
  { x: 168, y: 33, c: '#4DA8FF' },
  { x: 216, y: 18, c: '#FF6EC7' },
]
/** 240px each; enough to cross a very wide window, the rest is clipped */
const SWAGS = Array.from({ length: 12 }, (_, i) => i)
/** Every third bulb is on the same wire, as on the real thing. */
const WIRES = [0, 1, 2]

function Jhalar() {
  return (
    <div className="room-lights">
      <div className="room-lights-row">
        {SWAGS.map((i) => (
          <svg key={i} width="240" height="60" viewBox="0 0 240 60">
            <path d="M0 6Q120 70 240 6" fill="none" stroke="#173B3F" strokeWidth="2" />
            {BULBS.map((b) => (
              <g key={b.x}>
                <rect x={b.x - 2.5} y={b.y - 1} width="5" height="5" fill="#173B3F" />
                {/* switched off: tinted glass, no light in it */}
                <ellipse cx={b.x} cy={b.y + 9} rx="4.5" ry="6.5" fill="#1B3A44" />
                <ellipse cx={b.x} cy={b.y + 9} rx="4.5" ry="6.5" fill={b.c} opacity="0.4" />
                <ellipse cx={b.x - 1.4} cy={b.y + 7} rx="1.2" ry="2.2" fill="#fff" opacity="0.35" />
              </g>
            ))}
          </svg>
        ))}
      </div>
      {/* the light itself, one row per wire: three composited layers blinking,
          rather than sixty separately animated bulbs */}
      {WIRES.map((wire) => (
        <div key={wire} className={`room-lights-row room-glow room-glow--${wire}`}>
          {SWAGS.map((i) => (
            <svg key={i} width="240" height="60" viewBox="0 0 240 60">
              {BULBS.filter((_, n) => (i * BULBS.length + n) % WIRES.length === wire).map((b) => (
                <g key={b.x} fill={b.c}>
                  <circle cx={b.x} cy={b.y + 9} r="26" opacity="0.14" />
                  <circle cx={b.x} cy={b.y + 9} r="17" opacity="0.24" />
                  <circle cx={b.x} cy={b.y + 9} r="10" opacity="0.45" />
                  <ellipse cx={b.x} cy={b.y + 9} rx="4.5" ry="6.5" />
                  <ellipse cx={b.x} cy={b.y + 9} rx="2.4" ry="4" fill="#fff" opacity="0.7" />
                </g>
              ))}
            </svg>
          ))}
        </div>
      ))}
    </div>
  )
}

/** A mouse whose cable has fallen in love. */
function FilmPoster() {
  return (
    <svg className="room-poster room-poster--film" viewBox="0 0 200 280">
      <defs>
        <linearGradient id="film-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5B2A9D" />
          <stop offset="0.45" stopColor="#E8367F" />
          <stop offset="0.8" stopColor="#FF9A3D" />
          <stop offset="1" stopColor="#FFD23F" />
        </linearGradient>
      </defs>
      <rect width="200" height="280" fill="#FFF6DC" />
      <rect x="7" y="7" width="186" height="266" fill="url(#film-sky)" />
      <g transform="translate(0 -12)">
        <circle cx="100" cy="112" r="66" fill="#FFD23F" />
        <circle cx="100" cy="112" r="66" fill="none" stroke="#FFF1B0" strokeWidth="3" opacity="0.7" />
        <path
          d="M100 176C100 158 48 134 48 98C48 66 88 60 100 90C112 60 152 66 152 98C152 134 100 158 100 176"
          fill="#E5203F"
          stroke="#7A0F2B"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M62 98c0-12 8-19 17-19" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        <rect x="86" y="172" width="28" height="42" rx="14" fill="#FFF6DC" stroke="#7A0F2B" strokeWidth="3" />
        <path d="M86 190h28M100 173v17" stroke="#7A0F2B" strokeWidth="2.5" />
      </g>
      <text x="102" y="243" textAnchor="middle" className="room-type" fontSize="34" fill="#7A0F2B">
        दिल कनेक्शन
      </text>
      <text x="100" y="241" textAnchor="middle" className="room-type" fontSize="34" fill="#fff">
        दिल कनेक्शन
      </text>
      <text x="100" y="262" textAnchor="middle" className="room-type" fontSize="13" fill="#5B1230">
        SUPERHIT · ROZ 4 SHOW
      </text>
      <text x="100" y="31" textAnchor="middle" className="room-type" fontSize="14" fill="#FFD23F">
        IS SHUKRAVAR
      </text>
    </svg>
  )
}

const RATES = [
  ['Internet 1 ghanta', '₹20'],
  ['Print out', '₹5'],
  ['CD write', '₹30'],
  ['Webcam chat', '₹10'],
  ['Passport photo', '₹40'],
]

function RateList() {
  return (
    <svg className="room-poster room-poster--rates" viewBox="0 0 200 236">
      <rect width="200" height="236" rx="5" fill="#FFC629" />
      <rect x="7" y="7" width="186" height="222" rx="2" fill="#1C3FA8" />
      <rect x="7" y="7" width="186" height="46" fill="#E02F3C" />
      <text x="100" y="42" textAnchor="middle" className="room-type" fontSize="34" fill="#fff">
        रेट लिस्ट
      </text>
      {RATES.map(([what, price], i) => (
        <g key={what} className="room-type" fontSize="18.5">
          <text x="18" y={80 + i * 27} fill="#fff">
            {what}
          </text>
          <text x="182" y={80 + i * 27} textAnchor="end" fill="#FFD84D">
            {price}
          </text>
          <path d={`M18 ${87 + i * 27}H182`} stroke="#fff" strokeOpacity="0.25" strokeDasharray="2 3" />
        </g>
      ))}
      <text x="100" y="219" textAnchor="middle" className="room-type" fontSize="21" fill="#7CF0C0">
        आज नकद कल उधार
      </text>
    </svg>
  )
}

function ChappalSign() {
  return (
    <svg className="room-poster room-poster--sign" viewBox="0 0 200 62">
      <rect width="200" height="62" rx="4" fill="#127A3E" />
      <rect x="4" y="4" width="192" height="54" rx="2" fill="none" stroke="#FFE27A" strokeWidth="2" />
      <text x="100" y="41" textAnchor="middle" className="room-type" fontSize="27" fill="#FFF6DC">
        चप्पल बाहर उतारें
      </text>
    </svg>
  )
}

function GameZone() {
  return (
    <svg className="room-poster room-poster--game" viewBox="0 0 200 96">
      <rect width="200" height="96" rx="4" fill="#2A1160" />
      <path d="M0 96L70 0h36L36 96zM120 96L190 0h10v44L162 96z" fill="#FF3D9A" opacity="0.55" />
      <text x="14" y="46" className="room-type" fontSize="38" fill="#3DF0E0">
        GAME
      </text>
      <text x="14" y="82" className="room-type" fontSize="38" fill="#FFE24A">
        ZONE
      </text>
      <rect x="112" y="34" width="74" height="38" rx="19" fill="#FFF6DC" />
      <path d="M131 45v16M123 53h16" stroke="#2A1160" strokeWidth="6" />
      <circle cx="164" cy="60" r="5" fill="#E02F3C" />
      <circle cx="173" cy="48" r="5" fill="#1FA84F" />
    </svg>
  )
}

export default function Room() {
  // optional: a real photo of a cafe wall. Absent, the painted wall carries it
  const [photo, setPhoto] = useState(() => hasAsset('/bg.avif'))

  return (
    <div className="room" aria-hidden="true">
      <div className="room-wall">
        {photo && (
          <img
            className="room-photo"
            src="/bg.avif"
            alt=""
            decoding="async"
            onError={() => setPhoto(false)}
          />
        )}
      </div>
      <div className="room-side room-side--left">
        <FilmPoster />
        <ChappalSign />
      </div>
      <div className="room-side room-side--right">
        <RateList />
        <GameZone />
      </div>
      <Jhalar />
    </div>
  )
}
