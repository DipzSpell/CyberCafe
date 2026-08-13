import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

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

type Phase = 'register' | 'booting' | 'desktop' | 'over'

interface SessionState {
  phase: Phase
  /** naam from the entry register */
  name: string
  machineNo: number
  /** wall-clock ms at which the session dies; null until the desktop boots */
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

const randomMachine = () => 1 + Math.floor(Math.random() * 12)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('register')
  const [name, setName] = useState('')
  const [machineNo, setMachineNo] = useState(randomMachine)
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [extensionsUsed, setExtensionsUsed] = useState(0)

  const checkIn = useCallback((n: string) => {
    setName(n)
    setPhase('booting')
  }, [])

  // the clock starts when the desktop appears — booting shouldn't eat paid time
  const bootComplete = useCallback(() => {
    setEndsAt(Date.now() + SESSION_MS)
    setPhase('desktop')
  }, [])

  const extend = useCallback(() => {
    setExtensionsUsed((used) => {
      if (used >= MAX_EXTENSIONS) return used
      setEndsAt((end) => (end === null ? end : end + EXTENSION_MS))
      return used + 1
    })
  }, [])

  const timeUp = useCallback(() => setPhase('over'), [])

  const restart = useCallback(() => {
    setName('')
    setMachineNo(randomMachine())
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
