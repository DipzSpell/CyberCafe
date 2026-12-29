import { AnimatePresence, MotionConfig } from 'framer-motion'
import Monitor from './components/crt/Monitor'
import Room from './components/crt/Room'
import Desk from './components/crt/Desk'
import BootSequence from './components/crt/BootSequence'
import Register from './components/register/Register'
import Desktop from './components/os/Desktop'
import Ending from './components/ending/Ending'
import { SessionProvider, useSession } from './state/SessionContext'
import { RadioProvider } from './audio/RadioContext'

function Scene() {
  const { phase, machineNo, checkIn, bootComplete } = useSession()

  return (
    // time up and the power goes: the room dies with the picture
    <main className={`crt-scene${phase === 'over' ? ' crt-scene--dark' : ''}`}>
      <Room />
      <div className="crt-stage">
        {/* at 'over' the LED goes out with the picture — the bill is on dead glass */}
        <Monitor powered={phase !== 'over'}>
          {phase === 'booting' && <BootSequence machineNo={machineNo} onDone={bootComplete} />}
          {phase === 'desktop' && <Desktop />}
          {phase === 'over' && <Ending />}
          {/* the register lives on the glass, inside the tube, so it is clipped
              by the screen instead of floating in front of the monitor */}
          <AnimatePresence>
            {phase === 'register' && (
              <Register key="register" machineNo={machineNo} onCheckIn={checkIn} />
            )}
          </AnimatePresence>
        </Monitor>
      </div>
      <Desk />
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
