import { TMUX_SESSION_NAME } from '../content/buildBootSteps'
import type { TmuxWindowContent } from '../content/tmuxContent'

interface TmuxStatusBarProps {
  windows: TmuxWindowContent[]
  statusWindows: number[]
  windowIndex: number
  paneIndex: number
  paneCount: number
  prefixActive: boolean
  commandMode: boolean
  bootedWindows: number[]
  onSelectWindow: (index: number) => void
}

export function TmuxStatusBar({
  windows,
  statusWindows,
  windowIndex,
  paneIndex,
  paneCount,
  prefixActive,
  commandMode,
  bootedWindows,
  onSelectWindow,
}: TmuxStatusBarProps) {
  const listed = statusWindows
    .slice()
    .sort((a, b) => a - b)
    .map((index) => ({ index, window: windows[index] }))
    .filter((entry) => entry.window)

  return (
    <footer className="tmux-status" aria-label="tmux status bar">
      <span className="tmux-status__session">[{TMUX_SESSION_NAME}]</span>
      <span className="tmux-status__windows">
        {listed.map(({ index, window }) => {
          const booted = bootedWindows.includes(index)
          const active = index === windowIndex
          return (
            <button
              key={window.id}
              type="button"
              className={[
                'tmux-status__win',
                active && 'tmux-status__win--active',
                !booted && 'tmux-status__win--locked',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSelectWindow(index)}
              title={booted ? window.name : `${window.name} (not loaded)`}
              disabled={commandMode}
            >
              {index}:{window.name}
              {active ? '*' : ''}
            </button>
          )
        })}
      </span>
      <span className="tmux-status__meta">
        {commandMode ? (
          <span className="tmux-status__hint">C-b :</span>
        ) : prefixActive ? (
          ' C-b '
        ) : null}
        {!commandMode && (
          <>
            | pane {paneIndex + 1}/{paneCount} |{' '}
            <span className="tmux-status__hint">Tab · Ctrl+b · 0-4 · n/p</span>
          </>
        )}
      </span>
    </footer>
  )
}
