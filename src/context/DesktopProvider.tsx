import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { DesktopContext, type TerminalWindowState } from './desktopContext'

export function DesktopProvider({ children }: { children: ReactNode }) {
  const [terminalState, setTerminalState] = useState<TerminalWindowState>('closed')
  const [booting, setBooting] = useState(false)
  const [bootComplete, setBootCompleteState] = useState(false)
  const openTerminal = useCallback(() => setTerminalState('open'), [])
  const closeTerminal = useCallback(() => {
    setTerminalState('closed')
    setBooting(false)
    setBootCompleteState(false)
  }, [])
  const minimizeTerminal = useCallback(() => setTerminalState('minimized'), [])
  const maximizeTerminal = useCallback(() => setTerminalState('maximized'), [])
  const restoreTerminal = useCallback(() => {
    setTerminalState('open')
  }, [])
  const toggleMaximize = useCallback(() => {
    setTerminalState((s) => (s === 'maximized' ? 'open' : 'maximized'))
  }, [])

  const launchPortfolio = useCallback(() => {
    setBootCompleteState(false)
    setBooting(true)
    setTerminalState('open')
  }, [])

  const setBootComplete = useCallback((done: boolean) => {
    setBootCompleteState(done)
    if (done) setBooting(false)
  }, [])

  const value = useMemo(
    () => ({
      terminalState,
      isTerminalVisible: terminalState !== 'closed',
      booting,
      bootComplete,
      launchPortfolio,
      setBootComplete,
      openTerminal,
      closeTerminal,
      minimizeTerminal,
      maximizeTerminal,
      restoreTerminal,
      toggleMaximize,
    }),
    [
      terminalState,
      booting,
      bootComplete,
      launchPortfolio,
      setBootComplete,
      openTerminal,
      closeTerminal,
      minimizeTerminal,
      maximizeTerminal,
      restoreTerminal,
      toggleMaximize,
    ],
  )

  return <DesktopContext.Provider value={value}>{children}</DesktopContext.Provider>
}
