import { useRef, useState, type ReactNode } from 'react'
import Window, { type WindowFrame } from './Window'
import Taskbar from './Taskbar'
import Wallpaper from './Wallpaper'
import DesktopIcon from './DesktopIcon'
import Winamp from './Winamp'
import SessionClock from './SessionClock'
import { HeartIcon, CrosshairIcon, SmileyIcon, FolderIcon, MusicNoteIcon } from './icons'
import Orkut from './windows/Orkut'
import CounterStrike from './windows/CounterStrike'
import YahooMessenger from './windows/YahooMessenger'
import NewFolder from './windows/NewFolder'
import MyPlaylist from './windows/MyPlaylist'
import { useRadio } from '../../audio/RadioContext'
import { useIsHandheld } from '../../state/useMediaQuery'
import './os.css'

type WindowId = 'orkut' | 'cs' | 'yahoo' | 'folder' | 'playlist'

interface WinState {
  open: boolean
  minimized: boolean
  maximized: boolean
  z: number
}

interface WindowDef {
  title: string
  icon: () => ReactNode
  frame: WindowFrame
  content: () => ReactNode
}

const DEFS: Record<WindowId, WindowDef> = {
  orkut: {
    title: 'Orkut',
    icon: () => <HeartIcon />,
    frame: { left: '8%', top: 'max(var(--os-top), 5%)', width: '76%', height: '82%' },
    content: () => <Orkut />,
  },
  cs: {
    title: 'Counter-Strike 1.6',
    icon: () => <CrosshairIcon />,
    frame: { left: '12%', top: 'max(var(--os-top), 10%)', width: '72%', height: '70%' },
    content: () => <CounterStrike />,
  },
  yahoo: {
    title: 'Yahoo! Messenger',
    icon: () => <SmileyIcon />,
    frame: { left: '48%', top: 'max(var(--os-top), 6%)', width: '44%', height: '80%' },
    content: () => <YahooMessenger />,
  },
  folder: {
    title: 'New Folder (2)',
    icon: () => <FolderIcon />,
    frame: { left: '20%', top: '22%', width: '56%', height: '52%' },
    content: () => <NewFolder />,
  },
  playlist: {
    title: 'Meri Playlist',
    icon: () => <MusicNoteIcon palette={{ p: '#FF7A1A', d: '#A83C00' }} />,
    frame: { left: '16%', top: 'max(var(--os-top), 6%)', width: '66%', height: '80%' },
    content: () => <MyPlaylist />,
  },
}

const IDS = Object.keys(DEFS) as WindowId[]

const closedWin: WinState = { open: false, minimized: false, maximized: false, z: 0 }

export default function Desktop() {
  const workAreaRef = useRef<HTMLDivElement>(null)
  // a 350px-wide tube has no room for a 76%-wide floating window, and dragging
  // one with a thumb inside a CRT is a worse toy than it sounds
  const handheld = useIsHandheld()
  const { spotifyUri } = useRadio()
  const zCounter = useRef(1)
  const [wins, setWins] = useState<Record<WindowId, WinState>>({
    orkut: closedWin,
    cs: closedWin,
    yahoo: closedWin,
    folder: closedWin,
    playlist: closedWin,
  })

  // the front window is the front one you can see, not one you just minimised
  const topZ = Math.max(...IDS.map((id) => (wins[id].minimized ? 0 : wins[id].z)))

  const visible = (id: WindowId) => wins[id].open && !wins[id].minimized
  // Spotify plays from inside its window, so closing that only puts it away
  const mounted = (id: WindowId) => visible(id) || (id === 'playlist' && !!spotifyUri)

  function update(id: WindowId, patch: Partial<WinState>) {
    setWins((w) => ({ ...w, [id]: { ...w[id], ...patch } }))
  }

  const openWindow = (id: WindowId) =>
    update(id, { open: true, minimized: false, z: ++zCounter.current })
  const focusWindow = (id: WindowId) => {
    if (wins[id].z !== topZ) update(id, { z: ++zCounter.current })
  }
  const closeWindow = (id: WindowId) => update(id, { ...closedWin })
  const minimizeWindow = (id: WindowId) => update(id, { minimized: true })
  const toggleMaximize = (id: WindowId) =>
    update(id, { maximized: !wins[id].maximized, z: ++zCounter.current })

  // XP behavior: click on taskbar button restores/foregrounds, or minimizes if already front
  function taskClick(id: WindowId) {
    const w = wins[id]
    if (w.minimized) update(id, { minimized: false, z: ++zCounter.current })
    else if (w.z === topZ) update(id, { minimized: true })
    else focusWindow(id)
  }

  return (
    <div className="os-desktop">
      <Wallpaper />
      {/* where a window may be dragged: clear of the readout and the taskbar */}
      <div className="os-workarea" ref={workAreaRef} />
      <div className="os-icons">
        {IDS.map((id) => (
          <DesktopIcon
            key={id}
            label={DEFS[id].title}
            icon={DEFS[id].icon()}
            onOpen={() => openWindow(id)}
          />
        ))}
      </div>

      {IDS.filter(mounted).map((id) => (
        <Window
          key={id}
          title={DEFS[id].title}
          frame={DEFS[id].frame}
          zIndex={wins[id].z}
          focused={wins[id].z === topZ}
          maximized={wins[id].maximized || handheld}
          hidden={!visible(id)}
          allowMaximize={!handheld}
          dragArea={workAreaRef}
          onFocus={() => focusWindow(id)}
          onClose={() => closeWindow(id)}
          onMinimize={() => minimizeWindow(id)}
          onToggleMaximize={() => toggleMaximize(id)}
        >
          {DEFS[id].content()}
        </Window>
      ))}

      <Winamp onOwnPlaylist={() => openWindow('playlist')} />

      {/* burnt into the corner of the glass, not a taskbar tray item */}
      <SessionClock />

      <Taskbar
        tasks={IDS.filter((id) => wins[id].open).map((id) => ({
          id,
          title: DEFS[id].title,
          minimized: wins[id].minimized,
          focused: wins[id].z === topZ,
        }))}
        onTaskClick={(id) => taskClick(id as WindowId)}
        apps={IDS.map((id) => ({ id, title: DEFS[id].title, icon: DEFS[id].icon() }))}
        onLaunch={(id) => openWindow(id as WindowId)}
      />
    </div>
  )
}
