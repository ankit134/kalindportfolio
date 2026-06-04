import { useCallback, useEffect, useRef, useState } from 'react'
import {
  SHELL_AUTO_EXECUTE_MS,
  SHELL_AUTO_TYPE_MS,
  SHELL_CURSOR_WAIT_MS,
} from '../content/shellPrompt'
import { useDesktop } from '../context/useDesktop'
import { useShellFocusTrap } from '../hooks/useShellFocusTrap'
import {
  applyTabCompletion,
  isDesktopCommandAllowed,
} from '../shell/completions'
import { ShellPromptLine } from './ShellPromptLine'

const AUTO_CMD = './portfolio.sh'

type ShellPhase = 'cursor-wait' | 'typing' | 'ready'

export function DesktopShell() {
  const { launchPortfolio, terminalState } = useDesktop()
  const [command, setCommand] = useState('')
  const [phase, setPhase] = useState<ShellPhase>('cursor-wait')
  const [message, setMessage] = useState('')
  const [tabCycle, setTabCycle] = useState(0)
  const shellInputRef = useRef<HTMLInputElement>(null)

  const canInteract = terminalState === 'closed'
  const commandValid = isDesktopCommandAllowed(command)
  const allowInput = canInteract && (phase === 'cursor-wait' || phase === 'ready')

  useShellFocusTrap(canInteract, shellInputRef)

  useEffect(() => {
    if (canInteract) {
      shellInputRef.current?.focus({ preventScroll: true })
    }
  }, [canInteract])

  useEffect(() => {
    if (terminalState !== 'closed') return
    const resetId = window.setTimeout(() => {
      setPhase('cursor-wait')
      setCommand('')
      setMessage('')
    }, 0)
    return () => window.clearTimeout(resetId)
  }, [terminalState])

  useEffect(() => {
    if (!canInteract || phase !== 'cursor-wait') return

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      const id = window.setTimeout(() => setPhase('typing'), 0)
      return () => window.clearTimeout(id)
    }

    let cancelled = false
    const waitId = window.setTimeout(() => {
      if (!cancelled) setPhase('typing')
    }, SHELL_CURSOR_WAIT_MS)

    return () => {
      cancelled = true
      window.clearTimeout(waitId)
    }
  }, [canInteract, phase])

  useEffect(() => {
    if (!canInteract || phase !== 'typing') return

    let cancelled = false
    let index = 0

    const typeTimer = window.setInterval(() => {
      if (cancelled) return
      index += 1
      setCommand(AUTO_CMD.slice(0, index))
      if (index >= AUTO_CMD.length) {
        window.clearInterval(typeTimer)
        setPhase('ready')
      }
    }, SHELL_AUTO_TYPE_MS)

    return () => {
      cancelled = true
      window.clearInterval(typeTimer)
    }
  }, [canInteract, phase])

  const submit = useCallback(() => {
    const cmd = command.trim()
    if (isDesktopCommandAllowed(cmd)) {
      launchPortfolio()
      setMessage('Executing portfolio.sh…')
      setCommand(AUTO_CMD)
      return
    }
    if (cmd) {
      setMessage(`${cmd}: command not found (try ./portfolio.sh)`)
    }
    setCommand('')
  }, [command, launchPortfolio])

  useEffect(() => {
    if (!canInteract || phase !== 'ready') return
    if (!isDesktopCommandAllowed(command)) return

    const id = window.setTimeout(() => {
      submit()
    }, SHELL_AUTO_EXECUTE_MS)

    return () => window.clearTimeout(id)
  }, [canInteract, phase, command, submit])

  const handleCommandChange = useCallback(
    (value: string) => {
      if (phase === 'typing') return
      if (phase === 'cursor-wait') setPhase('ready')
      setTabCycle(0)
      setCommand(value)
    },
    [phase],
  )

  const shellClass = [
    'monitor-desktop__shell',
    canInteract && 'monitor-desktop__shell--interactive',
    terminalState === 'minimized' && 'monitor-desktop__shell--raised',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={shellClass} aria-label="Desktop shell">
      <form
        className="monitor-shell__form"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <ShellPromptLine
          variant="centered"
          editable
          command={command}
          commandValid={commandValid}
          showCursor
          readOnly={!canInteract || phase === 'typing'}
          tabIndex={allowInput ? 0 : -1}
          inputRef={shellInputRef}
          onCommandChange={handleCommandChange}
          onKeyDown={(e) => {
            if (phase === 'typing') {
              e.preventDefault()
              return
            }
            if (e.key === 'Tab') {
              e.preventDefault()
              const { value: next, nextCycle } = applyTabCompletion(
                command,
                'desktop',
                tabCycle,
              )
              handleCommandChange(next)
              setTabCycle(nextCycle)
            }
          }}
          aria-label="Desktop shell input"
        />
        {message && (
          <p className="monitor-shell__status" aria-live="polite">
            {message}
          </p>
        )}
      </form>
    </div>
  )
}
