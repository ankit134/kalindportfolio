import type { KeyboardEvent, RefObject } from 'react'
import { normalizeShellPromptPath } from '../content/shellPrompt'
import { BlinkingCursor } from './BlinkingCursor'

export type ShellPromptLineVariant = 'centered' | 'inline'
export type ShellPromptLineRole = 'current' | 'history'

export interface ShellPromptLineProps {
  variant?: ShellPromptLineVariant
  role?: ShellPromptLineRole
  /** Path only: kalind@host:/home/kalind/ (no spaces, no $) */
  promptPath?: string
  command?: string
  editable?: boolean
  commandValid?: boolean
  showCursor?: boolean
  readOnly?: boolean
  tabIndex?: number
  inputRef?: RefObject<HTMLInputElement | null>
  onCommandChange?: (value: string) => void
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void
  className?: string
  'aria-label'?: string
}

export function ShellPromptLine({
  variant = 'inline',
  role = 'current',
  promptPath,
  command = '',
  editable = false,
  commandValid = false,
  showCursor = false,
  readOnly = false,
  tabIndex = 0,
  inputRef,
  onCommandChange,
  onKeyDown,
  className = '',
  'aria-label': ariaLabel,
}: ShellPromptLineProps) {
  const path = normalizeShellPromptPath(promptPath)

  const rootClass = [
    'shell-prompt',
    variant === 'centered' ? 'shell-prompt--centered' : 'shell-prompt--inline',
    role === 'history' ? 'shell-prompt--history' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const commandClass = [
    'shell-prompt__command',
    commandValid && 'shell-prompt__command--valid',
  ]
    .filter(Boolean)
    .join(' ')

  const commandField = editable ? (
    <input
      ref={inputRef}
      type="text"
      className={commandClass}
      value={command}
      size={Math.max(command.length, 1)}
      readOnly={readOnly}
      onChange={(e) => onCommandChange?.(e.target.value)}
      onKeyDown={onKeyDown}
      spellCheck={false}
      autoComplete="off"
      aria-label={ariaLabel ?? 'Shell command'}
      tabIndex={readOnly ? -1 : tabIndex}
    />
  ) : (
    <span className={commandClass}>{command}</span>
  )

  const commandArea = (
    <>
      <span className="shell-prompt__sep" aria-hidden="true">
        {' '}
      </span>
      <span className="shell-prompt__command-wrap">
        {commandField}
        {showCursor && <BlinkingCursor />}
      </span>
    </>
  )

  const inlineRow = (
    <>
      <span className="shell-prompt__prompt-text">{path}</span>
      <span className="shell-prompt__sep" aria-hidden="true">
        {' '}
      </span>
      <span className="shell-prompt__dollar">$</span>
      {commandArea}
    </>
  )

  if (variant === 'centered') {
    return (
      <div className={rootClass}>
        <div className="shell-prompt__stage">
          <div className="shell-prompt__anchor">
            <span className="shell-prompt__prompt">
              <span className="shell-prompt__prompt-text">{path}</span>
              <span className="shell-prompt__sep" aria-hidden="true">
                {' '}
              </span>
              <span className="shell-prompt__dollar">$</span>
            </span>
            {commandArea}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={rootClass} role="listitem">
      <span className="shell-prompt__row">{inlineRow}</span>
    </div>
  )
}
