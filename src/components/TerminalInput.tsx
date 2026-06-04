import { useEffect, useRef } from 'react'
import type { TerminalConfig } from '../content/types'
import { getPromptPrefix } from '../content/buildSession'
interface TerminalInputProps {
  terminal: TerminalConfig
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onHistoryPrev: () => void
  onHistoryNext: () => void
  disabled?: boolean
}

export function TerminalInput({
  terminal,
  value,
  onChange,
  onSubmit,
  onHistoryPrev,
  onHistoryNext,
  disabled = false,
}: TerminalInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus()
    }
  }, [disabled])

  return (
    <form
      className="terminal-input-row"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <label className="terminal-input-row__label" htmlFor="terminal-cmd">
        <span className="token token--prompt">{getPromptPrefix(terminal)}</span>
      </label>
      <input
        id="terminal-cmd"
        ref={inputRef}
        className="terminal-input"
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            onHistoryPrev()
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            onHistoryNext()
          }
        }}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-label="Terminal command input"
      />
    </form>
  )
}
