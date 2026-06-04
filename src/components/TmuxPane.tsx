import type { TmuxPaneContent } from '../content/tmuxContent'
import type { DisplayLine } from '../content/types'
import { TerminalLine } from './TerminalLine'

interface TmuxPaneProps {
  pane: TmuxPaneContent
  active: boolean
  onSelect: () => void
  visibleLines?: DisplayLine[]
  showCursor?: boolean
  hidden?: boolean
}

export function TmuxPane({
  pane,
  active,
  onSelect,
  visibleLines,
  showCursor = false,
  hidden = false,
}: TmuxPaneProps) {
  if (hidden) {
    return <div className="tmux-pane tmux-pane--hidden" aria-hidden="true" />
  }

  const lines = visibleLines ?? pane.lines

  return (
    <div
      className={`tmux-pane ${active ? 'tmux-pane--active' : ''}`}
      onClick={onSelect}
      onMouseDown={(e) => e.stopPropagation()}
      role="tabpanel"
      aria-label={pane.title}
      aria-selected={active}
    >
      <div className="tmux-pane__body">
        {lines.map((line, index) => (
          <TerminalLine
            key={`${pane.id}-${index}-${line.segments?.map((s) => s.text).join('') ?? line.image?.src}`}
            line={line}
            showCursor={showCursor && index === lines.length - 1}
          />
        ))}
        {showCursor && lines.length === 0 && (
          <TerminalLine line={{ kind: 'text', segments: [], role: 'prompt' }} showCursor />
        )}
      </div>
    </div>
  )
}
