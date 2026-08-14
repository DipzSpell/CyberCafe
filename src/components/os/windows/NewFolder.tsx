import { useState } from 'react'
import { FolderIcon } from '../icons'

/**
 * Somebody made a folder, then made a folder inside it, then did it once more,
 * and never put anything in any of them. You can follow it down and back up.
 *
 * Three levels and it stops — the last one is genuinely empty, which is the
 * joke. `depth` counts the folder you are looking at, so it opens on (2).
 */
const FIRST = 2
const LAST = 4

export default function NewFolder() {
  const [depth, setDepth] = useState(FIRST)
  const child = depth + 1
  const empty = depth >= LAST

  return (
    <div className="flex h-full flex-col">
      <div className="os-folder-bar">
        <button
          className="os-folder-up"
          type="button"
          onClick={() => setDepth((d) => Math.max(FIRST, d - 1))}
          disabled={depth === FIRST}
          aria-label="Ek folder upar"
        >
          &#8593;
        </button>
        <span className="os-folder-path">C:\My Documents\{pathOf(depth)}</span>
      </div>

      <div className="os-folder-body">
        {!empty && (
          <button className="os-folder-item" type="button" onClick={() => setDepth(child)}>
            <FolderIcon />
            <span className="os-folder-name">New Folder ({child})</span>
          </button>
        )}
      </div>

      <div className="os-statusbar">{empty ? '0 objects' : '1 object'}</div>
    </div>
  )
}

function pathOf(depth: number): string {
  const parts = []
  for (let d = FIRST; d <= depth; d++) parts.push(`New Folder (${d})`)
  return parts.join('\\')
}
