import { AnimatePresence, MotionConfig } from 'framer-motion'
import Monitor from './components/crt/Monitor'
import Desk from './components/crt/Desk'
import BootSequence from './components/crt/BootSequence'
import Register from './components/register/Register'
import Desktop from './components/os/Desktop'
import { SessionProvider, useSession } from './state/SessionContext'
import { RadioProvider } from './audio/RadioContext'

function Scene() {
  const { phase, machineNo, checkIn, bootComplete } = useSession()

  return (
    <main className="crt-scene">
      <div className="crt-stage">
        <Monitor powered={phase !== 'register'}>
          {phase === 'booting' && <BootSequence machineNo={machineNo} onDone={bootComplete} />}
          {phase === 'desktop' && <Desktop />}
        </Monitor>
      </div>
      <Desk />
      <AnimatePresence>
        {phase === 'register' && (
          <Register key="register" machineNo={machineNo} onCheckIn={checkIn} />
        )}
      </AnimatePresence>
    </main>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SessionProvider>
        <RadioProvider>
          <Scene />
        </RadioProvider>
      </SessionProvider>
    </MotionConfig>
  )
}
