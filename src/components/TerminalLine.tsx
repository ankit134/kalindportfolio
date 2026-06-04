import { parseShellPromptFromSegments } from '../content/shellPrompt'
import type { DisplayLine, TokenType } from '../content/types'
import { isShellCommandValid } from '../shell/completions'
import { BlinkingCursor } from './BlinkingCursor'
import { ShellPromptLine } from './ShellPromptLine'
import { TerminalImage } from './TerminalImage'

interface TerminalLineProps {
  line: DisplayLine
  showCursor?: boolean
}

function tokenClass(type: TokenType, role?: DisplayLine['role']): string {
  if (role === 'output' && (type === 'plain' || type === 'accent' || type === 'success')) {
    return 'token token--out-value'
  }
  if (role === 'output' && type === 'label') return 'token token--out-label'
  if (role === 'output' && type === 'dim') return 'token token--out-muted'
  if (role === 'output' && type === 'comment') return 'token token--out-muted'
  if (role === 'output' && type === 'keyword') return 'token token--out-value'
  if (role === 'output' && type === 'number') return 'token token--out-value'
  if (role === 'output' && (type === 'path' || type === 'string')) {
    return 'token token--out-value'
  }
  if (role === 'output' && type === 'command') return 'token token--out-label'
  return `token token--${type}`
}

export function TerminalLine({ line, showCursor = false }: TerminalLineProps) {
  const role = line.role ?? 'output'

  if (role === 'prompt' || role === 'prompt-history') {
    const segments = line.segments ?? []
    const { promptPath, command } = parseShellPromptFromSegments(segments)
    return (
      <div className={`terminal-line terminal-line--${role}`}>
        <ShellPromptLine
          variant="inline"
          role={role === 'prompt-history' ? 'history' : 'current'}
          promptPath={promptPath}
          command={command}
          commandValid={isShellCommandValid(command)}
          showCursor={showCursor}
        />
      </div>
    )
  }

  if (line.kind === 'image' && line.image) {
    return (
      <div className="terminal-line terminal-line--image terminal-line--output" role="listitem">
        <TerminalImage image={line.image} />
        {showCursor && <BlinkingCursor />}
      </div>
    )
  }

  const segments = line.segments ?? []
  const isEmpty =
    segments.length === 0 || (segments.length === 1 && segments[0].text === '')
  const lineClass = 'terminal-line--output'

  return (
    <div className={`terminal-line ${lineClass}`} role="listitem">
      <span className="terminal-line__content">
      {segments.map((seg, i) =>
        seg.href ? (
          <a
            key={`${i}-${seg.text}`}
            href={seg.href}
            className={tokenClass(seg.type, role)}
            target={seg.href.startsWith('http') ? '_blank' : undefined}
            rel={seg.href.startsWith('http') ? 'noopener noreferrer' : undefined}
          >
            {seg.text}
          </a>
        ) : (
          <span key={`${i}-${seg.text}`} className={tokenClass(seg.type, role)}>
            {seg.text}
          </span>
        ),
      )}
      {showCursor && <BlinkingCursor />}
      </span>
      {isEmpty && !showCursor ? '\u00A0' : null}
    </div>
  )
}
