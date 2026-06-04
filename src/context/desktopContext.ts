import { createContext } from 'react'

export type TerminalWindowState = 'open' | 'minimized' | 'maximized' | 'closed'

export interface DesktopContextValue {
  terminalState: TerminalWindowState
  isTerminalVisible: boolean
  booting: boolean
  bootComplete: boolean
  launchPortfolio: () => void
  setBootComplete: (done: boolean) => void
  openTerminal: () => void
  closeTerminal: () => void
  minimizeTerminal: () => void
  maximizeTerminal: () => void
  restoreTerminal: () => void
  toggleMaximize: () => void
}

export const DesktopContext = createContext<DesktopContextValue | null>(null)
