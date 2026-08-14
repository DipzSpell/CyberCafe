import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { cutAudio, restoreAudio } from '../audio/engine'
import { stopAmbience } from '../audio/ambience'
import { stopSfx } from '../audio/sfx'

/**
 * ₹20 buys an hour in the fiction, eight real minutes on the clock.
 * The readout counts real time; the bill is the one that claims an hour.
 */
export const SESSION_MS = 8 * 60 * 1000
/** "10 minute aur?" — bhaiya actually gives you three. */
export const EXTENSION_MS = 3 * 60 * 1000
export const MAX_EXTENSIONS = 2
/** When the readout turns red and the bhaiya asks. */
export const WARN_MS = 2 * 60 * 1000

/** What the bill claims ₹20 bought, and what bhaiya claims each "haan" added. */
export const BILLED_MINUTES = 60
export const PROMISED_MINUTES = 10

type Phase = 'register' | 'booting' | 'desktop' | 'over'

interface SessionState {
  phase: Phase
  /** naam from the entry register */
  name: string
  machineNo: number
  /** wall-clock ms at which the session dies; null until the ₹20 is paid */
  endsAt: number | null
  extensionsUsed: number
  canExtend: boolean
  checkIn: (name: string) => void
  bootComplete: () => void
  extend: () => void
  timeUp: () => void
  restart: () => void
}

const SessionContext = createContext<SessionState | null>(null)

const MACHINES = 12

/** A different machine every time — bhaiya never sits you back down at yours. */
function nextMachine(previous: number): number {
  const n = 1 + Math.floor(Math.random() * (MACHINES - 1))
  return n >= previous ? n + 1 : n
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('register')
  const [name, setName] = useState('')
  const [machineNo, setMachineNo] = useState(() => 1 + Math.floor(Math.random() * MACHINES))
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [extensionsUsed, setExtensionsUsed] = useState(0)
  // mirrors extensionsUsed so extend() can guard without a stale closure
  const usedRef = useRef(0)

  // the clock starts the moment the ₹20 lands on the counter — the boot
  // sequence runs on your money, exactly as it did
  const checkIn = useCallback((n: string) => {
    setName(n)
    setEndsAt(Date.now() + SESSION_MS)
    setPhase('booting')
  }, [])

  const bootComplete = useCallback(() => setPhase('desktop'), [])

  const extend = useCallback(() => {
    if (usedRef.current >= MAX_EXTENSIONS) return
    usedRef.current += 1
    setExtensionsUsed(usedRef.current)
    setEndsAt((end) => (end === null ? end : end + EXTENSION_MS))
  }, [])

  /** 0:00. Music, room, screen — all of it goes in the same tick. */
  const timeUp = useCallback(() => {
    cutAudio()
    stopAmbience()
    stopSfx()
    setPhase('over')
  }, [])

  const restart = useCallback(() => {
    restoreAudio()
    usedRef.current = 0
    setName('')
    setMachineNo(nextMachine)
    setEndsAt(null)
    setExtensionsUsed(0)
    setPhase('register')
  }, [])

  const value = useMemo(
    () => ({
      phase,
      name,
      machineNo,
      endsAt,
      extensionsUsed,
      canExtend: extensionsUsed < MAX_EXTENSIONS,
      checkIn,
      bootComplete,
      extend,
      timeUp,
      restart,
    }),
    [phase, name, machineNo, endsAt, extensionsUsed, checkIn, bootComplete, extend, timeUp, restart],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionState {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession must be used inside SessionProvider')
  return value
}

export function formatMachineNo(n: number): string {
  return String(n).padStart(2, '0')
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const mm = String(Math.floor(total / 60)).padStart(2, '0')
  const ss = String(total % 60).padStart(2, '0')
  return `${mm}:${ss}`
}
