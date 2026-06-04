import { useEffect, useRef, useState } from 'react'
import { buildPromptSegments } from '../content/promptUtils'
import type { TerminalConfig } from '../content/types'
import { useShellFocusTrap } from '../hooks/useShellFocusTrap'
import { applyTabCompletion } from '../shell/completions'
import { BlinkingCursor } from './BlinkingCursor'

interface TerminalPromptProps {
  terminal: TerminalConfig
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onHistoryPrev: () => void
  onHistoryNext: () => void
  prefixActive: boolean
  focusTrap?: boolean
}

export function TerminalPrompt({
  terminal,
  value,
  onChange,
  onSubmit,
  onHistoryPrev,
  onHistoryNext,
  prefixActive,
  focusTrap = false,
}: TerminalPromptProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [tabCycle, setTabCycle] = useState(0)

  useShellFocusTrap(focusTrap, inputRef)

  useEffect(() => {
    if (focusTrap) inputRef.current?.focus({ preventScroll: true })
  }, [focusTrap])

  return (
    <form
      className="terminal-prompt"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {prefixActive && (
        <div className="terminal-prompt__prefix-hint" aria-live="polite">
          Ctrl+b active — 1-5 window · n/p next/prev · arrows pane · Tab complete
        </div>
      )}
      <div className="terminal-prompt__row">
        {buildPromptSegments(terminal).map((seg, i) => (
          <span key={i} className={`token token--${seg.type}`}>
            {seg.text}
          </span>
        ))}
        <span className="terminal-prompt__entry">
          <input
            ref={inputRef}
            className="terminal-prompt__input"
            type="text"
            value={value}
            size={Math.max(value.length, 1)}
            onChange={(e) => {
              setTabCycle(0)
              onChange(e.target.value)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault()
                const { value: next, nextCycle } = applyTabCompletion(
                  value,
                  'terminal',
                  tabCycle,
                )
                onChange(next)
                setTabCycle(nextCycle)
                return
              }
              if (e.key === 'ArrowUp' && !prefixActive) {
                e.preventDefault()
                onHistoryPrev()
              }
              if (e.key === 'ArrowDown' && !prefixActive) {
                e.preventDefault()
                onHistoryNext()
              }
            }}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Terminal command input"
          />
          <BlinkingCursor />
        </span>
      </div>
    </form>
  )
}
