import type { TerminalConfig } from '../content/types'

interface TerminalChromeProps {
  terminal: TerminalConfig
  onClose: () => void
  onMinimize: () => void
  onMaximize: () => void
  maximized?: boolean
}

export function TerminalChrome({
  terminal,
  onClose,
  onMinimize,
  onMaximize,
  maximized = false,
}: TerminalChromeProps) {
  const title = `${terminal.user}@${terminal.host}: tmux · portfolio`

  return (
    <header className="terminal-chrome">
      <div className="terminal-chrome__buttons">
        <button
          type="button"
          className="terminal-chrome__btn terminal-chrome__btn--close"
          aria-label="Close terminal"
          onClick={onClose}
        />
        <button
          type="button"
          className="terminal-chrome__btn terminal-chrome__btn--minimize"
          aria-label="Minimize terminal"
          onClick={onMinimize}
        />
        <button
          type="button"
          className="terminal-chrome__btn terminal-chrome__btn--maximize"
          aria-label={maximized ? 'Restore terminal' : 'Maximize terminal'}
          onClick={onMaximize}
        />
      </div>
      <span className="terminal-chrome__title">{title}</span>
    </header>
  )
}
